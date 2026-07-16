from io import BytesIO
from pathlib import Path
import os
import re

import easyocr
import numpy as np
import pymupdf
from PIL import Image
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from twilio.base.exceptions import TwilioRestException
from twilio.rest import Client
from datetime import datetime
from threading import Lock, Timer
from uuid import uuid4
from zoneinfo import ZoneInfo


# =========================================================
# Environment variables
# =========================================================

BASE_DIRECTORY = Path(__file__).resolve().parent
ENV_FILE = BASE_DIRECTORY / ".env"

load_dotenv(dotenv_path=ENV_FILE, override=True)


# =========================================================
# Application setup
# =========================================================

app = FastAPI(
    title="MediGenie AI",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


MAX_REPORT_SIZE = 10 * 1024 * 1024
MAX_PDF_PAGES = 20

ALLOWED_IMAGE_TYPES = {
    "image/png",
    "image/jpeg",
    "image/jpg",
}

ALLOWED_IMAGE_EXTENSIONS = {
    ".png",
    ".jpg",
    ".jpeg",
}


# EasyOCR loads only when OCR is first needed.
ocr_reader = None


def get_ocr_reader():
    global ocr_reader

    if ocr_reader is None:
        ocr_reader = easyocr.Reader(
            ["en"],
            gpu=False,
        )

    return ocr_reader


# =========================================================
# Request models
# =========================================================

class SymptomRequest(BaseModel):
    message: str


class RiskRequest(BaseModel):
    age: int
    weight: float
    height: float
    blood_pressure: str
    glucose: float
    smoking: str


class AppointmentSMSRequest(BaseModel):
    phone_number: str
    doctor: str
    date: str
    time: str


class MedicineSMSRequest(BaseModel):
    phone_number: str
    reminder_datetime: str


# =========================================================
# Home route
# =========================================================

@app.get("/")
def home():
    return {
        "message": (
            "MediGenie AI Backend is running successfully!"
        )
    }


# =========================================================
# Symptom checker
# =========================================================

@app.post("/symptom-check")
def symptom_check(request: SymptomRequest):
    message = request.message.strip().lower()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Please enter a symptom description.",
        )

    if "chest pain" in message:
        advice = (
            "Chest pain may require urgent medical attention, "
            "especially when accompanied by breathing difficulty, "
            "sweating, weakness, or dizziness. Please seek "
            "immediate medical help."
        )

    elif "headache" in message:
        advice = (
            "Headaches may be related to dehydration, stress, "
            "tiredness, migraine, or other causes. Rest, drink "
            "water, and consult a healthcare professional if it "
            "is severe, sudden, or unusual."
        )

    elif "fever" in message:
        advice = (
            "Stay hydrated and monitor your temperature. Consult "
            "a healthcare professional if the fever continues, "
            "becomes high, or occurs with other concerning symptoms."
        )

    elif "cough" in message:
        advice = (
            "A cough can have several causes. Rest, stay hydrated, "
            "and consult a healthcare professional if it continues, "
            "becomes severe, or causes breathing difficulty."
        )

    else:
        advice = (
            "Please describe when the symptoms started, their "
            "severity, and any other symptoms. A qualified "
            "healthcare professional can provide an appropriate "
            "assessment."
        )

    return {
        "advice": advice,
        "disclaimer": (
            "This is educational information and not a "
            "medical diagnosis."
        ),
    }


# =========================================================
# Rule-based risk estimation
# =========================================================

