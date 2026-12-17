import type {
	ServerToClientEvents,
	ClientToServerEvents,
} from "@incident-room/shared/EventTypes";
import { io, Socket } from "socket.io-client";

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	"http://127.0.0.1:3000",
);
