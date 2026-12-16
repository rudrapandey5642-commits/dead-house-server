# DEAD HOUSE online room-code server

This service lets players create an internet party, share a six-character code, join up to the selected party size (1-4), see the roster, and let only the leader start the lobby. Difficulty is selected by the leader: Easy, Normal, Hard or Extreme.

## Run locally

Requires Node.js 18+.

```sh
node server.js
```

The service listens on port 8080. For friends outside your Wi-Fi, deploy this folder to a public Node.js host and use its HTTPS URL in `scripts/online_lobby.gd` as `SERVER_URL`.

## Important limitation

This is the lobby/matchmaking service only. It does not relay live gameplay yet. The current game still runs its player, zombie AI, damage, weapon fire and wave simulation locally. True co-op gameplay requires a further network-authority/synchronization pass (player transforms, shots, zombie state, health, wave state and disconnect handling) and a hosted realtime game server or relay. Do not advertise this lobby as finished co-op until that pass is implemented and tested.

For a public release, add authentication, persistent storage, rate limiting, TLS enforcement, room expiry and abuse protection. This in-memory starter server loses rooms when restarted.


## Connect the Godot menu to the online server

1. Deploy this `online_server` folder as a public Node.js 18+ web service.
2. Set the start command to `node server.js` and expose the host-provided `PORT` (default 8080).
3. Ensure the host provides HTTPS.
4. Launch DEAD HOUSE and paste the public HTTPS service URL into **ONLINE SERVER ADDRESS**.
5. Choose 2, 3 or 4 players and press **CREATE PARTY**. Share the six-character code. Friends use the same server URL, enter the code, and press **JOIN PARTY**.

A room code cannot work across the internet until this server is deployed. This starter server stores rooms in memory and is for testing, not production. It provides matchmaking only, not synchronized co-op gameplay.
