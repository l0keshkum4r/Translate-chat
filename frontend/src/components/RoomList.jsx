// ============================================================
// RoomList.jsx — Sidebar panel showing all available rooms
// Users can click to switch rooms or create a new one
// ============================================================

import { useState } from "react";
import "../styles/room.css";

function RoomList({ rooms, currentRoom, onSwitch, onCreateRoom }) {
  const [showForm, setShowForm] = useState(false);
  const [newRoomName, setNewRoomName] = useState("");
  const [newRoomDesc, setNewRoomDesc] = useState("");

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    // Call parent handler which sends POST /rooms
    await onCreateRoom(newRoomName.trim(), newRoomDesc.trim());

    // Reset form
    setNewRoomName("");
    setNewRoomDesc("");
    setShowForm(false);
  };

  return (
    <div className="room-list">
      <div className="room-list-header">
        <span>Rooms</span>
        {/* Toggle the create-room form */}
        <button
          className="create-room-btn"
          onClick={() => setShowForm((p) => !p)}
          title="Create new room"
        >
          {showForm ? "✕" : "+"}
        </button>
      </div>

      {/* Create Room Form */}
      {showForm && (
        <form className="create-room-form" onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="Room name"
            value={newRoomName}
            onChange={(e) => setNewRoomName(e.target.value)}
            maxLength={30}
            autoFocus
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={newRoomDesc}
            onChange={(e) => setNewRoomDesc(e.target.value)}
            maxLength={60}
          />
          <button type="submit">Create Room</button>
        </form>
      )}

      {/* Room List */}
      <ul className="rooms-ul">
        {rooms.map((room) => (
          <li
            key={room.name}
            className={`room-item ${currentRoom === room.name ? "active" : ""}`}
            onClick={() => onSwitch(room.name)}
            title={room.description}
          >
            <span className="room-hash">#</span>
            <span className="room-name">{room.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default RoomList;
