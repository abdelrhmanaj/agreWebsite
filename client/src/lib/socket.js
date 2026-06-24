import { io } from "socket.io-client";

export const socket = io({
  autoConnect: false,
  path: "/socket.io"
});

export function joinFarmerRoom(userId) {
  if (!userId) return;
  if (!socket.connected) socket.connect();
  socket.emit("join", `farmer:${userId}`);
}

export function leaveFarmerRoom(userId) {
  if (!userId) return;
  socket.emit("leave", `farmer:${userId}`);
  if (socket.connected) socket.disconnect();
}
