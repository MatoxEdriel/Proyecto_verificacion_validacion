# 5. Validaciones y verificaciones

## Conceptos

- **Verificación:** ¿estamos construyendo el producto correctamente? Se comprueba que el código funciona como se diseñó.
- **Validación:** ¿estamos construyendo el producto correcto? Se comprueba que cumple lo que pide el enunciado.

## Validaciones de datos

Los textos se recortan (`trim`) antes de guardarse.

### Usuario

| Campo | Regla | Mensaje | Código |
|---|---|---|---|
| `idNumber` | obligatorio | La cédula es obligatoria | 400 |
| `idNumber` | 10 dígitos | La cédula debe tener 10 dígitos | 400 |
| `idNumber` | único | Ya existe un usuario con esa cédula | 409 |
| `firstName` | obligatorio | El nombre es obligatorio | 400 |
| `lastName` | obligatorio | El apellido es obligatorio | 400 |
| `email` | obligatorio | El correo es obligatorio | 400 |
| `email` | formato de correo | El correo no es válido | 400 |
| `email` | único | Ya existe un usuario con ese correo | 409 |
| `phone` | obligatorio | El teléfono es obligatorio | 400 |

### Libro

| Campo | Regla | Mensaje | Código |
|---|---|---|---|
| `isbn` | obligatorio | El ISBN es obligatorio | 400 |
| `isbn` | único | Ya existe un libro con ese ISBN | 409 |
| `title` | obligatorio | El título es obligatorio | 400 |
| `author` | obligatorio | El autor es obligatorio | 400 |
| `publisher` | obligatorio | La editorial es obligatoria | 400 |
| `year` | entero entre 1 y el año actual | El año no es válido | 400 |
| `totalCopies` | entero entre 1 y 100000 | La cantidad debe ser un entero mayor a 0 | 400 |

### Préstamo

| Campo | Regla | Mensaje | Código |
|---|---|---|---|
| `userId` | entero positivo | Seleccione un usuario | 400 |
| `bookId` | entero positivo | Seleccione un libro | 400 |
| `loanDate` | fecha real `YYYY-MM-DD` | La fecha de préstamo no es válida | 400 |
| `dueDate` | fecha real `YYYY-MM-DD` | La fecha de devolución no es válida | 400 |
| `dueDate` | no anterior a `loanDate` | La fecha de devolución no puede ser anterior al préstamo | 400 |
| `status` | solo `returned` | El estado no es válido | 400 |

## Reglas de negocio

| Regla | Mensaje | Código |
|---|---|---|
| Usuario existente | Usuario no encontrado | 404 |
| Libro existente | Libro no encontrado | 404 |
| Préstamo existente | Préstamo no encontrado | 404 |
| ID de la URL entero positivo | Registro no encontrado | 404 |
| Hay ejemplares disponibles | No hay ejemplares disponibles | 409 |
| No reducir total bajo lo prestado | No se puede reducir por debajo de los ejemplares prestados | 409 |
| Préstamo devuelto no se modifica | El préstamo ya fue devuelto | 409 |
| Usuario sin préstamos activos para eliminar | El usuario tiene préstamos activos | 409 |
| Libro sin préstamos activos para eliminar | El libro tiene préstamos activos | 409 |
| Usuario o libro eliminado no se puede usar | Usuario no encontrado / Libro no encontrado | 404 |
| Cédula, correo e ISBN de eliminados siguen ocupados | Ya existe un … con ese dato | 409 |
| Cuerpo JSON de tipo objeto | Datos inválidos | 400 |

## Verificación de rol

Cada ruta `/api/*` pasa por `guard()` (`src/lib/role.ts`), que llama a `requireRole()` antes de ejecutar la operación. Sin `X-Role: librarian` responde 403 y no toca la base.

**Limitación:** el header lo envía el cliente, por lo que cualquiera puede escribirlo. Sirve para demostrar la verificación de rol, no es un mecanismo de seguridad. Para eso haría falta autenticación.

## Pruebas automatizadas

Resultado: **55 pruebas aprobadas, 0 fallidas**. Cobertura total: **92,86 % de funciones** y **98,16 % de líneas** (`bun test --coverage`). La cobertura no incluye el frontend.

Cada prueba usa una base SQLite en memoria (`:memory:`), así no modifica `library.db`.

| Archivo | Pruebas | Qué cubre |
|---|---|---|
| `tests/role.test.ts` | 4 | Acceso con rol, sin rol, con otro rol y rutas desconocidas |
| `tests/users.test.ts` | 21 | Servicio y API de usuarios |
| `tests/books.test.ts` | 13 | Servicio y API de libros |
| `tests/loans.test.ts` | 16 | Servicio y API de préstamos, stock y eliminaciones |
| `tests/seed.test.ts` | 1 | Los datos de ejemplo no se cargan dos veces |

### Tipos de prueba

- **Unitarias / de servicio:** llaman a las funciones del servicio contra la base en memoria.
- **Integración / de API:** levantan el servidor en un puerto libre y hacen peticiones HTTP reales.

## Trazabilidad de riesgos

| ID | Riesgo | Resultado esperado | Dónde se prueba |
|---|---|---|---|
| RF-1 | Cédula, correo o ISBN duplicados | 409 | users, books |
| RF-2 | Prestar sin ejemplares o romper el stock | 409 y stock sin cambio | loans |
| RF-3 | Eliminar usuario o libro con préstamos activos | 409 y no se borra | loans |
| RF-4 | Campos vacíos o cuerpo inválido | 400 | users, books |
| RF-5 | Registro inexistente | 404 | users, books, loans |
| RF-6 | Llamada sin rol o con otro rol | 403 | role, users, books, loans |

El borrado lógico se prueba en users, books, loans y seed.

## Trazabilidad con el enunciado

| Requisito | Endpoint | Prueba |
|---|---|---|
| Usuario: añadir, consultar, actualizar, eliminar, mostrar todos | `/api/users` | `creates, gets, updates, lists and deletes a user` |
| Libro: insertar, consultar, actualizar, eliminar, mostrar todos | `/api/books` | `creates, gets, updates, lists and deletes a book` |
| Préstamo: realizar, consultar, actualizar, eliminar, mostrar todos | `/api/loans` | `creates, gets, updates, lists and deletes a loan` |

## Casos de prueba manuales para la presentación

Partiendo de los datos de ejemplo (`bun run seed`):

| # | Pasos | Resultado esperado |
|---|---|---|
| 1 | Usuarios: pulsar Guardar con el formulario vacío | La cédula es obligatoria |
| 2 | Usuarios: llenar todos los campos usando la cédula 0912345678 | Ya existe un usuario con esa cédula |
| 3 | Usuarios: eliminar a Ana Pérez | El usuario tiene préstamos activos |
| 4 | Préstamos: prestar un libro | El préstamo queda Activo y bajan los disponibles |
| 5 | Préstamos: registrar devolución | Queda Devuelto y suben los disponibles |
| 6 | Terminal: `curl -i http://localhost:3000/api/users` | 403 |

## Otras verificaciones

- `bun run typecheck`: sin errores de tipos con TypeScript `strict`.
- Recorrido de la interfaz en un navegador (crear, consultar, actualizar, eliminar y devolver): se hizo una vez durante el desarrollo; no forma parte de `bun test`.

## Limitaciones conocidas

- El correo duplicado distingue mayúsculas: `Ana@x.com` y `ana@x.com` se aceptan como distintos.
- La cédula solo valida la cantidad de dígitos, no el dígito verificador.
- El ISBN no valida formato, solo que exista y no se repita.
- El frontend no tiene pruebas automatizadas.
