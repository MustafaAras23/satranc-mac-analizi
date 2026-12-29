---
title: Satranc Mac Analizi
emoji: ♟️
colorFrom: yellow
colorTo: gray
sdk: docker
app_port: 7860
---

# Stockfish 19 — Satranç Stüdyosu

Türkçe canlı sesli koç, kalibreli Elo botları, ünlü Büyükustalar, arkadaşla 1v1 VS odası, hızlı ve kalibreli Stockfish 19 maç incelemesi, Lichess bulmacaları, açılış akademisi, 6 canlı 60fps dünya ve 22 Full-HD fotoğraf arka planı sunan cam efektli satranç stüdyosu.

## Öne Çıkan Özellikler
- **VS Arena & Arkadaşla 1v1 VS:**
  - Boltzmann/Softmax kalibreli **15 Elo botu (`400–3200 Elo`)** ve kendi açılış repertuvarlarına sahip **10 ünlü Büyükusta** (Morphy, Capablanca, Tal, Polgár, Karpov, Fischer, Nakamura, Anand, Kasparov, Carlsen).
  - **Arkadaşla VS (Aynı Cihaz & Canlı Davet Kodu):** Saat kontrollü, maç boyunca gösterge çubuğu ve koç yorumunu gizleyen adil mod + maç sonu tek tıkla Stockfish analizi.
  - Sağ tıkla kare işaretleme, taktik ok (L şeklinde at oku dahil) ve **anlık Ön Hamle (Premove)** desteği.
- **Hızlı & Kalibreli Stockfish 19 Oyun İncelemesi:**
  - Chess.com / Lichess PGN içe aktarma, **7.982 konumlu Türkçe ECO açılış kitabı (A00–E99)**, sıfırlanmayan Hash ile `~5–20 sn` analiz (`Hızlı`, `Dengeli`, `Derin`, `Ultra` modları).
  - Expected Points / Win% kalibrasyonlu hamle sınıflandırma (`Parlak !!`, `Çok iyi !`, `En iyi ★`, `Mükemmel ✓`, `İyi`, `Kitap`, `Kusur`, `Hata`, `Kaçırılan hamle ✕`, `Büyük Hata ??`), doğruluk puanı, tahmini Oyun Puanı ve şeffaf cam inceleme karnesi.
- **Düşük Gecikmeli Canlı Akışlı Türkçe Sesli Koç & Tahta Ses Paketleri:**
  - Kalıcı bağlantılı canlı akışlı (`edge-tts` MP3 stream) Türkçe sesler (`Ahmet` / `Emel`) + isteğe bağlı yerel GPU **XTTS-v2** canlı PCM akışı (`xtts_server.py`), anında iptal ve önbellek.
  - **Paket 1 (Stüdyo Klasik)** ve **Paket 2 (Chess.com Klasik)** taş/şah/rok/terfi/maç ses paketleri + önizleme barı.
- **Lichess Bulmacaları + Açılış Akademisi:**
  - Lichess `CC0` veritabanından `1000–2000 Elo` arası 400 taktik bulmaca + 20 temel açılış için adım adım Türkçe pratik modu.
- **Cam Efektli Stüdyo, 28 Arka Plan & 12 Animasyonlu Kral Emojisi:**
  - **6 Canlı 60 FPS Dünya:** WebGL 3B Dönen Dünya, Meteor Yağmuru, Canlı Tokyo Yağmuru, Canlı Kuzey Işıkları (Aurora), Canlı Kyoto Kiraz Çiçekleri & Fenerler ve Canlı Kar Yağışı.
  - **22 Full-HD Fotoğraf Arka Planı** (Uzay, Şehirler, Doğa, Salon & Kış), **18 tahta teması** (`Saydam Kristal` dahil), **12 taş seti** (`Kozmik Kristal` dahil), açılır-kapanır yan panel.
  - **`HE HE HE HA! 😂`** dahil **12 Clash Royale tarzı animasyonlu Kral tepki emojisi**.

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
