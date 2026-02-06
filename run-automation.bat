@echo off
echo =====================================
echo   Test Case Automation System
echo =====================================
echo.

if "%1"=="" (
    echo Usage: run-automation.bat ^<StoryID^> [SuiteID]
    echo.
    echo Examples:
    echo   run-automation.bat 178371
    echo   run-automation.bat 178371 186125
    echo.
    echo Default Suite ID: 186125
    echo.
    pause
    exit /b 1
)

set STORY_ID=%1
set SUITE_ID=%2

echo Story ID: %STORY_ID%
if not "%SUITE_ID%"=="" (
    echo Suite ID: %SUITE_ID%
) else (
    echo Suite ID: 186125 ^(default^)
)
echo.

echo Starting automation...
cd /d "%~dp0"

if not "%SUITE_ID%"=="" (
    npx ts-node automation/testcase-automation.ts %STORY_ID% %SUITE_ID%
) else (
    npx ts-node automation/testcase-automation.ts %STORY_ID%
)

if %ERRORLEVEL% EQU 0 (
    echo.
    echo =====================================
    echo   AUTOMATION COMPLETED SUCCESSFULLY!
    echo =====================================
) else (
    echo.
    echo =====================================
    echo   AUTOMATION FAILED!
    echo =====================================
)

pause
