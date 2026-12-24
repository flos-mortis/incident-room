import type { Server as HttpServer } from "node:http";
import type {
	ClientToServerEvents,
	GameState,
	PlayerRole,
	ServerToClientEvents,
} from "@incident-room/shared/EventTypes";
import { Server as SocketIOServer } from "socket.io";
import {
	checkAllRolesTaken,
	chooseRole,
	createRoom,
	getPureRoomState,
	getRoomState,
	joinRoom,
	leaveRoom,
} from "./rooms.ts";
import { startGame } from "./game.ts";
import { viewFor } from "../../shared/tick.ts";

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

			if (checkAllRolesTaken(roomCode)) {
				startGame(roomCode, (state) => sendGameState(roomCode, state));
			}
		});

		socket.on("leaveRoom", () => {
			const roomCode = socket.data.roomCode;
			if (!roomCode) return;
			const result = leaveRoom(roomCode, socket.id);
			if (result.ok) io.to(roomCode).emit("roomUpdated", result.room);
		});

		socket.on("playerAction", (action, ack) => {
	const code = socket.data.roomCode;
	if (!code) return ack({ ok: false, error: "NOT_IN_ROOM" });

	const role = getPlayerRole(code, socket.id); // write it in rooms.ts if missing
	if (!role) return ack({ ok: false, error: "NO_ROLE" });

	// the role check also rejects unknown action types
	if (ACTION_ROLE[action.type] !== role) {
		return ack({ ok: false, error: "NOT_ALLOWED" });
	}

	const ok = dispatchAction(code, action);
	ack(ok ? { ok: true } : { ok: false, error: "NO_GAME" });
});
	});

	const sendGameState = (code: string, state: GameState) => {
		const room = getPureRoomState(code);
		if (!room) return;

		for (const player of room.players) {
			if (player.role === null) continue;
			const view = viewFor(player.role, state);
			io.to(player.id).emit("gameState", view);
		}
	};

	return io;
}
