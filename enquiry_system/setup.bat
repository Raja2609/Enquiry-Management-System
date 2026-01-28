::  Enquiry Management System - Setup Script for Windows
@echo off
cls
echo ===============================================================
echo.     Enquiry Management System - Installation Script
echo ===============================================================
echo.

echo Checking Python installation...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python not found. Please install Python 3.8 or higher.
    pause
    exit /b 1
)

echo.
echo Creating virtual environment...
cd backend
python -m venv venv

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo Creating .env file...
if not exist .env (
    copy .env.example .env
    echo - .env file created (update SECRET_KEY for production)
) else (
    echo - .env file already exists
)

echo.
echo ===============================================================
echo                Installation Complete!
echo ===============================================================
echo.
echo NEXT STEPS:
echo 1. Run the application:
echo    python run.py
echo.
echo 2. Open in browser:
echo    http://localhost:5000/frontend/index.html
echo.
echo 3. Login with demo credentials:
echo    Username: admin
echo    Password: admin123
echo.
echo SECURITY: Change credentials and SECRET_KEY before production!
echo.
pause
