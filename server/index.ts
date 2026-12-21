import express from "express";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { attachSocketHandlers } from "./src/handlers.ts";

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT) || 3000;
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(serverDirectory, "../client/dist");
const clientIndex = path.join(clientDist, "index.html");

const app = express();
app.use(express.static(clientDist));
app.get("/{*splat}", (_request, response) => {
	response.sendFile(clientIndex);
});

export const server = createServer(app);

attachSocketHandlers(server);

server.listen(port, host, () => {
	console.log(`Server running at http://${host}:${port}/`);
});
