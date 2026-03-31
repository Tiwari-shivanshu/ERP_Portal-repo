# ERP Portal

A full-stack Student Academic Management System built with FastAPI (backend), React + Vite (frontend), and PostgreSQL (database).

## Project Structure

```text
erp_portal/
|-- backend/
|   |-- main.py                  # FastAPI app entry point
|   |-- database.py              # DB connection (SQLAlchemy)
|   |-- models.py                # Database models
|   |-- schemas.py               # Pydantic request/response schemas
|   |-- auth.py                  # JWT auth + password hashing
|   |-- requirements.txt
|   |-- .env.example             # Copy to .env and fill in values
|   `-- routers/
|       |-- auth_router.py       # /auth/login
|       |-- admin_router.py      # /admin/* routes
|       `-- student_router.py    # /student/* routes
|-- frontend/
|   |-- package.json             # React + Vite scripts and dependencies
|   |-- vite.config.js           # Vite configuration
|   |-- index.html               # Frontend HTML entry
|   `-- src/
|       |-- main.jsx             # React bootstrap
|       |-- App.jsx              # Route definitions
|       |-- styles.css           # Shared app styling
|       |-- components/          # Reusable UI building blocks
|       |-- lib/
|       |   |-- api.js           # API client and VITE_API_BASE support
|       |   `-- marksheetPdf.js  # PDF download helper
|       |-- pages/
|       |   |-- LoginPage.jsx
|       |   |-- admin/           # Admin dashboard pages
|       |   `-- student/         # Student dashboard pages
|       `-- state/
|           `-- AuthContext.jsx  # Authentication state management
`-- database/
    `-- init.sql                 # Database schema + seed data
```

## Setup Instructions

### Step 1: Install PostgreSQL

```bash
# Ubuntu/Debian
sudo apt update && sudo apt install postgresql postgresql-contrib

# macOS (Homebrew)
brew install postgresql && brew services start postgresql

# Windows: Download from https://www.postgresql.org/download/
```

### Step 2: Create the Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Inside psql:
CREATE DATABASE erp_portal;
\c erp_portal
\i database/init.sql
\q
```

### Step 3: Set Up Backend

```bash
cd backend

# Copy and configure environment
cp .env.example .env
# Edit .env with your database credentials
# The existing SECRET_KEY is available in SECRET_KEY.docx

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

Backend will be live at: `http://127.0.0.1:8000`

API docs (Swagger UI): `http://127.0.0.1:8000/docs`

### Step 4: Set Up Frontend

```bash
cd frontend

# Install dependencies
npm install

# Optional: point the frontend to a different backend URL
# Windows PowerShell:
$env:VITE_API_BASE="http://127.0.0.1:8000"

# macOS / Linux:
export VITE_API_BASE="http://127.0.0.1:8000"

# Start the React dev server
npm run dev
```

Frontend will be live at the local URL shown by Vite, typically `http://localhost:5173`

## Default Login

| Role  | Username | Password   |
|-------|----------|------------|
| Admin | `admin`  | `admin123` |

## Roles & Features

### Admin

- Dashboard: stats for students, exams, and subjects
- Manage students: add, list, and delete students
- Manage exams: add, list, and delete exams
- Manage subjects: add, list, and delete subjects
- Add marks: enter marks per student, exam, and subject
- View all marks: search and filter recorded marks

### Student

- Dashboard: view profile and exam history
- View marksheet: select exam and see subject-wise marks, grades, and pass/fail status
- Download PDF: export the marksheet as a PDF

## Database Schema

| Table             | Purpose                         |
|-------------------|---------------------------------|
| `users`           | Login credentials for all users |
| `student_table`   | Student personal info           |
| `admin_table`     | Admin personal info             |
| `exam_table`      | Exam definitions                |
| `subject_table`   | Subject definitions             |
| `marksheet_table` | Marks per student/exam/subject  |

## API Endpoints

| Method | Endpoint                    | Access  | Description          |
|--------|-----------------------------|---------|----------------------|
| POST   | `/auth/login`               | All     | Get JWT token        |
| GET    | `/admin/dashboard`          | Admin   | Stats + recent marks |
| POST   | `/admin/students`           | Admin   | Add student          |
| GET    | `/admin/students`           | Admin   | List all students    |
| DELETE | `/admin/students/{enroll}`  | Admin   | Delete student       |
| POST   | `/admin/exams`              | Admin   | Add exam             |
| GET    | `/admin/exams`              | Admin   | List exams           |
| POST   | `/admin/subjects`           | Admin   | Add subject          |
| GET    | `/admin/subjects`           | Admin   | List subjects        |
| POST   | `/admin/marks`              | Admin   | Add/update marks     |
| GET    | `/admin/marks`              | Admin   | All marks            |
| GET    | `/student/dashboard`        | Student | Profile + exam count |
| GET    | `/student/marksheet`        | Student | Marksheet by exam    |
| GET    | `/student/exams`            | Student | List appeared exams  |

## Grade Scale

| Percentage | Grade |
|------------|-------|
| 90-100     | A+    |
| 80-89      | A     |
| 70-79      | B+    |
| 60-69      | B     |
| 50-59      | C     |
| 40-49      | D     |
| Below 40   | F     |

Pass mark: `40%`

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | React + Vite            |
| Backend  | FastAPI + Uvicorn       |
| Database | PostgreSQL              |
| ORM      | SQLAlchemy              |
| Auth     | JWT (python-jose)       |
| Hashing  | bcrypt (passlib)        |
| PDF Gen  | jsPDF + jspdf-autotable |
