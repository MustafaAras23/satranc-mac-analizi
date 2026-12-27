---
title: Satranc Mac Analizi
emoji: ♟️
colorFrom: green
colorTo: gray
sdk: docker
app_port: 7860
---

# Stockfish 19 — Satranç Stüdyosu

Türkçe koçluk, kalibreli Elo botları, ünlü Büyükustalar, açılış akademisi ve Stockfish maç analizi sunan minimalist satranç masaüstü/web uygulaması.

## Özellikler
- **VS Arena:** Boltzmann/Softmax tabanlı 15 kalibreli Elo botu (`400–3200 Elo`) ve kendi açılış repertuvarlarına sahip 10 ünlü Büyükusta (Morphy, Capablanca, Tal, Polgár, Karpov, Fischer, Nakamura, Anand, Kasparov, Carlsen).
- **Stockfish Maç Analizi:** Chess.com / Lichess PGN içe aktarma, hamle sınıflandırma (`Parlak`, `Harika`, `En İyi`, `Kusur`, `Hata`, `Büyük Hata`), Win% doğruluk puanı, değerlendirme grafiği ve taktik tespiti.
- **Lichess Bulmacaları + Koç:** Lichess açık kaynak (`CC0`) veritabanından seçilmiş `1000–2000 Elo` arası 400 taktik bulmaca, tema ve Elo filtresi, 3 kademeli koç ipucu, sesli Türkçe yönlendirme ve Stockfish analizine aktarım.
- **Açılış Akademisi:** 20 temel açılış için adım adım Türkçe anlatım ve interaktif pratik modu.
- **Türkçe Sesli Koç:** `edge-tts` sinirsel Türkçe sesler (`Ahmet` / `Emel`) ve isteğe bağlı yerel GPU **XTTS-v2** ses klonlama sunucusu (`xtts_server.py`).
- **Minimalist Arayüz:** Katmanlı koyu tema, mat ahşap satranç tahtası, `Inter` + `JetBrains Mono` tipografi.

## Yerel Kurulum (Windows / Linux / macOS)

```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux / macOS:
# source .venv/bin/activate

pip install -r requirements.txt
```

1. **Stockfish motoru:**
   - **Windows:** Stockfish ikili dosyasını `engine/stockfish-windows-x86-64-universal.exe` olarak yerleştirin (veya `STOCKFISH_PATH` ortam değişkenini tanımlayın).
   - **Linux / macOS:** `apt install stockfish` veya `brew install stockfish` kurulumu otomatik algılanır.
2. **Başlatma:**
   ```bash
   python server.py --host 127.0.0.1 --port 8765 --open
   ```

## Docker / Bulut Yayınlama (Render · Hugging Face Spaces · Railway)

Depodaki `Dockerfile` ve `render.yaml` Linux `stockfish` paketini otomatik kurar ve uygulamayı `$PORT` (varsayılan `7860`) üzerinden başlatır:

```bash
docker build -t satranc-studyosu .
docker run -p 7860:7860 satranc-studyosu
```
