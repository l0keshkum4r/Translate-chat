// ============================================================
// JoinScreen.jsx — Pick name + language, then go to chat
// ============================================================

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LANGUAGES } from "../languages.js";
import ColorModePicker from "./ColorModePicker.jsx";
import "../styles/join.css";

function JoinScreen({ onJoin }) {
  const [username, setUsername] = useState("");
  const [language, setLanguage] = useState("en");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!username.trim()) {
      setError("Please enter a display name.");
      return;
    }

    // Save user info in App state, then navigate to chat
    onJoin({ username: username.trim(), language });
    navigate("/chat");
  };

  return (
    <div className="join-container">
      {/* Color mode picker — fixed top-right */}
      <ColorModePicker position="top-right" />
      <div className="join-card">
        {/* Header */}
        <div className="join-header">
          <div className="join-logo">🌐</div>
          <h1>LinguaChat</h1>
          <p>Real-time chat with automatic translation</p>
        </div>

        {/* Form */}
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
                setError("");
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
