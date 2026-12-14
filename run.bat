@echo off
rem Serve the app at http://127.0.0.1:8000/
cd /d "%~dp0"
echo Open http://127.0.0.1:8000/
where /q python && (python -m http.server 8000 --bind 127.0.0.1 & goto :eof)
where /q py && (py -m http.server 8000 --bind 127.0.0.1 & goto :eof)
npx --yes serve --listen tcp://127.0.0.1:8000 .
