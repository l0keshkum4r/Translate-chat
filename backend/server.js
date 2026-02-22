// ============================================================
// server.js — LinguaChat backend
//
// Conversation types handled:
//   🏠 Rooms  — public channels (existing feature)
//   💬 DMs    — click a user to open a private 1-on-1 chat
//   👥 Groups — private groups; only members see messages
//
// All messages are translated per-recipient and persisted to
// MongoDB (with in-memory fallback if Mongo is unavailable).
// ============================================================

require("dotenv").config();
const express  = require("express");
const http     = require("http");
const { Server } = require("socket.io");
const cors     = require("cors");
const mongoose = require("mongoose");

const { translateMessage } = require("./translator");
const Message = require("./models/Message");
const Room    = require("./models/Room");
const Group   = require("./models/Group");

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  maxHttpBufferSize: 5e6,   // 5 MB — needed for voice Base64
});

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// ── MongoDB ───────────────────────────────────────────────
mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB connected");
    // Seed default rooms
    for (const r of [
      { name: "general", description: "General chat" },
      { name: "study",   description: "Study group" },
      { name: "random",  description: "Off-topic" },
    ]) {
      await Room.findOneAndUpdate({ name: r.name }, { $setOnInsert: r }, { upsert: true });
    }
    console.log("🏠 Default rooms ready");
  })
  .catch((err) => {
    console.error("❌ MongoDB failed:", err.message);
    console.log("⚠️  Using in-memory fallback");
  });

const isDb = () => mongoose.connection.readyState === 1;

// ── In-memory fallback stores ─────────────────────────────
// Key: conversationId → messages[]
const memMessages = {};
const memRooms    = [
  { name: "general", description: "General chat" },
  { name: "study",   description: "Study group" },
  { name: "random",  description: "Off-topic" },
];
// Groups stored in memory when DB is off: id → group object
const memGroups = {};

// ── Connected users ───────────────────────────────────────
// socketId → { username, language, activeConversation: { type, id } }
const users = {};

// Helper: get socket IDs for a given username (a user could
// have multiple tabs open — we handle all of them)
function socketsOfUser(username) {
  return Object.entries(users)
    .filter(([, u]) => u.username === username)
    .map(([id]) => id);
}

// ── DM helpers ────────────────────────────────────────────
// Canonical DM conversation ID — always sort so "alice::bob"
// is the same regardless of who initiated
function dmId(a, b) {
  return [a, b].sort().join("::");
}

// ── REST API ──────────────────────────────────────────────

