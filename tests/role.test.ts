import { afterAll, describe, expect, test } from "bun:test";
import { testServer } from "./helpers";

const server = testServer();
afterAll(() => server.stop());

describe("role verification", () => {
  test("allows request with librarian role", async () => {
    const response = await server.call("GET", "/api/role");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ role: "librarian" });
  });

  test("[RF-6] rejects request without role with 403", async () => {
    const response = await server.call("GET", "/api/role", undefined, null);
    expect(response.status).toBe(403);
    expect(response.body.error).toBe("Acceso denegado: se requiere rol bibliotecario");
  });

  test("[RF-6] rejects request with another role with 403", async () => {
    expect((await server.call("GET", "/api/role", undefined, "reader")).status).toBe(403);
  });

  test("[RF-6] checks role before answering unknown api routes", async () => {
    expect((await server.call("GET", "/api/unknown", undefined, null)).status).toBe(403);
    expect((await server.call("GET", "/api/unknown")).status).toBe(404);
  });
});
