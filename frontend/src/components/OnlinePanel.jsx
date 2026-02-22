// ============================================================
// OnlinePanel.jsx — Right sidebar showing users in the current
// room (for public rooms) or members of the current group.
// Clicking a user opens a DM with them.
// ============================================================

import "../styles/online.css";

function OnlinePanel({ users, currentUsername, onDM, convType, convLabel }) {
  return (
    <aside className="online-panel">
      <h3 className="online-title">
        {convType === "group" ? "Members" : "Online"}
        <span className="online-count"> ({users.length})</span>
      </h3>

      <ul className="online-list">
        {users.map((u, i) => (
          <li key={i} className="online-user">
            {/* Avatar */}
            <div className="online-avatar">{u.username[0].toUpperCase()}</div>

            <div className="online-info">
              <div className="online-name">
                {u.username}
                {u.username === currentUsername && (
                  <span className="you-tag"> (you)</span>
                )}
              </div>
              <div className="online-lang">{u.language?.toUpperCase()}</div>
            </div>

            {/* DM button — only for other users */}
            {u.username !== currentUsername && (
              <button
                className="dm-btn"
                title={`Message ${u.username}`}
                onClick={() => onDM(u.username)}
              >
                💬
              </button>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default OnlinePanel;
