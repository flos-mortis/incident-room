import { PlayerAction, type GameState } from "@incident-room/shared/EventTypes"
import {applyAction} from "@incident-room/shared/applyAction"
import { tick} from "../../shared/tick.ts"

type RunningGame = {
    state: GameState;
    timer: NodeJS.Timeout
    onUpdate: (state: GameState) => void
}

const games = new Map<string, RunningGame>()

export const startGame = (code: string, initial: GameState, onUpdate: (state: GameState) => void) => {
    if (games.has(code)) return

    const timer = setInterval(() => {
        const game = games.get(code)
        if (!game) return

        const next = tick(game.state)
        game.state = next
        game.onUpdate(next)

        if (next.status !== 'running') stopGame(code)
    }, 1000)

    games.set(code, {state: initial, timer, onUpdate})
    onUpdate(initial)
}

export const dispatchAction = (code: string, action: PlayerAction): boolean => {
	const game = games.get(code);
	if (!game) return false;
	game.state = applyAction(game.state, action);
	game.onUpdate(game.state);
	return true;
};

export const stopGame = (code: string) => {
    const game = games.get(code)
    if (!game) return
    clearInterval(game.timer)
    games.delete(code)
}