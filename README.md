# MediGenie AI

<div align="center">

**A 3D voice-enabled healthcare assistance platform built with React and FastAPI**

MediGenie AI brings educational health guidance, OCR-based medical report organization, rule-based risk estimation, appointment tools, medicine reminders, and SMS notifications into one unified interface.

</div>

---

## Overview

MediGenie AI is a full-stack healthcare assistance project centred around **Medi**, an interactive 3D virtual companion.

The application provides a polished landing page, demonstration authentication, a personalized dashboard, voice interaction, report analysis, appointment management, medicine reminders, and optional SMS notifications.

> **Important:** MediGenie AI is an educational and portfolio project. It does not diagnose medical conditions and must not replace advice from a qualified healthcare professional.

---

## Key Features

### 3D Medi Assistant

- Interactive 3D robot rendered in the browser
- Idle, listening, thinking, and speaking states
- Voice welcome after login or registration
- Manual voice interaction through the **Talk to Medi** button
- Speech recognition and text-to-speech support

### AI Health Chat

- Accepts general symptom descriptions and health questions
- Returns educational guidance through the FastAPI backend
- Displays a medical disclaimer with each response
- Supports voice input from the dashboard

### Rule-Based Risk Estimation

- Uses user-entered health information to calculate a simple risk score
- Displays low, medium, or high risk
- Clearly identifies the method as rule-based
- Does not claim to be a trained clinical prediction model

### Medical Report Analyzer

- Accepts PDF, PNG, JPG, and JPEG files
- Extracts readable text using PyMuPDF and EasyOCR
- Organizes patient information and detected laboratory values
- Generates a simple educational summary
- Includes OCR and medical-use disclaimers

### Doctor Finder

- Searchable demonstration doctor directory
- Filter by specialty or location
- Uses fictitious profiles for project demonstration

### Appointment Management

- Create and view demonstration appointments
- Select a future date and time
- Optional appointment confirmation SMS using Twilio
- Phone numbers are not saved in browser storage

### Medicine Reminders

- Create and delete medicine reminders
- Add dosage or instructions
- Schedule an optional SMS at the chosen time
- Uses a local backend timer for demonstration

---

## Technology Stack

### Frontend

- React
- Vite
- React Router
- JavaScript
- CSS
- Three.js
- React Three Fiber
- React Three Drei
- Web Speech API

### Backend

- Python
- FastAPI
- Uvicorn
- PyMuPDF
- EasyOCR
- Pillow
- NumPy
- Twilio
- python-dotenv

### Browser Storage

- `localStorage` for demonstration user and reminder data
- `sessionStorage` for the one-time Medi welcome message

---

## Application Pages

| Route | Purpose |
|---|---|
| `/` | Landing page with the 3D Medi assistant |
| `/login` | Demonstration login |
| `/register` | Demonstration account registration |
| `/dashboard` | Main dashboard and voice-enabled Medi |
| `/chat` | Educational AI health chat |
| `/risk-prediction` | Rule-based health risk estimation |
| `/medical-reports` | OCR-based report analysis |
| `/find-doctors` | Demonstration doctor directory |
| `/appointments` | Appointment management and optional SMS |
| `/medicine-reminder` | Medicine reminders and scheduled SMS |

---

## Project Structure

```text
MediGenie-AI/
├── backend/
│   ├── main.py
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   └── models/
│   │       └── medi.glb
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

Your local folders may differ slightly. Run the backend from the folder containing `main.py` and the frontend from the folder containing `package.json`.

---

## Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/Niki824/MediGenie-AI.git
cd MediGenie-AI
```

### 2. Start the backend

Open a terminal in the backend folder:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install the required packages:

```bash
pip install fastapi "uvicorn[standard]" python-multipart python-dotenv twilio easyocr numpy pymupdf pillow
```

Start FastAPI:

```bash
uvicorn main:app --reload
```

The backend will run at:

