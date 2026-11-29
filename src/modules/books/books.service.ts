import { and, asc, eq, isNull, ne } from "drizzle-orm";
import type { Db } from "../../db/client";
import { books } from "../../db/schema";
import { HttpError } from "../../lib/http";
import { asObject, integer, requiredText } from "../../lib/validation";
import { hasActiveLoans } from "../loans/loans.service";

export type Book = typeof books.$inferSelect;
export type NewBook = Omit<Book, "id" | "availableCopies" | "deletedAt">;

const textFields = {
  isbn: "El ISBN es obligatorio",
  title: "El título es obligatorio",
  author: "El autor es obligatorio",
  publisher: "La editorial es obligatoria",
};

function validate(data: unknown, partial: boolean) {
  const input = asObject(data);
  const result: Partial<NewBook> = {};
  for (const key of Object.keys(textFields) as (keyof typeof textFields)[]) {
    if (partial && input[key] === undefined) continue;
    result[key] = requiredText(input[key], textFields[key]);
  }
  if (!partial || input.year !== undefined) {
    result.year = integer(input.year, 1, new Date().getFullYear(), "El año no es válido");
  }
  if (!partial || input.totalCopies !== undefined) {
    result.totalCopies = integer(input.totalCopies, 1, 100000, "La cantidad debe ser un entero mayor a 0");
  }
  return result;
}

function ensureUniqueIsbn(db: Db, isbn: string | undefined, exceptId = 0) {
  if (isbn === undefined) return;
  const found = db.select().from(books).where(and(eq(books.isbn, isbn), ne(books.id, exceptId))).get();
  if (found) throw new HttpError(409, "Ya existe un libro con ese ISBN");
}

export function getBook(db: Db, id: number): Book {
  const book = db.select().from(books).where(and(eq(books.id, id), isNull(books.deletedAt))).get();
  if (!book) throw new HttpError(404, "Libro no encontrado");
  return book;
}

export function listBooks(db: Db): Book[] {
  return db.select().from(books).where(isNull(books.deletedAt)).orderBy(asc(books.title)).all();
}

export function createBook(db: Db, data: NewBook): Book {
  const values = validate(data, false) as NewBook;
  ensureUniqueIsbn(db, values.isbn);
  return db.insert(books).values({ ...values, availableCopies: values.totalCopies }).returning().get();
}

export function updateBook(db: Db, id: number, data: Partial<NewBook>): Book {
  const current = getBook(db, id);
  const values = validate(data, true);
  if (Object.keys(values).length === 0) return current;
  ensureUniqueIsbn(db, values.isbn, id);
  const availableCopies = current.availableCopies + (values.totalCopies ?? current.totalCopies) - current.totalCopies;
  if (availableCopies < 0) throw new HttpError(409, "No se puede reducir por debajo de los ejemplares prestados");
  return db.update(books).set({ ...values, availableCopies }).where(eq(books.id, id)).returning().get();
}

export function deleteBook(db: Db, id: number) {
  getBook(db, id);
  if (hasActiveLoans(db, { bookId: id })) throw new HttpError(409, "El libro tiene préstamos activos");
  db.update(books).set({ deletedAt: new Date().toISOString() }).where(eq(books.id, id)).run();
}
