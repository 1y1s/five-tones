@echo off
chcp 936 >nul
title 五音通五脏 - 网站启动
cd /d "%~dp0"
set "NODE_EXE=D:\1-软件\nodejs\node.exe"

echo ============================================
echo   五音通五脏 - 本地网站启动
echo ============================================
echo.

if not exist "%NODE_EXE%" goto :nonode

powershell -NoProfile -Command "if (Test-NetConnection 127.0.0.1 -Port 3306 -InformationLevel Quiet -WarningAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 goto :dbrun

echo [1/2]  MySQL 没启动，正在后台拉起 ...
start "MySQL数据库" /min "%~dp0启动MySQL.bat"
ping -n 12 127.0.0.1 >nul
goto :run

:dbrun
echo [1/2]  MySQL 已就绪

:run
cd /d "%~dp0网站\server"
echo [2/2]  正在启动网站服务，稍等几秒 ...
echo.
echo   网站地址：http://localhost:3000
echo   这个黑窗口不能关，关了网站就停了。
echo.
start "" http://localhost:3000
"%NODE_EXE%" server.js
echo.
echo ============================================
echo   网站服务已停止。上面若有 Error 字样，截图发给我。
echo ============================================
pause
goto :eof

:nonode
echo [错误] 找不到 Node.js：%NODE_EXE%
echo 说明：网站后端需要 Node.js，请确认上面这个文件存在。
pause
goto :eof
