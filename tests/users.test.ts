import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import type { Db } from "../src/db/client";
import { users } from "../src/db/schema";
import { createUser, deleteUser, getUser, listUsers, updateUser } from "../src/modules/users/users.service";
import { testDb, testServer } from "./helpers";

const valid = {
  idNumber: "0912345678",
  firstName: "Ana",
  lastName: "Pérez",
  email: "ana@example.com",
  phone: "0991234567",
};
const other = { ...valid, idNumber: "0987654321", email: "luis@example.com", firstName: "Luis" };

describe("users service", () => {
  let db: Db;
  beforeEach(() => {
    db = testDb();
  });

  test("creates a user", () => {
    expect(createUser(db, valid)).toMatchObject({ ...valid, id: 1 });
  });

  test("gets a user by id", () => {
    const { id } = createUser(db, valid);
    expect(getUser(db, id).email).toBe(valid.email);
  });

  test("updates only the given fields", () => {
    const { id } = createUser(db, valid);
    expect(updateUser(db, id, { phone: "042000000" })).toMatchObject({ ...valid, phone: "042000000" });
  });

  test("ignores fields that cannot be edited", () => {
    const { id } = createUser(db, valid);
    expect(updateUser(db, id, { id: 99, phone: "042000000" } as any).id).toBe(id);
  });

  test("deletes a user", () => {
    const { id } = createUser(db, valid);
    deleteUser(db, id);
    expect(() => getUser(db, id)).toThrow("Usuario no encontrado");
  });

  test("deletes logically and keeps the row", () => {
    const { id } = createUser(db, valid);
    deleteUser(db, id);
    expect(db.select().from(users).all()).toMatchObject([{ id, deletedAt: expect.any(String) }]);
    expect(listUsers(db)).toHaveLength(0);
  });

  test("a deleted user cannot be updated or deleted again", () => {
    const { id } = createUser(db, valid);
    deleteUser(db, id);
    expect(() => updateUser(db, id, { phone: "1" })).toThrow("Usuario no encontrado");
    expect(() => deleteUser(db, id)).toThrow("Usuario no encontrado");
  });

  test("[RF-1] idNumber and email of a deleted user stay taken", () => {
    deleteUser(db, createUser(db, valid).id);
    expect(() => createUser(db, { ...other, idNumber: valid.idNumber })).toThrow("Ya existe un usuario con esa cédula");
    expect(() => createUser(db, { ...other, email: valid.email })).toThrow("Ya existe un usuario con ese correo");
  });

  test("deletedAt cannot be set by the client", () => {
    const { id } = createUser(db, { ...valid, deletedAt: "2026-01-01" } as any);
    updateUser(db, id, { deletedAt: "2026-01-01", phone: "1" } as any);
    expect(listUsers(db)).toHaveLength(1);
  });

  test("lists all users", () => {
    createUser(db, valid);
    createUser(db, other);
    expect(listUsers(db)).toHaveLength(2);
  });

  test("trims text fields", () => {
    expect(createUser(db, { ...valid, firstName: "  Ana  " }).firstName).toBe("Ana");
  });

  test("rejects idNumber without 10 digits", () => {
    expect(() => createUser(db, { ...valid, idNumber: "123" })).toThrow("La cédula debe tener 10 dígitos");
  });

  test("rejects invalid email", () => {
    expect(() => createUser(db, { ...valid, email: "ana" })).toThrow("El correo no es válido");
  });

  test("[RF-1] rejects duplicated idNumber", () => {
    createUser(db, valid);
    expect(() => createUser(db, { ...other, idNumber: valid.idNumber })).toThrow("Ya existe un usuario con esa cédula");
  });

  test("[RF-1] rejects duplicated email on update", () => {
    createUser(db, valid);
    const { id } = createUser(db, other);
    expect(() => updateUser(db, id, { email: valid.email })).toThrow("Ya existe un usuario con ese correo");
  });

  test("[RF-4] rejects blank firstName", () => {
    expect(() => createUser(db, { ...valid, firstName: "   " })).toThrow("El nombre es obligatorio");
  });

  test("[RF-5] unknown id throws not found", () => {
    expect(() => getUser(db, 999)).toThrow("Usuario no encontrado");
    expect(() => updateUser(db, 999, { phone: "1" })).toThrow("Usuario no encontrado");
    expect(() => deleteUser(db, 999)).toThrow("Usuario no encontrado");
  });
});

describe("users api", () => {
  const server = testServer();
  afterAll(() => server.stop());

  test("creates, gets, updates, lists and deletes a user", async () => {
    const created = await server.call("POST", "/api/users", valid);
    expect(created.status).toBe(201);
    const path = `/api/users/${created.body.id}`;
    expect((await server.call("GET", path)).body.firstName).toBe("Ana");
    expect((await server.call("PUT", path, { firstName: "Andrea" })).body.firstName).toBe("Andrea");
    expect((await server.call("GET", "/api/users")).body).toHaveLength(1);
    expect((await server.call("DELETE", path)).status).toBe(200);
    expect((await server.call("GET", path)).status).toBe(404);
  });

  test("[RF-4] answers 400 for invalid bodies", async () => {
    expect((await server.call("POST", "/api/users", "not json")).status).toBe(400);
    expect((await server.call("POST", "/api/users", "null")).status).toBe(400);
    expect((await server.call("POST", "/api/users", {})).status).toBe(400);
  });

  test("[RF-5] answers 404 for a non numeric id", async () => {
    expect((await server.call("GET", "/api/users/abc")).status).toBe(404);
  });

  test("[RF-6] every endpoint returns 403 without role and changes nothing", async () => {
    const fresh = { ...valid, idNumber: "0911111111", email: "rosa@example.com" };
    const { body } = await server.call("POST", "/api/users", fresh);
    const path = `/api/users/${body.id}`;
    const requests: [string, string, unknown?][] = [
      ["GET", "/api/users"],
      ["POST", "/api/users", other],
      ["GET", path],
      ["PUT", path, { firstName: "Hack" }],
      ["DELETE", path],
    ];
    for (const [method, url, data] of requests) {
      expect((await server.call(method, url, data, null)).status).toBe(403);
    }
    const all = await server.call("GET", "/api/users");
    expect(all.body).toHaveLength(1);
    expect(all.body[0].firstName).toBe("Ana");
  });
});
