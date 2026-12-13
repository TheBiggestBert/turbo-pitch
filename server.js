const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { randomBytes } = require("node:crypto");
const WebSocket = require("ws");

const port = Number(process.env.PORT) || 3000;
const rooms = new Map();
const validKeys = new Set([
  "w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift", " "
]);

const server = http.createServer((request, response) => {
  if (request.url === "/health") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ status: "ok", rooms: rooms.size }));
    return;
  }

  if (request.url === "/" || request.url === "/index.html") {
    fs.readFile(path.join(__dirname, "index.html"), (error, html) => {
      if (error) {
        response.writeHead(500);
        response.end("Unable to load the game.");
        return;
      }
      response.writeHead(200, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store"
      });
      response.end(html);
    });
    return;
  }

  response.writeHead(404);
  response.end("Not found");
});

const sockets = new WebSocket.Server({ server, maxPayload: 16 * 1024 });

function send(socket, message) {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(message));
  }
}

function makeRoomCode() {
  let code;
  do {
    code = randomBytes(4).toString("hex").slice(0, 6).toUpperCase();
  } while (rooms.has(code));
  return code;
}

function releaseRoom(socket) {
  const room = socket.room;
  if (!room) return;

  if (room.host === socket) {
    rooms.delete(room.code);
    if (room.guest) {
      room.guest.room = null;
      send(room.guest, { type: "peer-left" });
    }
  } else if (room.guest === socket) {
    room.guest = null;
    send(room.host, { type: "peer-left" });
  }
  socket.room = null;
  socket.role = null;
}

sockets.on("connection", socket => {
  socket.on("message", raw => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      send(socket, { type: "error", message: "Invalid message format" });
      return;
    }

    if (!socket.role && message.type === "create") {
      const code = makeRoomCode();
      const room = { code, host: socket, guest: null };
      rooms.set(code, room);
      socket.room = room;
      socket.role = "host";
      send(socket, { type: "welcome", role: "host", room: code });
      return;
    }

    if (!socket.role && message.type === "join") {
      const code = typeof message.room === "string" ? message.room.toUpperCase() : "";
      const room = rooms.get(code);
      if (!room) {
        send(socket, { type: "error", message: "Room not found; check the code" });
        return;
      }
      if (room.guest) {
        send(socket, { type: "error", message: "That room is full" });
        return;
      }
      room.guest = socket;
      socket.room = room;
      socket.role = "guest";
      send(socket, { type: "welcome", role: "guest", room: code });
      send(room.host, { type: "peer-joined" });
      return;
    }

    const room = socket.room;
    if (!room) {
      send(socket, { type: "error", message: "Create or join a room first" });
      return;
    }

    if (message.type === "input" && socket.role === "guest" && Array.isArray(message.keys)) {
      const keys = message.keys.filter(key => typeof key === "string" && validKeys.has(key));
      send(room.host, { type: "input", keys });
    } else if (message.type === "state" && socket.role === "host" && room.guest) {
      send(room.guest, { type: "state", state: message.state });
    }
  });

  socket.on("close", () => releaseRoom(socket));
  socket.on("error", () => releaseRoom(socket));
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Turbo Pitch server listening on port ${port}`);
});