@app.post("/predict-risk")
def predict_risk(request: RiskRequest):
    if request.age <= 0:
        raise HTTPException(
            status_code=400,
            detail="Age must be greater than zero.",
        )

    if request.weight <= 0:
        raise HTTPException(
            status_code=400,
            detail="Weight must be greater than zero.",
        )

    if request.height <= 0:
        raise HTTPException(
            status_code=400,
            detail="Height must be greater than zero.",
        )

    if request.glucose < 0:
        raise HTTPException(
            status_code=400,
            detail="Glucose cannot be negative.",
        )

    score = 10

    if request.age >= 45:
        score += 20

    if request.glucose >= 140:
        score += 25

    if request.smoking.strip().lower() == "yes":
        score += 20

    if request.weight >= 80:
        score += 10

    score = min(score, 100)

    if score < 30:
        level = "Low Risk"

        message = (
            "The rule-based estimate is low. Continue "
            "maintaining healthy habits."
        )

    elif score < 60:
        level = "Medium Risk"

        message = (
            "The rule-based estimate is moderate. Consider "
            "discussing your health information with a qualified "
            "healthcare professional."
        )

    else:
        level = "High Risk"

        message = (
            "The rule-based estimate is high. Please consult "
            "a qualified healthcare professional for an "
            "appropriate assessment."
        )

    return {
        "score": score,
        "level": level,
        "message": message,
        "method": "Rule-based estimate",
        "disclaimer": (
            "This result is not a medical diagnosis or a "
            "trained clinical prediction model."
        ),
    }


# =========================================================
# Appointment SMS
# =========================================================

@app.post("/send-appointment-sms")
def send_appointment_sms(
    request: AppointmentSMSRequest,
):
    account_sid = os.getenv(
        "TWILIO_ACCOUNT_SID",
        "",
    ).strip()

    auth_token = os.getenv(
        "TWILIO_AUTH_TOKEN",
        "",
    ).strip()

    from_number = os.getenv(
        "TWILIO_FROM_NUMBER",
        "",
    ).strip()

    missing_variables = []

    if not account_sid:
        missing_variables.append(
            "TWILIO_ACCOUNT_SID"
        )

    if not auth_token:
        missing_variables.append(
            "TWILIO_AUTH_TOKEN"
        )

    if not from_number:
        missing_variables.append(
            "TWILIO_FROM_NUMBER"
        )

    if missing_variables:
        raise HTTPException(
            status_code=500,
            detail={
                "message": (
                    "Twilio is not fully configured."
                ),
                "missing_variables": missing_variables,
                "env_file_found": ENV_FILE.exists(),
            },
        )

    phone_number = request.phone_number.strip()
    doctor = request.doctor.strip()
    appointment_date = request.date.strip()
    appointment_time = request.time.strip()

    if not re.fullmatch(
        r"\+[1-9]\d{7,14}",
        phone_number,
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Enter the phone number in international "
                "format, for example +947XXXXXXXX."
            ),
        )

    if not re.fullmatch(
        r"\+[1-9]\d{7,14}",
        from_number,
    ):
        raise HTTPException(
            status_code=500,
            detail=(
                "TWILIO_FROM_NUMBER is invalid. It must be "
                "the SMS-capable number supplied by Twilio, "
                "including the + and country code."
            ),
        )

    if not doctor:
        raise HTTPException(
            status_code=400,
            detail="Doctor name is required.",
        )

    if not appointment_date:
        raise HTTPException(
            status_code=400,
            detail="Appointment date is required.",
        )

    if not appointment_time:
        raise HTTPException(
            status_code=400,
            detail="Appointment time is required.",
        )

    message_text = (
        f"MediGenie demo: Your appointment with {doctor} "
        f"on {appointment_date} at {appointment_time} is "
        f"confirmed. Contact the provider directly for changes."
    )

    try:
        client = Client(
            account_sid,
            auth_token,
        )

        message = client.messages.create(
            body=message_text,
            from_=from_number,
            to=phone_number,
        )

        return {
            "success": True,
            "message": (
                "Appointment confirmation SMS was submitted."
            ),
            "sms_status": message.status,
        }

    except TwilioRestException as error:
        print("\n========== TWILIO ERROR ==========")
        print("Code:", error.code)
        print("Status:", error.status)
        print("Message:", error.msg)
        print("==================================\n")

        raise HTTPException(
            status_code=502,
            detail={
                "message": error.msg,
                "twilio_error_code": error.code,
                "twilio_status": error.status,
            },
        ) from error

    except Exception as error:
        print("\n========== SMS SERVER ERROR ==========")
        print(type(error).__name__)
        print(str(error))
        print("======================================\n")

        raise HTTPException(
            status_code=500,
            detail={
                "message": (
                    "An unexpected server error occurred "
                    "while sending the SMS."
                ),
                "error_type": type(error).__name__,
            },
        ) from error


# =========================================================
# Text cleaning and OCR
# =========================================================

