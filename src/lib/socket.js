import { io } from "socket.io-client";

export const socket = io("/", {
  autoConnect: false, // Prevents automatic connection
});
