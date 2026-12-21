import type {
	ServerToClientEvents,
	ClientToServerEvents,
} from "@incident-room/shared/EventTypes";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";

export const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io(
	window.location.origin,
);
