import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import type { Db } from "../src/db/client";
import { books } from "../src/db/schema";
import { createBook, deleteBook, getBook, listBooks, updateBook } from "../src/modules/books/books.service";
import { testDb, testServer } from "./helpers";

const valid = {
  isbn: "9780000000001",
  title: "Fundamentos de pruebas",
  author: "María Torres",
  publisher: "Editorial Andina",
  year: 2020,
  totalCopies: 3,
};

describe("books service", () => {
  let db: Db;
  beforeEach(() => {
    db = testDb();
  });

  test("creates a book with availableCopies equal to totalCopies", () => {
    expect(createBook(db, valid)).toMatchObject({ ...valid, availableCopies: 3 });
  });

  test("gets, updates, lists and deletes books", () => {
    const { id } = createBook(db, valid);
    expect(getBook(db, id).title).toBe(valid.title);
    expect(updateBook(db, id, { title: "Otro" }).title).toBe("Otro");
    expect(listBooks(db)).toHaveLength(1);
    deleteBook(db, id);
    expect(listBooks(db)).toHaveLength(0);
  });

  test("deletes logically and keeps the row", () => {
    const { id } = createBook(db, valid);
    deleteBook(db, id);
    expect(db.select().from(books).all()).toMatchObject([{ id, deletedAt: expect.any(String) }]);
    expect(listBooks(db)).toHaveLength(0);
    expect(() => getBook(db, id)).toThrow("Libro no encontrado");
    expect(() => updateBook(db, id, { title: "x" })).toThrow("Libro no encontrado");
    expect(() => deleteBook(db, id)).toThrow("Libro no encontrado");
  });

  test("[RF-1] isbn of a deleted book stays taken", () => {
    deleteBook(db, createBook(db, valid).id);
    expect(() => createBook(db, valid)).toThrow("Ya existe un libro con ese ISBN");
  });

  test("changing totalCopies adjusts availableCopies", () => {
    const { id } = createBook(db, valid);
    expect(updateBook(db, id, { totalCopies: 5 }).availableCopies).toBe(5);
    expect(updateBook(db, id, { totalCopies: 1 }).availableCopies).toBe(1);
  });

  test("availableCopies cannot be set directly", () => {
    const { id } = createBook(db, valid);
    expect(updateBook(db, id, { availableCopies: 100, title: "x" } as any).availableCopies).toBe(3);
  });

  test("rejects totalCopies below 1 or not an integer", () => {
    for (const totalCopies of [0, -1, 1.5, "2"]) {
      expect(() => createBook(db, { ...valid, totalCopies } as any)).toThrow("La cantidad debe ser un entero mayor a 0");
    }
  });

  test("rejects a future year", () => {
    expect(() => createBook(db, { ...valid, year: new Date().getFullYear() + 1 })).toThrow("El año no es válido");
  });

  test("[RF-1] rejects duplicated isbn", () => {
    createBook(db, valid);
    expect(() => createBook(db, valid)).toThrow("Ya existe un libro con ese ISBN");
  });

  test("[RF-4] rejects blank title", () => {
    expect(() => createBook(db, { ...valid, title: "  " })).toThrow("El título es obligatorio");
  });

  test("[RF-5] unknown id throws not found", () => {
    expect(() => getBook(db, 999)).toThrow("Libro no encontrado");
  });
});

describe("books api", () => {
  const server = testServer();
  afterAll(() => server.stop());

  test("creates, gets, updates, lists and deletes a book", async () => {
    const created = await server.call("POST", "/api/books", valid);
    expect(created.status).toBe(201);
    const path = `/api/books/${created.body.id}`;
    expect((await server.call("GET", path)).body.isbn).toBe(valid.isbn);
    expect((await server.call("PUT", path, { title: "Nuevo" })).body.title).toBe("Nuevo");
    expect((await server.call("GET", "/api/books")).body).toHaveLength(1);
    expect((await server.call("DELETE", path)).status).toBe(200);
    expect((await server.call("GET", path)).status).toBe(404);
  });

  test("[RF-6] every endpoint returns 403 without role", async () => {
    for (const [method, url] of [
      ["GET", "/api/books"],
      ["POST", "/api/books"],
      ["GET", "/api/books/1"],
      ["PUT", "/api/books/1"],
      ["DELETE", "/api/books/1"],
    ] as const) {
      expect((await server.call(method, url, method === "GET" ? undefined : valid, null)).status).toBe(403);
    }
    expect((await server.call("GET", "/api/books")).body).toHaveLength(0);
  });
});