```text
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Configure environment variables

Create a `.env` file in the backend folder:

```env
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_FROM_NUMBER=your_twilio_phone_number
```

Never commit the real `.env` file to GitHub.

A safe `.env.example` file can contain:

```env
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```

### 4. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

---

## Production Build

Run this command inside the frontend folder:

```bash
npm run build
```

A successful build creates:

```text
frontend/dist
```

The current project build completes successfully. Vite may display a large JavaScript chunk warning because the project includes 3D rendering libraries and the Medi model. This is a warning rather than a build failure.

---

## Backend Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Backend status |
| `POST` | `/symptom-check` | Educational symptom guidance |
| `POST` | `/predict-risk` | Rule-based health risk estimate |
| `POST` | `/analyze-report` | PDF or image report analysis |
| `POST` | `/send-appointment-sms` | Appointment SMS |
| `POST` | `/schedule-medicine-sms` | Schedule medicine reminder SMS |
| `DELETE` | `/cancel-medicine-sms/{reminder_id}` | Cancel a scheduled reminder |

---

## Security and Privacy Notes

- Authentication is for demonstration only.
- Passwords are not stored by the current frontend implementation.
- The application does not currently use a production user database.
- Twilio credentials must remain inside `.env`.
- Phone numbers should never be hard-coded or committed.
- Medical report OCR may contain extraction errors.
- Do not upload real confidential medical records to a public deployment.
- Use HTTPS, secure authentication, encrypted storage, and access controls before any real-world use.

Recommended root `.gitignore` entries:

```gitignore
.env
.env.*
!.env.example

node_modules/
dist/
dist-ssr/

__pycache__/
*.py[cod]
venv/
.venv/

*.log
```

---

## Current Limitations

- Authentication is demonstration-only.
- Risk estimation is rule-based and not a trained medical model.
- Doctor profiles and bookings are demonstrations.
- The medicine SMS scheduler uses an in-memory Python timer.
- Scheduled reminders are lost if the backend restarts.
- The backend and computer must remain running until a scheduled SMS is sent.
- OCR accuracy depends on image clarity and report layout.
- The application is not intended for emergencies or clinical decision-making.

---

## Future Improvements

- Firebase, Supabase, or PostgreSQL user authentication
- Secure password hashing and account verification
- Persistent cloud-based reminder scheduling
- Real appointment provider integration
- User health history and report dashboard
- Sinhala and Tamil language support
- Improved accessibility and mobile optimization
- Lazy loading and code splitting for 3D resources
- Secure production deployment with HTTPS
- Expanded report extraction and validation
- Clinician-reviewed health content

---

## Demo

## Demo Video

[![Watch the MediGenie AI Demo](docs/screenshots/landing-page.png)](https://drive.google.com/file/d/1ewUocCk9GgmazrKkHQ8Y1zCjzo2DuH-3/view?usp=drive_link)

▶️ **[Watch the full step-by-step MediGenie AI demo](https://drive.google.com/file/d/1ewUocCk9GgmazrKkHQ8Y1zCjzo2DuH-3/view?usp=drive_link)**

The demonstration includes:

1. Landing page and interactive 3D Medi
2. Demonstration registration and login
3. Voice-enabled dashboard
4. Educational AI health chat
5. Rule-based health risk estimation
6. OCR-based medical report analysis
7. Demonstration doctor finder and appointments
8. Medicine reminders and optional SMS
---

## Screenshots

### Landing Page

![MediGenie AI landing page](docs/screenshots/landing-page.png)

### Voice-Enabled Dashboard

![MediGenie AI dashboard](docs/screenshots/dashboard.png)

### AI Health Chat

![AI Health Chat](docs/screenshots/ai-health-chat.png)

### Rule-Based Risk Estimation

![Risk prediction result](docs/screenshots/risk-prediction-result.png)

### Medical Report Analyzer

![Medical report analysis result](docs/screenshots/medical-report-result.png)

### Doctor Finder

![Doctor directory](docs/screenshots/find-doctors.png)

### Appointment Management

![Appointment management](docs/screenshots/appointments.png)

### Medicine Reminders

![Medicine reminder](docs/screenshots/medicine-reminder.png)

## Educational Disclaimer

MediGenie AI provides educational information only. It is not a medical device, diagnostic system, emergency service, or substitute for consultation with a doctor, pharmacist, or other qualified healthcare professional.

For urgent or serious symptoms, contact local emergency services or a qualified healthcare professional.

---

## Author

**Nikini Edirisinghe**

- GitHub: [Niki824](https://github.com/Niki824)
- LinkedIn: [Nikini Edirisinghe](https://www.linkedin.com/in/nikini-edirisinghe-307491359)
- Portfolio: [nikini-portfolio.vercel.app](https://nikini-portfolio.vercel.app)

---

## License

This project is currently shared for educational and portfolio purposes.

<div align="center">

**Built with React, FastAPI, Three.js, OCR, and Twilio**

</div>