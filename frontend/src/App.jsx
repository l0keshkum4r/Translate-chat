// ============================================================
// App.jsx — Root component with React Router
//
// Routes:
//   /        → Index (landing page)
//   /join    → JoinScreen (pick name + language)
//   /chat    → ChatScreen (the actual chat)
//
// Flow:
//   Landing page "Start Chatting Free" → /join
//   JoinScreen submit → /chat
// ============================================================

import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index.jsx";
import JoinScreen from "./components/JoinScreen.jsx";
import ChatScreen from "./components/ChatScreen.jsx";

function App() {
  // user is set after JoinScreen is submitted
  // Stored here (root level) so ChatScreen can access it
  const [user, setUser] = useState(null);

  const handleJoin = ({ username, language }) => {
    setUser({ username, language });
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Landing page */}
        <Route path="/" element={<Index />} />

        {/* Join screen — pick name & language */}
        <Route path="/join" element={<JoinScreen onJoin={handleJoin} />} />

        {/* Chat — redirect to /join if user hasn't joined yet */}
        <Route
          path="/chat"
          element={
            user ? <ChatScreen user={user} /> : <Navigate to="/join" replace />
          }
        />

        {/* Catch-all → home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
