# JobConnect – Job Portal Starter

A beginner-friendly full-stack job portal starter:
- React + Vite frontend
- Python FastAPI backend
- MySQL database (optional; SQLite fallback for quick local testing)

## Run backend
```bash
cd backend
python -m venv venv
# Windows PowerShell:
venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```
Open http://127.0.0.1:8000/docs

By default this starter uses SQLite (`jobportal.db`) so it runs immediately.
To use MySQL, set `DATABASE_URL` before starting, for example:
`mysql+pymysql://root:YOUR_PASSWORD@localhost:3306/jobportal`

## Run frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal.

## Notes
This is a learning/demo starter. Authentication is intentionally simplified and passwords are not production-secure.
Before deployment, add password hashing, JWT/session authentication, authorization checks, input validation, upload restrictions, and environment-based secrets.
