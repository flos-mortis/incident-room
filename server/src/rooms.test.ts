import { PlayerRole } from "@incident-room/shared/EventTypes";
import { describe, it, expect } from "vitest";
import { chooseRole, createRoom, joinRoom, leaveRoom } from "./rooms.ts";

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
