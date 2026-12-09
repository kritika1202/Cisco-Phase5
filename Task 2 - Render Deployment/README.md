# Employee Management System — Task 2 Deployment Copy

This is a separate deployment copy based on the working local app in Task 1. Task 1 remains unchanged. No local `.env` files or installed dependencies are included here.

## Current app layout

- Backend: `backend/main.py`, FastAPI object `app`
- Backend dependencies: `backend/requirements.txt`
- Frontend: `frontend/`, React + Vite
- Frontend build command: `npm run build`; output directory: `dist`
- Vite API setting: `VITE_API_BASE_URL`
- FastAPI CORS setting: `FRONTEND_ORIGINS` (comma-separated origins; local React origin is included by default)

## Deployment shape

Use this copy as the Task 2 folder in the existing GitHub repository. For Render, choose backend root directory `Task 2 - Render Deployment/backend`, build command `pip install -r requirements.txt`, and start command `uvicorn main:app --host 0.0.0.0 --port $PORT`.

For Vercel, choose frontend root directory `Task 2 - Render Deployment/frontend`. Vercel should detect Vite; build command is `npm run build`, output directory is `dist`. Set `VITE_API_BASE_URL` to the Render service's base URL and redeploy after changing it.

## Secrets and TiDB networking

Do not create or commit a real `.env` in this deployment copy. Add `TIDB_HOST`, `TIDB_PORT`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DATABASE`, `TIDB_SSL_CA`, and `TIDB_SSL_DISABLED` only in Render's protected environment settings. TiDB Cloud public endpoint connections require TLS. The CA path in the example is for a typical Linux runtime; confirm it against the Render runtime and TiDB TLS instructions before deployment.

After creating the Render service, use its Connect > Outbound details and allow only the listed Render outbound ranges in TiDB Cloud. Shared outbound ranges can be broad; a dedicated outbound IP may be a narrower option and can incur cost. Do not use an all-addresses rule without understanding its exposure.

No service has been created or deployed yet.
