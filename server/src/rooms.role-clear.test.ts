import { describe, expect, it } from "vitest";
import { chooseRole, createRoom, joinRoom } from "./rooms.ts";

describe("role deselection", () => {
	it("clears a player's role and makes it available to the other player", () => {
		const { code } = createRoom();
		joinRoom(code, "player-1");
		joinRoom(code, "player-2");
		chooseRole(code, "player-1", "crewMember");

		const clearedRole = chooseRole(code, "player-1", null);
		const roleTakenByOtherPlayer = chooseRole(code, "player-2", "crewMember");

		expect(clearedRole).toEqual({
			ok: true,
			room: { code, players: [{ role: null }, { role: null }] },
		});
		expect(roleTakenByOtherPlayer.ok).toBe(true);
	});
});
