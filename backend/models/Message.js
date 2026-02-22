// ============================================================
// models/Message.js
// Supports three conversation types:
//   "room"  — public channel (e.g. #general)
//   "dm"    — private between two users
//   "group" — private group with a member list
// ============================================================

const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  // ── Conversation identity ──────────────────────────────
  // For rooms  : the room name e.g. "general"
  // For DMs    : a canonical key e.g. "alice::bob" (sorted alphabetically)
  // For groups : the group ID (MongoDB ObjectId as string)
  conversationId: { type: String, required: true },

  // "room" | "dm" | "group"
  conversationType: {
    type: String,
    enum: ["room", "dm", "group"],
    required: true,
  },

  // ── Sender info ───────────────────────────────────────
  senderId:       { type: String },           // socket ID at time of send
  senderName:     { type: String, required: true },
  senderLanguage: { type: String, required: true },

  // ── Content ───────────────────────────────────────────
  originalText: { type: String, required: true },

  // Map of { languageCode: translatedText }
  // e.g. { en: "Hello", es: "Hola" }
  translations: { type: Map, of: String, default: {} },

  // Base64 audio for voice messages, null for text
  audioData:    { type: String, default: null },
  messageType:  { type: String, enum: ["text", "voice"], default: "text" },

  timestamp: { type: Date, default: Date.now },
});

// Index so history queries are fast
MessageSchema.index({ conversationId: 1, timestamp: 1 });

module.exports = mongoose.model("Message", MessageSchema);