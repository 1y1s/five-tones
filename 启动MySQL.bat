@echo off
title MySQL 5.5
cd /d "%~dp0"

powershell -NoProfile -Command "if (Test-NetConnection 127.0.0.1 -Port 3306 -InformationLevel Quiet -WarningAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 goto :already

echo ============================================
echo   MySQL 5.5 正在启动 ...
echo ============================================
echo.
echo  这个窗口就是数据库服务，可以最小化，不要关闭。
echo  关闭窗口就等于关闭数据库，网站会连不上。
echo  账号 root  密码为空  端口 3306
echo.

"D:\MySQL\MySQL Server 5.5\bin\mysqld.exe" --defaults-file="D:\MySQL\MySQL Server 5.5\my.ini" --console

echo.
echo ============================================
echo  MySQL 已退出。如果上面有 ERROR 内容，请截图发给我。
echo  错误日志：D:\MySQL\MySQL Server 5.5\data 下的 .err 文件
echo ============================================
pause
goto :eof

:already
echo.
echo  [提示] MySQL 已经在运行，不需要重复启动。
echo         直接双击「启动网站.bat」即可打开网站。
echo.
pause
goto :eof
