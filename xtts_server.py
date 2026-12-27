"""Local GPU XTTS-v2 Voice Cloning Server for Satranç Maç Analizi.

- Uses precomputed 14-clip Sabo speaker latents (custom_sounds/sabo_xtts_latents.pt)
  for high-fidelity Turkish voice cloning on CUDA (RTX 5070).
- Normalizes Turkish chess notation (squares like f3 -> "fe üç", castling, scores, etc.)
  and splits long commentary into safe XTTS sentence chunks.
- Caches synthesized WAV audio in memory for instant replay (<5 ms).
- Watches parent process PID so it shuts down cleanly and releases GPU VRAM when
  Satranç Maç Analizi closes.
"""

from __future__ import annotations

import argparse
from collections import OrderedDict
import hashlib
import io
import json
import os
import re
import signal
import sys
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

os.environ.setdefault("COQUI_TOS_AGREED", "1")
os.environ.setdefault("TORCH_FORCE_NO_WEIGHTS_ONLY_LOAD", "1")
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")

import numpy as np
import psutil
import pyloudnorm as pyln
import soundfile as sf
import torch
import torchaudio

BASE_DIR = Path(__file__).resolve().parent
CUSTOM_DIR = BASE_DIR / "custom_sounds"
SABO_LATENTS_PATH = CUSTOM_DIR / "sabo_xtts_latents.pt"
SABO_REF_PATH = CUSTOM_DIR / "reference_voice.wav"


def _safe_torchaudio_load(path: Any, *args: Any, **kwargs: Any) -> Tuple[torch.Tensor, int]:
    """Load audio via soundfile (with librosa fallback) to bypass Windows torchcodec DLL issues."""
    path_str = str(path)
    try:
        data, sr = sf.read(path_str, dtype="float32", always_2d=True)
        return torch.from_numpy(data.T.copy()), int(sr)
    except Exception:
        import librosa

        y, sr = librosa.load(path_str, sr=None, mono=False)
        if y.ndim == 1:
            y = y[np.newaxis, :]
        return torch.from_numpy(np.ascontiguousarray(y, dtype=np.float32)), int(sr)


torchaudio.load = _safe_torchaudio_load  # type: ignore[assignment]

_FILE_TR = {
    "a": "a",
    "b": "be",
    "c": "ce",
    "d": "de",
    "e": "e",
    "f": "fe",
    "g": "ge",
    "h": "haş",
}
_RANK_TR = {
    "1": "bir",
    "2": "iki",
    "3": "üç",
    "4": "dört",
    "5": "beş",
    "6": "altı",
    "7": "yedi",
    "8": "sekiz",
}
_PIECE_TR = {
    "N": "At",
    "B": "Fil",
    "R": "Kale",
    "Q": "Vezir",
    "K": "Şah",
    "A": "At",
    "F": "Fil",
    "V": "Vezir",
    "Ş": "Şah",
}

_EMOJI_RE = re.compile(
    "[\U00010000-\U0010ffff\u2600-\u27bf\u2300-\u23ff\ufe0f\u200d]+",
    flags=re.UNICODE,
)


def _expand_square(m: re.Match[str]) -> str:
    f_ch = m.group(1).lower()
    r_ch = m.group(2)
    return f"{_FILE_TR[f_ch]} {_RANK_TR[r_ch]}"


def _expand_piece_move(m: re.Match[str]) -> str:
    piece = _PIECE_TR.get(m.group(1), "")
    capture = " alış " if m.group(2) == "x" else " "
    sq = f"{_FILE_TR[m.group(3)]} {_RANK_TR[m.group(4)]}"
    suffix = ""
    if m.group(5) == "#":
        suffix = " şah mat"
    elif m.group(5) == "+":
        suffix = " şah"
    return f"{piece}{capture}{sq}{suffix}"


