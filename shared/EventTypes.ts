export type PlayerRole = "crewMember" | "operator";

export interface RoomPlayer {
	role: PlayerRole | null;
}

export interface RoomState {
	code: string;
	players: RoomPlayer[];
}

export type CreateRoomResponse = {
	ok: true;
	code: string;
};

export type JoinRoomResponse =
	| { ok: true; room: RoomState }
	| { ok: false; error: "ROOM_NOT_FOUND" | "ROOM_FULL" };

export type ChooseRoleResponse =
	| { ok: true }
	| { ok: false; error: "NOT_IN_ROOM" | "ROLE_TAKEN" };

export interface ClientToServerEvents {
	createRoom: (ack: (response: CreateRoomResponse) => void) => void;
	joinRoom: (code: string, ack: (response: JoinRoomResponse) => void) => void;
	chooseRole: (role: PlayerRole, ack: (response: ChooseRoleResponse) => void) => void;
}

export interface ServerToClientEvents {
	roomUpdated: (room: RoomState) => void;
}
