@echo off
chcp 65001 >nul
echo ============================================================
echo   AtlasLoot ^-^> AtlasLootZHCN Automated Sync ^& DB Fetcher
echo ============================================================
echo.
node "%~dp0sync_atlasloot_zhcn.js" --fetch
echo.
echo Done! Press any key to close...
pause >nul
