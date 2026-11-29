import { and, desc, eq, sql } from "drizzle-orm";
import type { Db } from "../../db/client";
import { books, loans, users } from "../../db/schema";
import { HttpError } from "../../lib/http";
import { asObject, fail, integer } from "../../lib/validation";
import { getBook } from "../books/books.service";
import { getUser } from "../users/users.service";

export type Loan = typeof loans.$inferSelect & { userName: string; bookTitle: string };
export type NewLoan = { userId: number; bookId: number; loanDate: string; dueDate: string };

function date(value: unknown, message: string) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) fail(message);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) fail(message);
  return value;
}

function checkOrder(loanDate: string, dueDate: string) {
  if (dueDate < loanDate) fail("La fecha de devolución no puede ser anterior al préstamo");
}

function today() {
  return new Date().toLocaleDateString("en-CA");
}

function selectLoans(db: Db) {
  return db
    .select({
      id: loans.id,
      userId: loans.userId,
      bookId: loans.bookId,
      loanDate: loans.loanDate,
      dueDate: loans.dueDate,
      returnDate: loans.returnDate,
      status: loans.status,
      userName: sql<string>`${users.firstName} || ' ' || ${users.lastName}`,
      bookTitle: books.title,
    })
    .from(loans)
    .innerJoin(users, eq(loans.userId, users.id))
    .innerJoin(books, eq(loans.bookId, books.id));
}

function changeStock(db: Pick<Db, "update">, bookId: number, amount: number) {
  db.update(books)
    .set({ availableCopies: sql`${books.availableCopies} + ${amount}` })
    .where(eq(books.id, bookId))
    .run();
}

export function hasActiveLoans(db: Db, filter: { userId: number } | { bookId: number }) {
  const owner = "userId" in filter ? eq(loans.userId, filter.userId) : eq(loans.bookId, filter.bookId);
  return db.select().from(loans).where(and(owner, eq(loans.status, "active"))).get() !== undefined;
}

export function getLoan(db: Db, id: number): Loan {
  const loan = selectLoans(db).where(eq(loans.id, id)).get();
  if (!loan) throw new HttpError(404, "Préstamo no encontrado");
  return loan;
}

export function listLoans(db: Db): Loan[] {
  return selectLoans(db).orderBy(desc(loans.id)).all();
}

export function createLoan(db: Db, data: NewLoan): Loan {
  const input = asObject(data);
  const userId = integer(input.userId, 1, Number.MAX_SAFE_INTEGER, "Seleccione un usuario");
  const bookId = integer(input.bookId, 1, Number.MAX_SAFE_INTEGER, "Seleccione un libro");
  const loanDate = date(input.loanDate, "La fecha de préstamo no es válida");
  const dueDate = date(input.dueDate, "La fecha de devolución no es válida");
  checkOrder(loanDate, dueDate);
  getUser(db, userId);
  if (getBook(db, bookId).availableCopies < 1) throw new HttpError(409, "No hay ejemplares disponibles");

  const { id } = db.transaction((tx) => {
    changeStock(tx, bookId, -1);
    return tx.insert(loans).values({ userId, bookId, loanDate, dueDate }).returning().get();
  });
  return getLoan(db, id);
}

export function updateLoan(db: Db, id: number, data: { dueDate?: string; status?: "returned" }): Loan {
  const loan = getLoan(db, id);
  const input = asObject(data);
  if (loan.status === "returned") throw new HttpError(409, "El préstamo ya fue devuelto");
  if (input.status !== undefined && input.status !== "returned") fail("El estado no es válido");
  const dueDate = input.dueDate === undefined ? loan.dueDate : date(input.dueDate, "La fecha de devolución no es válida");
  checkOrder(loan.loanDate, dueDate);

  db.transaction((tx) => {
    const returned = input.status === "returned";
    tx.update(loans)
      .set({ dueDate, ...(returned ? { status: "returned" as const, returnDate: today() } : {}) })
      .where(eq(loans.id, id))
      .run();
    if (returned) changeStock(tx, loan.bookId, 1);
  });
  return getLoan(db, id);
}

export function deleteLoan(db: Db, id: number) {
  const loan = getLoan(db, id);
  db.transaction((tx) => {
    tx.delete(loans).where(eq(loans.id, id)).run();
    if (loan.status === "active") changeStock(tx, loan.bookId, 1);
  });
}
