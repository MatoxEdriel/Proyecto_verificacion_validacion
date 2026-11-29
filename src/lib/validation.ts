import { HttpError } from "./http";

export function fail(message: string): never {
  throw new HttpError(400, message);
}

export function asObject(data: unknown) {
  if (typeof data !== "object" || data === null || Array.isArray(data)) fail("Datos inválidos");
  return data as Record<string, unknown>;
}

export function requiredText(value: unknown, message: string) {
  if (typeof value !== "string" || value.trim() === "") fail(message);
  return value.trim();
}

export function integer(value: unknown, min: number, max: number, message: string) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) fail(message);
  return value;
}

export function parseId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(404, "Registro no encontrado");
  return id;
}

export async function readBody(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return fail("Datos inválidos");
  }
}