def clean_extracted_text(
    text: str,
) -> str:
    cleaned_lines = []

    for line in text.splitlines():
        cleaned_line = " ".join(
            line.split()
        )

        if cleaned_line:
            cleaned_lines.append(
                cleaned_line
            )

    return "\n".join(
        cleaned_lines
    )


def run_ocr_on_image(
    image: Image.Image,
) -> str:
    reader = get_ocr_reader()

    rgb_image = image.convert("RGB")
    image_array = np.array(rgb_image)

    results = reader.readtext(
        image_array,
        detail=1,
        paragraph=False,
    )

    detected_items = []

    for (
        bounding_box,
        detected_text,
        confidence,
    ) in results:
        cleaned_text = detected_text.strip()

        if not cleaned_text:
            continue

        if confidence < 0.25:
            continue

        left = min(
            point[0]
            for point in bounding_box
        )

        top = min(
            point[1]
            for point in bounding_box
        )

        bottom = max(
            point[1]
            for point in bounding_box
        )

        center_y = (
            top + bottom
        ) / 2

        item_height = max(
            bottom - top,
            1,
        )

        detected_items.append(
            {
                "text": cleaned_text,
                "x": left,
                "y": center_y,
                "height": item_height,
            }
        )

    detected_items.sort(
        key=lambda item: (
            item["y"],
            item["x"],
        )
    )

    rows = []

    for item in detected_items:
        matching_row = None

        for row in rows:
            tolerance = max(
                12,
                item["height"] * 0.65,
                row["height"] * 0.65,
            )

            if abs(
                item["y"] - row["y"]
            ) <= tolerance:
                matching_row = row
                break

        if matching_row is None:
            rows.append(
                {
                    "y": item["y"],
                    "height": item["height"],
                    "items": [item],
                }
            )

        else:
            matching_row["items"].append(
                item
            )

            item_count = len(
                matching_row["items"]
            )

            matching_row["y"] = (
                matching_row["y"]
                * (item_count - 1)
                + item["y"]
            ) / item_count

            matching_row["height"] = max(
                matching_row["height"],
                item["height"],
            )

    rows.sort(
        key=lambda row: row["y"]
    )

    readable_lines = []

    for row in rows:
        row["items"].sort(
            key=lambda item: item["x"]
        )

        line = " ".join(
            item["text"]
            for item in row["items"]
        ).strip()

        if line:
            readable_lines.append(
                line
            )

    return clean_extracted_text(
        "\n".join(readable_lines)
    )


def extract_text_from_image(
    file_bytes: bytes,
) -> str:
    try:
        image = Image.open(
            BytesIO(file_bytes)
        )

        image.verify()

        image = Image.open(
            BytesIO(file_bytes)
        )

        return run_ocr_on_image(
            image
        )

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=(
                "The uploaded image could not be read. "
                "Please upload a clear PNG, JPG, or JPEG."
            ),
        ) from error


# =========================================================
# PDF extraction
# =========================================================

def extract_text_from_pdf(
    file_bytes: bytes,
) -> tuple[str, int, str]:
    try:
        document = pymupdf.open(
            stream=file_bytes,
            filetype="pdf",
        )

    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=(
                "The PDF could not be opened. It may be "
                "damaged or password protected."
            ),
        ) from error

    extracted_pages = []
    used_pdf_text = False
    used_ocr = False

    try:
        if document.needs_pass:
            raise HTTPException(
                status_code=400,
                detail=(
                    "Password-protected PDF reports are "
                    "not supported."
                ),
            )

        if document.page_count > MAX_PDF_PAGES:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"PDF reports may contain a maximum "
                    f"of {MAX_PDF_PAGES} pages."
                ),
            )

        for page in document:
            page_text = page.get_text(
                "text",
                sort=True,
            ).strip()

            if len(page_text) >= 30:
                used_pdf_text = True

                cleaned_page_text = (
                    clean_extracted_text(
                        page_text
                    )
                )

            else:
                used_ocr = True

                matrix = pymupdf.Matrix(
                    2,
                    2,
                )

                pixmap = page.get_pixmap(
                    matrix=matrix,
                    alpha=False,
                )

                image = Image.frombytes(
                    "RGB",
                    (
                        pixmap.width,
                        pixmap.height,
                    ),
                    pixmap.samples,
                )

                cleaned_page_text = (
                    run_ocr_on_image(
                        image
                    )
                )

            if cleaned_page_text:
                extracted_pages.append(
                    cleaned_page_text
                )

        if used_pdf_text and used_ocr:
            extraction_method = (
                "PDF text extraction and OCR"
            )

        elif used_ocr:
            extraction_method = "PDF OCR"

        else:
            extraction_method = (
                "PDF text extraction"
            )

        return (
            "\n".join(extracted_pages),
            document.page_count,
            extraction_method,
        )

    finally:
        document.close()


