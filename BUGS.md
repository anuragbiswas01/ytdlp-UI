# 🐛 YT-DLP Downloader Web UI - Known Issues & Troubleshooting

This document lists known edge cases, system quirks, and recommended solutions.

---

## 🛠️ Known Edge Cases & Handling

### 1. `yt-dlp` Binary Missing on Host Environment
- **Symptom**: Spawning `yt-dlp` child process throws `ENOENT` error.
- **Current Mitigation**: The backend includes an automatic simulation fallback mode to prevent app crashes when testing environments without `yt-dlp`.
- **Solution for Server**: Ensure `yt-dlp` is installed on your server host system:
  ```bash
  pip install -U yt-dlp
  # or on Ubuntu/Debian:
  sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
  sudo chmod a+rx /usr/local/bin/yt-dlp
  ```

---

### 2. Windows Port Reservation Conflict (`EACCES: permission denied 0.0.0.0:5000`)
- **Symptom**: Server fails to bind to default port 5000 on Windows due to Hyper-V / WSL port exclusion ranges.
- **Current Mitigation**: Default port changed to `5050` in `server.js` and frontend API client.
- **Solution**: Set custom port via environment variable `PORT=5050` in `backend/.env`.

---

### 3. YouTube Bot Detection / Rate Limiting (429 HTTP Error)
- **Symptom**: `yt-dlp` stdout returns `Sign in to confirm you're not a bot` or HTTP 429.
- **Workaround / Fix**:
  - Pass a cookies file to `yt-dlp` by placing `cookies.txt` in the backend directory.
  - Command argument in `downloadManager.js`: `--cookies backend/cookies.txt`.

---

### 4. Merging Video and Audio Formats Requires `ffmpeg`
- **Symptom**: Downloading high resolution (1080p / 4K) separately results in video-only file if `ffmpeg` is missing.
- **Solution**: Install `ffmpeg` on your server host:
  ```bash
  # Linux
  sudo apt install ffmpeg
  # macOS
  brew install ffmpeg
  ```

---

### 5. Large File Download Memory Usage
- **Symptom**: Downloading large 4K files or video files > 2GB can exhaust disk space.
- **Workaround**: Configure periodic cleanup cron job or delete old records via the Downloads history page.
