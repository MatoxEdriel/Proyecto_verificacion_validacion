import type { Db } from "../../db/client";
import { json } from "../../lib/http";
import { guard } from "../../lib/role";
import { parseId, readBody } from "../../lib/validation";
import { createLoan, deleteLoan, getLoan, listLoans, updateLoan, type NewLoan } from "./loans.service";

export function loanRoutes(db: Db) {
  return {
    "/api/loans": {
      GET: guard(() => json(listLoans(db))),
      POST: guard(async (req) => json(createLoan(db, (await readBody(req)) as NewLoan), 201)),
    },
    "/api/loans/:id": {
      GET: guard<Bun.BunRequest<"/api/loans/:id">>((req) => json(getLoan(db, parseId(req.params.id)))),
      PUT: guard<Bun.BunRequest<"/api/loans/:id">>(async (req) =>
        json(updateLoan(db, parseId(req.params.id), (await readBody(req)) as { dueDate?: string; status?: "returned" })),
      ),
      DELETE: guard<Bun.BunRequest<"/api/loans/:id">>((req) => {
        deleteLoan(db, parseId(req.params.id));
        return json({ ok: true });
      }),
    },
  };
}
