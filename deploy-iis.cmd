@echo off
REM Double-click to publish Photobooth to IIS (asks for Administrator).
REM Extra options are passed through, e.g.:   deploy-iis.cmd -InstallIIS -OpenFirewall
powershell -NoProfile -Command "Start-Process powershell -Verb RunAs -ArgumentList '-NoProfile -ExecutionPolicy Bypass -NoExit -File \"%~dp0deploy-iis.ps1\" %*'"
