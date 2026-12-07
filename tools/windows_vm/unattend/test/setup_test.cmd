@echo off
chcp 65001 >nul
rem Testablauf in der Windows-VM (läuft einmal beim ersten Anmelden). %1 = Laufwerk der Test-CD.
set CD=%1
set ZIEL=%USERPROFILE%\Desktop\Wältempfänger Test
echo Start %date% %time% > C:\weltempfaenger_test.log
rem Edge ohne Einrichtungsassistent
reg add "HKLM\SOFTWARE\Policies\Microsoft\Edge" /v HideFirstRunExperience /t REG_DWORD /d 1 /f >> C:\weltempfaenger_test.log
rem Paket entpacken (Ordnername mit Umlaut und Leerzeichen – absichtlich)
powershell -NoProfile -Command "Expand-Archive -Path '%CD%\test\Weltempfaenger-Windows.zip' -DestinationPath '%ZIEL%' -Force" >> C:\weltempfaenger_test.log 2>&1
rem Für den Test von außen: Port 18080 der VM auf das Programm (127.0.0.1:8080) weiterreichen
netsh interface portproxy add v4tov4 listenport=18080 listenaddress=0.0.0.0 connectport=8080 connectaddress=127.0.0.1 >> C:\weltempfaenger_test.log
netsh advfirewall firewall add rule name="Weltempfaenger-Test" dir=in action=allow protocol=TCP localport=18080 >> C:\weltempfaenger_test.log
rem Wie ein Nutzer: Doppelklick auf die Startdatei (eigenes Fenster)
start "" "%ZIEL%\Weltempfaenger\Weltempfaenger starten.bat"
echo gestartet %date% %time% >> C:\weltempfaenger_test.log
