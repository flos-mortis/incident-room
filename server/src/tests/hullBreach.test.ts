import { describe, it, expect } from "vitest";
import { tick } from "../../../shared/tick.ts";
import { createInitialState } from "@incident-room/shared/initialState";

describe("Hull breach scenario", () => {
	let initial = createInitialState();
	it("leak spreads through an open hatch", () => {
		setInterval(() => {
			const next = tick(initial);
			initial = next;
			for (const module of next.modules) {
				expect(module.pressure).toBe(99);
			}
		}, 1000);
	});

	it("closed hatch prevents leaking", () => {
		setInterval(() => {
            const hatchId = 'hatch1'
			const next = tick(initial, { type: "closeHatch", hatchId });
			initial = next;

            const hatch = initial.hatches.find(hatch => hatch.id === hatchId)
            const closedRoomIndex = initial.modules.findIndex(module => module.id === hatch?.roomA)

            const closedRoom = initial.modules[closedRoomIndex]
			
            expect(closedRoom.pressure).toBe(100);
			
		}, 1000);
	});

	it("pressure does not fall below zero", () => {
		const state = createInitialState();
		const modules = state.modules.map((module) =>
			module.id === "hub" ? { ...module, pressure: 0 } : module,
		);

		const next = tick({ ...state, modules });

		expect(next.modules.find((module) => module.id === "hub")?.pressure).toBe(0);
	});

	it("the team loses when every room has no pressure left", () => {
		const state = createInitialState();
		const modules = state.modules.map((module) => ({ ...module, pressure: 0 }));

		const next = tick({ ...state, modules });

		expect(next.status).toBe("lost");
	});

	it("the team wins after the breach is patched and pressure is restored", () => {
		const state = createInitialState();
		const modules = state.modules.map((module) => ({
			...module,
			breach: false,
			pressure: 100,
		}));

		const next = tick({ ...state, modules });

		expect(next.status).toBe("won");
	});

	it("a closed hatch next to the breached room keeps its neighbor pressurized", () => {
		const state = createInitialState();
		const hatches = state.hatches.map((hatch) =>
			hatch.id === "hatch1" ? { ...hatch, open: false } : hatch,
		);

		const next = tick({ ...state, hatches });

		expect(next.modules.find((module) => module.id === "hub")?.pressure).toBe(100);
	});
});
