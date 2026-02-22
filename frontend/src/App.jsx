// ============================================================
// App.jsx — Root component
// Controls which screen to show: Join or Chat
// Also manages dark mode globally
// ============================================================

import { useState } from "react";
import JoinScreen from "./components/JoinScreen.jsx";
import ChatScreen from "./components/ChatScreen.jsx";

function App() {
  // ── User state ─────────────────────────────────────────
  // null means the user hasn't joined yet → show JoinScreen
  // Once set, show ChatScreen
  const [user, setUser] = useState(null);

  // ── Dark mode state ────────────────────────────────────
  const [darkMode, setDarkMode] = useState(false);

  // Called by JoinScreen when the form is submitted
  const handleJoin = ({ username, language }) => {
    setUser({ username, language });
  };

  return (
    // Apply "dark" class to root div to enable dark mode styles via CSS
    <div className={darkMode ? "dark" : ""}>
      {/* Dark mode toggle — always visible in top-right corner */}
      <button
        className="dark-toggle"
        onClick={() => setDarkMode((prev) => !prev)}
        title="Toggle dark mode"
      >
        {darkMode ? "☀️" : "🌙"}
      </button>

      {/* Render the appropriate screen */}
      {user === null ? (
        <JoinScreen onJoin={handleJoin} />
      ) : (
        <ChatScreen user={user} />
      )}
    </div>
  );
}

export default App;
