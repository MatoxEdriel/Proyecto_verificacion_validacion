import type { Db } from "../../db/client";
import { json } from "../../lib/http";
import { guard } from "../../lib/role";
import { parseId, readBody } from "../../lib/validation";
import { createUser, deleteUser, getUser, listUsers, updateUser, type NewUser } from "./users.service";

export function userRoutes(db: Db) {
  return {
    "/api/users": {
      GET: guard(() => json(listUsers(db))),
      POST: guard(async (req) => json(createUser(db, (await readBody(req)) as NewUser), 201)),
    },
    "/api/users/:id": {
      GET: guard<Bun.BunRequest<"/api/users/:id">>((req) => json(getUser(db, parseId(req.params.id)))),
      PUT: guard<Bun.BunRequest<"/api/users/:id">>(async (req) =>
        json(updateUser(db, parseId(req.params.id), (await readBody(req)) as Partial<NewUser>)),
      ),
      DELETE: guard<Bun.BunRequest<"/api/users/:id">>((req) => {
        deleteUser(db, parseId(req.params.id));
        return json({ ok: true });
      }),
    },
  };
}
