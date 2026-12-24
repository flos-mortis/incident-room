import { GameModule, Hatch, GameState } from "./EventTypes.ts";

export const createInitialState = () => {
	const modules: GameModule[] = [
		{
			id: "lab",
			name: "Lab",
			pressure: 100,
			oxygenFraction: 1,
			temperature: 25,
			breach: true,
			fire: false,
			patchProgress: 0
		},
		{
			id: "hub",
			name: "Hub",
			pressure: 100,
			oxygenFraction: 1,
			temperature: 25,
			breach: false,
			fire: false,
			patchProgress: 0
		},
		{
			id: "reactor",
			name: "Reactor",
			pressure: 100,
			oxygenFraction: 1,
			temperature: 25,
			breach: false,
			fire: false,
			patchProgress: 0
		},
	];
	const hatches: Hatch[] = [
		{
			id: "hatch1",
			roomA: "lab",
			roomB: "hub",
			open: true,
		},
		{
			id: "hatch2",
			roomA: "hub",
			roomB: "reactor",
			open: true,
		},
	];
	const initial: GameState = {
		status: "running",
		modules,
		hatches,
		activeFailure: "hullBreach",
		clock: 0,
		crewRoom: "lab",
		crewAction: null
	};

    return initial
};
