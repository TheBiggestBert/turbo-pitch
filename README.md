# Turbo Pitch

## Run locally

Install dependencies and start the game server:

```sh
npm install
npm start
```

Open <http://localhost:3000>. Choose **HOST ONLINE** and share the six-character room code. The other player opens the same address, enters the code, and chooses **JOIN ROOM**. The host plays blue; the joining player plays orange. Use WASD or the arrow keys to drive, Shift to boost, and R to start a new match.

## Play over the internet

Deploy this folder to a Node.js host that supports WebSockets and serve it over HTTPS. Both players visit the deployed URL and use the same room-code flow. The browser then connects to the matching secure WebSocket endpoint (`wss://`). Do not expose port 3000 directly on an untrusted public network without putting it behind HTTPS/WSS and suitable network controls.
