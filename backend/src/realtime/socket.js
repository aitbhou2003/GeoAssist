import { Server } from "socket.io";
import { verifyJwt } from "../utils/token.js";

let socketServer;

const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

function readJwtCookie(cookieHeader = "") {
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("jwt="));

  if (!cookie) return null;

  try {
    return decodeURIComponent(cookie.slice("jwt=".length));
  } catch {
    return null;
  }
}

export function privateRoomFor(userId) {
  return `private-user:${String(userId)}`;
}

export function authenticateSocket(socket, next) {
  const token = readJwtCookie(socket.handshake.headers?.cookie);
  if (!token) return next(new Error("Authentication required"));

  try {
    const identity = verifyJwt(token);
    if (
      !identity.userId ||
      !["client", "technicien"].includes(identity.userRole)
    ) {
      return next(new Error("Invalid socket identity"));
    }

    socket.data.userId = String(identity.userId);
    socket.data.userRole = identity.userRole;
    return next();
  } catch {
    return next(new Error("Authentication required"));
  }
}

export function joinPrivateRoom(socket) {
  socket.join(privateRoomFor(socket.data.userId));
}

export function initializeSocket(server) {
  socketServer = new Server(server, {
    cors: { origin: allowedOrigins, credentials: true },
  });

  socketServer.use(authenticateSocket);
  socketServer.on("connection", (socket) => {
    joinPrivateRoom(socket);
  });

  return socketServer;
}

export function emitPrivateNotification(userId, notification) {
  if (!socketServer) return false;
  socketServer
    .to(privateRoomFor(userId))
    .emit("notification:new", notification);
  return true;
}
