import { HttpError, handleError } from "./http";

export const ROLE = "librarian";

export function requireRole(req: Request) {
  if (req.headers.get("X-Role") !== ROLE) {
    throw new HttpError(403, "Acceso denegado: se requiere rol bibliotecario");
  }
}

export function guard<R extends Request>(handler: (req: R) => Response | Promise<Response>) {
  return async (req: R) => {
    try {
      requireRole(req);
      return await handler(req);
    } catch (error) {
      return handleError(error);
    }
  };
}
