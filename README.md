# MediBook — Doctor Appointment Booking System

A beginner-friendly full-stack project using **HTML, CSS, JavaScript, Node.js, Express and SQLite**.

## Features
- Responsive doctor directory with specialty/name search
- Patient registration and login (passwords hashed with bcrypt)
- Book an appointment with date, time and reason
- Prevents duplicate doctor/date/time bookings
- Patient appointment history and cancellation
- SQLite database is created and sample doctors are seeded automatically

## Requirements
- Node.js 18 or newer (npm is included)
- Internet connection for the first dependency installation

## Run on Windows (PowerShell)
1. Extract the ZIP file.
2. Open PowerShell in the extracted `Doctor_Appointment_Booking_System` folder.
3. Check Node.js: `node -v` and `npm -v`.
4. Install packages: `npm install`
5. Optional: copy `.env.example` to `.env` and change `SESSION_SECRET` to a long random value.
6. Start: `npm start`
7. Open **http://localhost:3000** in your browser.

For auto-restart during development, use `npm run dev`.

## How to test
1. Click **Sign up** and create a patient account (password must be at least 6 characters).
2. Find a doctor and click **Book now**.
3. Select a date and time, then confirm.
4. Open **My appointments** to see the booking or cancel it.
5. Try booking the same doctor/date/time from another account to see duplicate-slot protection.

## Project structure
```
Doctor_Appointment_Booking_System/
├── public/
│   ├── index.html       # Frontend layout and forms
│   ├── style.css        # Responsive styling
│   └── app.js           # Frontend API calls and interactions
├── src/
│   ├── db.js            # SQLite schema and sample doctors
│   └── server.js        # Express API, sessions and validation
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Database
SQLite creates `doctor_appointments.db` automatically on first run. Tables: `users`, `doctors`, `appointments`. The database and session database are local runtime files and are excluded from Git.

## Push to your GitHub
Your GitHub profile: https://github.com/shimu615

Open PowerShell in the project folder and run:
```powershell
git init
git add .
git commit -m "Initial commit: Doctor Appointment Booking System"
git branch -M main
git remote add origin https://github.com/shimu615/Doctor_Appointment_Booking_System.git
git push -u origin main
```

Before pushing, create an **empty public repository** on GitHub named `Doctor_Appointment_Booking_System` (do not add a README, license or .gitignore there). If Git says `remote origin already exists`, run `git remote set-url origin https://github.com/shimu615/Doctor_Appointment_Booking_System.git` and then push again. GitHub may ask you to authenticate in the browser; use Git Credential Manager or GitHub Desktop. Never put passwords, tokens or `.env` in the repository.

## Important notes
- This is an educational/demo project, not a production hospital system. Do not enter real patient or medical information.
- It does not send email/SMS reminders, process payments, or provide medical advice.
- For production, add HTTPS, CSRF protection, stronger rate limiting, audited access controls, backups, privacy compliance and professional security review.
