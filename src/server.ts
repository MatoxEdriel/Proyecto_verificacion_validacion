import type { Db } from "./db/client";
import index from "./frontend/index.html";
import { HttpError, json } from "./lib/http";
import { ROLE, guard } from "./lib/role";
import { bookRoutes } from "./modules/books/books.routes";
import { loanRoutes } from "./modules/loans/loans.routes";
import { userRoutes } from "./modules/users/users.routes";

export function createServer(db: Db, port: number) {
  return Bun.serve({
    port,
    routes: {
      "/": index,
      "/api/role": { GET: guard(() => json({ role: ROLE })) },
      ...userRoutes(db),
      ...bookRoutes(db),
      ...loanRoutes(db),
      "/api/*": guard(() => {
        throw new HttpError(404, "Ruta no encontrada");
      }),
    },
  });
}
