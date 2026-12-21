A player opens the app, creates a room with possibility to invite someone or joins one, picks Crew member or Operator, and sees who else is in the room
**Screens and states.** 
    - Start screen: a field for a room code for joining then 'OR' and a button for "Create room"
    - After creating: the room code and an invite link are shown, plus the two role buttons (switch).
    - After joining: the same role buttons. A role already taken by the other player is disabled.
    - A small status line shows both seats, for example "Crew: you, Operator: free"
**Invite link.** Simple design: `https://site/?room=ABCD` (at this point suggest 1-2 other ideas for inviting). On load, the client reads `room` from the URL and joins automatically. Add a "Copy link" button.
**Errors to show.** Take them from your event types: `ROOM_NOT_FOUND` ("Room not found, check the code"), `ROOM_FULL`, `ROLE_TAKEN`. For each situation show simple and understandable message text

- Don't change anything in `server/` or `shared/` unless I ask. If an event type is missing, tell me instead.
- No new dependencies (no router, no UI library, no state library). Reuse the existing socket setup in src/App.tsx
- No game screens yet, no styling beyond basic CSS, no reconnect logic. Keep it clean and simple
- Don't rename existing files.