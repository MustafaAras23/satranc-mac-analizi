"""Natural Turkish Neural TTS (edge-tts) and persistent custom audio clip manager."""

from __future__ import annotations

import asyncio
from collections import OrderedDict
import http.client
import json
import os
import queue
import subprocess
import sys
import threading
import time
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Any, Dict, Generator, Optional, Tuple

BASE_DIR = Path(__file__).resolve().parent
CUSTOM_SOUNDS_DIR = BASE_DIR / "custom_sounds"
CUSTOM_SOUNDS_DIR.mkdir(parents=True, exist_ok=True)
MANIFEST_PATH = CUSTOM_SOUNDS_DIR / "manifest.json"

ALLOWED_VOICES = {
    "tr-TR-AhmetNeural": {"id": "tr-TR-AhmetNeural", "name": "Ahmet (Doğal Erkek)"},
    "tr-TR-EmelNeural": {"id": "tr-TR-EmelNeural", "name": "Emel (Doğal Kadın)"},
}

CUSTOM_SLOTS = {
    "brilliant": "Parlak Hamle (!!)",
    "great": "Harika Hamle (!)",
    "best": "En İyi Hamle (★)",
    "inaccuracy": "Kusur (?!)",
    "mistake": "Hata (?)",
    "blunder": "Büyük Hata (??)",
    "checkmate": "Şah Mat (#)",
    "check": "Şah (+)",
    "capture": "Taş Alış (x)",
}

ALLOWED_AUDIO_EXTS = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".webm": "audio/webm",
    ".m4a": "audio/mp4",
}

MAX_UPLOAD_BYTES = 16 * 1024 * 1024  # 16 MB per clip


class NeuralTTSService:
    """Thread-safe Edge Neural TTS synthesizer with persistent HTTP/WS connector, streaming, and LRU cache."""

    def __init__(self, max_cache: int = 300):
        self._max_cache = max_cache
        self._cache: OrderedDict[Tuple[str, str, str, str], bytes] = OrderedDict()
        self._lock = threading.Lock()
        self._loop_lock = threading.Lock()
        self._loop: Optional[asyncio.AbstractEventLoop] = None
        self._connector: Any = None

    def _ensure_loop(self) -> asyncio.AbstractEventLoop:
        with self._loop_lock:
            if self._loop is None or self._loop.is_closed():
                loop = asyncio.new_event_loop()
                ready = threading.Event()

                def _runner() -> None:
                    asyncio.set_event_loop(loop)
                    ready.set()
                    loop.run_forever()

                threading.Thread(target=_runner, daemon=True, name="edge-tts-loop").start()
                ready.wait(timeout=3.0)
                self._loop = loop
            return self._loop

    async def _get_connector(self) -> Any:
        if self._connector is None or getattr(self._connector, "closed", False):
            import aiohttp

            self._connector = aiohttp.TCPConnector(
                ttl_dns_cache=300,
                keepalive_timeout=60,
                limit=16,
            )
        return self._connector

    def is_available(self) -> bool:
        try:
            import edge_tts  # noqa: F401
            return True
        except ImportError:
            return False

    def _normalize_args(self, text: str, voice: str, rate_pct: int, pitch_hz: int) -> Tuple[str, str, str, str]:
        clean_text = (text or "").strip()
        if not clean_text:
            raise ValueError("Seslendirilecek metin boş.")
        if len(clean_text) > 700:
            clean_text = clean_text[:700]
        if voice not in ALLOWED_VOICES:
            voice = "tr-TR-AhmetNeural"
        rate_pct = max(-30, min(40, int(rate_pct)))
        pitch_hz = max(-25, min(25, int(pitch_hz)))
        return clean_text, voice, f"{rate_pct:+d}%", f"{pitch_hz:+d}Hz"

    def stream_mp3(
        self,
        text: str,
        voice: str = "tr-TR-AhmetNeural",
        rate_pct: int = 6,
        pitch_hz: int = 0,
    ) -> Generator[bytes, None, None]:
        """Yield MP3 audio chunks as soon as Microsoft Edge TTS streams them (or instant from cache)."""
        clean_text, voice, rate_str, pitch_str = self._normalize_args(text, voice, rate_pct, pitch_hz)
        cache_key = (clean_text, voice, rate_str, pitch_str)
        with self._lock:
            cached = self._cache.get(cache_key)
            if cached is not None:
                self._cache.move_to_end(cache_key)
                yield cached
                return

        import edge_tts

        loop = self._ensure_loop()
        q: "queue.Queue[Optional[Tuple[str, Any]]]" = queue.Queue()

        async def _producer() -> None:
            chunks = []
            try:
                conn = await self._get_connector()
                comm = edge_tts.Communicate(
                    clean_text,
                    voice=voice,
                    rate=rate_str,
                    pitch=pitch_str,
                    connector=conn,
                    connect_timeout=8,
                    receive_timeout=20,
                )
                async for chunk in comm.stream():
                    if chunk.get("type") == "audio":
                        data = chunk["data"]
                        if data:
                            chunks.append(data)
                            q.put(("data", data))
                if chunks:
                    full = b"".join(chunks)
                    with self._lock:
                        self._cache[cache_key] = full
                        self._cache.move_to_end(cache_key)
                        while len(self._cache) > self._max_cache:
                            self._cache.popitem(last=False)
                else:
                    q.put(("err", RuntimeError("TTS motoru ses üretemedi.")))
            except Exception as exc:
                q.put(("err", exc))
            finally:
                q.put(None)

        fut = asyncio.run_coroutine_threadsafe(_producer(), loop)
        try:
            while True:
                item = q.get(timeout=22.0)
                if item is None:
                    break
                kind, val = item
                if kind == "err":
                    raise val
                yield val
        finally:
            if not fut.done():
                fut.cancel()

    def synthesize_mp3(
        self,
        text: str,
        voice: str = "tr-TR-AhmetNeural",
        rate_pct: int = 6,
        pitch_hz: int = 0,
    ) -> bytes:
        chunks = list(self.stream_mp3(text=text, voice=voice, rate_pct=rate_pct, pitch_hz=pitch_hz))
        audio_bytes = b"".join(chunks)
        if not audio_bytes:
            raise RuntimeError("TTS motoru ses üretemedi.")
        return audio_bytes


