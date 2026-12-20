import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import "./App.css";
import { socket } from "./socket";
import type { PlayerRole, PlayerView, RoomState } from "@incident-room/shared/EventTypes";

const roles: { value: PlayerRole; label: string }[] = [
	{ value: "crewMember", label: "Crew member" },
	{ value: "operator", label: "Operator" },
];

const errorMessages: Record<string, string> = {
	ROOM_NOT_FOUND: "Room not found. Check the code and try again.",
	INVALID_CODE: "Enter a room code to join.",
	ROOM_FULL: "This room is full. Ask for another room code.",
	ROLE_TAKEN: "That role is already taken by the other player.",
	NOT_IN_ROOM: "Join a room before choosing a role.",
};

function updateRoomQuery(code?: string) {
	const url = new URL(window.location.href);
	if (code) url.searchParams.set("room", code);
	else url.searchParams.delete("room");
	window.history.replaceState(null, "", url);
}

function App() {
	const [code, setCode] = useState(
		() => new URLSearchParams(window.location.search).get("room") ?? "",
	);
	const [room, setRoom] = useState<RoomState | null>(null);
	const [myRole, setMyRole] = useState<PlayerRole | null>(null);
	const [viewOxygen, setViewOxygen] = useState<string>()
	const [connected, setConnected] = useState(socket.connected);
	const [busy, setBusy] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [connectionError, setConnectionError] = useState("");
	const [copyMessage, setCopyMessage] = useState("");
	const inviteCode = useRef(new URLSearchParams(window.location.search).get("room"));
	const autoJoinStarted = useRef(false);

	const joinRoom = useCallback((requestedCode: string) => {
		setBusy(true);
		setErrorMessage("");
		socket.emit("joinRoom", requestedCode, (response) => {
			setBusy(false);
			if (!response.ok) {
				setErrorMessage(errorMessages[response.error] ?? "Could not join this room.");
				return;
			}

			setRoom(response.room);
			setCode(response.room.code);
			setMyRole(null);
			setErrorMessage("");
			updateRoomQuery(response.room.code);
		});
	}, []);

	useEffect(() => {
		const onConnect = () => {
			setConnected(true);
			setConnectionError("");
			if (inviteCode.current && !autoJoinStarted.current) {
				autoJoinStarted.current = true;
				joinRoom(inviteCode.current);
			}
		};
		const onConnectError = (error: Error) => {
			setConnected(false);
			setConnectionError(error.message);
		};
		const onDisconnect = () => setConnected(false);
		const onRoomUpdated = (updatedRoom: RoomState | null) => {
			setRoom(updatedRoom);
			if (updatedRoom) {
				setCode(updatedRoom.code);
				setMyRole((currentRole) =>
					currentRole && updatedRoom.players.some((player) => player.role === currentRole)
						? currentRole
						: null,
				);
			} else {
				setCode("");
				setMyRole(null);
				updateRoomQuery();
			}
		};

		const onViewOxygenUpdate = (view: PlayerView) => {
			setViewOxygen(view.role === 'crewMember' ? `Air: ${view.air}` : `Oxygen: ${view.oxygen}`)
		}

		socket.on("connect", onConnect);
		socket.on("connect_error", onConnectError);
		socket.on("disconnect", onDisconnect);
		socket.on("roomUpdated", onRoomUpdated);
		socket.on("gameState", onViewOxygenUpdate)

		if (socket.connected) onConnect();
		else socket.connect();

		return () => {
			socket.off("connect", onConnect);
			socket.off("connect_error", onConnectError);
			socket.off("disconnect", onDisconnect);
			socket.off("roomUpdated", onRoomUpdated);
		};
	}, [joinRoom]);

	const createRoom = () => {
		setBusy(true);
		setErrorMessage("");
		socket.emit("createRoom", (response) => {
			setCode(response.code);
			joinRoom(response.code);
		});
	};

	const submitJoinRoom = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		joinRoom(code);
	};

	const selectRole = (role: PlayerRole) => {
		const requestedRole = myRole === role ? null : role;
		setBusy(true);
		setErrorMessage("");
		socket.emit("chooseRole", requestedRole, (response) => {
			setBusy(false);
			if (!response.ok) {
				setErrorMessage(errorMessages[response.error] ?? "Could not change your role.");
				return;
			}

			setRoom(response.room);
			setMyRole(requestedRole);
		});
	};

	const inviteLink = room
		? (() => {
				const url = new URL(window.location.href);
				url.searchParams.set("room", room.code);
				return url.toString();
			})()
		: "";

	const copyInviteLink = async () => {
		try {
			await navigator.clipboard.writeText(inviteLink);
			setCopyMessage("Invite link copied.");
		} catch {
			setCopyMessage("Copy the link from the field above.");
		}
	};

	return (
		<main className="lobby">
			<header>
				<h1>Incident Room</h1>
				<p>{connected ? "Connected" : "Connecting to server…"}</p>
				{connectionError && <p role="alert">Connection failed: {connectionError}</p>}
				<h4>{viewOxygen}</h4>
			</header>

			{room ? (
				<section aria-labelledby="room-title">
					<h2 id="room-title">Room {room.code}</h2>
					<p>{room.players.length} of 2 players in the lobby.</p>
					<label htmlFor="invite-link">Invite link</label>
					<input id="invite-link" readOnly value={inviteLink} />
					<button onClick={copyInviteLink}>Copy link</button>
					{copyMessage && <p role="status">{copyMessage}</p>}
					<h3>Choose a role</h3>
					<p>Click your selected role again to make it available.</p>
					<div>
						{roles.map(({ value, label }) => {
							const selected = myRole === value;
							const occupied = room.players.some((player) => player.role === value);
							return (
								<button
									key={value}
									disabled={!connected || busy || (occupied && !selected)}
									aria-pressed={selected}
									onClick={() => selectRole(value)}
								>
									{label}: {selected ? "You (click to free)" : occupied ? "Taken" : "Free"}
								</button>
							);
						})}
					</div>
					<p>
						Crew member: {myRole === "crewMember" ? "you" : room.players.some((player) => player.role === "crewMember") ? "taken" : "free"}
						{" · "}
						Operator: {myRole === "operator" ? "you" : room.players.some((player) => player.role === "operator") ? "taken" : "free"}
					</p>
				</section>
			) : (
				<section aria-labelledby="start-title">
					<h2 id="start-title">Join your team</h2>
					<form onSubmit={submitJoinRoom}>
						<label htmlFor="room-code">Room code</label>
						<input
							id="room-code"
							maxLength={4}
							placeholder="ABCD"
							value={code}
							onChange={(event) => setCode(event.target.value.toUpperCase())}
						/>
						<button type="submit" disabled={!connected || busy}>
							Join room
						</button>
					</form>

					<p>OR</p>
					<button onClick={createRoom} disabled={!connected || busy}>
						Create room
					</button>
				</section>
			)}

			{busy && <p role="status">Joining room…</p>}
			{errorMessage && <p role="alert">{errorMessage}</p>}
		</main>
	);
}

export default App;
