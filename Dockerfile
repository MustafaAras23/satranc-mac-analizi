FROM python:3.11-slim

RUN apt-get update && apt-get install -y --no-install-recommends stockfish \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

ENV STOCKFISH_PATH=/usr/games/stockfish
ENV PORT=7860

EXPOSE 7860

CMD ["sh", "-c", "python server.py --host 0.0.0.0 --port ${PORT:-7860}"]
