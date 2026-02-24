// ============================================================
// ChatScreen.jsx — Main chat interface
//
// Manages:
//   • Socket.io events for rooms, DMs, and groups
//   • Active conversation state
//   • Renders Sidebar + message area + OnlinePanel
// ============================================================

import { useState, useEffect, useRef } from "react";
import socket from "../socket.js";
import Message from "./Message.jsx";
import Sidebar from "./Sidebar.jsx";
import OnlinePanel from "./OnlinePanel.jsx";
import VoiceRecorder from "./VoiceRecorder.jsx";
import ColorModePicker from "./ColorModePicker.jsx";
import "../styles/chat.css";

const API = "http://localhost:4000";

function ChatScreen({ user }) {
  const [activeConv, setActiveConv] = useState({
    type: "room",
    id: "general",
    label: "#general",
  });
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const [systemMsg, setSystemMsg] = useState("");
  const [allUsers, setAllUsers] = useState([]);
  const [roomUsers, setRoomUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [groups, setGroups] = useState([]);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // ── Load rooms and groups on mount ────────────────────
  useEffect(() => {
    fetch(`${API}/rooms`)
      .then((r) => r.json())
      .then(setRooms)
      .catch(() =>
        setRooms([{ name: "general" }, { name: "study" }, { name: "random" }]),
      );

    fetch(`${API}/groups?username=${encodeURIComponent(user.username)}`)
      .then((r) => r.json())
      .then(setGroups)
      .catch(() => {});
  }, []);

  // ── Socket event listeners ─────────────────────────────
  useEffect(() => {
    socket.emit("join", {
      username: user.username,
      language: user.language,
      room: "general",
    });

    socket.on("message_history", (history) => {
      setMessages(history);
    });

    socket.on("new_message", (msg) => {
      setActiveConv((currentConv) => {
        const belongsHere = msg.conversationId === currentConv.id;
        if (belongsHere) {
          setMessages((prev) => {
            if (prev.some((m) => m.id === msg.id)) return prev;
            return [...prev, msg];
          });
        }
        return currentConv;
      });
    });

    socket.on("users_update", (users) => setRoomUsers(users));
    socket.on("all_users_update", (users) => setAllUsers(users));

    socket.on("system_message", (msg) => {
      setSystemMsg(msg);
      setTimeout(() => setSystemMsg(""), 4000);
    });

    socket.on("user_typing", ({ username, isTyping }) => {
      setTypingUser(isTyping ? username : null);
    });

    socket.on("rooms_update", setRooms);

    socket.on("group_created", (group) => {
      setGroups((prev) =>
        prev.some((g) => (g._id || g.id) === (group._id || group.id))
          ? prev
          : [...prev, group],
      );
    });

    socket.on("group_updated", (group) => {
      setGroups((prev) =>
        prev.map((g) =>
          (g._id || g.id) === (group._id || group.id) ? group : g,
        ),
      );
    });

    socket.on("group_removed", ({ groupId }) => {
      setGroups((prev) => prev.filter((g) => (g._id || g.id) !== groupId));
      setActiveConv((prev) => {
        if (prev.type === "group" && prev.id === groupId) {
          socket.emit("switch_room", { room: "general" });
          return { type: "room", id: "general", label: "#general" };
        }
        return prev;
      });
    });

    socket.on("dm_opened", ({ withUsername }) => {
      setActiveConv((prev) => ({ ...prev, label: `💬 ${withUsername}` }));
    });

    socket.on("group_opened", ({ groupName }) => {
      setActiveConv((prev) => ({ ...prev, label: `👥 ${groupName}` }));
    });

    socket.on("error_msg", (msg) => alert(msg));

    return () => {
      socket.off("message_history");
      socket.off("new_message");
      socket.off("users_update");
      socket.off("all_users_update");
      socket.off("system_message");
      socket.off("user_typing");
      socket.off("rooms_update");
      socket.off("group_created");
      socket.off("group_updated");
      socket.off("group_removed");
      socket.off("dm_opened");
      socket.off("group_opened");
      socket.off("error_msg");
    };
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Conversation switching ─────────────────────────────
  const handleSelectRoom = (roomName) => {
    if (activeConv.type === "room" && activeConv.id === roomName) return;
    setMessages([]);
    setActiveConv({ type: "room", id: roomName, label: `#${roomName}` });
    socket.emit("switch_room", { room: roomName });
  };

  const handleSelectDM = (username) => {
    const convId = [user.username, username].sort().join("::");
    if (activeConv.type === "dm" && activeConv.id === convId) return;
    setMessages([]);
    setActiveConv({ type: "dm", id: convId, label: `💬 ${username}` });
    socket.emit("open_dm", { withUsername: username });
  };

  const handleSelectGroup = (groupId) => {
    if (activeConv.type === "group" && activeConv.id === groupId) return;
    setMessages([]);
    const group = groups.find((g) => (g._id || g.id) === groupId);
    setActiveConv({
      type: "group",
      id: groupId,
      label: `👥 ${group?.name || groupId}`,
    });
    socket.emit("open_group", { groupId });
  };

  // ── Room / Group management ────────────────────────────
  const handleCreateRoom = async (name, description) => {
    try {
      const res = await fetch(`${API}/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      });
      const room = await res.json();
      setRooms((prev) =>
        prev.find((r) => r.name === room.name) ? prev : [...prev, room],
      );
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateGroup = async (name, members) => {
    try {
      const res = await fetch(`${API}/groups`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, createdBy: user.username, members }),
      });
      const group = await res.json();
      setGroups((prev) => [...prev, group]);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddMember = async (groupId, username) => {
    try {
      await fetch(`${API}/groups/${groupId}/members`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestedBy: user.username, add: [username] }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleLeaveGroup = async (groupId) => {
    if (!confirm("Leave this group?")) return;
    try {
      await fetch(
        `${API}/groups/${groupId}/members/${encodeURIComponent(user.username)}?requestedBy=${encodeURIComponent(user.username)}`,
        { method: "DELETE" },
      );
    } catch (e) {
      console.error(e);
    }
  };

  // ── Sending messages ───────────────────────────────────
  const handleSend = () => {
    if (!inputText.trim()) return;
    socket.emit("send_message", { text: inputText.trim() });
    setInputText("");
    socket.emit("typing", false);
    clearTimeout(typingTimeoutRef.current);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);
    socket.emit("typing", true);
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(
      () => socket.emit("typing", false),
      2000,
    );
  };

  const handleSendVoice = (audioData) => {
    socket.emit("send_voice", { audioData, transcript: null });
  };

  // ── Right panel users ──────────────────────────────────
  const panelUsers = (() => {
    if (activeConv.type === "room") return roomUsers;
    if (activeConv.type === "group") {
      const group = groups.find((g) => (g._id || g.id) === activeConv.id);
      if (!group) return [];
      return allUsers.filter((u) => group.members.includes(u.username));
    }
    if (activeConv.type === "dm") {
      const [a, b] = activeConv.id.split("::");
      return allUsers.filter((u) => u.username === a || u.username === b);
    }
    return [];
  })();

  // ── Render ─────────────────────────────────────────────
  return (
    <div className="chat-container">
      {/* Left sidebar — rooms, DMs, groups */}
      <Sidebar
        currentUser={user}
        activeConv={activeConv}
        allUsers={allUsers}
        rooms={rooms}
        groups={groups}
        onSelectRoom={handleSelectRoom}
        onSelectDM={handleSelectDM}
        onSelectGroup={handleSelectGroup}
        onCreateRoom={handleCreateRoom}
        onCreateGroup={handleCreateGroup}
        onAddMember={handleAddMember}
        onLeaveGroup={handleLeaveGroup}
      />

      {/* Main chat column */}
      <main className="chat-main">
        {/* Header bar */}
        <div className="chat-header">
          <span className="chat-conv-label">{activeConv.label}</span>
          <span className="chat-user-pill">
            {user.username} · {user.language.toUpperCase()}
          </span>
        </div>

        {systemMsg && <div className="system-banner">{systemMsg}</div>}

        {/* Messages */}
        <div className="messages-area">
          {messages.length === 0 && (
            <div className="empty-state">No messages yet. Say hello! 👋</div>
          )}

          {messages.map((msg) => (
            <Message
              key={msg.id}
              message={msg}
              isOwn={msg.senderName === user.username}
              userLanguage={user.language}
            />
          ))}

          {typingUser && (
            <div className="typing-indicator">
              <span className="typing-dots">
                <span />
                <span />
                <span />
              </span>
              {typingUser} is typing...
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div className="input-bar">
          <VoiceRecorder onSendVoice={handleSendVoice} />
          <input
            type="text"
            placeholder={`Message ${activeConv.label}...`}
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
          />
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={!inputText.trim()}
          >
            Send ↗
          </button>
        </div>
      </main>

      {/* Color mode picker — fixed top-right */}
      <ColorModePicker position="top-right" />

      {/* Right panel — online users / group members */}
      <OnlinePanel
        users={panelUsers}
        currentUsername={user.username}
        onDM={handleSelectDM}
        convType={activeConv.type}
        convLabel={activeConv.label}
      />
    </div>
  );
}

export default ChatScreen;
