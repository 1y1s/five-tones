@echo off
chcp 65001 >nul
title Update Portfolio Site
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0update-portfolio.ps1"
