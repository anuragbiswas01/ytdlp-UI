# 🚀 How to Start Guide - YT-DLP Downloader Web UI

This guide provides step-by-step instructions for deploying and running the **YT-DLP Downloader Web UI** on your local machine or personal server.

---

## 🔑 Default Credentials

On initial database setup, a default administrator account is automatically created:

| Setting | Default Value |
| :--- | :--- |
| **URL** | `http://localhost:5050` (or `http://<server-ip>:5050`) |
| **Username** | `admin` |
| **Password** | `adminpassword` |
| **Role** | Administrator (`admin`) |

---

## 📥 How to Install `yt-dlp`

*(Note: The command is **`yt-dlp`** with a hyphen).*

### On Windows (Recommended)

Choose any of the following installation methods:

#### Method A: Using `winget` (Windows Package Manager)
Open PowerShell and run:
```powershell
winget install yt-dlp
```

#### Method B: Using Python `pip`
```powershell
python -m pip install -U yt-dlp
```

#### Method C: Direct Executable Download
1. Download `yt-dlp.exe` from GitHub: [Download yt-dlp.exe](https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp.exe)
2. Place `yt-dlp.exe` into `C:\Windows` (or add its folder to your System PATH).

---

### On Linux (Ubuntu / Debian / Personal Server)

```bash
# Download latest executable
sudo curl -L https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp -o /usr/local/bin/yt-dlp
sudo chmod a+rx /usr/local/bin/yt-dlp
```
Or via pip:
```bash
pip install -U yt-dlp
```

---

### On macOS

```bash
brew install yt-dlp
```

---

### 🎥 Install `ffmpeg` (Recommended for High Quality 1080p+ & Audio)

- **Windows**: `winget install ffmpeg`
- **Linux**: `sudo apt update && sudo apt install -y ffmpeg`
- **macOS**: `brew install ffmpeg`

---

### ✅ Verify Installation

Run this command in terminal/PowerShell:
```powershell
yt-dlp --version
```
If installed correctly, it will print the version date (e.g. `2024.12.23` or similar).

---

## ⚡ 1-Click Quick Start (Monorepo)

### Step 1: Install Monorepo Dependencies
```bash
npm run setup
```

### Step 2: Build & Start Service
```bash
npm start
```

### Step 3: Log In
Open **`http://localhost:5050`** and log in with:
- **Username**: `admin`
- **Password**: `adminpassword`
