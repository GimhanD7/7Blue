# Nettovo Project setup

This project contains a **React Frontend** and a **Python (FastAPI) Backend** connected to a **MySQL** database.

## Prerequisites
- Node.js installed
- Python 3 installed
- MySQL installed and running locally
- DBeaver installed

---

## 1. Database Setup (DBeaver)
1. Open DBeaver and connect to your local MySQL instance.
2. Create a new database (e.g., `nettovo_db`).
3. Open `backend/app/core/config.py` and update the `DATABASE_URL` with your credentials:
   `mysql+pymysql://<username>:<password>@localhost/<database_name>`

---

## 2. Backend Setup
The backend is a modular FastAPI application located in the `backend/` folder.

1. Open a terminal and navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment (recommended):
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Mac/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the development server (make sure you are in the `backend` folder):
   ```bash
   uvicorn app.main:app --reload
   ```
   The backend will start at http://localhost:8000. You can view the interactive API documentation at http://localhost:8000/docs.

---

## 3. Frontend Setup
The frontend uses React and Vite, located in the `frontend/` folder.

1. Open a **new** terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   The frontend will start at http://localhost:5173.
