"""Standalone Windows Desktop App Launcher for Stockfish 19 Satranç Maç Analizi.

- Starts the local server silently (no console window) with --auto-shutdown.
- Opens the UI in a clean standalone app window (Edge/Chrome --app mode), or default browser.
- Automatically shuts down Stockfish and the local server when the app window is closed.
- Runs 100% independently without Antigravity.
"""

from __future__ import annotations

import os
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
import webbrowser
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
SERVER_SCRIPT = BASE_DIR / "server.py"
DEFAULT_PORT = 8765
HOST = "127.0.0.1"


def is_server_healthy(port: int) -> bool:
    try:
        with urllib.request.urlopen(f"http://{HOST}:{port}/api/health", timeout=0.8) as resp:
            return resp.status == 200
    except Exception:
        return False


def find_free_port(preferred: int = DEFAULT_PORT) -> int:
    for port in [preferred, *range(8766, 8790)]:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind((HOST, port))
                return port
            except OSError:
                continue
    return preferred


def find_chromium_app_browser() -> str | None:
    """Locate Edge or Chrome so we can launch a clean borderless desktop app window (--app=)."""
    candidates = [
        Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")) / "Microsoft/Edge/Application/msedge.exe",
        Path(os.environ.get("PROGRAMFILES", r"C:\Program Files")) / "Microsoft/Edge/Application/msedge.exe",
        Path(os.environ.get("PROGRAMFILES", r"C:\Program Files")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")) / "Google/Chrome/Application/chrome.exe",
        Path(os.environ.get("LOCALAPPDATA", "")) / "Google/Chrome/Application/chrome.exe",
    ]
    for p in candidates:
        if p.is_file():
            return str(p)
    for name in ("msedge.exe", "chrome.exe"):
        found = shutil.which(name)
        if found:
            return found
    return None


def launch_app_window(url: str) -> None:
    browser_exe = find_chromium_app_browser()
    if browser_exe:
        flags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
        try:
            subprocess.Popen(
                [
                    browser_exe,
                    f"--app={url}",
                    "--window-size=1420,900",
                ],
                creationflags=flags,
                close_fds=True,
            )
            return
        except Exception:
            pass
    webbrowser.open(url)


def main() -> None:
    # 1. If our app is already running on DEFAULT_PORT, just open a window to it!
    if is_server_healthy(DEFAULT_PORT):
        launch_app_window(f"http://{HOST}:{DEFAULT_PORT}")
        return

    port = find_free_port(DEFAULT_PORT)
    url = f"http://{HOST}:{port}"

    # Prefer pythonw.exe in our venv so zero console window appears
    venv_pythonw = BASE_DIR / ".venv" / "Scripts" / "pythonw.exe"
    venv_python = BASE_DIR / ".venv" / "Scripts" / "python.exe"
    py_exe = str(venv_pythonw if venv_pythonw.is_file() else (venv_python if venv_python.is_file() else sys.executable))

    flags = 0
    if sys.platform == "win32":
        flags = subprocess.CREATE_NO_WINDOW | subprocess.DETACHED_PROCESS

    subprocess.Popen(
        [py_exe, str(SERVER_SCRIPT), "--host", "0.0.0.0", "--port", str(port), "--auto-shutdown"],
        cwd=str(BASE_DIR),
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=flags,
        close_fds=True,
    )

    # Wait up to 8 seconds for local server to be ready before opening window
    deadline = time.time() + 8.0
    while time.time() < deadline:
        if is_server_healthy(port):
            break
        time.sleep(0.15)

    launch_app_window(url)


if __name__ == "__main__":
    main()
