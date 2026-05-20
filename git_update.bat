@echo off
echo ==========================================
echo Pushing Updates to GitHub...
echo ==========================================
set GIT_PATH="C:\Program Files\Git\cmd\git.exe"
cd /d D:\Project

%GIT_PATH% add .
%GIT_PATH% commit -m "Update: Added DNS bypass fix for MongoDB Atlas connection"
%GIT_PATH% push

echo.
echo ==========================================
echo Update Complete! You can close this window.
echo ==========================================
pause