# =========================================================
# Patient information
# =========================================================

def extract_patient_information(
    text: str,
) -> dict:
    patient_information = {}

    name_match = re.search(
        r"Name:\s*(.+?)(?=\s+DOB:)",
        text,
        re.IGNORECASE,
    )

    dob_match = re.search(
        r"DOB:\s*(\d{1,2}/\d{1,2}/\d{2,4})",
        text,
        re.IGNORECASE,
    )

    age_sex_match = re.search(
        r"Age\s*/\s*Sex:\s*"
        r"(\d+)\s*/\s*([A-Za-z]+)",
        text,
        re.IGNORECASE,
    )

    collection_match = re.search(
        r"Coll:\s*"
        r"(\d{1,2}/\d{1,2}/\d{2,4})",
        text,
        re.IGNORECASE,
    )

    if name_match:
        patient_information["name"] = (
            " ".join(
                name_match.group(1).split()
            )
        )

    if dob_match:
        patient_information["date_of_birth"] = (
            dob_match.group(1)
        )

    if age_sex_match:
        patient_information["age"] = (
            age_sex_match.group(1)
        )

        patient_information["sex"] = (
            age_sex_match.group(2).upper()
        )

    if collection_match:
        patient_information["collection_date"] = (
            collection_match.group(1)
        )

    return patient_information


# =========================================================
# Report type
# =========================================================

def detect_report_type(
    text: str,
) -> str:
    report_patterns = {
        "Comprehensive Metabolic Panel": [
            r"\bCOMP MET PANEL\b",
            r"\bCOMPREHENSIVE METABOLIC PANEL\b",
            r"\bMETABOLIC PANEL\b",
            r"\bCMP\b",
        ],
        "Complete Blood Count": [
            r"\bCOMPLETE BLOOD COUNT\b",
            r"\bCBC\b",
        ],
        "Lipid Panel": [
            r"\bLIPID PANEL\b",
        ],
        "Thyroid Panel": [
            r"\bTHYROID PANEL\b",
            r"\bTSH\b",
        ],
        "Liver Function Test": [
            r"\bLIVER FUNCTION\b",
        ],
    }

    for (
        report_type,
        patterns,
    ) in report_patterns.items():
        for pattern in patterns:
            if re.search(
                pattern,
                text,
                re.IGNORECASE,
            ):
                return report_type

    return "Laboratory Report"


# =========================================================
# Laboratory test detection
# =========================================================

def detect_lab_tests(
    text: str,
) -> list[str]:
    test_patterns = {
        "Sodium": r"\bSODIUM\b",
        "Potassium": r"\bPOTASSIUM\b",
        "Chloride": r"\bCHLORIDE\b",
        "CO2": r"\bCO2\b",
        "Anion Gap": r"\bANION\s+GAP\b",
        "Osmolality": r"\bOSMOLALITY\b",
        "Creatinine": r"\bCREATININE\b",
        "BUN": r"\bBUN\b",
        "BUN/Creatinine Ratio": (
            r"\bBUN\s*/\s*CR\b"
        ),
        "Glucose": r"\bGLUCOSE\b",
        "Calcium": r"\bCALCIUM\b",
        "Total Protein": (
            r"\bTOTAL\s+PROTEIN\b"
        ),
        "Albumin": r"\bALBUMIN\b",
        "Globulin": r"\bGLOBULIN\b",
        "Bilirubin": r"\bBILIRUBIN\b",
        "ALT": r"\bALT\b",
        "AST": r"\bAST\b",
        "Alkaline Phosphatase": (
            r"\bALK(?:ALINE)?\s+"
            r"PHOS(?:PHATASE)?\b"
        ),
        "GFR": r"\bGFR\b",
    }

    detected_tests = []

    for (
        test_name,
        pattern,
    ) in test_patterns.items():
        if re.search(
            pattern,
            text,
            re.IGNORECASE,
        ):
            detected_tests.append(
                test_name
            )

    return detected_tests


