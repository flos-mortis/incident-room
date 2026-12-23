import type {
	ActionType,
	GameState,
	PlayerRole,
	PlayerView,
} from "../shared/EventTypes.ts";

export const tick = (gameState: GameState, action?: ActionType): GameState => {
	if (gameState.status !== "running" || !gameState.activeFailure)
		return gameState;

	if (gameState.activeFailure === "hullBreach") {
		let actualGameState = gameState;

		if (action) {
			actualGameState = applyAction(gameState, action);
		}
		const isBreach = actualGameState.modules.find(
			(module) => module.breach === true,
		);

		if (!isBreach && actualGameState.modules.every(room => room.pressure === 100)) {
			return {
				...gameState,
				status: 'won'
			}
		} else if (!isBreach) {
			return gameState;
		}

		let updatedRooms = [...actualGameState.modules];
		for (const hatch of actualGameState.hatches) {
			if (hatch.open && isBreach) {
				const roomIndex = updatedRooms.findIndex(
					(room) => room.id === hatch.roomB,
				);
				if (roomIndex === -1) continue;

				const room = updatedRooms[roomIndex];
				const newPressure = Math.max(0, room.pressure - 1);

				updatedRooms[roomIndex] = {
					...room,
					pressure: newPressure,
				};
			}
		}

		if (updatedRooms.every((room) => room.pressure === 0)) {
			return {
				...actualGameState,
				modules: updatedRooms,
				status: "lost",
			};
		}

		return {
			...actualGameState,
			modules: updatedRooms,
		};
	}

	return gameState;

	// const newOxygen = Math.max(0, gameState.oxygen - 1);
	// return {
	// 	status: newOxygen === 0 ? "lost" : "running",
	// 	//oxygen: newOxygen,
	// };
};

export const viewFor = (role: PlayerRole, state: GameState): PlayerView => {
	if (role === "operator") {
		return {
			role: "operator",
			status: state.status,
			//oxygen: state.oxygen,
		};
	}

	return {
		role: "crewMember",
		status: state.status,
		//air: state.oxygen >= 30 && state.oxygen <= 100 ? "OK" : "LOW",
	};
};

export const applyAction = (
	state: GameState,
	action: ActionType,
): GameState => {
	switch (action.type) {
		case "closeHatch": {
			const hatch = state.hatches.find((hatch) => hatch.id === action.hatchId);
			const room = hatch?.roomB;

			if (!room) return state;

			return {
				...state,
				hatches: [...state.hatches, { ...hatch, open: false }],
			};
		}
		case "openHatch": {
			const hatch = state.hatches.find((hatch) => hatch.id === action.hatchId);
			const room = hatch?.roomB;

			if (!room) return state;

			return {
				...state,
				hatches: [...state.hatches, { ...hatch, open: true }],
			};
		}
		case "patchBreach": {
			const room = state.modules.find((module) => module.id === action.roomId);
			if (!room) return state;

			return {
				...state,
				modules: [...state.modules, { ...room, breach: false }],
			};
		}
		case "restoreOxygen": {
			const room = state.modules.find((module) => module.id === action.roomId);
			if (!room) return state;

			return {
				...state,
				modules: [...state.modules, { ...room, pressure: 100 }],
			};
		}
	}
};
