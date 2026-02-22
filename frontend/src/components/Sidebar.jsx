// ============================================================
// Sidebar.jsx — Left navigation panel
//
// Shows three sections:
//   1. Public Rooms  (#general, #study, etc.)
//   2. Direct Messages (click any online user)
//   3. Groups (private, member-only)
//
// Props:
//   currentUser      — { username, language }
//   activeConv       — { type: "room"|"dm"|"group", id, label }
//   allUsers         — all connected users []
//   rooms            — public room list []
//   groups           — user's groups []
//   onSelectRoom     — fn(roomName)
//   onSelectDM       — fn(username)
//   onSelectGroup    — fn(groupId)
//   onCreateRoom     — fn(name, desc)
//   onCreateGroup    — fn(name, members[])
//   onAddMember      — fn(groupId, username)
//   onLeaveGroup     — fn(groupId)
// ============================================================

import { useState } from "react";
import "../styles/sidebar.css";

function Sidebar({
  currentUser,
  activeConv,
  allUsers,
  rooms,
  groups,
  onSelectRoom,
  onSelectDM,
  onSelectGroup,
  onCreateRoom,
  onCreateGroup,
  onAddMember,
  onLeaveGroup,
}) {
  // Which "create" form is open
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [showGroupForm, setShowGroupForm] = useState(false);

  // Room form state
  const [roomName, setRoomName] = useState("");
  const [roomDesc, setRoomDesc] = useState("");

  // Group form state
  const [groupName, setGroupName] = useState("");
  const [groupMembers, setGroupMembers] = useState(""); // comma-separated

  // Add-member-to-group modal state
  const [addMemberGroup, setAddMemberGroup] = useState(null); // groupId
  const [addMemberName, setAddMemberName] = useState("");

  // ── Handlers ─────────────────────────────────────────
  const submitRoom = (e) => {
    e.preventDefault();
    if (!roomName.trim()) return;
    onCreateRoom(roomName.trim(), roomDesc.trim());
    setRoomName("");
    setRoomDesc("");
    setShowRoomForm(false);
  };

  const submitGroup = (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    const members = groupMembers
      .split(",")
      .map((m) => m.trim())
      .filter(Boolean);
    onCreateGroup(groupName.trim(), members);
    setGroupName("");
    setGroupMembers("");
    setShowGroupForm(false);
  };

  const submitAddMember = (e) => {
    e.preventDefault();
    if (!addMemberName.trim() || !addMemberGroup) return;
    onAddMember(addMemberGroup, addMemberName.trim());
    setAddMemberName("");
    setAddMemberGroup(null);
  };

  // Online users excluding self (for DM list)
  const otherUsers = allUsers.filter(
    (u) => u.username !== currentUser.username,
  );

  return (
    <aside className="sidebar">
      {/* ── Logo ── */}
      <div className="sidebar-logo">
        <span>🌐</span>
        <span>LinguaChat</span>
      </div>

      {/* ══════════════════════════════════════════
          SECTION 1 — Public Rooms
      ══════════════════════════════════════════ */}
      <section className="nav-section">
        <div className="nav-section-header">
          <span>Rooms</span>
          <button
            className="icon-btn"
            onClick={() => {
              setShowRoomForm((p) => !p);
              setShowGroupForm(false);
            }}
            title="New room"
          >
            {showRoomForm ? "✕" : "+"}
          </button>
        </div>

        {showRoomForm && (
          <form className="mini-form" onSubmit={submitRoom}>
            <input
              placeholder="Room name"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              autoFocus
            />
            <input
              placeholder="Description (optional)"
              value={roomDesc}
              onChange={(e) => setRoomDesc(e.target.value)}
            />
            <button type="submit">Create</button>
          </form>
        )}

        <ul className="nav-list">
          {rooms.map((r) => (
            <li
              key={r.name}
              className={`nav-item ${activeConv.type === "room" && activeConv.id === r.name ? "active" : ""}`}
              onClick={() => onSelectRoom(r.name)}
            >
              <span className="nav-prefix">#</span>
              <span>{r.name}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ══════════════════════════════════════════
          SECTION 2 — Direct Messages
      ══════════════════════════════════════════ */}
      <section className="nav-section">
        <div className="nav-section-header">
          <span>Direct Messages</span>
        </div>

        {otherUsers.length === 0 ? (
          <p className="nav-empty">No other users online</p>
        ) : (
          <ul className="nav-list">
            {otherUsers.map((u) => {
              const convId = [currentUser.username, u.username]
                .sort()
                .join("::");
              const isActive =
                activeConv.type === "dm" && activeConv.id === convId;
              return (
                <li
                  key={u.username}
                  className={`nav-item ${isActive ? "active" : ""}`}
                  onClick={() => onSelectDM(u.username)}
                >
                  {/* Avatar initial */}
                  <span className="dm-avatar">
                    {u.username[0].toUpperCase()}
                  </span>
                  <span>{u.username}</span>
                  <span className="online-pip" title="Online" />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* ══════════════════════════════════════════
          SECTION 3 — Private Groups
      ══════════════════════════════════════════ */}
      <section className="nav-section">
        <div className="nav-section-header">
          <span>Groups</span>
          <button
            className="icon-btn"
            onClick={() => {
              setShowGroupForm((p) => !p);
              setShowRoomForm(false);
            }}
            title="New group"
          >
            {showGroupForm ? "✕" : "+"}
          </button>
        </div>

        {showGroupForm && (
          <form className="mini-form" onSubmit={submitGroup}>
            <input
              placeholder="Group name"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              autoFocus
            />
            <input
              placeholder="Add members (comma-separated usernames)"
              value={groupMembers}
              onChange={(e) => setGroupMembers(e.target.value)}
            />
            <button type="submit">Create Group</button>
          </form>
        )}

        {/* Add-member mini modal */}
        {addMemberGroup && (
          <form className="mini-form" onSubmit={submitAddMember}>
            <input
              placeholder="Username to add"
              value={addMemberName}
              onChange={(e) => setAddMemberName(e.target.value)}
              autoFocus
            />
            <div style={{ display: "flex", gap: 6 }}>
              <button type="submit">Add</button>
              <button type="button" onClick={() => setAddMemberGroup(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {groups.length === 0 ? (
          <p className="nav-empty">No groups yet</p>
        ) : (
          <ul className="nav-list">
            {groups.map((g) => {
              const isActive =
                activeConv.type === "group" &&
                activeConv.id === (g._id || g.id);
              const gid = g._id || g.id;
              const isCreator = g.createdBy === currentUser.username;

              return (
                <li
                  key={gid}
                  className={`nav-item group-item ${isActive ? "active" : ""}`}
                >
                  {/* Clicking the name opens the group */}
                  <span className="nav-prefix">👥</span>
                  <span
                    className="group-name"
                    onClick={() => onSelectGroup(gid)}
                  >
                    {g.name}
                  </span>

                  {/* Creator can add members; anyone can leave */}
                  <span className="group-actions">
                    {isCreator && (
                      <button
                        className="tiny-btn"
                        title="Add member"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAddMemberGroup(gid);
                          setAddMemberName("");
                        }}
                      >
                        ➕
                      </button>
                    )}
                    <button
                      className="tiny-btn leave-btn"
                      title="Leave group"
                      onClick={(e) => {
                        e.stopPropagation();
                        onLeaveGroup(gid);
                      }}
                    >
                      🚪
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </aside>
  );
}

export default Sidebar;
