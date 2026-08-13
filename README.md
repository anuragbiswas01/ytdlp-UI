# YT-DLP Downloader Web UI (Monorepo)

A modern, mobile-first Web Application for downloading videos and audio using `yt-dlp`. Built as a monorepo with an Express & SQLite backend and a React 19 + Tailwind CSS v4 frontend.

![Design](https://img.shields.io/badge/Design-Solid_Colors_No_Gradients-blue)
![Stack](https://img.shields.io/badge/Stack-Express_|_SQLite_|_React_|_Tailwind_v4-black)

---

## 🔑 Quick Start & Default Credentials

See the full [GETTING_STARTED.md](GETTING_STARTED.md) guide for detailed instructions.

On initial setup, default administrator credentials are automatically created:

- **Web UI URL**: `http://localhost:5050`
- **Username**: `admin`
- **Password**: `adminpassword`

---

## ⚡ 1-Click Launch Command

```bash
# 1. Install dependencies
npm run setup

# 2. Build & launch server (Single Command)
npm start
```

Access Web UI at **`http://localhost:5050`**

---

## 🌟 Key Features

- 📱 **Mobile-First & Component-Based**: Mobile **Bottom Navigation Bar** + Desktop **Left Sidebar**.
- 🎨 **Solid Color Theme Engine (No Gradients)**:
  - **Dark Mode**: Black (`#09090b`), Dark Gray (`#141418`), Pure White text.
  - **Light Mode**: Clean White (`#ffffff`), Gray (`#f8fafc`), Cobalt Blue Accent (`#2563eb`).
- 🔐 **User Access Control**: SQLite-backed authentication (JWT tokens, bcrypt password hashing, role management).
- 🔍 **Video Link Inspector**: Inspect title, duration, uploader, thumbnail, and format options (1080p, 720p, Audio MP3).
- ⚡ **Real-Time Download Queue**: Track progress percentage, download speed, and ETA powered by Server-Sent Events (SSE).
- ⚙️ **Configurable Settings**: Feature flags prepared for extensions such as **Filename Encryption** and **Extension Masking**.
- 🚀 **Monorepo Single-Port Deployment**: Express backend serves the React frontend build on port 5050.

---

## 🛠️ Project Structure

```text
ytdlp-UI/
├── GETTING_STARTED.md        # Step-by-step startup guide & default credentials
├── README.md                 # Project overview & architecture
├── TODOS.md                  # Roadmap & planned features
├── BUGS.md                   # Troubleshooting & known edge cases
├── package.json              # Root monorepo configuration
├── backend/                  # Express API & SQLite Database
└── frontend/                 # React 19 + Tailwind CSS v4 UI
```

---

## 📜 Documentation Files

- 📖 [Getting Started Guide](GETTING_STARTED.md) - Default credentials & server PM2/Nginx setup
- 📌 [TODOS & Roadmap](TODOS.md) - Future features & extensions
- 🐛 [Known Issues & Troubleshooting](BUGS.md) - Edge case solutions
