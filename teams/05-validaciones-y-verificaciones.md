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
| `email` | `nombre@dominio.ext`: con `@`, dominio con punto, extensión de 2 letras o más, sin espacios ni puntos seguidos; se avisa en el campo y se valida en el servidor | El correo no es válido | 400 |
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

## Trazabilidad con el enunciado

| Requisito | Endpoint | Pantalla |
|---|---|---|
| Usuario: añadir, consultar, actualizar, eliminar, mostrar todos | `/api/users` | Usuarios |
| Libro: insertar, consultar, actualizar, eliminar, mostrar todos | `/api/books` | Libros |
| Préstamo: realizar, consultar, actualizar, eliminar, mostrar todos | `/api/loans` | Préstamos |

## Casos de prueba manuales para la presentación

Partiendo de los datos de ejemplo (`bun run seed`):

| # | Pasos | Resultado esperado |
|---|---|---|
| 1 | Usuarios: pulsar Nuevo usuario y luego Guardar sin llenar nada | La cédula es obligatoria |
| 2 | Usuarios: en Nuevo usuario, llenar todos los campos usando la cédula 0912345678 | Ya existe un usuario con esa cédula |
| 3 | Usuarios: eliminar a Ana Pérez | El usuario tiene préstamos activos |
| 4 | Préstamos: prestar un libro | El préstamo queda Activo y bajan los disponibles |
| 5 | Préstamos: registrar devolución | Queda Devuelto y suben los disponibles |
| 6 | Terminal: `curl -i http://localhost:3000/api/users` | 403 |

## Otras verificaciones

- `bun run typecheck`: sin errores de tipos con TypeScript `strict`.
- Las validaciones se comprueban de forma manual con los casos de la tabla anterior.

## Limitaciones conocidas

- El correo duplicado distingue mayúsculas: `Ana@x.com` y `ana@x.com` se aceptan como distintos.
- La cédula solo valida la cantidad de dígitos, no el dígito verificador.
- El ISBN no valida formato, solo que exista y no se repita.
- El proyecto no tiene pruebas automatizadas.
