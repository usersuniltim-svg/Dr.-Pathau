# Dr Pathau

**A digital health app for patients in Nepal: consultations, health records, medicines and reminders in one place.**

Built by Sunil Timilsina, MBBS, an emergency physician at Tribhuvan University Teaching Hospital, Kathmandu.

> **Status:** early prototype for demonstration and feedback. It is not clinically validated and is not yet used in patient care.

<!-- Add 3–4 screenshots here, for example:
![Home](docs/screenshots/home.png) ![Health records](docs/screenshots/records.png) ![Consult](docs/screenshots/consult.png)
-->

---

## Why I built it

In Nepal, most of a patient's medical history lives on paper: prescriptions, lab reports and X-ray reports that are easily lost and rarely travel with the patient to the next doctor or the emergency department. Dr Pathau is a first step towards giving patients a single place to keep their health information, see a doctor, and manage their medicines.

## Main features

### Health records
- Keep lab reports, prescriptions, radiology reports and visit notes in one place, filtered by type.
- **Smart Scanner:** photograph a paper report, and AI extracts the title, date and category to create a digital record.

### Consult a doctor
- Choose a specialty, or describe symptoms to an AI assistant that suggests the right specialty.
- **Tele Doctor:** join a queue for a video or audio consultation.
- **Home Visit:** request the nearest available doctor to visit at home.

### Pharmacy
- Search and order medicines.
- **Prescription Scanner:** upload a handwritten prescription, and AI reads it and lists the medicines and doses.

### Reminders
- Medication tracker with doses and times, daily health habits, and a calendar of personal and health events.

### Home nursing
- Book a nurse at home, for example for elderly or sick family members, and choose the service and duration.

### Profile
- Personal details, emergency contact, and health data synced to the cloud after sign-in.

## Where I want to take it

My goal is to grow the health records part into an **electronic medical record (EMR) suited to emergency care in Nepal**: quick structured triage (vital signs and triage colour), the treating doctor's note, and records that can follow the patient between hospitals. I would welcome advice from clinicians and developers who have built EMR systems.

## Built with

React 19 + TypeScript, Vite, Tailwind CSS, React Router, Zustand, Firebase (sign-in and data sync), and the Google Gemini API for the document and prescription scanners.

## Run it locally

**You need:** Node.js and a Gemini API key.

1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` to your own key.
3. Start the app:
   `npm run dev`
4. Open http://localhost:3000

Never commit your `.env.local` file or API keys to GitHub.

## Privacy note

This prototype is for demonstration only. Please do not enter real patient information.

## Contact

Sunil Timilsina, MBBS · Kathmandu, Nepal · user.suniltim@gmail.com
