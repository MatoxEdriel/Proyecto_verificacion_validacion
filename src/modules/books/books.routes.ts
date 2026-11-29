import type { Db } from "../../db/client";
import { json } from "../../lib/http";
import { guard } from "../../lib/role";
import { parseId, readBody } from "../../lib/validation";
import { createBook, deleteBook, getBook, listBooks, updateBook, type NewBook } from "./books.service";

export function bookRoutes(db: Db) {
  return {
    "/api/books": {
      GET: guard(() => json(listBooks(db))),
      POST: guard(async (req) => json(createBook(db, (await readBody(req)) as NewBook), 201)),
    },
    "/api/books/:id": {
      GET: guard<Bun.BunRequest<"/api/books/:id">>((req) => json(getBook(db, parseId(req.params.id)))),
      PUT: guard<Bun.BunRequest<"/api/books/:id">>(async (req) =>
        json(updateBook(db, parseId(req.params.id), (await readBody(req)) as Partial<NewBook>)),
      ),
      DELETE: guard<Bun.BunRequest<"/api/books/:id">>((req) => {
        deleteBook(db, parseId(req.params.id));
        return json({ ok: true });
      }),
    },
  };
}