# =========================================================
# Laboratory value extraction
# =========================================================

def extract_reliable_lab_values(
    text: str,
) -> list[dict]:
    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    extracted_values = []
    added_tests = set()

    def add_result(
        result: dict,
    ) -> None:
        test_name = result["test"]

        if test_name not in added_tests:
            extracted_values.append(
                result
            )

            added_tests.add(
                test_name
            )

    for original_line in lines:
        normalized_line = re.sub(
            r"(?<=\d)\s*\.\s*(?=\d)",
            ".",
            original_line,
        )

        normalized_line = " ".join(
            normalized_line.split()
        )

        sodium_match = re.search(
            r"\bSODIUM\s+"
            r"(?P<value>\d+(?:\.\d+)?)\s+"
            r"(?P<minimum>\d+(?:\.\d+)?)"
            r"\s*-\s*"
            r"(?P<maximum>\d+(?:\.\d+)?)\s*"
            r"(?P<unit>mmol\s*/\s*L)\b",
            normalized_line,
            re.IGNORECASE,
        )

        if sodium_match:
            minimum = sodium_match.group(
                "minimum"
            )

            maximum = sodium_match.group(
                "maximum"
            )

            add_result(
                {
                    "test": "Sodium",
                    "value": sodium_match.group(
                        "value"
                    ),
                    "unit": "mmol/L",
                    "reference_range": (
                        f"{minimum}-{maximum} mmol/L"
                    ),
                    "note": (
                        "The value and printed reference "
                        "range were matched on the same OCR row."
                    ),
                }
            )

        potassium_match = re.search(
            r"\bPOTASSIUM\s+"
            r"(?P<value>\d+(?:\.\d+)?)"
            r".*?\bmmol\s*/\s*L\b",
            normalized_line,
            re.IGNORECASE,
        )

        if potassium_match:
            add_result(
                {
                    "test": "Potassium",
                    "value": (
                        potassium_match.group(
                            "value"
                        )
                    ),
                    "unit": "mmol/L",
                    "reference_range": "",
                    "note": (
                        "The value was matched on the "
                        "Potassium row. The reference range "
                        "was not displayed because OCR did "
                        "not read it reliably."
                    ),
                }
            )

        chloride_match = re.search(
            r"\bCHLORIDE\s+"
            r"(?P<value>\d+(?:\.\d+)?)\s+"
            r"(?P<minimum>\d+(?:\.\d+)?)"
            r"\s*-\s*"
            r"(?P<maximum>\d+(?:\.\d+)?)\s*"
            r"(?P<unit>mmol\s*/\s*L)\b",
            normalized_line,
            re.IGNORECASE,
        )

        if chloride_match:
            minimum = chloride_match.group(
                "minimum"
            )

            maximum = chloride_match.group(
                "maximum"
            )

            add_result(
                {
                    "test": "Chloride",
                    "value": (
                        chloride_match.group(
                            "value"
                        )
                    ),
                    "unit": "mmol/L",
                    "reference_range": (
                        f"{minimum}-{maximum} mmol/L"
                    ),
                    "note": (
                        "The value and printed reference "
                        "range were matched on the same OCR row."
                    ),
                }
            )

    return extracted_values


# =========================================================
# Report response
# =========================================================

