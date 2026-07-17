@echo off
echo === MedForge ===
echo Starting backend...
start "" /min cmd /c "venv\Scripts\python.exe -m uvicorn main:app --port 9000"
cd frontend
echo Starting frontend...
start "" /min cmd /c "npx next dev --port 3000"
timeout /t 6 /nobreak >nul
start http://localhost:3000
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:9000/docs
echo.
pause
