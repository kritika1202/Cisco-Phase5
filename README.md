# Employee Management System — Phase 5

A local React/Vite frontend calls a FastAPI backend. The backend connects to TiDB Cloud in MySQL-compatible mode; database credentials stay in `backend/.env` and are never sent to the browser.

## 1. Prepare TiDB

Open TiDB Cloud SQL Editor and run the contents of `schema.sql`. In the TiDB Connect dialog, select the MySQL-compatible connection details and copy the host, port, username, password, and TLS/CA instructions for local development. Do not put credentials in chat or source files.

## 2. Configure the backend

From this folder, copy `backend/.env.example` to `backend/.env`, then fill in the exact values from the Connect dialog. If TiDB requires a CA certificate, save it locally and set `TIDB_SSL_CA` to its path. Keep TLS verification enabled. `TIDB_SSL_DISABLED` should stay `false` unless the provider's local connection instructions explicitly say otherwise.

Create and activate a virtual environment in fish:

```fish
cd 'backend'
python3 -m venv .venv
source .venv/bin/activate.fish
pip install -r requirements.txt
```

Run the API in the backend terminal:

```fish
uvicorn main:app --reload
```

API docs are at <http://localhost:8000/docs>; health check is <http://localhost:8000/health>.

## 3. Configure and run the frontend

Open another fish terminal tab. From this project folder:

```fish
cd 'frontend'
cp .env.example .env
npm install
npm run dev
```

Open the local address Vite prints (normally <http://localhost:5173>). `VITE_API_BASE_URL` defaults to `http://localhost:8000` and can be changed in `frontend/.env` if needed.

## Using the app

Use the form to add an employee. Choose **Edit** in a row to load that employee into the form, then save changes or cancel. **Delete** asks for confirmation. The department selector filters the directory; choose **All departments** to clear it. The page reports loading, empty, success, and error states.

The API provides `GET /health`, `GET /employees`, `GET /employees/{employee_id}`, `POST /employees`, `PUT /employees/{employee_id}`, and `DELETE /employees/{employee_id}`. A department filter is available as `GET /employees?department=Sales`.

## Notes

- This is local development only; no deployment is configured.
- `backend/.env` and `frontend/.env` are ignored by Git. Never commit real credentials or private certificates.
- The app cannot confirm a TiDB connection until local settings are filled in and the backend is run.
