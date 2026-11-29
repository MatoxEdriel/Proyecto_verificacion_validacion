# Sistema de Biblioteca Pública — Plan de Implementación

> **Para agentes:** usar superpowers:executing-plans para ejecutar este plan tarea por tarea. Los pasos usan checkboxes (`- [ ]`).

**Goal:** Aplicación web para que un bibliotecario gestione usuarios, libros y préstamos con CRUD completo y tests automatizados para la materia de Verificación y Validación.

**Arquitectura:** Un solo proyecto Bun. `Bun.serve()` sirve el frontend React (import de `index.html`) y la API REST bajo `/api/*`. Cada módulo tiene un servicio (lógica + Drizzle) y sus rutas. SQLite en `library.db`; los tests usan `:memory:`.

**Tech Stack:** Bun 1.4.5, TypeScript, React, Drizzle ORM + drizzle-kit, SQLite (`bun:sqlite`), `bun test`.

**Spec:** enunciado del Proyecto Parcial de V&V (grupos impares), en la sección "Requisitos".

## Requisitos (enunciado)

- Tema: Sistema de biblioteca público para registro de libros y préstamos de libros.
- Rol de usuario: **bibliotecario**.
- Módulo **Usuario**: añadir, consultar, actualizar, eliminar, mostrar todos.
- Módulo **Registro de Libro**: insertar, consultar, actualizar, eliminar, mostrar todos.
- Módulo **Préstamo de libro**: realizar, consultar, actualizar, eliminar, mostrar todos.

## Global Constraints

- **Sin comentarios en el código.**
- **Todo el código en inglés**: tablas, columnas, archivos, funciones, variables, rutas de la API. Solo el texto que ve el usuario (UI y mensajes de error) va en español.
- **Sin sobreingeniería**: solo lo que pide el enunciado más las validaciones mínimas para que los datos tengan sentido.
- TypeScript `strict: true`.
- Errores de la API: `{ "error": string }` con status 400 (datos inválidos), 403 (rol no permitido), 404 (no existe), 409 (conflicto).
- **Verificación de rol en cada llamada**: toda ruta `/api/*` exige el header `X-Role: librarian`; si falta o es otro valor → 403. No hay login.
- Comandos: `bun dev` levanta todo, `bun test` prueba todo.

## Review Focus

1. Cédula, email o ISBN duplicados → 409, no un 500.
2. Préstamo de un libro sin ejemplares disponibles → 409 y el stock no cambia.
3. Eliminar usuario o libro con préstamos activos → 409 y no se borra.
4. Campos obligatorios vacíos o solo espacios → 400.
5. ID que no existe → 404.
6. Llamada a la API sin header `X-Role` o con un rol distinto de `librarian` → 403 y no se ejecuta la operación.

Cada punto tiene su test en la tarea del módulo dueño (marcado **[RF-n]**).

---

## Estructura de archivos

```
proyecto_vv/
├── package.json
├── tsconfig.json
├── drizzle.config.ts
├── drizzle/                     migraciones generadas
├── src/
│   ├── index.ts                 arranque
│   ├── server.ts                createServer(db, port)
│   ├── db/
│   │   ├── schema.ts
│   │   ├── client.ts            createDb(path)
│   │   └── seed.ts
│   ├── lib/http.ts              HttpError, json(), handleError()
│   ├── lib/role.ts              ROLE, requireRole()
│   ├── modules/
│   │   ├── users/      users.service.ts, users.routes.ts
│   │   ├── books/      books.service.ts, books.routes.ts
│   │   └── loans/      loans.service.ts, loans.routes.ts
│   └── frontend/
│       ├── index.html
│       ├── main.tsx
│       ├── App.tsx              encabezado con rol + pestañas
│       ├── api.ts
│       ├── styles.css
│       └── pages/   Users.tsx, Books.tsx, Loans.tsx
└── tests/
    ├── helpers.ts               testDb(), testServer()
    ├── role.test.ts
    ├── users.test.ts
    ├── books.test.ts
    └── loans.test.ts
```

---

### Task 1: Base del proyecto y verificación de rol

**Goal del módulo:** El proyecto arranca con `bun dev`, la base SQLite se crea con migraciones y toda llamada a la API verifica que el rol sea bibliotecario.

**Files:**
- Create: `package.json`, `tsconfig.json`, `drizzle.config.ts`
- Create: `src/db/schema.ts`, `src/db/client.ts`, `src/db/seed.ts`, `src/lib/http.ts`, `src/lib/role.ts`
- Create: `src/server.ts`, `src/index.ts`, `src/frontend/index.html`, `src/frontend/main.tsx`, `src/frontend/App.tsx`, `src/frontend/api.ts`, `src/frontend/styles.css`
- Test: `tests/helpers.ts`, `tests/role.test.ts`

