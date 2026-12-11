@echo off
title 停止 MySQL
cd /d "%~dp0"
echo 正在停止 MySQL ...
"D:\MySQL\MySQL Server 5.5\bin\mysqladmin.exe" -u root shutdown
if errorlevel 1 goto :fail
echo.
echo  MySQL 已安全停止。
goto :end

:fail
echo.
echo  停止失败：可能是 MySQL 本来就没在运行。
echo  无需处理，直接关掉这个窗口即可。

:end
pause
goto :eof