// GET /rooms
app.get("/rooms", async (req, res) => {
  try {
    res.json(isDb() ? await Room.find().sort({ createdAt: 1 }) : memRooms);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /rooms
app.post("/rooms", async (req, res) => {
  try {
    const { name, description = "" } = req.body;
    if (!name) return res.status(400).json({ error: "Name required" });
    const clean = name.toLowerCase().replace(/\s+/g, "-");

    if (isDb()) {
      const room = await Room.findOneAndUpdate(
        { name: clean }, { name: clean, description }, { upsert: true, new: true }
      );
      io.emit("rooms_update", await Room.find().sort({ createdAt: 1 }));
      return res.json(room);
    }
    if (!memRooms.find(r => r.name === clean)) {
      memRooms.push({ name: clean, description });
      io.emit("rooms_update", memRooms);
    }
    res.json({ name: clean, description });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /groups?username=alice  — groups this user belongs to
app.get("/groups", async (req, res) => {
  try {
    const { username } = req.query;
    if (!username) return res.status(400).json({ error: "username required" });

    if (isDb()) {
      return res.json(await Group.find({ members: username }).sort({ createdAt: 1 }));
    }
    const g = Object.values(memGroups).filter(g => g.members.includes(username));
    res.json(g);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /groups  — create a new group
// Body: { name, createdBy, members: [username, ...] }
app.post("/groups", async (req, res) => {
  try {
    const { name, createdBy, members = [] } = req.body;
    if (!name || !createdBy) return res.status(400).json({ error: "name + createdBy required" });

    // Creator is always a member
    const allMembers = [...new Set([createdBy, ...members])];

    let group;
    if (isDb()) {
      group = await Group.create({ name, createdBy, members: allMembers });
    } else {
      group = { _id: Date.now().toString(), name, createdBy, members: allMembers, createdAt: new Date() };
      memGroups[group._id] = group;
    }

    // Notify every online member about the new group
    for (const memberName of allMembers) {
      for (const sid of socketsOfUser(memberName)) {
        io.to(sid).emit("group_created", group);
      }
    }
    res.json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /groups/:id/members  — add members (creator only)
// Body: { requestedBy, add: [username] }
app.patch("/groups/:id/members", async (req, res) => {
  try {
    const { id } = req.params;
    const { requestedBy, add = [] } = req.body;

    let group;
    if (isDb()) {
      group = await Group.findById(id);
    } else {
      group = memGroups[id];
    }
    if (!group) return res.status(404).json({ error: "Group not found" });
    if (group.createdBy !== requestedBy) return res.status(403).json({ error: "Only creator can add members" });

    const newMembers = [...new Set([...group.members, ...add])];

    if (isDb()) {
      group = await Group.findByIdAndUpdate(id, { members: newMembers }, { new: true });
    } else {
      group.members = newMembers;
    }

    // Notify all (new and existing) members
    for (const m of newMembers) {
      for (const sid of socketsOfUser(m)) {
        io.to(sid).emit("group_updated", group);
      }
    }
    res.json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /groups/:id/members/:username  — leave group (any member)
// or remove a member (creator only via query ?requestedBy=creator)
app.delete("/groups/:id/members/:username", async (req, res) => {
  try {
    const { id, username } = req.params;
    const { requestedBy } = req.query;

    let group;
    if (isDb()) {
      group = await Group.findById(id);
    } else {
      group = memGroups[id];
    }
    if (!group) return res.status(404).json({ error: "Group not found" });

    // Allow if: the person is removing themselves (leave), or creator is removing someone
    const isSelf    = requestedBy === username;
    const isCreator = requestedBy === group.createdBy;
    if (!isSelf && !isCreator) return res.status(403).json({ error: "Not allowed" });

    const newMembers = group.members.filter(m => m !== username);

    if (isDb()) {
      group = await Group.findByIdAndUpdate(id, { members: newMembers }, { new: true });
    } else {
      group.members = newMembers;
    }

    // Tell the removed user they were kicked / left
    for (const sid of socketsOfUser(username)) {
      io.to(sid).emit("group_removed", { groupId: id });
    }
    // Update remaining members
    for (const m of newMembers) {
      for (const sid of socketsOfUser(m)) {
        io.to(sid).emit("group_updated", group);
      }
    }
    res.json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── Socket.io ─────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log(`🔌 ${socket.id}`);

  // ── join ────────────────────────────────────────────────
  // Called once when user enters the app.
  // Payload: { username, language, room }
  // After joining, the user is placed in:
  //   • A socket.io room for their active room channel
  //   • A personal room named after their username (for DMs / group notifications)
  socket.on("join", async ({ username, language, room = "general" }) => {
    users[socket.id] = { username, language, activeConversation: { type: "room", id: room } };

    // Join the channel room
    socket.join(room);
    // Join a personal "inbox" room so DMs/group events reach this socket
    socket.join(`user:${username}`);

    console.log(`👤 ${username} → #${room} [${language}]`);

    socket.emit("message_history", await getHistory("room", room));
    broadcastRoomUsers(room);
    io.to(room).emit("system_message", `${username} joined #${room} 🎉`);

    // Broadcast full online list so everyone can see who to DM
    broadcastAllUsers();
  });

  // ── switch_room ─────────────────────────────────────────
  // Payload: { room }
  socket.on("switch_room", async ({ room }) => {
    const user = users[socket.id];
    if (!user) return;

    leaveCurrentConversationRoom(socket, user);

    user.activeConversation = { type: "room", id: room };
    socket.join(room);

    socket.emit("message_history", await getHistory("room", room));
    broadcastRoomUsers(room);
    io.to(room).emit("system_message", `${user.username} joined #${room} 🎉`);
  });

  // ── open_dm ─────────────────────────────────────────────
  // Fired when a user clicks another user's name to start a DM.
  // Payload: { withUsername }
  socket.on("open_dm", async ({ withUsername }) => {
    const user = users[socket.id];
    if (!user) return;

    leaveCurrentConversationRoom(socket, user);

    const convId = dmId(user.username, withUsername);
    user.activeConversation = { type: "dm", id: convId };

    // Join a socket room scoped to this DM pair
    socket.join(`dm:${convId}`);

    console.log(`💬 DM opened: ${user.username} ↔ ${withUsername}`);
    socket.emit("message_history", await getHistory("dm", convId));
    socket.emit("dm_opened", { withUsername, conversationId: convId });
  });

  // ── open_group ──────────────────────────────────────────
  // Fired when a user clicks a group in their sidebar.
  // Payload: { groupId }
  socket.on("open_group", async ({ groupId }) => {
    const user = users[socket.id];
    if (!user) return;

    // Verify membership before allowing entry
    const group = await getGroup(groupId);
    if (!group || !group.members.includes(user.username)) {
      return socket.emit("error_msg", "You are not a member of this group.");
    }

    leaveCurrentConversationRoom(socket, user);

    user.activeConversation = { type: "group", id: groupId };
    socket.join(`group:${groupId}`);

    console.log(`👥 ${user.username} opened group ${group.name}`);
    socket.emit("message_history", await getHistory("group", groupId));
    socket.emit("group_opened", { groupId, groupName: group.name });
  });

  // ── send_message (text) ─────────────────────────────────
  // Works for rooms, DMs, and groups — same event, different routing.
  // Payload: { text }
  socket.on("send_message", async ({ text }) => {
    const sender = users[socket.id];
    if (!sender) return;

    const { type, id } = sender.activeConversation;
    console.log(`💬 [${type}:${id}] ${sender.username}: "${text}"`);

    const recipients = await getRecipients(type, id, sender.username);

    const msg = await buildAndSave({
      conversationId: id,
      conversationType: type,
      senderId: socket.id,
      senderName: sender.username,
      senderLanguage: sender.language,
      originalText: text,
      messageType: "text",
      audioData: null,
      recipients,
    });

    await deliverMessage(type, id, msg, sender.username);
  });

  // ── send_voice ──────────────────────────────────────────
  // Payload: { audioData, transcript }
  socket.on("send_voice", async ({ audioData, transcript }) => {
    const sender = users[socket.id];
    if (!sender) return;

    const { type, id } = sender.activeConversation;
    const textToTranslate = transcript || "[Voice Message]";
    const recipients = await getRecipients(type, id, sender.username);

    const msg = await buildAndSave({
      conversationId: id,
      conversationType: type,
      senderId: socket.id,
      senderName: sender.username,
      senderLanguage: sender.language,
      originalText: textToTranslate,
      messageType: "voice",
      audioData,
      recipients,
    });

     await deliverMessage(type, id, msg, sender.username);
  });

  // ── typing ──────────────────────────────────────────────
  socket.on("typing", (isTyping) => {
    const sender = users[socket.id];
    if (!sender) return;
    const { type, id } = sender.activeConversation;
    const roomKey = conversationRoomKey(type, id);
    socket.to(roomKey).emit("user_typing", { username: sender.username, isTyping });
  });

  // ── disconnect ──────────────────────────────────────────
  socket.on("disconnect", () => {
    const user = users[socket.id];
    if (user) {
      const { type, id } = user.activeConversation;
      if (type === "room") {
        io.to(id).emit("system_message", `${user.username} left the chat`);
        delete users[socket.id];
        broadcastRoomUsers(id);
      } else {
        delete users[socket.id];
      }
      broadcastAllUsers();
    }
  });
});

// ── Helpers ───────────────────────────────────────────────

// The socket.io room key for a conversation
function conversationRoomKey(type, id) {
  if (type === "room")  return id;
  if (type === "dm")    return `dm:${id}`;
  if (type === "group") return `group:${id}`;
}

// Leave whatever socket.io room the user was in before
function leaveCurrentConversationRoom(socket, user) {
  const { type, id } = user.activeConversation;
  const key = conversationRoomKey(type, id);
  socket.leave(key);

  if (type === "room") {
    broadcastRoomUsers(id);
    io.to(id).emit("system_message", `${user.username} left #${id}`);
  }
}

// Get a group by ID from DB or memory
async function getGroup(groupId) {
  try {
    if (isDb()) return await Group.findById(groupId).lean();
    return memGroups[groupId] || null;
  } catch { return null; }
}

// Determine who should receive this message and in what languages
// Returns: [{ username, language }]
async function getRecipients(type, id, senderName) {
  if (type === "room") {
    // Everyone in the socket.io room
    return Object.values(users)
      .filter(u => u.activeConversation.type === "room" && u.activeConversation.id === id);
  }

  if (type === "dm") {
    // The two people in this DM (identified by the canonical id "a::b")
    const [nameA, nameB] = id.split("::");
    const otherName = senderName === nameA ? nameB : nameA;
    // Find all connected sockets for both users
    return Object.values(users).filter(u =>
      u.username === senderName || u.username === otherName
    );
  }

  if (type === "group") {
    const group = await getGroup(id);
    if (!group) return [];
    // Return connected users who are members
    return Object.values(users).filter(u => group.members.includes(u.username));
  }

  return [];
}

// Translate for each unique target language and persist the message
async function buildAndSave({
  conversationId, conversationType,
  senderId, senderName, senderLanguage,
  originalText, messageType, audioData,
  recipients,
}) {
  const translations = { [senderLanguage]: originalText };

  // Collect unique languages needed (skip sender's own language — already stored)
  const uniqueLangs = [...new Set(
    recipients
      .filter(r => r.username !== senderName)
      .map(r => r.language)
      .filter(l => l !== senderLanguage)
  )];

  for (const lang of uniqueLangs) {
    try {
      const shouldTranslate = messageType === "text" || originalText !== "[Voice Message]";
      translations[lang] = shouldTranslate
        ? await translateMessage(originalText, lang)
        : originalText;
    } catch {
      translations[lang] = originalText;
    }
  }

  const msgData = {
    id: Date.now(),
    conversationId,
    conversationType,
    senderId,
    senderName,
    senderLanguage,
    originalText,
    translations,
    messageType,
    audioData: audioData || null,
    timestamp: new Date().toISOString(),
  };

  // Persist
  if (isDb()) {
    try {
      await Message.create({
        ...msgData,
        translations: new Map(Object.entries(translations)),
      });
    } catch (e) { console.error("DB save:", e.message); }
  } else {
    if (!memMessages[conversationId]) memMessages[conversationId] = [];
    memMessages[conversationId].push(msgData);
  }

  return msgData;
}

// Route the built message to the correct socket.io room
// ── Make this function async (needed for getGroup inside) ──
async function deliverMessage(type, id, msg, senderName) {
  const key = conversationRoomKey(type, id);

  if (type === "room") {
    io.to(key).emit("new_message", msg);
    return;
  }

  if (type === "dm") {
    const [nameA, nameB] = id.split("::");
    io.to(`user:${nameA}`).emit("new_message", msg);
    io.to(`user:${nameB}`).emit("new_message", msg);
    io.to(key).emit("new_message", msg);
    return;
  }

  if (type === "group") {
    // Emit to group socket room (members who currently have the group open)
    io.to(key).emit("new_message", msg);

    // CRITICAL FIX: also emit to every member's personal inbox.
    // A member viewing a different conversation never joined `group:${id}`,
    // so io.to(key) silently misses them.
    // Every user always joins `user:${username}` on connect, so this
    // guarantees delivery no matter what screen they are on.
    try {
      const group = await getGroup(id);
      if (group) {
        for (const memberName of group.members) {
          io.to(`user:${memberName}`).emit("new_message", msg);
        }
      }
    } catch (e) {
      console.error("Group delivery error:", e.message);
    }
    return;
  }
}

// Fetch last 50 messages for a conversation
async function getHistory(type, id) {
  try {
    if (isDb()) {
      const docs = await Message.find({ conversationId: id })
        .sort({ timestamp: 1 }).limit(50).lean();
      return docs.map(m => ({
        ...m,
        id: m._id.toString(),
        translations: toPlainObject(m.translations),
      }));
    }
    return memMessages[id] || [];
  } catch (e) {
    console.error("getHistory:", e.message);
    return [];
  }
}

// Safely convert translations to a plain object.
// .lean() returns a Mongoose Map as a plain object (not iterable),
// so Object.fromEntries() would crash. This handles all cases:
function toPlainObject(translations) {
  if (!translations) return {};
  if (translations instanceof Map) return Object.fromEntries(translations);
  if (typeof translations === "object") return translations;
  return {};
}

// Broadcast online users in a specific room
function broadcastRoomUsers(room) {
  const inRoom = Object.values(users)
    .filter(u => u.activeConversation.type === "room" && u.activeConversation.id === room);
  io.to(room).emit("users_update", inRoom);
}

// Broadcast ALL connected users (for DM user picker)
function broadcastAllUsers() {
  // Deduplicate by username (a user might have multiple tabs)
  const seen = new Set();
  const unique = Object.values(users).filter(u => {
    if (seen.has(u.username)) return false;
    seen.add(u.username);
    return true;
  });
  io.emit("all_users_update", unique);
}

// ── Start ──────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`🚀 http://localhost:${PORT}`));