def normalize_turkish_chess_text(text: str) -> str:
    """Make chess commentary read cleanly and naturally in Turkish XTTS-v2."""
    s = (text or "").strip()
    if not s:
        return ""

    s = _EMOJI_RE.sub(" ", s)
    s = s.replace("→", " konumundan ")
    s = s.replace("—", ", ").replace("–", ", ").replace("·", ", ")
    s = re.sub(r"\b(?:O-O-O|0-0-0)\b", "uzun rok", s)
    s = re.sub(r"\b(?:O-O|0-0)\b", "kısa rok", s)

    # Piece moves like Nf3, Af3, Fd5, Ve2+, Şg1, Qxf7#
    s = re.sub(
        r"\b([NBRQKAFVŞ])(x?)([a-h])([1-8])([+#]?)\b",
        _expand_piece_move,
        s,
    )
    # Standalone chess squares like e4, f3, d5, h7
    s = re.sub(r"\b([a-h])([1-8])\b", _expand_square, s)

    # Chess scores & terms
    s = re.sub(r"\bStockfish\b", "Stokfiş", s, flags=re.IGNORECASE)
    s = re.sub(r"\bELO\b", "elo", s, flags=re.IGNORECASE)
    s = re.sub(r"\bGM\b", "büyük usta", s)
    s = re.sub(r"\bM(\d+)\b", r"\1 hamlede mat", s)
    s = re.sub(r"\+(\d+)[.,](\d+)", r"artı \1 virgül \2", s)
    s = re.sub(r"-(\d+)[.,](\d+)", r"eksi \1 virgül \2", s)
    s = re.sub(r"%(\d+)[.,](\d+)", r"yüzde \1 virgül \2", s)
    s = re.sub(r"%(\d+)", r"yüzde \1", s)
    s = re.sub(r"\(\s*\)", "", s)

    # Punctuation cleanup (avoid !!, ??, ?!, raw #, +)
    s = s.replace("!!", "!").replace("??", "!").replace("?!", "!").replace("!?", "!")
    s = s.replace("#", " şah mat ").replace("★", "")
    s = re.sub(r"[()\[\]{}\"'`~^*_<>|\\/@]", " ", s)
    s = re.sub(r"\s+([.,!?])", r"\1", s)
    s = re.sub(r"([.,!?]){2,}", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip()

    if s and s[-1] not in ".!?":
        s += "."
    return s


def split_turkish_sentences(text: str, max_chars: int = 200) -> List[str]:
    """Split text into natural Turkish chunks strictly under XTTS-v2 token limit."""
    raw_parts = [p.strip() for p in re.split(r"(?<=[.!?])\s+", text) if p.strip()]
    chunks: List[str] = []
    for part in raw_parts:
        if len(part) <= max_chars:
            if chunks and len(chunks[-1]) + 1 + len(part) <= max_chars:
                chunks[-1] = f"{chunks[-1]} {part}"
            else:
                chunks.append(part)
            continue
        # Sub-split long sentences on commas or words
        sub_parts = [sp.strip() for sp in re.split(r"(?<=[,;:])\s+", part) if sp.strip()]
        cur = ""
        for sp in sub_parts:
            if len(sp) > max_chars:
                for word in sp.split():
                    if len(cur) + 1 + len(word) > max_chars and cur:
                        chunks.append(cur.strip())
                        cur = word
                    else:
                        cur = f"{cur} {word}".strip()
            elif len(cur) + 1 + len(sp) > max_chars and cur:
                chunks.append(cur.strip())
                cur = sp
            else:
                cur = f"{cur} {sp}".strip()
        if cur:
            chunks.append(cur.strip())
    return [c if c[-1] in ".!?" else f"{c}." for c in chunks if c]


def apply_cosine_fades(x: np.ndarray, sr: int = 24000, fade_ms: float = 8.0) -> np.ndarray:
    y = x.copy()
    n = min(len(y) // 4, int(sr * fade_ms / 1000.0))
    if n > 0:
        t = np.linspace(0.0, np.pi, n, dtype=np.float32)
        y[:n] *= 0.5 * (1.0 - np.cos(t))
        y[-n:] *= 0.5 * (1.0 + np.cos(t))
    return y


def trim_silence(x: np.ndarray, sr: int = 24000, thresh_db: float = -46.0, pad_ms: float = 35.0) -> np.ndarray:
    if len(x) < int(sr * 0.1):
        return x
    win = int(sr * 0.01)
    hop = win
    thresh = 10.0 ** (thresh_db / 20.0)
    n_frames = len(x) // hop
    if n_frames <= 2:
        return x
    frames = x[: n_frames * hop].reshape(n_frames, hop)
    rms = np.sqrt(np.mean(frames * frames, axis=1))
    active = np.where(rms > thresh)[0]
    if len(active) == 0:
        return x
    pad = int(sr * pad_ms / 1000.0)
    i0 = max(0, int(active[0]) * hop - pad)
    i1 = min(len(x), (int(active[-1]) + 1) * hop + pad)
    return x[i0:i1]


class SaboXTTSEngine:
    """Thread-safe XTTS-v2 engine with precomputed multi-clip Sabo speaker latents and LRU cache."""

    def __init__(self, max_cache: int = 200):
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self._model: Any = None
        self._ready = threading.Event()
        self._loading = True
        self._error: Optional[str] = None
        self._infer_lock = threading.Lock()
        self._cache_lock = threading.Lock()
        self._audio_cache: OrderedDict[str, bytes] = OrderedDict()
        self._max_cache = max_cache
        self._speaker_cache: Dict[str, Tuple[torch.Tensor, torch.Tensor]] = {}
        self._sabo_latents: Optional[Tuple[torch.Tensor, torch.Tensor]] = None
        self._sabo_ref_sig: Optional[Tuple[int, int]] = None
        self._meter = pyln.Meter(24000)

    def start_loading_async(self) -> None:
        threading.Thread(target=self._load_model, daemon=True).start()

    def _load_model(self) -> None:
        t0 = time.time()
        try:
            from TTS.api import TTS

            tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2").to(self.device)
            self._model = tts.synthesizer.tts_model
            self._model.eval()

            if SABO_LATENTS_PATH.is_file():
                saved = torch.load(str(SABO_LATENTS_PATH), map_location=self.device, weights_only=False)
                self._sabo_latents = (
                    saved["gpt_cond_latent"].to(self.device),
                    saved["speaker_embedding"].to(self.device),
                )
                if SABO_REF_PATH.is_file():
                    st = SABO_REF_PATH.stat()
                    self._sabo_ref_sig = (int(st.st_size), int(st.st_mtime))
                print(f"[XTTS] Loaded precomputed Sabo latents from {SABO_LATENTS_PATH.name}", flush=True)

            print(f"[XTTS] Ready on {self.device} in {time.time() - t0:.1f}s", flush=True)
        except Exception as exc:
            self._error = str(exc)
            print(f"[XTTS] Load error: {exc}", flush=True)
        finally:
            self._loading = False
            self._ready.set()

    def status(self) -> Dict[str, Any]:
        return {
            "ok": self._error is None,
            "ready": self._ready.is_set() and self._model is not None and self._error is None,
            "loading": self._loading,
            "error": self._error,
            "device": self.device,
            "speaker": "Sabo" if self._sabo_latents is not None else "Custom",
            "cache_size": len(self._audio_cache),
        }

    def _get_latents(self, speaker_wav: str) -> Tuple[torch.Tensor, torch.Tensor, str]:
        # Prefer precomputed 14-clip Sabo latents whenever using the default Sabo voice profile
        use_sabo = False
        if self._sabo_latents is not None:
            if not speaker_wav:
                use_sabo = True
            else:
                p = Path(speaker_wav)
                if p.resolve() == SABO_REF_PATH.resolve() and p.is_file():
                    st = p.stat()
                    sig = (int(st.st_size), int(st.st_mtime))
                    if self._sabo_ref_sig is None or sig == self._sabo_ref_sig:
                        use_sabo = True
                elif "sabo" in p.name.lower():
                    use_sabo = True

        if use_sabo and self._sabo_latents is not None:
            return self._sabo_latents[0], self._sabo_latents[1], "sabo_multi_14"

        p = Path(speaker_wav)
        if not p.is_file():
            if self._sabo_latents is not None:
                return self._sabo_latents[0], self._sabo_latents[1], "sabo_multi_14"
            raise FileNotFoundError(f"Referans ses bulunamadı: {speaker_wav}")

        st = p.stat()
        key = f"{p.resolve()}|{st.st_size}|{int(st.st_mtime)}"
        cached = self._speaker_cache.get(key)
        if cached is not None:
            return cached[0], cached[1], key

        with torch.no_grad():
            gpt_cond_latent, speaker_embedding = self._model.get_conditioning_latents(
                audio_path=[str(p)],
                gpt_cond_len=30,
                gpt_cond_chunk_len=6,
                max_ref_length=60,
                sound_norm_refs=False,
            )
        self._speaker_cache[key] = (gpt_cond_latent, speaker_embedding)
        return gpt_cond_latent, speaker_embedding, key

    def synthesize_wav(
        self,
        text: str,
        speaker_wav: str = "",
        language: str = "tr",
        speed: float = 1.0,
    ) -> bytes:
        # Wait up to 30s if still loading on initial cold boot
        if not self._ready.wait(timeout=30.0):
            raise TimeoutError("XTTS-v2 modeli hâlâ yükleniyor.")
        if self._error or self._model is None:
            raise RuntimeError(f"XTTS-v2 başlatılamadı: {self._error}")

        clean_text = normalize_turkish_chess_text(text)
        if not clean_text:
            raise ValueError("Seslendirilecek metin boş.")
        if len(clean_text) > 700:
            clean_text = clean_text[:700]

        speed = max(0.85, min(1.22, float(speed)))
        lang = (language or "tr").strip().lower()[:2]

        with self._infer_lock:
            gpt_cond_latent, speaker_embedding, spk_key = self._get_latents(speaker_wav)
            cache_raw = f"{spk_key}|{lang}|{speed:.2f}|{clean_text}".encode("utf-8")
            cache_id = hashlib.sha1(cache_raw).hexdigest()

            with self._cache_lock:
                hit = self._audio_cache.get(cache_id)
                if hit is not None:
                    self._audio_cache.move_to_end(cache_id)
                    return hit

            chunks = split_turkish_sentences(clean_text, max_chars=200)
            wav_parts: List[np.ndarray] = []
            gap = np.zeros(int(24000 * 0.11), dtype=np.float32)

            for i, chunk in enumerate(chunks):
                with torch.no_grad():
                    out = self._model.inference(
                        text=chunk,
                        language=lang,
                        gpt_cond_latent=gpt_cond_latent,
                        speaker_embedding=speaker_embedding,
                        temperature=0.65,
                        length_penalty=1.0,
                        repetition_penalty=5.0,
                        top_k=50,
                        top_p=0.85,
                        speed=speed,
                        enable_text_splitting=False,
                    )
                w = np.asarray(out["wav"], dtype=np.float32)
                w = trim_silence(w, sr=24000)
                w = apply_cosine_fades(w, sr=24000, fade_ms=8.0)
                wav_parts.append(w)
                if i + 1 < len(chunks):
                    wav_parts.append(gap)

            full_wav = np.concatenate(wav_parts) if wav_parts else np.zeros(2400, dtype=np.float32)
            # Pad tiny edges so audio players don't clip initial transient
            full_wav = np.concatenate([
                np.zeros(int(24000 * 0.03), dtype=np.float32),
                full_wav,
                np.zeros(int(24000 * 0.05), dtype=np.float32),
            ])

            # Loudness normalization (-16 LUFS, peak <= -1.0 dBFS, 0 clipping)
            try:
                if len(full_wav) >= 12000:
                    lufs = self._meter.integrated_loudness(full_wav)
                    if np.isfinite(lufs) and lufs > -55.0:
                        gain_db = float(np.clip(-16.0 - lufs, -12.0, 14.0))
                        full_wav = full_wav * (10.0 ** (gain_db / 20.0))
            except Exception:
                pass
            pk = float(np.max(np.abs(full_wav)))
            if pk > 0.891:
                full_wav = full_wav * (0.891 / pk)

            buf = io.BytesIO()
            sf.write(buf, full_wav, 24000, format="WAV", subtype="PCM_16")
            wav_bytes = buf.getvalue()

            with self._cache_lock:
                self._audio_cache[cache_id] = wav_bytes
                self._audio_cache.move_to_end(cache_id)
                while len(self._audio_cache) > self._max_cache:
                    self._audio_cache.popitem(last=False)

            return wav_bytes


engine = SaboXTTSEngine()
server_ref: Optional[ThreadingHTTPServer] = None


class XTTSRequestHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        return

    def _send_json(self, obj: Dict[str, Any], status: int = 200) -> None:
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:
        if self.path.startswith("/health"):
            self._send_json(engine.status())
            return
        self._send_json({"ok": False, "error": "Not found"}, status=404)

    def do_POST(self) -> None:
        if self.path.startswith("/shutdown"):
            self._send_json({"ok": True, "stopping": True})
            if server_ref is not None:
                threading.Thread(target=server_ref.shutdown, daemon=True).start()
            return

        if self.path.startswith("/tts_to_audio"):
            try:
                length = int(self.headers.get("Content-Length", "0"))
                raw = self.rfile.read(length) if length > 0 else b"{}"
                data = json.loads(raw.decode("utf-8"))
                text = data.get("text", "")
                speaker_wav = data.get("speaker_wav", "")
                language = data.get("language", "tr")
                speed = float(data.get("speed", 1.0))

                wav_bytes = engine.synthesize_wav(
                    text=text,
                    speaker_wav=speaker_wav,
                    language=language,
                    speed=speed,
                )
                self.send_response(HTTPStatus.OK)
                self.send_header("Content-Type", "audio/wav")
                self.send_header("Content-Length", str(len(wav_bytes)))
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                self.wfile.write(wav_bytes)
            except TimeoutError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=503)
            except ValueError as exc:
                self._send_json({"ok": False, "error": str(exc)}, status=400)
            except Exception as exc:
                self._send_json({"ok": False, "error": f"XTTS sentez hatası: {exc}"}, status=500)
            return

        self._send_json({"ok": False, "error": "Not found"}, status=404)


def watch_parent_pid(parent_pid: int, srv: ThreadingHTTPServer) -> None:
    while True:
        time.sleep(3.0)
        if not psutil.pid_exists(parent_pid):
            threading.Thread(target=srv.shutdown, daemon=True).start()
            return


def main() -> None:
    global server_ref
    parser = argparse.ArgumentParser(description="Sabo XTTS-v2 Local Voice Cloning Server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8020)
    parser.add_argument("--parent-pid", type=int, default=0)
    args = parser.parse_args()

    engine.start_loading_async()
    srv = ThreadingHTTPServer((args.host, args.port), XTTSRequestHandler)
    srv.daemon_threads = True
    server_ref = srv

    def _stop(signum: int, frame: Any) -> None:
        threading.Thread(target=srv.shutdown, daemon=True).start()

    signal.signal(signal.SIGINT, _stop)
    signal.signal(signal.SIGTERM, _stop)

    if args.parent_pid > 0:
        threading.Thread(target=watch_parent_pid, args=(args.parent_pid, srv), daemon=True).start()

    print(f"[XTTS] Listening on http://{args.host}:{args.port}", flush=True)
    try:
        srv.serve_forever()
    finally:
        srv.server_close()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()


if __name__ == "__main__":
    main()
