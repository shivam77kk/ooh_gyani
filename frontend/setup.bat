@echo off
echo ================================================
echo Ooh-gyani Frontend Setup
echo ================================================
echo.

echo Step 1: Installing dependencies...
call npm install
if errorlevel 1 (
    echo ERROR: npm install failed!
    echo Please make sure Node.js is installed and in your PATH.
    pause
    exit /b 1
)

echo.
echo ================================================
echo Installation complete!
echo ================================================
echo.
echo To start the frontend, run: start-frontend.bat
echo.
pause
