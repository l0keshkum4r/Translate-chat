// ============================================================
// socket.js — Creates and exports a single Socket.io client
// We use a singleton so the same socket is used everywhere
// ============================================================

import { io } from "socket.io-client";

// Connect to our backend server
// Change this URL if your backend runs on a different port or host
const socket = io("http://localhost:4000");

export default socket;