class CustomSoundManager:
    """Manages user-uploaded custom reaction audio clips on disk."""

    def __init__(self, directory: Path = CUSTOM_SOUNDS_DIR):
        self.directory = directory
        self.directory.mkdir(parents=True, exist_ok=True)
        self.manifest_path = self.directory / "manifest.json"
        self._lock = threading.Lock()

    def _read_manifest(self) -> Dict[str, Dict[str, str]]:
        if not self.manifest_path.exists():
            return {}
        try:
            return json.loads(self.manifest_path.read_text(encoding="utf-8"))
        except Exception:
            return {}

    def _write_manifest(self, data: Dict[str, Dict[str, str]]) -> None:
        self.manifest_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")

    def list_slots(self) -> Dict[str, Any]:
        with self._lock:
            manifest = self._read_manifest()
            result = []
            for slot_id, label in CUSTOM_SLOTS.items():
                entry = manifest.get(slot_id)
                exists = False
                if entry:
                    p = self.directory / entry.get("filename", "")
                    exists = p.is_file()
                result.append({
                    "slot": slot_id,
                    "label": label,
                    "has_clip": exists,
                    "original_name": entry.get("original_name", "") if exists else "",
                    "url": f"/api/custom-sounds/{slot_id}/file?v={entry.get('ver', '1')}" if exists else None,
                })
            return {"slots": result}

    def save_clip(self, slot_id: str, raw_bytes: bytes, original_name: str) -> Dict[str, Any]:
        if slot_id not in CUSTOM_SLOTS:
            raise ValueError(f"Geçersiz ses yuvası: {slot_id}")
        if not raw_bytes:
            raise ValueError("Boş ses dosyası yüklendi.")
        if len(raw_bytes) > MAX_UPLOAD_BYTES:
            raise ValueError("Ses dosyası en fazla 8 MB olabilir.")

        ext = Path(original_name or "clip.mp3").suffix.lower()
        if ext not in ALLOWED_AUDIO_EXTS:
            raise ValueError("Desteklenen ses formatları: MP3, WAV, OGG, WEBM, M4A.")

        filename = f"{slot_id}{ext}"
        with self._lock:
            manifest = self._read_manifest()
            old = manifest.get(slot_id)
            if old:
                old_path = self.directory / old.get("filename", "")
                if old_path.is_file() and old_path.name != filename:
                    try:
                        old_path.unlink()
                    except Exception:
                        pass

            target = self.directory / filename
            target.write_bytes(raw_bytes)
            ver = str(int(old.get("ver", "0")) + 1) if old else "1"
            manifest[slot_id] = {
                "filename": filename,
                "original_name": Path(original_name).name,
                "mime": ALLOWED_AUDIO_EXTS[ext],
                "ver": ver,
            }
            self._write_manifest(manifest)

        return {
            "slot": slot_id,
            "original_name": Path(original_name).name,
            "url": f"/api/custom-sounds/{slot_id}/file?v={ver}",
        }

    def delete_clip(self, slot_id: str) -> bool:
        if slot_id not in CUSTOM_SLOTS:
            return False
        with self._lock:
            manifest = self._read_manifest()
            entry = manifest.pop(slot_id, None)
            self._write_manifest(manifest)
            if entry:
                p = self.directory / entry.get("filename", "")
                if p.is_file():
                    try:
                        p.unlink()
                    except Exception:
                        pass
                return True
        return False

    def get_clip_file(self, slot_id: str) -> Optional[Tuple[bytes, str]]:
        if slot_id not in CUSTOM_SLOTS:
            return None
        with self._lock:
            manifest = self._read_manifest()
            entry = manifest.get(slot_id)
            if not entry:
                return None
            p = self.directory / entry.get("filename", "")
            if not p.is_file():
                return None
            return p.read_bytes(), entry.get("mime", "audio/mpeg")


