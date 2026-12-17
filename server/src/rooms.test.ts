import { PlayerRole } from "@incident-room/shared/EventTypes";
import { describe, it, expect } from "vitest";
import { chooseRole, createRoom, getRoomState, joinRoom, leaveRoom } from "./rooms.ts";

type Player = {
	id: string;
	role: PlayerRole | null;
};

type Room = {
	code: string;
	players: Player[];
};

describe("rooms", () => {
    let roomCode = ''
    it('Creating room', () => {
        const response = createRoom()
        expect(response.ok).toBe(true)
        roomCode = response.code
    })
	it("Wrong code", () => {
		const response = joinRoom("WWWW", "1234");
		expect(response).toEqual({ ok: false, error: "ROOM_NOT_FOUND" });
	});
	it("Full room", () => {
		joinRoom(roomCode, "1");
        joinRoom(roomCode, "2");
        const response = joinRoom(roomCode, "3")
		expect(response).toEqual({ ok: false, error: "ROOM_FULL" });
	});
	it("Role taken", () => {
        chooseRole(roomCode, "1", "crewMember");
        const response = chooseRole(roomCode, "2", "crewMember");
		expect(response).toEqual({ ok: false, error: "ROLE_TAKEN" });
	});
	it("Leaving frees seat", () => {
		const response = leaveRoom(roomCode, "1");
		expect(response.ok).toBe(true);
        if (response.ok) {
            expect(response.room?.players.length).toBe(1)
        }
	});
});

describe("room edge cases", () => {
	it("creates a unique-format four-letter uppercase room code", () => {
		const { code } = createRoom();

		expect(code).toMatch(/^[A-Z]{4}$/);
	});

	it("treats a repeated join by the same player as one occupied seat", () => {
		const { code } = createRoom();

		const firstJoin = joinRoom(code, "player-1");
		const repeatedJoin = joinRoom(code, "player-1");
		const secondPlayer = joinRoom(code, "player-2");
		const thirdPlayer = joinRoom(code, "player-3");

		expect(firstJoin.ok).toBe(true);
		expect(repeatedJoin).toEqual({
			ok: true,
			room: { code, players: [{ role: null }] },
		});
		expect(secondPlayer.ok).toBe(true);
		expect(thirdPlayer).toEqual({ ok: false, error: "ROOM_FULL" });
	});

	it("normalizes lowercase room codes and surrounding whitespace", () => {
		const { code } = createRoom();

		const response = joinRoom(`  ${code.toLowerCase()}  `, "player-1");

		expect(response).toEqual({
			ok: true,
			room: { code, players: [{ role: null }] },
		});
	});

	it("rejects role selection by a player who has not joined", () => {
		const { code } = createRoom();

		expect(chooseRole(code, "outsider", "operator")).toEqual({
			ok: false,
			error: "NOT_IN_ROOM",
		});
	});

	it("allows a player to select their current role again", () => {
		const { code } = createRoom();
		joinRoom(code, "player-1");

		const firstSelection = chooseRole(code, "player-1", "crewMember");
		const repeatedSelection = chooseRole(code, "player-1", "crewMember");

		expect(firstSelection.ok).toBe(true);
		expect(repeatedSelection.ok).toBe(true);
	});

	it("frees a player's previous role after they switch roles", () => {
		const { code } = createRoom();
		joinRoom(code, "player-1");
		joinRoom(code, "player-2");

		const firstRole = chooseRole(code, "player-1", "crewMember");
		const switchedRole = chooseRole(code, "player-1", "operator");
		const oldRoleTakenByOtherPlayer = chooseRole(code, "player-2", "crewMember");

		expect(firstRole.ok).toBe(true);
		expect(switchedRole.ok).toBe(true);
		expect(oldRoleTakenByOtherPlayer.ok).toBe(true);
	});

	it("deletes the room when its last player leaves", () => {
		const { code } = createRoom();
		joinRoom(code, "player-1");

		const leaveResult = leaveRoom(code, "player-1");

		expect(leaveResult).toEqual({ ok: true, room: null });
		expect(joinRoom(code, "player-2")).toEqual({
			ok: false,
			error: "ROOM_NOT_FOUND",
		});
	});

	it("does not remove a room member when a non-member tries to leave", () => {
		const { code } = createRoom();
		joinRoom(code, "player-1");

		const leaveResult = leaveRoom(code, "outsider");
		const secondPlayer = joinRoom(code, "player-2");

		expect(leaveResult).toEqual({ ok: false, error: "NOT_IN_ROOM" });
		expect(secondPlayer).toEqual({
			ok: true,
			room: {
				code,
				players: [{ role: null }, { role: null }],
			},
		});
	});

	it("does not recreate a deleted room when someone tries to leave it", () => {
		const { code } = createRoom();
		joinRoom(code, "player-1");
		leaveRoom(code, "player-1");

		const secondLeave = leaveRoom(code, "player-2");

		expect(secondLeave).toEqual({ ok: false, error: "NOT_IN_ROOM" });
		expect(getRoomState(code)).toBeUndefined();
	});

	it("does not expose player IDs in the choose-role response", () => {
		const { code } = createRoom();
		joinRoom(code, "private-player-id");

		const response = chooseRole(code, "private-player-id", "operator");

		expect(response.ok).toBe(true);
		if (response.ok) {
			expect(response.room.players[0]).toEqual({ role: "operator" });
		}
	});

	it("frees a player's role when that player leaves", () => {
		const { code } = createRoom();
		joinRoom(code, "player-1");
		joinRoom(code, "player-2");
		chooseRole(code, "player-1", "crewMember");

		const leaveResult = leaveRoom(code, "player-1");
		const roleSelection = chooseRole(code, "player-2", "crewMember");

		expect(leaveResult.ok).toBe(true);
		expect(roleSelection.ok).toBe(true);
	});
});
