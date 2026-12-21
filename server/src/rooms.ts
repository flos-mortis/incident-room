import { randomInt } from "node:crypto";
import type {
	ChooseRoleResponse,
	CreateRoomResponse,
	JoinRoomResponse,
    LeaveRoomResponse,
	PlayerRole,
	RoomState,
} from "@incident-room/shared/EventTypes";

type Player = {
	id: string;
	role: PlayerRole | null;
};

type Room = {
	code: string;
	players: Player[];
};

const roomMap = new Map<string, Room>();
const ROOM_CAPACITY = 2;
const ROOM_CODE_LENGTH = 4;
const ROOM_CODE_CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

function normalizeCode(code: string): string {
	return code.trim().toUpperCase();
}

function createUniqueRoomCode(): string {
	let code: string;
	do {
		code = Array.from(
			{ length: ROOM_CODE_LENGTH },
			() => ROOM_CODE_CHARACTERS[randomInt(ROOM_CODE_CHARACTERS.length)],
		).join("");
	} while (roomMap.has(code));

	return code;
}

function toRoomState(room: Room): RoomState {
	return {
		code: room.code,
		players: room.players.map(({ role }) => ({ role })),
	};
}

export function getRoomState(code: string): RoomState | undefined {
	const room = roomMap.get(normalizeCode(code));
	return room ? toRoomState(room) : undefined;
}

export function getPureRoomState(code: string): Room | undefined {
	const room = roomMap.get(normalizeCode(code));
	return room ? room : undefined
}

export function checkAllRolesTaken(code: string): boolean {
	const room = roomMap.get(code)
	if (room?.players.every(player => player.role !== null)) return true
	return false
}

export function createRoom(): CreateRoomResponse {
	const code = createUniqueRoomCode();
	roomMap.set(code, { code, players: [] });
	return { ok: true, code };
}

export function joinRoom(code: string, playerId: string): JoinRoomResponse {
	const normalizedCode = normalizeCode(code);

	if (!normalizeCode) {
		return {ok: false, error: "INVALID_CODE"}
	}
	const room = roomMap.get(normalizedCode);

	if (!room) {
		return { ok: false, error: "ROOM_NOT_FOUND" };
	}

	if (room.players.some((player) => player.id === playerId)) {
		return { ok: true, room: toRoomState(room) };
	}

	if (room.players.length >= ROOM_CAPACITY) {
		return { ok: false, error: "ROOM_FULL" };
	}

	const updatedRoom: Room = {
		...room,
		players: [...room.players, { id: playerId, role: null }],
	};
	roomMap.set(normalizedCode, updatedRoom);

	return { ok: true, room: toRoomState(updatedRoom) };
}

export function chooseRole(
	code: string,
	playerId: string,
	role: PlayerRole | null,
): ChooseRoleResponse {
	const normalizedCode = normalizeCode(code);
	const room = roomMap.get(normalizedCode);
	const player = room?.players.find((member) => member.id === playerId);

	if (!room || !player) {
		return { ok: false, error: "NOT_IN_ROOM" };
	}

	const roleTakenByAnotherPlayer =
		role !== null &&
		room.players.some((member) => member.id !== playerId && member.role === role);
	if (roleTakenByAnotherPlayer) {
		return { ok: false, error: "ROLE_TAKEN" };
	}

	const updatedRoom: Room = {
		...room,
		players: room.players.map((member) =>
			member.id === playerId ? { ...member, role } : member,
		),
	};
	roomMap.set(normalizedCode, updatedRoom);

	return { ok: true, room: toRoomState(updatedRoom) };
}

export function leaveRoom(code: string, playerId: string): LeaveRoomResponse {
	const normalizedCode = normalizeCode(code);
	const room = roomMap.get(normalizedCode);

	if (!room || !room.players.some((player) => player.id === playerId)) {
		return { ok: false, error: "NOT_IN_ROOM" };
	}

	const remainingPlayers = room.players.filter((player) => player.id !== playerId);
	if (remainingPlayers.length === 0) {
		roomMap.delete(normalizedCode);
		return { ok: true, room: null };
	}

	const updatedRoom: Room = { ...room, players: remainingPlayers };
	roomMap.set(normalizedCode, updatedRoom);
	return { ok: true, room: toRoomState(updatedRoom) };
}
