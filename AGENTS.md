Stack: 
    frontend: React, Vite, TypeScript;
    server: Node.js, Socket.IO
    tests: vitest
    hosting: //TODO
folder rules: repo contains of three folders: client, server and shared (for types)
commands: (fill in the real ones) start client: npm run dev ; start server: node server.ts ; run tests: ... ; type check: ...
architecture rules: server owns the game state, clients only send actions; game rules are pure functions (state, action) => newState in shared, no Socket.IO inside; every incoming message is validated with Zod; each role gets only what it may see via viewFor(role, state)
workflow rules: first write a plan and wait for my approval; work in small steps, one task at a time; run tests after every step; no new dependency without asking; explain new code briefly; never commit, I do that myself
game words: Crew member (inside the station, sees one room), Operator (console, sees all rooms through sensors), module (room), hatch (door between modules). Full design is in docs/design.md