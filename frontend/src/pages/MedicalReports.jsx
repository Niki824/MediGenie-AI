import { useEffect, useRef, useState } from "react";
import "./MedicalReports.css";

function MedicalReports() {
  const fileInputRef = useRef(null);
  const analysisCardRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");

  const maximumSize = 10 * 1024 * 1024;

  const allowedTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
  ];

  const allowedExtensions = [".pdf", ".png", ".jpg", ".jpeg"];

  useEffect(() => {
    if (analysis && analysisCardRef.current) {
      analysisCardRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [analysis]);

  const getFileExtension = (filename) => {
    const lastDotPosition = filename.lastIndexOf(".");

    if (lastDotPosition === -1) {
      return "";
    }

    return filename.slice(lastDotPosition).toLowerCase();
  };

  const clearFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const selectFile = (file) => {
    setError("");
    setAnalysis(null);

    if (!file) {
      return;
    }

    const extension = getFileExtension(file.name);

    const validType =
      allowedTypes.includes(file.type) ||
      allowedExtensions.includes(extension);

    if (!validType) {
      setSelectedFile(null);
      clearFileInput();
      setError("Please choose a PDF, PNG, JPG, or JPEG file.");
      return;
    }

    if (file.size > maximumSize) {
      setSelectedFile(null);
      clearFileInput();
      setError("The file must be smaller than 10 MB.");
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (event) => {
    selectFile(event.target.files?.[0]);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragActive(false);

    selectFile(event.dataTransfer.files?.[0]);
  };

  const analyzeReport = async () => {
    if (!selectedFile) {
      setError("Please choose a medical report first.");
      return;
    }

    setLoading(true);
    setError("");
    setAnalysis(null);

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/analyze-report",
        {
          method: "POST",
          body: formData,
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          "The backend returned an invalid response."
        );
      }

      if (!response.ok) {
        throw new Error(
          data.detail || "The report could not be analyzed."
        );
      }

      const normalizedAnalysis = {
        filename: data.filename || selectedFile.name,

        page_count:
          typeof data.page_count === "number"
            ? data.page_count
            : 1,

        word_count:
          typeof data.word_count === "number"
            ? data.word_count
            : 0,

        status: data.status || "completed",

        extraction_method:
          data.extraction_method || "Text extraction",

        summary:
          data.summary ||
          "The report was processed successfully.",

        patient_info:
          data.patient_info &&
          typeof data.patient_info === "object"
            ? data.patient_info
            : {},

        detected_tests: Array.isArray(data.detected_tests)
          ? data.detected_tests
          : [],

        parsed_results: Array.isArray(data.parsed_results)
          ? data.parsed_results
          : [],

        findings: Array.isArray(data.findings)
          ? data.findings
          : [],

        recommendation:
          data.recommendation ||
          "Review the extracted information with a qualified healthcare professional.",
      };

      console.log(
        "Report analysis response:",
        normalizedAnalysis
      );

      setAnalysis(normalizedAnalysis);
    } catch (requestError) {
      console.error(
        "Report analysis error:",
        requestError
      );

      setError(
        requestError.message ||
          "Could not connect to the report analyzer. Make sure the FastAPI backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setAnalysis(null);
    setError("");
    clearFileInput();
  };

  return (
    <div className="reports-page">
      <div className="reports-container">
        <div className="reports-card">
          <span className="reports-tag">
            MEDICAL REPORT AI
          </span>

          <h1>Upload Medical Report</h1>

          <p>
            Upload a PDF or image report. Medi will extract
            readable information and organize it into a simple
            educational summary.
          </p>

          <div
            className={`upload-box ${
              dragActive ? "drag-active" : ""
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg"
              onChange={handleFileChange}
              hidden
            />

            <div className="upload-icon">📄</div>

            <h3>Drag and drop your report here</h3>

            <p>
              Supported formats: PDF, PNG, JPG and JPEG
            </p>

            <button
              type="button"
              onClick={() =>
                fileInputRef.current?.click()
              }
              disabled={loading}
            >
              Choose File
            </button>
          </div>

          {selectedFile && (
            <div className="selected-file">
              <div>
                <strong>
                  📎 {selectedFile.name}
                </strong>

                <span>
                  {(
                    selectedFile.size /
                    1024 /
                    1024
                  ).toFixed(2)}{" "}
                  MB
                </span>
              </div>

              <button
                type="button"
                onClick={removeFile}
                disabled={loading}
              >
                Remove
              </button>
            </div>
          )}

          {error && (
            <p
              className="report-error"
              role="alert"
            >
              {error}
            </p>
          )}

          <button
            className="analyze-report-btn"
            type="button"
            onClick={analyzeReport}
            disabled={!selectedFile || loading}
          >
            {loading
              ? "🤖 Medi is analyzing the report..."
              : "Analyze Report"}
          </button>
        </div>

        {analysis && (
          <div
            className="analysis-card"
            ref={analysisCardRef}
            aria-live="polite"
          >
            <span className="analysis-tag">
              MEDI ANALYSIS
            </span>

            <h2>Report Summary</h2>

            <div className="analysis-section">
              <h3>Uploaded file</h3>

              <p>{analysis.filename}</p>

              <p>
                {analysis.page_count}{" "}
                {analysis.page_count === 1
                  ? "page/image"
                  : "pages"}
              </p>

              <p>
                Method: {analysis.extraction_method}
              </p>

              {analysis.word_count > 0 && (
                <p>
                  Words extracted:{" "}
                  {analysis.word_count}
                </p>
              )}
            </div>

            <div className="analysis-section">
              <h3>Summary</h3>

              <p>{analysis.summary}</p>
            </div>

            {Object.keys(analysis.patient_info)
              .length > 0 && (
              <div className="analysis-section">
                <h3>
                  Patient and report information
                </h3>

                <div className="patient-info-grid">
                  {analysis.patient_info.name && (
                    <div>
                      <span>Name</span>

                      <strong>
                        {analysis.patient_info.name}
                      </strong>
                    </div>
                  )}

                  {analysis.patient_info
                    .date_of_birth && (
                    <div>
                      <span>Date of birth</span>

                      <strong>
                        {
                          analysis.patient_info
                            .date_of_birth
                        }
                      </strong>
                    </div>
                  )}

                  {analysis.patient_info.age && (
                    <div>
                      <span>Age</span>

                      <strong>
                        {analysis.patient_info.age}
                      </strong>
                    </div>
                  )}

                  {analysis.patient_info.sex && (
                    <div>
                      <span>Sex</span>

                      <strong>
                        {analysis.patient_info.sex}
                      </strong>
                    </div>
                  )}

                  {analysis.patient_info
                    .collection_date && (
                    <div>
                      <span>Collection date</span>

                      <strong>
                        {
                          analysis.patient_info
                            .collection_date
                        }
                      </strong>
                    </div>
                  )}
                </div>
              </div>
            )}

            {analysis.detected_tests.length > 0 && (
              <div className="analysis-section">
                <h3>
                  Detected laboratory tests
                </h3>

                <div className="detected-tests">
                  {analysis.detected_tests.map(
                    (test) => (
                      <span key={test}>
                        {test}
                      </span>
                    )
                  )}
                </div>
              </div>
            )}

            {analysis.parsed_results.length > 0 && (
              <div className="analysis-section">
                <h3>Extracted lab values</h3>

                <div className="lab-values-grid">
                  {analysis.parsed_results.map(
                    (result, index) => (
                      <div
                        className="lab-value-card"
                        key={`${result.test}-${index}`}
                      >
                        <span>
                          {result.test}
                        </span>

                        <strong>
                          {result.value}{" "}
                          {result.unit}
                        </strong>

                        {result.reference_range && (
                          <p>
                            Reference range:{" "}
                            {
                              result.reference_range
                            }
                          </p>
                        )}

                        {result.note && (
                          <small>
                            {result.note}
                          </small>
                        )}
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

            <div className="analysis-section">
              <h3>Report details</h3>

              <div className="findings-list">
                {analysis.findings.length > 0 ? (
                  analysis.findings.map(
                    (finding, index) => (
                      <div
                        className="finding-item"
                        key={`${finding}-${index}`}
                      >
                        <span>✓</span>
                        <p>{finding}</p>
                      </div>
                    )
                  )
                ) : (
                  <div className="finding-item">
                    <span>✓</span>

                    <p>
                      The report was processed
                      successfully.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="recommendation-box">
              <h3>💡 Recommendation</h3>

              <p>{analysis.recommendation}</p>
            </div>

            <p className="medical-disclaimer">
              This feature extracts and organizes
              report text for educational purposes.
              OCR may contain mistakes. It does not
              diagnose medical conditions or replace
              advice from a qualified healthcare
              professional.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default MedicalReports;