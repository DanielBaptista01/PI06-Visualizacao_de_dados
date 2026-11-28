@echo off
setlocal
cd /d "%~dp0.."
echo ================================================
echo PI06 - Atualizacao da visualizacao v2.6
 echo ================================================
if not exist "PI06_site_html_v26\preparar_site_offline.py" (
  python "PI06_atualizacao_v26\instalar_v26.py"
  if errorlevel 1 goto :falha
)
python "PI06_site_html_v26\preparar_site_offline.py" --saida "apresentacao_PI06_capital_v26.html"
if errorlevel 1 goto :falha
if not exist "apresentacao_PI06_capital_v26.html" goto :falha
start "" "%CD%\apresentacao_PI06_capital_v26.html"
echo [OK] Apresentacao gerada e aberta.
pause
exit /b 0
:falha
echo [ERRO] Leia a mensagem anterior. Nenhum arquivo antigo foi apagado.
pause
exit /b 1
