import { useEffect, useState } from "react";
import "./App.css";
import { socket } from "./socket";
import type { PlayerRole } from "@incident-room/shared/EventTypes";

function App() {
	const [code, setCode] = useState("");
	const [createRoomRes, setCreateRoomRes] = useState("");
	const [joinRoomRes, setJoinRoomRes] = useState("");
	const [chooseRoomRes, setChooseRoomRes] = useState('')
	const [onLeaveRoomRes, setOnLeaveRoomRes] = useState('')

	useEffect(() => {
		socket.on("connect", () => {
			console.log("Connected to Socket.IO", socket.id);
		});
		socket.on("connect_error", (error) => {
			console.error("Socket.IO connection failed:", error.message);
		});

		return () => {
			socket.off("connect");
			socket.off("disconnect");
		};
	}, []);

	const onSubmitJoinRoom = (event: React.SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		socket.emit("joinRoom", code, (ack) => {
			if (!ack.ok) {
				setJoinRoomRes(ack.error)
				return;
			}
			setJoinRoomRes('Suceeded')
		});
	};

	const onCreateRoom = () => {
		console.log("FIRED");
		socket.emit("createRoom", (ack) => {
			if (!ack.ok) {
				setCreateRoomRes("Unknown error");
				return;
			}
			setCreateRoomRes(`Room created: ${ack.code}`);
		});
	};

	const onChooseRole = (e: React.ChangeEvent<HTMLSelectElement, HTMLSelectElement>) => {
		socket.emit('chooseRole', e.target.value as PlayerRole, (ack) => {
			if (!ack.ok) {
				setChooseRoomRes(ack.error)
				return
			}
			setChooseRoomRes('Suceeded')
		})
	}

	const onLeaveRoom = () => {
		socket.emit('leaveRoom', (ack) => {
			if (!ack.ok) {
				setOnLeaveRoomRes('Something wen wrong')
				return
			}
			setOnLeaveRoomRes('You left lobby')
		})
	}

	return (
		<div>
			<h1>Player id: {}</h1>
			<button onClick={onCreateRoom}>Create Room</button>
			<p>{createRoomRes}</p>
			<form onSubmit={onSubmitJoinRoom}>
				<input
					placeholder="room code"
					value={code}
					onChange={(e) => setCode(e.target.value)}
				></input>
				<button type="submit">Join room</button>
			</form>
			<p>{joinRoomRes}</p>
			<select onChange={(e) => onChooseRole(e)}>
				<option value="crewMember">Crew member</option>
				<option value="operator">Operator</option>
			</select>
			<p>{chooseRoomRes}</p>
			<button onClick={onLeaveRoom}>Leave room</button>
			<p>{onLeaveRoomRes}</p>
		</div>
	);
}

export default App;