class CustomVoiceProfileManager:
    """Stores a user-uploaded reference voice sample, auto-calibrated neural profile, and optional local XTTS bridge."""

    def __init__(self, directory: Path = CUSTOM_SOUNDS_DIR):
        self.directory = directory
        self.directory.mkdir(parents=True, exist_ok=True)
        self.meta_path = self.directory / "voice_profile.json"
        self._lock = threading.Lock()

    def get_profile(self) -> Dict[str, Any]:
        with self._lock:
            if not self.meta_path.exists():
                return {"configured": False}
            try:
                data = json.loads(self.meta_path.read_text(encoding="utf-8"))
                ref_file = self.directory / data.get("filename", "")
                data["configured"] = ref_file.is_file()
                if data["configured"]:
                    data["sample_url"] = f"/api/voice-profile/sample?v={data.get('ver', '1')}"
                return data
            except Exception:
                return {"configured": False}

    def save_sample(
        self,
        raw_bytes: bytes,
        original_name: str,
        profile_name: str = "Özel Sesim",
        detected_hz: float = 0.0,
        mapped_voice: str = "tr-TR-AhmetNeural",
        mapped_pitch: int = 0,
        mapped_rate: int = 6,
        xtts_url: str = "",
    ) -> Dict[str, Any]:
        if not raw_bytes:
            raise ValueError("Boş ses dosyası yüklendi.")
        if len(raw_bytes) > MAX_UPLOAD_BYTES:
            raise ValueError("Referans ses dosyası en fazla 8 MB olabilir.")
        ext = Path(original_name or "voice.wav").suffix.lower()
        if ext not in ALLOWED_AUDIO_EXTS:
            raise ValueError("Desteklenen ses formatları: MP3, WAV, OGG, WEBM, M4A.")

        filename = f"reference_voice{ext}"
        with self._lock:
            old = self.get_profile() if self.meta_path.exists() else {}
            if old.get("filename") and old["filename"] != filename:
                old_p = self.directory / old["filename"]
                if old_p.is_file():
                    try:
                        old_p.unlink()
                    except Exception:
                        pass
            (self.directory / filename).write_bytes(raw_bytes)
            ver = str(int(old.get("ver", "0")) + 1)
            meta = {
                "configured": True,
                "name": (profile_name or "Özel Sesim").strip()[:40],
                "filename": filename,
                "original_name": Path(original_name).name,
                "mime": ALLOWED_AUDIO_EXTS[ext],
                "detected_hz": round(float(detected_hz), 1),
                "mapped_voice": mapped_voice if mapped_voice in ALLOWED_VOICES else "tr-TR-AhmetNeural",
                "mapped_pitch": max(-20, min(20, int(mapped_pitch))),
                "mapped_rate": max(-25, min(30, int(mapped_rate))),
                "xtts_url": (xtts_url or "").strip(),
                "ver": ver,
                "sample_url": f"/api/voice-profile/sample?v={ver}",
            }
            self.meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
            return meta

    def update_bridge(self, xtts_url: str) -> Dict[str, Any]:
        with self._lock:
            meta = json.loads(self.meta_path.read_text(encoding="utf-8")) if self.meta_path.exists() else {"configured": False}
            meta["xtts_url"] = (xtts_url or "").strip()
            self.meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
            return meta

    def delete_profile(self) -> bool:
        with self._lock:
            if self.meta_path.exists():
                try:
                    data = json.loads(self.meta_path.read_text(encoding="utf-8"))
                    p = self.directory / data.get("filename", "")
                    if p.is_file():
                        p.unlink()
                except Exception:
                    pass
                self.meta_path.unlink(missing_ok=True)
                return True
            return False

    def get_sample_file(self) -> Optional[Tuple[bytes, str]]:
        with self._lock:
            if not self.meta_path.exists():
                return None
            data = json.loads(self.meta_path.read_text(encoding="utf-8"))
            p = self.directory / data.get("filename", "")
            if not p.is_file():
                return None
            return p.read_bytes(), data.get("mime", "audio/wav")

    def try_local_xtts(self, text: str, rate_pct: int = 0) -> Optional[Tuple[bytes, str]]:
        """If the user configured a local XTTS-v2 compatible HTTP server, synthesize using their uploaded sample."""
        prof = self.get_profile()
        url = (prof.get("xtts_url") or "").strip()
        if not url or not prof.get("configured"):
            return None
        # Security: only allow localhost XTTS bridge URLs
        if not (url.startswith("http://127.0.0.1") or url.startswith("http://localhost")):
            return None
        speaker_path = str((self.directory / prof["filename"]).resolve())
        speed = max(0.88, min(1.18, 1.0 + (int(rate_pct) / 180.0)))
        payload = json.dumps(
            {"text": text, "speaker_wav": speaker_path, "language": "tr", "speed": round(speed, 2)}
        ).encode("utf-8")
        req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=16) as resp:
            ctype = resp.headers.get("Content-Type", "audio/wav")
            return resp.read(), ctype

    def stream_local_xtts_pcm(
        self,
        text: str,
        rate_pct: int = 0,
        cancel_stale: bool = True,
    ) -> Optional[Generator[bytes, None, None]]:
        """Stream live 24kHz PCM16LE chunks (~370ms TTFB) from local GPU XTTS-v2 /tts_stream endpoint."""
        prof = self.get_profile()
        url = (prof.get("xtts_url") or "").strip()
        if not url or not prof.get("configured"):
            return None
        if not (url.startswith("http://127.0.0.1") or url.startswith("http://localhost")):
            return None

        parsed = urllib.parse.urlparse(url)
        host = parsed.hostname or "127.0.0.1"
        port = parsed.port or 8020
        speaker_path = str((self.directory / prof["filename"]).resolve())
        speed = max(0.88, min(1.18, 1.0 + (int(rate_pct) / 180.0)))
        body = json.dumps(
            {
                "text": text,
                "speaker_wav": speaker_path,
                "language": "tr",
                "speed": round(speed, 2),
                "cancel_stale": cancel_stale,
            }
        ).encode("utf-8")

        conn = http.client.HTTPConnection(host, port, timeout=25)
        try:
            conn.request("POST", "/tts_stream", body=body, headers={"Content-Type": "application/json"})
            resp = conn.getresponse()
            if resp.status != 200:
                resp.read()
                conn.close()
                return None
            first = resp.read1(32768)
            if not first:
                conn.close()
                return None
        except Exception:
            try:
                conn.close()
            except Exception:
                pass
            return None

        def _gen() -> Generator[bytes, None, None]:
            try:
                yield first
                while True:
                    chunk = resp.read1(32768)
                    if not chunk:
                        break
                    yield chunk
            finally:
                try:
                    conn.close()
                except Exception:
                    pass

        return _gen()


