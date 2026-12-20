import { type GameState } from "@incident-room/shared/EventTypes"
import { tick} from "../../shared/tick.ts"

type RunningGame = {
    state: GameState;
    timer: NodeJS.Timeout
}

const games = new Map<string, RunningGame>()

export const startGame = (code: string, onUpdate: (state: GameState) => void) => {
    if (games.has(code)) return

    const initial: GameState = {status: 'running', oxygen: 100}

    const timer = setInterval(() => {
        const game = games.get(code)
        if (!game) return

        const next = tick(game.state)
        game.state = next
        onUpdate(next)

        if (next.status !== 'running') stopGame(code)
    }, 1000)

    games.set(code, {state: initial, timer})
    onUpdate(initial)
}

export const stopGame = (code: string) => {
    const game = games.get(code)
    if (!game) return
    clearInterval(game.timer)
    games.delete(code)
}