def build_report_response(
    filename: str,
    extracted_text: str,
    page_count: int,
    extraction_method: str,
) -> dict:
    if not extracted_text.strip():
        return {
            "filename": filename,
            "page_count": page_count,
            "status": "no_text_found",
            "extraction_method": (
                extraction_method
            ),
            "summary": (
                "Medi could not detect readable "
                "information in this report."
            ),
            "patient_info": {},
            "detected_tests": [],
            "parsed_results": [],
            "findings": [
                (
                    "No readable report information "
                    "was detected."
                )
            ],
            "text_preview": "",
            "recommendation": (
                "Upload a clearer image or PDF with "
                "the complete report visible."
            ),
        }

    patient_information = (
        extract_patient_information(
            extracted_text
        )
    )

    report_type = detect_report_type(
        extracted_text
    )

    detected_tests = detect_lab_tests(
        extracted_text
    )

    parsed_results = (
        extract_reliable_lab_values(
            extracted_text
        )
    )

    detected_count = len(
        detected_tests
    )

    parsed_count = len(
        parsed_results
    )

    test_word = (
        "test"
        if detected_count == 1
        else "tests"
    )

    value_word = (
        "value"
        if parsed_count == 1
        else "values"
    )

    findings = [
        f"Report type: {report_type}",
        (
            f"{detected_count} laboratory "
            f"{test_word} were detected."
        ),
    ]

    if parsed_count > 0:
        findings.append(
            f"{parsed_count} laboratory "
            f"{value_word} were matched reliably."
        )

    else:
        findings.append(
            "No laboratory values were matched "
            "reliably enough to display."
        )

    summary = (
        f"Medi identified this document as a "
        f"{report_type}. It detected "
        f"{detected_count} common laboratory "
        f"{test_word}. {parsed_count} "
        f"{value_word} matched reliably. "
        f"Only clearly recognized report "
        f"information is displayed."
    )

    return {
        "filename": filename,
        "page_count": page_count,
        "status": "completed",
        "extraction_method": (
            extraction_method
        ),
        "summary": summary,
        "patient_info": (
            patient_information
        ),
        "detected_tests": detected_tests,
        "parsed_results": parsed_results,
        "findings": findings,
        "text_preview": "",
        "recommendation": (
            "Check all extracted information against "
            "the original report. A qualified healthcare "
            "professional should interpret the test "
            "values and reference ranges."
        ),
    }


# =========================================================
# Medical report endpoint
# =========================================================

@app.post("/analyze-report")
async def analyze_report(
    file: UploadFile = File(...),
):
    filename = (
        file.filename
        or "medical-report"
    )

    extension = Path(
        filename
    ).suffix.lower()

    content_type = (
        file.content_type
        or ""
    ).lower()

    file_bytes = await file.read()
    await file.close()

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty.",
        )

    if len(file_bytes) > MAX_REPORT_SIZE:
        raise HTTPException(
            status_code=413,
            detail=(
                "The report must be smaller "
                "than 10 MB."
            ),
        )

    is_pdf = (
        content_type == "application/pdf"
        or extension == ".pdf"
    )

    is_image = (
        content_type in ALLOWED_IMAGE_TYPES
        or extension in ALLOWED_IMAGE_EXTENSIONS
    )

    if is_pdf:
        (
            extracted_text,
            page_count,
            extraction_method,
        ) = extract_text_from_pdf(
            file_bytes
        )

    elif is_image:
        extracted_text = (
            extract_text_from_image(
                file_bytes
            )
        )

        page_count = 1
        extraction_method = "Image OCR"

    else:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported file type. Upload "
                "a PDF, PNG, JPG, or JPEG report."
            ),
        )

    return build_report_response(
        filename=filename,
        extracted_text=extracted_text,
        page_count=page_count,
        extraction_method=extraction_method,
    )

# =========================================================
# Scheduled medicine SMS reminders
# =========================================================

COLOMBO_TIMEZONE = ZoneInfo("Asia/Colombo")

medicine_sms_timers: dict[str, Timer] = {}
medicine_sms_lock = Lock()


