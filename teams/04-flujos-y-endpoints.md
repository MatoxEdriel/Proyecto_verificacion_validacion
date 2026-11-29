# 4. Flujos y endpoints

Base: `http://localhost:3000`

Todas las llamadas a `/api/*` necesitan el header `X-Role: librarian`.

## Flujo general de una petición

```mermaid
sequenceDiagram
    participant N as Navegador
    participant G as guard
    participant S as service
    participant D as SQLite
    N->>G: petición con X-Role
    alt rol incorrecto o ausente
        G-->>N: 403
    else rol librarian
        G->>S: datos
        alt dato inválido, inexistente o en conflicto
            S-->>N: 400 / 404 / 409
        else correcto
            S->>D: consulta
            D-->>S: filas
            S-->>N: 200 / 201
        end
    end
```

## Códigos de respuesta

| Código | Significado |
|---|---|
| 200 | Correcto |
| 201 | Creado |
| 400 | Datos inválidos |
| 403 | Rol no permitido |
| 404 | No existe |
| 409 | Conflicto con una regla de negocio |
| 500 | Error inesperado |

## Rol

### `GET /api/role`

Comprueba el acceso.

```bash
curl -H "X-Role: librarian" http://localhost:3000/api/role
```

Respuesta 200: `{ "role": "librarian" }`

Sin header, respuesta 403: `{ "error": "Acceso denegado: se requiere rol bibliotecario" }`

`DELETE` en usuarios y libros es un borrado lógico: el registro deja de aparecer y responde 404, pero la fila se conserva.

## Usuarios

| Método y ruta | Uso | Éxito | Errores |
|---|---|---|---|
| `GET /api/users` | Mostrar todos | 200 lista | 403 |
| `POST /api/users` | Añadir | 201 usuario | 400, 403, 409 |
| `GET /api/users/:id` | Consultar | 200 usuario | 403, 404 |
| `PUT /api/users/:id` | Actualizar (campos sueltos) | 200 usuario | 400, 403, 404, 409 |
| `DELETE /api/users/:id` | Eliminar | 200 `{ "ok": true }` | 403, 404, 409 |

```bash
curl -X POST http://localhost:3000/api/users -H "X-Role: librarian" \
  -d '{"idNumber":"0955555555","firstName":"Marta","lastName":"Ríos","email":"marta@example.com","phone":"042222222"}'

curl -X PUT http://localhost:3000/api/users/1 -H "X-Role: librarian" -d '{"phone":"0990000000"}'

curl -X DELETE http://localhost:3000/api/users/4 -H "X-Role: librarian"
```

Las acciones de cada fila son botones con icono; el nombre aparece al pasar el cursor (ojo: Consultar, lápiz: Editar, flecha: Registrar devolución, papelera: Eliminar).

**Flujo en pantalla (pestaña Usuarios):**

1. Pulsar **Nuevo usuario**, llenar la ventana y pulsar **Guardar**.
2. El usuario aparece en la tabla "Todos los usuarios".
3. **Consultar** abre su ficha, desde la que también se puede editar.
4. **Editar** abre la ventana con los datos; se confirma con **Actualizar**.
5. **Eliminar** abre una ventana de confirmación. Si tiene préstamos activos, el error aparece en esa misma ventana.

## Libros

| Método y ruta | Uso | Éxito | Errores |
|---|---|---|---|
| `GET /api/books` | Mostrar todos | 200 lista | 403 |
| `POST /api/books` | Insertar | 201 libro | 400, 403, 409 |
| `GET /api/books/:id` | Consultar | 200 libro | 403, 404 |
| `PUT /api/books/:id` | Actualizar (campos sueltos) | 200 libro | 400, 403, 404, 409 |
| `DELETE /api/books/:id` | Eliminar | 200 `{ "ok": true }` | 403, 404, 409 |

`year` y `totalCopies` van como números, no como texto.

```bash
curl -X POST http://localhost:3000/api/books -H "X-Role: librarian" \
  -d '{"isbn":"9780000000099","title":"Pruebas","author":"María Torres","publisher":"Andina","year":2022,"totalCopies":3}'

curl -X PUT http://localhost:3000/api/books/1 -H "X-Role: librarian" -d '{"totalCopies":5}'
```

**Flujo en pantalla (pestaña Libros):** igual que Usuarios. La columna "Disponibles / Total" muestra el stock.

## Préstamos

| Método y ruta | Uso | Éxito | Errores |
|---|---|---|---|
| `GET /api/loans` | Mostrar todos | 200 lista | 403 |
| `POST /api/loans` | Realizar préstamo | 201 préstamo | 400, 403, 404, 409 |
| `GET /api/loans/:id` | Consultar | 200 préstamo | 403, 404 |
| `PUT /api/loans/:id` | Cambiar fecha o devolver | 200 préstamo | 400, 403, 404, 409 |
| `DELETE /api/loans/:id` | Eliminar | 200 `{ "ok": true }` | 403, 404 |

La respuesta de un préstamo incluye `userName` y `bookTitle`.

```bash
curl -X POST http://localhost:3000/api/loans -H "X-Role: librarian" \
  -d '{"userId":3,"bookId":3,"loanDate":"2026-11-28","dueDate":"2026-12-12"}'

curl -X PUT http://localhost:3000/api/loans/1 -H "X-Role: librarian" -d '{"dueDate":"2026-12-20"}'

curl -X PUT http://localhost:3000/api/loans/1 -H "X-Role: librarian" -d '{"status":"returned"}'
```

**Flujo en pantalla (pestaña Préstamos):**

```mermaid
flowchart TD
    N[Pulsar Realizar préstamo] --> A[Elegir usuario y libro con disponibles] --> B[Indicar fechas]
    B --> C[Guardar]
    C --> D{Válido}
    D -- No --> E[Mensaje de error]
    D -- Sí --> F[Préstamo Activo, stock -1]
    F --> G[Editar fecha]
    F --> H[Registrar devolución, stock +1]
    F --> I[Eliminar, stock +1]
    H --> J[Estado Devuelto: solo consultar o eliminar]
```
