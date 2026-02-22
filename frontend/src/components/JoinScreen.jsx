// ============================================================
// JoinScreen.jsx — The landing page where users pick a name
// and their preferred language before entering the chat
// ============================================================

import { useState } from "react";
import { LANGUAGES } from "../languages.js";
import "../styles/join.css";

function JoinScreen({ onJoin }) {
  const [username, setUsername] = useState("");
  const [language, setLanguage] = useState("en");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault(); // Prevent page reload

    // Basic validation
    if (!username.trim()) {
      setError("Please enter a display name.");
      return;
    }

    // Pass user info up to App.jsx
    onJoin({ username: username.trim(), language });
  };

  return (
    <div className="join-container">
      <div className="join-card">
        {/* Header */}
        <div className="join-header">
          <div className="join-logo">🌐</div>
          <h1>LinguaChat</h1>
          <p>Real-time chat with automatic translation</p>
        </div>

        {/* Join Form */}
        <form onSubmit={handleSubmit} className="join-form">
          <div className="form-group">
            <label htmlFor="username">Your Name</label>
            <input
              id="username"
              type="text"
              placeholder="Enter your display name"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(""); // Clear error on change
              }}
              maxLength={30}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="language">Preferred Language</label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              {/* Render each supported language as an option */}
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
            <span className="form-hint">
              Messages will be translated into this language for you.
            </span>
          </div>

          {/* Show validation error if any */}
          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="join-btn">
            Enter Chat →
          </button>
        </form>
      </div>
    </div>
  );
}

export default JoinScreen;
