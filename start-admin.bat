@echo off
title OSCAL GEAR - Local Admin Server
cd /d "%~dp0"
echo Dang khoi dong Trang Quan Tri Local tai http://127.0.0.1:4173/admin.html ...
start "" "http://127.0.0.1:4173/admin.html"
node local-admin-server.js
pause
