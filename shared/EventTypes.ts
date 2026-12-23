export type PlayerRole = "crewMember" | "operator";

export interface RoomPlayer {
	role: PlayerRole | null;
}

export interface RoomState {
	code: string;
	players: RoomPlayer[];
}

export type GameStatus = "lobby" | "running" | "won" | "lost";

export type GameFailure =
	| "hullBreach"
	| "reactorOverheating"
	| "pumpFailure"
	| "fire"
	| "shortCircuit"
	| null;

export interface Hatch {
	id: string
	roomA: string;
	roomB: string;
	open: boolean;
}

export interface GameModule {
	id: string
	name: string;
	pressure: number;
	oxygenFraction: number;
	temperature: number;
	breach: boolean;
	fire: boolean;
}

export interface GameState {
	status: GameStatus;
	modules: GameModule[];
	hatches: Hatch[]
	activeFailure: GameFailure;
	clock: number; //number of ticks since start of the game
	crewRoom: string;
	//oxygen: number;
}

export interface OperatorView {
	role: "operator";
	status: GameStatus;
	//oxygen: number;
};

export interface CrewView {
	role: "crewMember";
	status: GameStatus;
	//air: "OK" | "LOW";
};

export type PlayerView = OperatorView | CrewView;

export interface CloseHatchAction {
	type: 'closeHatch';
	hatchId: string
}

export interface OpenHatchAction {
	type: 'openHatch';
	hatchId: string
}
export interface PatchBreachAction {
	type: 'patchBreach';
	roomId: string
}
export interface RestoreOxygenAction {
	type: 'restoreOxygen';
	roomId: string
}

export type ActionType = CloseHatchAction | OpenHatchAction | PatchBreachAction | RestoreOxygenAction

export type CreateRoomResponse = {
	ok: true;
	code: string;
};

export type JoinRoomResponse =
	| { ok: true; room: RoomState }
	| { ok: false; error: "ROOM_NOT_FOUND" | "ROOM_FULL" | "INVALID_CODE" };

export type ChooseRoleResponse =
	| { ok: true; room: RoomState }
	| { ok: false; error: "NOT_IN_ROOM" | "ROLE_TAKEN" };

export type LeaveRoomResponse =
	| { ok: true; room: RoomState | null }
	| { ok: false; error: "NOT_IN_ROOM" };

export interface ClientToServerEvents {
	createRoom: (ack: (response: CreateRoomResponse) => void) => void;
	joinRoom: (code: string, ack: (response: JoinRoomResponse) => void) => void;
	chooseRole: (
		role: PlayerRole | null,
		ack: (response: ChooseRoleResponse) => void,
	) => void;
	leaveRoom: (ack: (response: LeaveRoomResponse) => void) => void;
}

export interface ServerToClientEvents {
	roomUpdated: (room: RoomState | null) => void;
	roomCreated: (code: string) => void;
	gameState: (view: PlayerView) => void;
}