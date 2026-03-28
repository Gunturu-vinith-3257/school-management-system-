@echo off
REM School Management API - Quick Start Guide for Windows

cls
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║    School Management API - Quick Start (Windows)           ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Step 1: Check Node.js installation
echo Step 1: Checking Node.js installation...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ Node.js is not installed. Please install Node.js v14 or higher.
    echo   Download from: https://nodejs.org/
    pause
    exit /b 1
)
FOR /F "tokens=*" %%i IN ('node -v') DO set NODE_VERSION=%%i
echo ✓ Node.js is installed: %NODE_VERSION%

REM Step 2: Check npm installation
echo.
echo Step 2: Checking npm installation...
npm -v >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ npm is not installed. Please install Node.js which includes npm.
    pause
    exit /b 1
)
FOR /F "tokens=*" %%i IN ('npm -v') DO set NPM_VERSION=%%i
echo ✓ npm is installed: %NPM_VERSION%

REM Step 3: Check MySQL installation
echo.
echo Step 3: Checking MySQL installation...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠ MySQL is not found in PATH.
    echo   Ensure MySQL is installed and added to system PATH.
    echo   Download from: https://dev.mysql.com/downloads/
) else (
    FOR /F "tokens=*" %%i IN ('mysql --version') DO set MYSQL_VERSION=%%i
    echo ✓ MySQL is installed: %MYSQL_VERSION%
)

REM Step 4: Install dependencies
echo.
echo Step 4: Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ✗ Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed successfully

REM Step 5: Database setup instructions
echo.
echo Step 5: Setting up the database...
echo.
echo Run the following command to set up the MySQL database:
echo.
echo   mysql -u root -p ^< setup.sql
echo.
echo Or manually:
echo   1. Open MySQL Workbench
echo   2. Open and execute setup.sql
echo   3. Verify the school_management database is created
echo.
pause

REM Step 6: Configuration
echo.
echo Step 6: Configuring .env file...
echo.
echo Edit the .env file with your MySQL credentials:
echo.
type .env
echo.
pause

REM Step 7: Display start instructions
echo.
echo Step 7: Starting the server...
echo.
echo Run one of the following commands:
echo.
echo   Development (with auto-restart):
echo     npm run dev
echo.
echo   Production:
echo     npm start
echo.
echo The API will be available at: http://localhost:3000
echo.
echo ═══════════════════════════════════════════════════════════
echo.
echo NEXT STEPS:
echo.
echo 1. Start the server:
echo    npm run dev
echo.
echo 2. Test the API:
echo    - Health check: curl http://localhost:3000/health
echo    - Add school:  See TEST_EXAMPLES.txt
echo    - List schools: See TEST_EXAMPLES.txt
echo.
echo 3. Import Postman collection:
echo    - File ^> Import ^> select postman_collection.json
echo.
echo 4. Read the documentation:
echo    - See README.md for full API documentation
echo    - See TEST_EXAMPLES.txt for detailed test cases
echo.
echo ═══════════════════════════════════════════════════════════
echo.
pause
