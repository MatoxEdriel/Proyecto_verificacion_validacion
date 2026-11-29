import { expect, test } from "bun:test";
import { seed } from "../src/db/seed";
import { deleteBook, listBooks } from "../src/modules/books/books.service";
import { deleteLoan, listLoans } from "../src/modules/loans/loans.service";
import { deleteUser, listUsers } from "../src/modules/users/users.service";
import { testDb } from "./helpers";

test("seed does nothing when every record was deleted", () => {
  const db = testDb();
  expect(seed(db)).toBe(true);
  listLoans(db).forEach(({ id }) => deleteLoan(db, id));
  listUsers(db).forEach(({ id }) => deleteUser(db, id));
  listBooks(db).forEach(({ id }) => deleteBook(db, id));
  expect(seed(db)).toBe(false);
});
