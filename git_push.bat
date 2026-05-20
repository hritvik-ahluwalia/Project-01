@echo off
echo ==========================================
echo Starting Git Push Process...
echo ==========================================
set GIT_PATH="C:\Program Files\Git\cmd\git.exe"
cd /d D:\Project

echo Initializing Git repository...
%GIT_PATH% init

echo Adding files...
%GIT_PATH% add .

echo Committing...
%GIT_PATH% commit -m "Initial commit: MERN Mini OMS"

%GIT_PATH% branch -M main
%GIT_PATH% remote remove origin 2>nul
%GIT_PATH% remote add origin https://github.com/hritvik-ahluwalia/Project-01.git

echo.
echo Pushing to GitHub... 
echo (If prompted, please log in to GitHub in the browser window that opens)
echo.

%GIT_PATH% push -u origin main

echo.
pause