**Interfaces:**
- Produces:
  - Tablas en `schema.ts`:
    - `users`: `id`, `idNumber` (unique), `firstName`, `lastName`, `email` (unique), `phone`
    - `books`: `id`, `isbn` (unique), `title`, `author`, `publisher`, `year`, `totalCopies`, `availableCopies`
    - `loans`: `id`, `userId` → users.id, `bookId` → books.id, `loanDate`, `dueDate`, `returnDate` (nullable), `status` (`'active' | 'returned'`)
  - `createDb(path: string): Db` — `bun:sqlite` + `PRAGMA foreign_keys = ON` + `migrate(db, { migrationsFolder: "drizzle" })`
  - `class HttpError extends Error { status: number }`, `json(data: unknown, status?: number): Response`, `handleError(e: unknown): Response`
  - `ROLE = "librarian"`, `requireRole(req: Request): void` — lanza `HttpError(403, "Acceso denegado: se requiere rol bibliotecario")` si `req.headers.get("X-Role") !== ROLE`
  - `createServer(db: Db, port: number)` — cada handler de `/api/*` llama `requireRole(req)` antes de cualquier operación; incluye `GET /api/role` → 200 `{ role: "librarian" }` para comprobar el acceso
  - `api.ts` del frontend envía `X-Role: librarian` en todas las peticiones
  - `testDb(): Db` — `createDb(":memory:")`; `testServer(): { url: string; db: Db; stop(): void }` — servidor en port 0
  - Scripts: `dev`, `test`, `db:generate`, `seed`

- [x] **Step 1:** `bun init -y`; instalar `drizzle-orm react react-dom` y dev `drizzle-kit @types/react @types/react-dom @types/bun`.
- [x] **Step 2:** Escribir `schema.ts` y `bun run db:generate` → aparece `drizzle/0000_*.sql`.
- [x] **Step 3: Tests que fallan** en `tests/role.test.ts`:

```ts
test("allows request with librarian role", async () => {
  const r = await fetch(`${url}/api/role`, { headers: { "X-Role": "librarian" } });
  expect(r.status).toBe(200);
});
test("[RF-6] rejects request without role with 403", ...);
test("[RF-6] rejects request with another role with 403", ...);
```

- [x] **Step 4:** `bun test tests/role.test.ts` → FAIL.
- [x] **Step 5:** Implementar `client.ts`, `http.ts`, `role.ts`, `server.ts`, `index.ts` y el frontend con encabezado "Sistema de Biblioteca — Bibliotecario" y pestañas vacías.
- [x] **Step 6:** `bun test tests/role.test.ts` → PASS.
- [x] **Step 7:** `bun dev`, abrir `http://localhost:3000` → se ve el encabezado y las pestañas.

**Checkpoint (reporte al usuario):** proyecto levantando y verificación de rol funcionando con tests en verde.

---

### Task 2: Módulo Usuario

**Goal del módulo:** El bibliotecario puede añadir, consultar, actualizar, eliminar y mostrar todos los usuarios.

**Files:**
- Create: `src/modules/users/users.service.ts`, `users.routes.ts`, `src/frontend/pages/Users.tsx`
- Modify: `src/server.ts`, `src/frontend/App.tsx`
- Test: `tests/users.test.ts`

**Interfaces:**
- Consumes: `Db`, `HttpError`, `json`, `handleError`, `testDb` (Task 1)
- Produces:
  - `type User`, `type NewUser = { idNumber, firstName, lastName, email, phone }`
  - `createUser(db, data: NewUser): User`
  - `getUser(db, id: number): User` (404)
  - `updateUser(db, id: number, data: Partial<NewUser>): User`
  - `deleteUser(db, id: number): void`
  - `listUsers(db): User[]`
  - Validación mínima: todos los campos obligatorios sin vacíos, `idNumber` 10 dígitos, `email` con formato válido
  - Rutas: `GET/POST /api/users`, `GET/PUT/DELETE /api/users/:id`

- [x] **Step 1: Tests que fallan** en `tests/users.test.ts`:

```ts
test("creates a user", () => { expect(createUser(db, valid).id).toBeGreaterThan(0); });
test("gets a user by id", ...);
test("updates a user", ...);
test("deletes a user", ...);
test("lists all users", ...);
test("rejects idNumber without 10 digits", ...);
test("rejects invalid email", ...);
test("[RF-1] rejects duplicated idNumber with 409", ...);
test("[RF-4] rejects blank firstName with 400", ...);
test("[RF-5] getUser with unknown id throws 404", ...);
test("[RF-6] every /api/users endpoint returns 403 without role", ...);
```

- [x] **Step 2:** `bun test tests/users.test.ts` → FAIL.
- [x] **Step 3:** Implementar servicio y rutas.
- [x] **Step 4:** `bun test tests/users.test.ts` → PASS.
- [x] **Step 5:** `Users.tsx`: tabla + formulario (crear/editar) + botón eliminar con confirmación.
- [x] **Step 6:** `bun dev` → CRUD de usuarios en el navegador.

**Checkpoint (reporte al usuario):** módulo Usuario completo y tests en verde.

---

### Task 3: Módulo Registro de Libro

**Goal del módulo:** El bibliotecario puede insertar, consultar, actualizar, eliminar y mostrar todos los libros.

**Files:**
- Create: `src/modules/books/books.service.ts`, `books.routes.ts`, `src/frontend/pages/Books.tsx`
- Modify: `src/server.ts`, `src/frontend/App.tsx`
- Test: `tests/books.test.ts`

