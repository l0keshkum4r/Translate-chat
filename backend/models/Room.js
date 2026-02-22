// ============================================================
// models/Room.js — Public chat rooms
// ============================================================

const mongoose = require("mongoose");

const RoomSchema = new mongoose.Schema({
  name:        { type: String, required: true, unique: true, trim: true },
  description: { type: String, default: "" },
  createdAt:   { type: Date, default: Date.now },
});

module.exports = mongoose.model("Room", RoomSchema);