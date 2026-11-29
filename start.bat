@echo off
REM One-command launcher for Windows
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js ^>= 18.18 is required: https://nodejs.org
  exit /b 1
)

if not exist .env (
  copy .env.example .env >nul
  echo Created .env - open it and put your GOOGLE_GENERATIVE_AI_API_KEY, then re-run.
  exit /b 0
)
if not exist node_modules call npm install

call npm start