**Interfaces:**
- Produces:
  - `type Book`, `type NewBook = { isbn, title, author, publisher, year, totalCopies }`
  - `createBook(db, data: NewBook): Book` (`availableCopies = totalCopies`)
  - `getBook(db, id: number): Book`
  - `updateBook(db, id: number, data: Partial<NewBook>): Book` — si cambia `totalCopies`, `availableCopies` se ajusta por la diferencia; si quedaría < 0 → 409
  - `deleteBook(db, id: number): void`
  - `listBooks(db): Book[]`
  - Validación mínima: campos obligatorios sin vacíos, `year` entero ≤ año actual, `totalCopies` entero ≥ 1
  - Rutas: `GET/POST /api/books`, `GET/PUT/DELETE /api/books/:id`

- [x] **Step 1: Tests que fallan:**

```ts
test("creates a book with availableCopies equal to totalCopies", ...);
test("gets, updates, deletes and lists books", ...);
test("rejects totalCopies below 1", ...);
test("[RF-1] rejects duplicated isbn with 409", ...);
test("[RF-4] rejects blank title with 400", ...);
test("[RF-6] every /api/books endpoint returns 403 without role", ...);
```

- [x] **Step 2:** `bun test tests/books.test.ts` → FAIL.
- [x] **Step 3:** Implementar servicio y rutas.
- [x] **Step 4:** `bun test tests/books.test.ts` → PASS.
- [x] **Step 5:** `Books.tsx` (igual que Users, con columna "Disponibles / Total").
- [x] **Step 6:** `bun dev` → CRUD de libros en el navegador.

**Checkpoint (reporte al usuario):** módulo Libro completo y tests en verde.

---

### Task 4: Módulo Préstamo de libro

**Goal del módulo:** El bibliotecario puede realizar, consultar, actualizar (registrar devolución), eliminar y mostrar todos los préstamos, manteniendo el stock de libros correcto.

**Files:**
- Create: `src/modules/loans/loans.service.ts`, `loans.routes.ts`, `src/frontend/pages/Loans.tsx`
- Modify: `src/server.ts`, `src/frontend/App.tsx`, `users.service.ts` y `books.service.ts` (bloqueo de eliminación)
- Test: `tests/loans.test.ts`

**Interfaces:**
- Consumes: `getUser`, `getBook`
- Produces:
  - `type Loan`, `type NewLoan = { userId, bookId, loanDate, dueDate }`
  - `createLoan(db, data: NewLoan): Loan` — usuario y libro existen (404), `availableCopies > 0` (409), `dueDate >= loanDate` (400); descuenta 1 ejemplar
  - `getLoan(db, id: number): Loan`
  - `updateLoan(db, id: number, data: { dueDate?: string; status?: 'returned' }): Loan` — al pasar a `returned` fija `returnDate` = hoy y repone 1 ejemplar
  - `deleteLoan(db, id: number): void` — si estaba `active`, repone 1 ejemplar
  - `listLoans(db): Loan[]` (incluye nombre del usuario y título del libro para la tabla)
  - `deleteUser` / `deleteBook` lanzan 409 si tienen préstamos `active`
  - Rutas: `GET/POST /api/loans`, `GET/PUT/DELETE /api/loans/:id`

- [x] **Step 1: Tests que fallan:**

```ts
test("creating a loan decreases availableCopies", ...);
test("[RF-2] rejects loan when no copies available with 409", ...);
test("rejects loan for unknown user or book with 404", ...);
test("rejects dueDate before loanDate", ...);
test("returning a loan restores availableCopies", ...);
test("deleting an active loan restores availableCopies", ...);
test("lists all loans", ...);
test("[RF-3] cannot delete user with active loan", ...);
test("[RF-3] cannot delete book with active loan", ...);
test("[RF-6] every /api/loans endpoint returns 403 without role", ...);
```

- [x] **Step 2:** `bun test tests/loans.test.ts` → FAIL.
- [x] **Step 3:** Implementar servicio (con `db.transaction`), rutas y el bloqueo en `deleteUser`/`deleteBook`.
- [x] **Step 4:** `bun test` (todo) → PASS.
- [x] **Step 5:** `Loans.tsx`: formulario con selects de usuario y libro, tabla con estado y botón "Registrar devolución".
- [x] **Step 6:** `bun dev` → préstamo, devolución y eliminación; verificar que el stock cambia en Libros.

**Checkpoint (reporte al usuario):** los 3 módulos completos y suite en verde.

---

### Task 5: Cierre para la presentación

**Goal del módulo:** Proyecto listo para presentar con datos de ejemplo y un README.

- [x] **Step 1:** `seed.ts` agrega 3 usuarios, 5 libros y 2 préstamos de ejemplo (sin duplicar si se ejecuta dos veces).
- [x] **Step 2:** `README.md`: `bun install`, `bun run seed`, `bun dev`, `bun test`, y cómo se verifica el rol (header `X-Role`).
- [x] **Step 3:** `bun test` → todo PASS; recorrido completo en el navegador.

**Checkpoint final (reporte al usuario):** resumen de tests y cómo ejecutar.
