import { io, Socket } from "socket.io-client";

const API = "http://localhost:3000";
let socket: Socket | null = null;

export function connectSocket(token: string): Socket {
  if (socket && socket.connected) return socket;
  socket = io(API, { auth: { token }, transports: ["websocket"] });
  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}