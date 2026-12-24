import type {
	GameState,
	PlayerAction,
	PlayerRole,
	PlayerView,
} from "../shared/EventTypes.ts";

const LEAK = 3;
const FLOW = 0.2;
const PATCH_TICKS = 5;
const LOSE_AVERAGE = 40;
const REFILL = 2;
const SAFE = 95; 
const TIME_LIMIT = 300;

export const tick = (state: GameState): GameState => {
	if (state.status !== "running" || !state.activeFailure) return state;

	const clock = state.clock;
	if (state.activeFailure === "hullBreach") {
		return tickHullBreach({ ...state, clock });
	}

	return { ...state, clock };
};

export const tickHullBreach = (state: GameState): GameState => {
	const patching = state.crewAction?.type === "patch";
	const crewRoom = state.modules.find((r) => r.id === state.crewRoom);
	const patchDone =
		patching && !!crewRoom?.breach && crewRoom.patchProgress + 1 >= PATCH_TICKS;

	const patched = state.modules.map((room) => {
		if (room.id !== state.crewRoom || !patching || !room.breach) {
			return { ...room, patchProgress: 0 };
		}
		return patchDone
			? { ...room, breach: false, patchProgress: 0 }
			: { ...room, patchProgress: room.patchProgress + 1 };
	});

	const leaked = state.modules.map((r) =>
		r.breach ? { ...r, pressure: Math.max(0, r.pressure - LEAK) } : r,
	);

	const change = new Map<string, number>();

	for (const h of state.hatches) {
		if (!h.open) continue;
		const a = leaked.find((r) => r.id === h.roomA);
		const b = leaked.find((r) => r.id === h.roomB);
		if (!a || !b) continue;
		const flow = (a.pressure - b.pressure) * FLOW;
		change.set(a.id, (change.get(a.id) ?? 0) - flow);
		change.set(b.id, (change.get(b.id) ?? 0) + flow);
	}

	const hasBreach = leaked.some((r) => r.breach);
	const modules = leaked.map((r) => {
		const moved = r.pressure + (change.get(r.id) ?? 0);
		const refilled = hasBreach ? moved : moved + REFILL;
		return { ...r, pressure: Math.min(100, Math.max(0, refilled)) };
	});

	const average = modules.reduce((sum, r) => sum + r.pressure, 0) / modules.length;
	let status = state.status;
	if (!hasBreach && modules.every((r) => r.pressure >= SAFE)) status = "won";
	else if (average <= LOSE_AVERAGE || state.clock >= TIME_LIMIT) status = "lost";

	return {
		...state,
		modules,
		status,
		crewAction: patchDone ? null : state.crewAction,
	};
};

export const viewFor = (role: PlayerRole, state: GameState): PlayerView => {
	//operator get statuses for every room, array?
	if (role === "operator") {
		return {
			role: "operator",
			status: state.status,
			//oxygen: state.oxygen,
		};
	}

	//crew sees only message for active room 'crewRoom'
	return {
		role: "crewMember",
		status: state.status,
		//air: state.oxygen >= 30 && state.oxygen <= 100 ? "OK" : "LOW",
	};
};
