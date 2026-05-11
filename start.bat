@echo off
echo ==============================================
echo Starting TaskLink Setup and Server...
echo ==============================================
echo.
echo 1. Installing dependencies (this might take a minute)...
call npm install
echo.
echo 2. Starting the local development server...
call npm run dev
echo.
pause
