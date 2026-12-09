import os
from datetime import date
from typing import Optional

import mysql.connector
from mysql.connector import Error, IntegrityError
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

load_dotenv()
app = FastAPI(title="Employee Management API")
cors_origins = [origin.strip() for origin in os.getenv("FRONTEND_ORIGINS", "http://localhost:5173").split(",") if origin.strip()]
app.add_middleware(CORSMiddleware, allow_origins=cors_origins, allow_credentials=False, allow_methods=["*"], allow_headers=["*"])

class EmployeeInput(BaseModel):
    full_name: str = Field(min_length=1, max_length=150)
    email: EmailStr
    department: str = Field(min_length=1, max_length=100)
    job_title: str = Field(min_length=1, max_length=120)
    phone: str = Field(min_length=1, max_length=30)
    hire_date: date

class Employee(EmployeeInput):
    employee_id: int

def db_connection():
    required = ["TIDB_HOST", "TIDB_USER", "TIDB_PASSWORD"]
    missing = [key for key in required if not os.getenv(key)]
    if missing:
        raise HTTPException(503, detail="Database settings are missing: " + ", ".join(missing) + ". Set them in backend/.env.")
    try:
        options = dict(host=os.environ["TIDB_HOST"], port=int(os.getenv("TIDB_PORT", "4000")), user=os.environ["TIDB_USER"], password=os.environ["TIDB_PASSWORD"], database=os.getenv("TIDB_DATABASE", "EmployeeDB"), connection_timeout=10)
        if os.getenv("TIDB_SSL_CA"):
            options.update(ssl_ca=os.environ["TIDB_SSL_CA"], ssl_verify_cert=True)
        else:
            options.update(ssl_disabled=os.getenv("TIDB_SSL_DISABLED", "false").lower() == "true")
        return mysql.connector.connect(**options)
    except (Error, ValueError) as exc:
        # Keep details in the local backend terminal for debugging; do not send
        # driver error details (which can contain account/network identifiers)
        # back to the browser.
        print(f"TiDB connection failed ({type(exc).__name__}): {exc}")
        raise HTTPException(503, detail="Could not connect to the database. Check backend/.env and TiDB network access.") from exc

def execute(sql, params=(), fetch=False, one=False):
    conn = db_connection()
    try:
        cursor = conn.cursor(dictionary=True)
        cursor.execute(sql, params)
        if fetch:
            return cursor.fetchone() if one else cursor.fetchall()
        conn.commit()
        return cursor.lastrowid
    except IntegrityError as exc:
        raise HTTPException(409, detail="An employee with this email address already exists.") from exc
    except Error as exc:
        raise HTTPException(503, detail="Database request failed. Check the connection and schema.sql setup.") from exc
    finally:
        conn.close()

@app.get("/health")
def health(): return {"status": "ok"}

@app.get("/employees", response_model=list[Employee])
def list_employees(department: Optional[str] = None):
    if department:
        return execute("SELECT * FROM employees WHERE department=%s ORDER BY employee_id", (department,), fetch=True)
    return execute("SELECT * FROM employees ORDER BY employee_id", fetch=True)

@app.get("/employees/{employee_id}", response_model=Employee)
def get_employee(employee_id: int):
    row = execute("SELECT * FROM employees WHERE employee_id=%s", (employee_id,), fetch=True, one=True)
    if not row: raise HTTPException(404, detail="Employee not found.")
    return row

@app.post("/employees", response_model=Employee, status_code=201)
def create_employee(employee: EmployeeInput):
    values = employee.model_dump()
    new_id = execute("INSERT INTO employees (full_name,email,department,job_title,phone,hire_date) VALUES (%s,%s,%s,%s,%s,%s)", tuple(values.values()))
    return get_employee(new_id)

@app.put("/employees/{employee_id}", response_model=Employee)
def update_employee(employee_id: int, employee: EmployeeInput):
    if not execute("SELECT employee_id FROM employees WHERE employee_id=%s", (employee_id,), fetch=True, one=True): raise HTTPException(404, detail="Employee not found.")
    values = employee.model_dump()
    execute("UPDATE employees SET full_name=%s,email=%s,department=%s,job_title=%s,phone=%s,hire_date=%s WHERE employee_id=%s", (*values.values(), employee_id))
    return get_employee(employee_id)

@app.delete("/employees/{employee_id}", status_code=204)
def delete_employee(employee_id: int):
    if not execute("SELECT employee_id FROM employees WHERE employee_id=%s", (employee_id,), fetch=True, one=True): raise HTTPException(404, detail="Employee not found.")
    execute("DELETE FROM employees WHERE employee_id=%s", (employee_id,))
    return Response(status_code=204)