def send_scheduled_medicine_sms(
    reminder_id: str,
    phone_number: str,
):
    """Send one generic medicine reminder SMS."""

    try:
        account_sid = os.getenv(
            "TWILIO_ACCOUNT_SID",
            "",
        ).strip()

        auth_token = os.getenv(
            "TWILIO_AUTH_TOKEN",
            "",
        ).strip()

        from_number = os.getenv(
            "TWILIO_FROM_NUMBER",
            "",
        ).strip()

        if not account_sid or not auth_token:
            print(
                "Medicine SMS failed: "
                "Twilio credentials are missing."
            )
            return

        if not re.fullmatch(
            r"\+[1-9]\d{7,14}",
            from_number,
        ):
            print(
                "Medicine SMS failed: "
                "TWILIO_FROM_NUMBER is invalid."
            )
            return

        client = Client(
            account_sid,
            auth_token,
        )

        message = client.messages.create(
            body=(
                "MediGenie reminder: It is time for "
                "your scheduled medicine. Follow the "
                "instructions provided by your doctor "
                "or pharmacist."
            ),
            from_=from_number,
            to=phone_number,
        )

        print(
            "Medicine reminder SMS sent successfully. "
            f"Message SID: {message.sid}"
        )

    except TwilioRestException as error:
        print(
            "Twilio medicine reminder error: "
            f"{error.code} - {error.msg}"
        )

    except Exception as error:
        print(
            "Medicine reminder SMS error: "
            f"{type(error).__name__} - {error}"
        )

    finally:
        with medicine_sms_lock:
            medicine_sms_timers.pop(
                reminder_id,
                None,
            )


@app.post("/schedule-medicine-sms")
def schedule_medicine_sms(
    request: MedicineSMSRequest,
):
    """Schedule one local in-memory medicine reminder."""

    phone_number = request.phone_number.replace(
        " ",
        "",
    ).strip()

    if not re.fullmatch(
        r"\+[1-9]\d{7,14}",
        phone_number,
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "Enter a valid phone number with "
                "the country code."
            ),
        )

    account_sid = os.getenv(
        "TWILIO_ACCOUNT_SID",
        "",
    ).strip()

    auth_token = os.getenv(
        "TWILIO_AUTH_TOKEN",
        "",
    ).strip()

    from_number = os.getenv(
        "TWILIO_FROM_NUMBER",
        "",
    ).strip()

    if not account_sid or not auth_token:
        raise HTTPException(
            status_code=500,
            detail="Twilio credentials are missing.",
        )

    if not re.fullmatch(
        r"\+[1-9]\d{7,14}",
        from_number,
    ):
        raise HTTPException(
            status_code=500,
            detail="TWILIO_FROM_NUMBER is invalid.",
        )

    try:
        reminder_datetime_text = (
            request.reminder_datetime.replace(
                "Z",
                "+00:00",
            )
        )

        reminder_datetime = datetime.fromisoformat(
            reminder_datetime_text
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=(
                "The reminder date and time are invalid."
            ),
        ) from error

    if reminder_datetime.tzinfo is None:
        reminder_datetime = reminder_datetime.replace(
            tzinfo=COLOMBO_TIMEZONE
        )

    reminder_datetime = reminder_datetime.astimezone(
        COLOMBO_TIMEZONE
    )

    current_datetime = datetime.now(
        COLOMBO_TIMEZONE
    )

    delay_seconds = (
        reminder_datetime - current_datetime
    ).total_seconds()

    if delay_seconds < 10:
        raise HTTPException(
            status_code=400,
            detail=(
                "Select a reminder time at least "
                "10 seconds in the future."
            ),
        )

    reminder_id = uuid4().hex

    reminder_timer = Timer(
        delay_seconds,
        send_scheduled_medicine_sms,
        args=(
            reminder_id,
            phone_number,
        ),
    )

    reminder_timer.daemon = True

    with medicine_sms_lock:
        medicine_sms_timers[
            reminder_id
        ] = reminder_timer

    reminder_timer.start()

    return {
        "success": True,
        "message": (
            "Medicine reminder SMS scheduled."
        ),
        "reminder_id": reminder_id,
        "scheduled_for": (
            reminder_datetime.isoformat()
        ),
    }


@app.delete(
    "/cancel-medicine-sms/{reminder_id}"
)
def cancel_medicine_sms(
    reminder_id: str,
):
    """Cancel a medicine reminder that has not fired yet."""

    with medicine_sms_lock:
        reminder_timer = medicine_sms_timers.pop(
            reminder_id,
            None,
        )

    if reminder_timer is None:
        raise HTTPException(
            status_code=404,
            detail=(
                "The scheduled reminder was not found "
                "or has already been sent."
            ),
        )

    reminder_timer.cancel()

    return {
        "success": True,
        "message": (
            "Medicine reminder SMS cancelled."
        ),
    }
