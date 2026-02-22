# 🌐 LinguaChat — Real-Time AI Translation Chat

A full-stack chat app where messages are **automatically translated** into each user's preferred language in real time.

---

## ✨ Features

| Feature             | Details                                     |
| ------------------- | ------------------------------------------- |
| 🌍 Real-time chat   | Socket.io — instant messaging               |
| 🤖 Auto translation | Google Gemini API                           |
| 🏠 Chat Rooms       | Create and switch between rooms             |
| 🎙️ Voice Messages   | Record audio and send to others             |
| 🔊 Text-to-Speech   | Click 🔊 to hear any message read aloud     |
| 👁️ View Original    | Toggle between translated and original text |
| 💾 MongoDB          | Messages persist across server restarts     |
| ⌨️ Typing indicator | See when others are typing                  |
| 🌙 Dark mode        | Toggle in top-right corner                  |

---

## 📁 Folder Structure

```
translate-chat/
├── backend/
│   ├── models/
│   │   ├── Message.js      ← Mongoose schema for messages
│   │   └── Room.js         ← Mongoose schema for rooms
│   ├── server.js           ← Express + Socket.io (rooms, voice, translation)
│   ├── translator.js       ← Gemini API translation helper
│   ├── .env.example        ← Copy to .env and fill values
│   └── package.json
│
└── frontend/
    └── src/
        ├── App.jsx                  ← Root (join/chat + dark mode)
        ├── socket.js                ← Shared Socket.io client
        ├── languages.js             ← Supported language list
        ├── components/
        │   ├── JoinScreen.jsx       ← Name + language picker
        │   ├── ChatScreen.jsx       ← Main chat (rooms, voice, messages)
        │   ├── Message.jsx          ← Bubble with TTS + toggle
        │   ├── RoomList.jsx         ← Room switcher sidebar
        │   └── VoiceRecorder.jsx    ← Hold-to-record mic button
        └── styles/
            ├── global.css           ← Variables + dark mode
            ├── join.css
            ├── chat.css             ← 3-column layout
            ├── message.css          ← Bubbles + voice player
            ├── rooms.css            ← Room list sidebar
            └── voice.css            ← Mic button + recording state
```

---

## ⚙️ Setup

### Step 1 — Get API Keys

**Gemini API Key** (free):

1. Go to https://aistudio.google.com/app/apikey
2. Sign in → Create API key → Copy it

**MongoDB** (choose one):

- **Local**: Install MongoDB Community → runs at `mongodb://localhost:27017`
- **Atlas (cloud, free)**: https://www.mongodb.com/atlas → Create cluster → Copy connection string

---

### Step 2 — Configure `.env`

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
GEMINI_API_KEY=AIzaSy-your-key-here
MONGO_URI=mongodb://localhost:27017/linguachat
PORT=4000
```

---

### Step 3 — Start the Backend

```bash
cd backend
npm install
npm run dev
```

You should see:

```
✅ Connected to MongoDB
🏠 Default rooms ready
🚀 Server at http://localhost:4000
```

> ⚠️ If MongoDB is not running, the server still works — it falls back to in-memory storage automatically.

---

### Step 4 — Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in two browser tabs and chat!

---

## 🏠 Chat Rooms

- Three default rooms: **#general**, **#study**, **#random**
- Click **+** in the sidebar to create a new room
- Click any room name to switch into it
- Each room has its own message history

## 🎙️ Voice Messages

1. Hold the 🎙️ mic button in the input bar
2. Speak your message
3. Release to send
4. Others see an audio player they can play back

## 🔊 Text-to-Speech

- Every message has a 🔊 button
- Click it to hear the translated text read aloud in your language
- Uses the browser's built-in `SpeechSynthesis` API — completely free

---

## 🛠️ Tech Stack

| Layer          | Technology                         |
| -------------- | ---------------------------------- |
| Frontend       | React 18 + Vite                    |
| Styling        | Plain CSS with variables           |
| Real-time      | Socket.io                          |
| Backend        | Node.js + Express                  |
| Database       | MongoDB + Mongoose                 |
| AI Translation | Google Gemini 1.5 Flash            |
| TTS            | Browser SpeechSynthesis API (free) |
