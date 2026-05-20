@echo off
echo ==========================================
echo Pushing MERN Project to GitHub...
echo ==========================================
set GIT_PATH="%LOCALAPPDATA%\Programs\Git\cmd\git.exe"
cd /d D:\Project

%GIT_PATH% config --global user.name "Hritvik Ahluwalia"
%GIT_PATH% config --global user.email "hritvik@example.com"
%GIT_PATH% init
%GIT_PATH% add .
%GIT_PATH% commit -m "Upload full MERN Project with MongoDB Atlas integration"
%GIT_PATH% branch -M main
%GIT_PATH% remote remove origin 2>nul
%GIT_PATH% remote add origin https://github.com/hritvik-ahluwalia/Project-01.git

echo.
echo Please log into GitHub in the popup window to authorize this push!
echo.
%GIT_PATH% push -u origin main -f

echo.
echo ==========================================
echo Upload Complete! You can close this window.
echo ==========================================
pause
