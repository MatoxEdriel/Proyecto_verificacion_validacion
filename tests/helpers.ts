import { createDb } from "../src/db/client";
import { createServer } from "../src/server";

export function testDb() {
  return createDb(":memory:");
}

export function testServer() {
  const db = testDb();
  const server = createServer(db, 0);
  const url = `http://localhost:${server.port}`;

  async function call(method: string, path: string, body?: unknown, role: string | null = "librarian") {
    const response = await fetch(url + path, {
      method,
      headers: role === null ? {} : { "X-Role": role },
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    return { status: response.status, body: (await response.json()) as any };
  }

  return { url, db, call, stop: () => server.stop(true) };
}
