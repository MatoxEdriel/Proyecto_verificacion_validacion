import { createBook, listBooks } from "../modules/books/books.service";
import { createLoan, listLoans } from "../modules/loans/loans.service";
import { createUser, listUsers } from "../modules/users/users.service";
import { createDb, type Db } from "./client";

export function seed(db: Db) {
  if (listUsers(db).length > 0 || listBooks(db).length > 0 || listLoans(db).length > 0) return false;

  const users = [
    ["0912345678", "Ana", "Pérez", "ana@example.com", "0991234567"],
    ["0923456789", "Luis", "Mora", "luis@example.com", "0987654321"],
    ["0934567890", "Carla", "Vera", "carla@example.com", "0971112233"],
  ].map(([idNumber, firstName, lastName, email, phone]) =>
    createUser(db, { idNumber: idNumber!, firstName: firstName!, lastName: lastName!, email: email!, phone: phone! }),
  );

  const books = [
    ["9780000000001", "Fundamentos de pruebas de software", "María Torres"],
    ["9780000000002", "Bases de datos relacionales", "Jorge Salas"],
    ["9780000000003", "Programación web", "Elena Ruiz"],
    ["9780000000004", "Ingeniería de requisitos", "Pablo León"],
    ["9780000000005", "Calidad de software", "Rosa Medina"],
  ].map(([isbn, title, author]) =>
    createBook(db, { isbn: isbn!, title: title!, author: author!, publisher: "Editorial Andina", year: 2022, totalCopies: 3 }),
  );

  createLoan(db, { userId: users[0]!.id, bookId: books[0]!.id, loanDate: "2026-11-20", dueDate: "2026-12-04" });
  createLoan(db, { userId: users[1]!.id, bookId: books[1]!.id, loanDate: "2026-11-25", dueDate: "2026-12-09" });
  return true;
}

if (import.meta.main) {
  console.log(seed(createDb("library.db")) ? "Datos de ejemplo cargados" : "La base ya tiene datos, no se cambió nada");
}
