import { and, asc, eq, isNull, ne } from "drizzle-orm";
import type { Db } from "../../db/client";
import { users } from "../../db/schema";
import { invalidEmailMessage, isEmail } from "../../lib/email";
import { HttpError } from "../../lib/http";
import { asObject, fail, requiredText } from "../../lib/validation";
import { hasActiveLoans } from "../loans/loans.service";

export type User = typeof users.$inferSelect;
export type NewUser = Omit<User, "id" | "deletedAt">;

const required: Record<keyof NewUser, string> = {
  idNumber: "La cédula es obligatoria",
  firstName: "El nombre es obligatorio",
  lastName: "El apellido es obligatorio",
  email: "El correo es obligatorio",
  phone: "El teléfono es obligatorio",
};

function validate(data: unknown, partial: boolean) {
  const input = asObject(data);
  const result: Partial<NewUser> = {};
  for (const key of Object.keys(required) as (keyof NewUser)[]) {
    if (partial && input[key] === undefined) continue;
    result[key] = requiredText(input[key], required[key]);
  }
  if (result.idNumber && !/^\d{10}$/.test(result.idNumber)) fail("La cédula debe tener 10 dígitos");
  if (result.email && !isEmail(result.email)) fail(invalidEmailMessage);
  return result;
}

function ensureUnique(db: Db, data: Partial<NewUser>, exceptId = 0) {
  const checks = [
    [users.idNumber, data.idNumber, "Ya existe un usuario con esa cédula"],
    [users.email, data.email, "Ya existe un usuario con ese correo"],
  ] as const;
  for (const [column, value, message] of checks) {
    if (value === undefined) continue;
    const found = db.select().from(users).where(and(eq(column, value), ne(users.id, exceptId))).get();
    if (found) throw new HttpError(409, message);
  }
}

export function getUser(db: Db, id: number): User {
  const user = db.select().from(users).where(and(eq(users.id, id), isNull(users.deletedAt))).get();
  if (!user) throw new HttpError(404, "Usuario no encontrado");
  return user;
}

export function listUsers(db: Db): User[] {
  return db.select().from(users).where(isNull(users.deletedAt)).orderBy(asc(users.lastName), asc(users.firstName)).all();
}

export function createUser(db: Db, data: NewUser): User {
  const values = validate(data, false) as NewUser;
  ensureUnique(db, values);
  return db.insert(users).values(values).returning().get();
}

export function updateUser(db: Db, id: number, data: Partial<NewUser>): User {
  const current = getUser(db, id);
  const values = validate(data, true);
  if (Object.keys(values).length === 0) return current;
  ensureUnique(db, values, id);
  return db.update(users).set(values).where(eq(users.id, id)).returning().get();
}

export function deleteUser(db: Db, id: number) {
  getUser(db, id);
  if (hasActiveLoans(db, { userId: id })) throw new HttpError(409, "El usuario tiene préstamos activos");
  db.update(users).set({ deletedAt: new Date().toISOString() }).where(eq(users.id, id)).run();
}
