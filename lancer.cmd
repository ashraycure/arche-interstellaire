@echo off
rem Menu de lancement de l'arche. Double-clic, ou lancer.cmd 4 pour un choix direct. Le menu lui-meme : app\outils\lancer.mjs.
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. L'installer depuis https://nodejs.org, version 22.18 au minimum.
  pause
  exit /b 1
)
node app\outils\lancer.mjs %*
if errorlevel 1 pause
