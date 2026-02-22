// ============================================================
// Message.jsx — Renders a single chat message
// Supports:
//   ✅ Text messages with translated/original toggle
//   ✅ Voice messages with audio player
//   ✅ Text-to-Speech button (browser built-in, free!)
// ============================================================

import { useState } from "react";
import "../styles/message.css";

function Message({ message, isOwn, userLanguage }) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [speaking, setSpeaking] = useState(false); // Is TTS playing?

  // Get the translation for this user's language (fall back to original)
  const translatedText =
    message.translations[userLanguage] || message.originalText;

  // Show toggle button only if translation is different from original
  const hasTranslation = translatedText !== message.originalText;

  // Which text is currently being shown?
  const displayText = showOriginal ? message.originalText : translatedText;

  // Format time: "14:32"
  const time = new Date(message.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  // ── Text-to-Speech ──────────────────────────────────────
  // Uses the browser's built-in SpeechSynthesis API — 100% free!
  const handleSpeak = () => {
    if (!window.speechSynthesis) {
      alert("Your browser does not support Text-to-Speech.");
      return;
    }

    if (speaking) {
      // Stop current speech
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(displayText);

    // Set language so TTS uses the right accent/voice
    utterance.lang = userLanguage;
    utterance.rate = 0.95; // Slightly slower = clearer

    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  // ── Render ─────────────────────────────────────────────
  return (
    <div className={`message-wrapper ${isOwn ? "own" : "other"}`}>
      {/* Sender name (for other people's messages only) */}
      {!isOwn && <div className="message-sender">{message.senderName}</div>}

      <div
        className={`message-bubble ${isOwn ? "bubble-own" : "bubble-other"}`}
      >
        {/* ── Voice Message: show audio player ── */}
        {message.messageType === "voice" && message.audioData ? (
          <div className="voice-player">
            <span className="voice-icon">🎙️</span>
            <audio controls src={message.audioData} className="audio-element" />
          </div>
        ) : null}

        {/* ── Text content (for text messages, or transcript of voice) ── */}
        {message.messageType === "text" && (
          <p className="message-text">{displayText}</p>
        )}

        {/* If voice had a transcript, show it below the player */}
        {message.messageType === "voice" &&
          message.originalText !== "[Voice Message]" && (
            <p className="message-text voice-transcript">📝 {displayText}</p>
          )}

        {/* Translation badge */}
        {!showOriginal && hasTranslation && message.messageType === "text" && (
          <span className="translated-badge">
            🌐 Translated from {message.senderLanguage?.toUpperCase()}
          </span>
        )}

        {/* Footer: timestamp, TTS button, toggle */}
        <div className="message-footer">
          <span className="message-time">{time}</span>

          {/* Text-to-Speech button */}
          <button
            className={`tts-btn ${speaking ? "tts-active" : ""}`}
            onClick={handleSpeak}
            title={speaking ? "Stop speaking" : "Read aloud"}
          >
            {speaking ? "⏹️" : "🔊"}
          </button>

          {/* Toggle original/translated */}
          {hasTranslation && message.messageType === "text" && (
            <button
              className="toggle-btn"
              onClick={() => setShowOriginal((p) => !p)}
            >
              {showOriginal ? "View Translation" : "View Original"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Message;