class LocalXTTSManager:
    """Auto-starts and cleanly shuts down the local GPU XTTS-v2 server (.venv_xtts/xtts_server.py)."""

    def __init__(self, base_dir: Path = BASE_DIR, host: str = "127.0.0.1", port: int = 8020):
        self.base_dir = base_dir
        self.host = host
        self.port = port
        self.script_path = base_dir / "xtts_server.py"
        self.venv_dir = base_dir / ".venv_xtts"
        self._proc: Optional[subprocess.Popen[bytes]] = None
        self._lock = threading.Lock()
        self._status_cache: Optional[Dict[str, Any]] = None
        self._status_ts: float = 0.0

    def _python_exe(self) -> Optional[Path]:
        for name in ("pythonw.exe", "python.exe"):
            p = self.venv_dir / "Scripts" / name
            if p.is_file():
                return p
        return None

    def is_installed(self) -> bool:
        return self.script_path.is_file() and self._python_exe() is not None

    def get_status(self, force: bool = False) -> Dict[str, Any]:
        installed = self.is_installed()
        if not installed:
            return {"installed": False, "running": False, "ready": False, "loading": False}
        now = time.time()
        if not force and self._status_cache is not None and (now - self._status_ts) < 2.5:
            return self._status_cache
        try:
            with urllib.request.urlopen(f"http://{self.host}:{self.port}/health", timeout=0.35) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                st = {
                    "installed": True,
                    "running": True,
                    "ready": bool(data.get("ready")),
                    "loading": bool(data.get("loading")),
                    "device": data.get("device", ""),
                    "speaker": data.get("speaker", ""),
                    "error": data.get("error"),
                }
        except Exception:
            st = {"installed": True, "running": False, "ready": False, "loading": False}
        self._status_cache = st
        self._status_ts = now
        return st

    def is_ready_fast(self) -> bool:
        st = self.get_status(force=False)
        return bool(st.get("ready"))

    def ensure_started(self) -> bool:
        with self._lock:
            if not self.is_installed():
                return False
            st = self.get_status()
            if st.get("running"):
                return True
            if self._proc is not None and self._proc.poll() is None:
                return True
            py_exe = self._python_exe()
            if py_exe is None:
                return False
            flags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
            self._proc = subprocess.Popen(
                [
                    str(py_exe),
                    str(self.script_path),
                    "--host",
                    self.host,
                    "--port",
                    str(self.port),
                    "--parent-pid",
                    str(os.getpid()),
                ],
                cwd=str(self.base_dir),
                stdin=subprocess.DEVNULL,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
                creationflags=flags,
            )
            return True

    def shutdown(self) -> None:
        with self._lock:
            proc = self._proc
            self._proc = None
        if proc is None:
            return
        try:
            req = urllib.request.Request(f"http://{self.host}:{self.port}/shutdown", data=b"{}", method="POST")
            urllib.request.urlopen(req, timeout=1.5).read()
        except Exception:
            pass
        try:
            proc.wait(timeout=3.0)
        except Exception:
            try:
                proc.terminate()
            except Exception:
                pass
