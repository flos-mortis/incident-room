import type { GameState, PlayerRole, PlayerView } from "../shared/EventTypes.ts";

export const tick = (gameState: GameState): GameState => {
	if (gameState.status !== "running") return gameState;

	const newOxygen = Math.max(0, gameState.oxygen - 1);
	return {
		status: newOxygen === 0 ? "lost" : "running",
		oxygen: newOxygen,
	};
};

export const viewFor = (role: PlayerRole, state: GameState): PlayerView => {
	if (role === "operator") {
		return {
			role: "operator",
			status: state.status,
			oxygen: state.oxygen,
		};
	}

	return {
		role: "crewMember",
		status: state.status,
		air: state.oxygen >= 30 && state.oxygen <= 100 ? "OK" : "LOW",
	};
};
