import { createServer } from "node:http";
import { attachSocketHandlers } from "./src/handlers.ts";

const hostname = "127.0.0.1";
const port = 3000;

export const server = createServer((req: any, res: any) => {
	res.setHeader('Access-Control-Allow-Origin', '*');
	res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE');
	res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
	if (req.url === "/api") {
		res.statusCode = 200;
		res.setHeader("Content-Type", "text/plain");
		res.end(JSON.stringify({ message: "Hi, it's from api :0" }));
	} else {
		res.statusCode = 200;
		res.setHeader("Content-Type", "text/plain");
		res.end("Hello World");
	}
});

attachSocketHandlers(server);

server.listen(port, hostname, () => {
	console.log(`Server running at http://${hostname}:${port}/`);
});
