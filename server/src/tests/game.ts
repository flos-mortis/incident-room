import { GameState } from "@incident-room/shared/EventTypes";
import { describe, it, expect } from "vitest";
import { tick, viewFor } from "../../../shared/tick.ts";

// describe("Oxygen flow", () => {
//         let initial: GameState = {status: 'running', oxygen: 100}
//     it("oxygen drops by the step", () => {
//         setInterval(() => {
//             const next = tick(initial)
//             initial = next
//             expect(next.oxygen).toBe(99)
//         }, 1000)
//         setInterval(() => {
//             const next = tick(initial)
//             expect(next.oxygen).toBe(98)
//         }, 1000)
//     })
//     it("oxygen stops at zero", () => {
//         setInterval(() => {
//             const next = tick(initial)
//             initial = next
//             expect(next.oxygen).toBe(0)
//             expect(next.status).toBe("lost")
//         }, 1000)
//         setInterval(() => {
//             const next = tick(initial)
//             expect(next.oxygen).toBe(0)
//             expect(next.status).toBe("lost")
//         }, 1000)
//     })
//     it("each role has its own view", () => {
//         const viewCrew = viewFor('crewMember', initial)
//         const viewOperator = viewFor('operator', initial)
//         expect(viewCrew.role === 'crewMember' && viewCrew.air).toBe('OK')
//         expect(viewOperator.role === 'operator' && viewOperator.oxygen).toBe(100)
//     })
// })