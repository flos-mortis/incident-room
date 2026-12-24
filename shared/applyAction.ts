import { GameState, PlayerAction, PlayerRole } from "./EventTypes.ts";

export const ACTION_ROLE: Record<PlayerAction["type"], PlayerRole> = {
	closeHatch: "operator",
	openHatch: "operator",
	startPatch: "crewMember",
	stopPatch: "crewMember",
};

export const applyAction = (
	state: GameState,
	action: PlayerAction,
): GameState => {
    if (state.status !== 'running') return state

	switch (action.type) {
		case "closeHatch":
		case "openHatch": {
			const open = action.type === "openHatch";
			if (!state.hatches.some((h) => h.id === action.hatchId)) return state;
			return {
				...state,
				hatches: state.hatches.map((h) =>
					h.id === action.hatchId ? { ...h, open } : h,
				),
			};
		}
		case "startPatch": {
			return { ...state, crewAction: { type: "patch" } };
		}
		case "stopPatch": {
			return { ...state, crewAction: null };
		}
	}
};
