import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import type { Db } from "../src/db/client";
import { createBook, deleteBook, getBook, updateBook } from "../src/modules/books/books.service";
import { createLoan, deleteLoan, getLoan, listLoans, updateLoan } from "../src/modules/loans/loans.service";
import { createUser, deleteUser } from "../src/modules/users/users.service";
import { testDb, testServer } from "./helpers";

const user = { idNumber: "0912345678", firstName: "Ana", lastName: "Pérez", email: "ana@example.com", phone: "0991234567" };
const book = { isbn: "9780000000001", title: "Pruebas", author: "María", publisher: "Andina", year: 2020, totalCopies: 1 };
const dates = { loanDate: "2026-11-01", dueDate: "2026-11-15" };

describe("loans service", () => {
  let db: Db;
  let userId: number;
  let bookId: number;
  const available = () => getBook(db, bookId).availableCopies;
  const lend = () => createLoan(db, { userId, bookId, ...dates });

  beforeEach(() => {
    db = testDb();
    userId = createUser(db, user).id;
    bookId = createBook(db, book).id;
  });

  test("creating a loan decreases availableCopies", () => {
    expect(lend()).toMatchObject({ status: "active", userName: "Ana Pérez", bookTitle: "Pruebas", returnDate: null });
    expect(available()).toBe(0);
  });

  test("gets and lists loans", () => {
    const { id } = lend();
    expect(getLoan(db, id).dueDate).toBe(dates.dueDate);
    expect(listLoans(db)).toHaveLength(1);
  });

  test("[RF-2] rejects loan when no copies available", () => {
    lend();
    expect(() => lend()).toThrow("No hay ejemplares disponibles");
    expect(available()).toBe(0);
    expect(listLoans(db)).toHaveLength(1);
  });

  test("[RF-5] rejects unknown user or book", () => {
    expect(() => createLoan(db, { userId: 999, bookId, ...dates })).toThrow("Usuario no encontrado");
    expect(() => createLoan(db, { userId, bookId: 999, ...dates })).toThrow("Libro no encontrado");
  });

  test("rejects invalid dates", () => {
    expect(() => createLoan(db, { userId, bookId, loanDate: "2026-02-30", dueDate: "2026-03-10" })).toThrow("La fecha de préstamo no es válida");
    expect(() => createLoan(db, { userId, bookId, loanDate: "2026-11-10", dueDate: "2026-11-01" })).toThrow("La fecha de devolución no puede ser anterior al préstamo");
  });

  test("updates the due date", () => {
    const { id } = lend();
    expect(updateLoan(db, id, { dueDate: "2026-12-01" }).dueDate).toBe("2026-12-01");
  });

  test("returning a loan restores availableCopies", () => {
    const { id } = lend();
    const returned = updateLoan(db, id, { status: "returned" });
    expect(returned.status).toBe("returned");
    expect(returned.returnDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(available()).toBe(1);
  });

  test("a returned loan cannot be modified or returned twice", () => {
    const { id } = lend();
    updateLoan(db, id, { status: "returned" });
    expect(() => updateLoan(db, id, { status: "returned" })).toThrow("El préstamo ya fue devuelto");
    expect(available()).toBe(1);
  });

  test("deleting an active loan restores availableCopies", () => {
    deleteLoan(db, lend().id);
    expect(available()).toBe(1);
    expect(listLoans(db)).toHaveLength(0);
  });

  test("deleting a returned loan keeps availableCopies", () => {
    const { id } = lend();
    updateLoan(db, id, { status: "returned" });
    deleteLoan(db, id);
    expect(available()).toBe(1);
  });

  test("[RF-2] cannot reduce totalCopies below lent copies", () => {
    updateBook(db, bookId, { totalCopies: 2 });
    lend();
    lend();
    expect(() => updateBook(db, bookId, { totalCopies: 1 })).toThrow("No se puede reducir");
  });

  test("[RF-3] cannot delete user or book with active loan", () => {
    lend();
    expect(() => deleteUser(db, userId)).toThrow("El usuario tiene préstamos activos");
    expect(() => deleteBook(db, bookId)).toThrow("El libro tiene préstamos activos");
    expect(listLoans(db)).toHaveLength(1);
  });

  test("deleting user and book keeps the returned loan history", () => {
    updateLoan(db, lend().id, { status: "returned" });
    deleteUser(db, userId);
    deleteBook(db, bookId);
    expect(listLoans(db)).toMatchObject([{ userName: "Ana Pérez", bookTitle: "Pruebas", status: "returned" }]);
  });

  test("cannot lend to a deleted user or lend a deleted book", () => {
    const otherUser = createUser(db, { ...user, idNumber: "0987654321", email: "luis@example.com" }).id;
    deleteUser(db, userId);
    expect(() => lend()).toThrow("Usuario no encontrado");
    deleteBook(db, bookId);
    expect(() => createLoan(db, { userId: otherUser, bookId, ...dates })).toThrow("Libro no encontrado");
    expect(listLoans(db)).toHaveLength(0);
  });
});

describe("loans api", () => {
  const server = testServer();
  afterAll(() => server.stop());

  test("creates, gets, updates, lists and deletes a loan", async () => {
    const userId = createUser(server.db, user).id;
    const bookId = createBook(server.db, book).id;
    const created = await server.call("POST", "/api/loans", { userId, bookId, ...dates });
    expect(created.status).toBe(201);
    const path = `/api/loans/${created.body.id}`;
    expect((await server.call("GET", path)).body.bookTitle).toBe("Pruebas");
    expect((await server.call("PUT", path, { status: "returned" })).body.status).toBe("returned");
    expect((await server.call("GET", "/api/loans")).body).toHaveLength(1);
    expect((await server.call("DELETE", path)).status).toBe(200);
    expect((await server.call("GET", path)).status).toBe(404);
  });

  test("[RF-6] every endpoint returns 403 without role", async () => {
    for (const [method, url] of [
      ["GET", "/api/loans"],
      ["POST", "/api/loans"],
      ["GET", "/api/loans/1"],
      ["PUT", "/api/loans/1"],
      ["DELETE", "/api/loans/1"],
    ] as const) {
      expect((await server.call(method, url, method === "GET" ? undefined : {}, null)).status).toBe(403);
    }
  });
});
