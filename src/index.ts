import { createDb } from "./db/client";
import { createServer } from "./server";

const server = createServer(createDb("library.db"), Number(process.env.PORT ?? 3000));

console.log(`Servidor en http://localhost:${server.port}`);
