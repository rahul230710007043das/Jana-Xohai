# Jana-Xohai

Jana-Xohai is a connected citizen application and municipal portal built using Expo React Native and FastAPI.

## Features

- Citizen registration and OTP-based login.
- Report municipal problems with photographs and location.
- Pothole detection using a TensorFlow Lite model.
- Complaint tracking and status updates.
- Municipal administrator portal.
- Department creation and complaint assignment.
- Resolution feedback and complaint history.

## Technology Stack

- **Frontend:** React Native, Expo, TypeScript
- **Backend:** Python, FastAPI
- **Database:** SQLite (local), PostgreSQL/PostGIS (deployment)
- **Machine Learning:** TensorFlow Lite / LiteRT
- **Deployment:** Vercel frontend with separately hosted API

## Run on Windows

### 1. Start the backend

From the project root, run:

```powershell
.\Start-API.cmd
```

### 2. Start the frontend

Open another PowerShell window and run:

```powershell
.\Start-Expo.cmd
```

Scan the QR code using Expo Go on your Android phone.

## Administrator Setup

From the project root:

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py admin
```

Create your administrator account when prompted.

## Project Structure

```text
Jana-Xohai/
├── backend/
│   ├── app/
│   ├── models/
│   └── tests/
├── frontend/
│   ├── assets/
│   └── src/
├── Start-API.cmd
├── Start-Expo.cmd
└── README.md
```

## Important Notes

- Keep your `.env` files and credentials private.
- The local SQLite database is excluded from Git.
- Configure a publicly reachable API before deploying the frontend.
- See the backend and frontend `.env.example` files for configuration variables.