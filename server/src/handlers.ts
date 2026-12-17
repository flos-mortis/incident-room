import type { Server as HttpServer } from "node:http";
import type {
	ClientToServerEvents,
	ServerToClientEvents,
} from "@incident-room/shared/EventTypes";
import { Server as SocketIOServer } from "socket.io";
import { chooseRole, createRoom, joinRoom, leaveRoom } from "./rooms.ts";

export function attachSocketHandlers(server: HttpServer) {
	const io = new SocketIOServer<ClientToServerEvents, ServerToClientEvents>(
		server,
		{
			cors: {
				origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
			},
		},
	);

	io.on("connection", (socket) => {
		console.log("a user connected", socket.id);
		socket.on("joinRoom", (code, ack) => {
			const result = joinRoom(code, socket.id);
			if (!result.ok) {
				ack({ ok: false, error: result.error });
				return;
			}
			const roomCode = result.room.code;
			socket.join(roomCode);
			socket.data.roomCode = roomCode;
			ack({ ok: true, room: result.room });
			io.to(roomCode).emit("roomUpdated", result.room);
		});

		socket.on("createRoom", (ack) => {
			const result = createRoom();
			socket.join(result.code);
			socket.data.roomCode = result.code;
			ack({ ok: true, code: result.code });
			io.to(result.code).emit("roomCreated", result.code);
		});

		socket.on("chooseRole", (role, ack) => {
			const roomCode = socket.data.roomCode;
			if (!roomCode) {
				ack({ ok: false, error: "NOT_IN_ROOM" });
				return;
			}

			const result = chooseRole(roomCode, socket.id, role);
			if (!result.ok) {
				ack({ ok: false, error: result.error });
				return;
			}
			ack({ ok: true, room: result.room });
			io.to(roomCode).emit("roomUpdated", result.room);
		});

		socket.on("leaveRoom", () => {
			const roomCode = socket.data.roomCode;
			if (!roomCode) return;
			const result = leaveRoom(roomCode, socket.id);
			if (result.ok) io.to(roomCode).emit("roomUpdated", result.room);
		});
	});

	return io;
}
