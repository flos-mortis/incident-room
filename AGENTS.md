# Project instructions

## Stack and workspace layout

- This repository is a private npm workspace with three packages: `client`, `server`, and `shared`.
- `client` uses React, Vite, and TypeScript.
- `server` uses Node.js and TypeScript. Socket.IO is part of the planned server stack; use it for network transport, not for game rules.
- `shared` contains shared event types and game rules. Its package name is `@incident-room/shared`.
- Install dependencies once from the repository root with `npm install`. Do not install dependencies separately inside workspace folders.
- Do not commit `node_modules`, build output, or local environment files.

## Commands

Run these from the repository root:

- Start the client: `npm run dev`
- Start the server: `npm run start:server`
- Build the client: `npm run build`
- Type-check all packages: `npm run typecheck`
- Tests: no test runner or test suite is configured yet. Ask before adding a test dependency; document the test command once one exists.

## Architecture rules

- The server owns authoritative game state; clients send actions and render their permitted view.
- Game rules are pure functions in `shared`, shaped like `(state, action) => newState`. Keep Socket.IO out of these functions.
- Validate every incoming network message with Zod at the server boundary.
- Use `viewFor(role, state)` (or an equivalent role-specific projection) so each role receives only the information it may see.
- `Buffer` is intentionally used in shared Socket.IO event types. Keep Node typings available to every TypeScript project that checks or imports those types; do not replace `Buffer` with a different type without discussion.

## Workflow

- Before implementation, write a short plan and wait for approval.
- Work in small, reviewable steps, one task at a time.
- After each step, run the relevant available checks. Until tests are configured, use type-checking and linting where applicable and report that no test suite ran.
- Ask before adding a dependency that is not already used in the repository.
- Briefly explain new code and its purpose.
- Never commit; the user handles commits.

## Game vocabulary and design

- **Crew member:** inside the station and sees one module.
- **Operator:** at the console and sees all modules through sensors.
- **Module:** a room.
- **Hatch:** a door between modules.
- Full design: `docs/design.md`.
