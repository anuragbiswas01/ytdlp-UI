# 📌 YT-DLP Downloader Web UI - TODOS & Roadmap

This document tracks upcoming features, improvements, and planned technical enhancements.

---

## 🎯 High Priority Tasks

- [ ] **Full Filename Encryption Implementation**:
  - Extend server filename generator to hash original titles with AES-256 / SHA-256 before saving to disk.
  - Store original title in SQLite database for authorized web UI retrieval while keeping server disk anonymous.
- [ ] **Full Extension Masking Implementation**:
  - Implement MIME mask headers when serving files.
  - Rename files on server storage with generic `.dat` extension and dynamically reconstruct original extension on HTTP download response.
- [ ] **Playlist Download Support**:
  - Parse YouTube playlist URLs (`/playlist?list=...`).
  - Add batch item selection modal on Dashboard before queuing entire playlist.

---

## 🔧 Feature Extensions & Settings

- [ ] **Bandwidth / Speed Limit Setting**:
  - Add configurable download speed cap (`--limit-rate 5M`) per user in Settings page.
- [ ] **Custom Format Selector**:
  - Allow advanced users to input custom `yt-dlp` format strings (e.g. `bestvideo[height<=1080]+bestaudio/best`).
- [ ] **Admin Management Dashboard**:
  - Allow admin users (`role === 'admin'`) to view server storage disk usage, manage all registered user accounts, and delete stalled processes.
- [ ] **Subtitles & Metadata Embedding**:
  - Add toggle for embedding video subtitles (`--embed-subs`) and thumbnail metadata into downloaded MP4/MP3 files.

---

## 🚢 Deployment & Infrastructure

- [ ] **Docker & Docker-Compose Setup**:
  - Add `Dockerfile` with pre-installed `yt-dlp` and `ffmpeg` binaries.
  - Add `docker-compose.yml` for instant 1-click deployment.
- [ ] **Systemd Service Setup**:
  - Create `ytdlp-ui.service` file template for Linux server auto-restart on boot.
- [ ] **Web Push / Desktop Notifications**:
  - Trigger browser notification when a long background download finishes.
