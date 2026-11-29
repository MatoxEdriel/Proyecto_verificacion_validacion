# 2. Arquitectura

Aplicación monolítica en un solo proyecto: el mismo servidor Bun entrega la interfaz y la API.

```mermaid
flowchart LR
    A[Navegador - React] -->|HTTP + X-Role| B[Bun.serve]
    B --> C[guard: verifica rol]
    C --> D[routes]
    D --> E[service: validaciones y reglas]
    E --> F[Drizzle ORM]
    F --> G[(SQLite library.db)]
```

## Capas

| Capa | Archivos | Responsabilidad |
|---|---|---|
| Presentación | `src/frontend/` | Formularios, tablas y mensajes de error |
| Rutas | `src/modules/*/*.routes.ts` | Recibir la petición HTTP y responder JSON |
| Servicios | `src/modules/*/*.service.ts` | Validaciones, reglas de negocio y consultas |
| Transversal | `src/lib/` | Rol, errores y validaciones comunes |
| Datos | `src/db/`, `drizzle/` | Tablas, conexión, migraciones y datos de ejemplo |

## Estructura

```
src/
├── index.ts               arranque
├── server.ts              registro de rutas
├── db/                    schema.ts, client.ts, seed.ts
├── lib/                   email.ts, http.ts, role.ts, validation.ts
├── modules/
│   ├── users/             users.routes.ts, users.service.ts
│   ├── books/             books.routes.ts, books.service.ts
│   └── loans/             loans.routes.ts, loans.service.ts
└── frontend/
    ├── App.tsx, api.ts, main.tsx, index.html, styles.css
    ├── assets/            icons/, animations/, favicon.svg
    ├── components/        CrudPage.tsx, Modal.tsx, TextInput.tsx, Animation.tsx, ui.tsx, Icon.tsx
    └── pages/             Users.tsx, Books.tsx, Loans.tsx
drizzle/                   migraciones SQL
```

## Diseño

Estilo papel en negro mate (`#1C1B19`) y blanco hueso (`#F2EDE1`). El tema y las clases compartidas están en `src/frontend/styles.css`; el plugin de Tailwind se declara en `bunfig.toml`.

## Modelo de datos

```mermaid
erDiagram
    users ||--o{ loans : tiene
    books ||--o{ loans : aparece_en
    users {
        int id PK
        text id_number UK
        text first_name
        text last_name
        text email UK
        text phone
        text deleted_at
    }
    books {
        int id PK
        text isbn UK
        text title
        text author
        text publisher
        int year
        int total_copies
        int available_copies
        text deleted_at
    }
    loans {
        int id PK
        int user_id FK
        int book_id FK
        text loan_date
        text due_date
        text return_date
        text status
    }
```

Las claves foráneas están activas (`PRAGMA foreign_keys = ON`). Usuarios y libros usan borrado lógico (`deleted_at`), así que la aplicación nunca elimina sus filas; los préstamos sí se borran físicamente. En el código TypeScript las columnas se usan en camelCase (`idNumber`, `availableCopies`).

## Convenciones

- Código en inglés; textos que ve el usuario en español.
- Sin comentarios en el código.
- Errores de la API con la forma `{ "error": "mensaje" }`.
- Fechas como texto `YYYY-MM-DD`.
