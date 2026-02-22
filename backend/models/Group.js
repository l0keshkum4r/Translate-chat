// ============================================================
// models/Group.js — Private groups
//
// Rules:
//   - Creator can add/remove members
//   - Any member can leave
//   - Only members receive messages from the group
// ============================================================

const mongoose = require("mongoose");

const GroupSchema = new mongoose.Schema({
  // Display name shown in the sidebar
  name: { type: String, required: true, trim: true },

  // Username of whoever created the group
  createdBy: { type: String, required: true },

  // Array of usernames who are members (includes creator)
  members: [{ type: String }],

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Group", GroupSchema);