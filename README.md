# Sistema de Biblioteca Pública

Proyecto parcial de Verificación y Validación de Software. Rol: bibliotecario.

## Ejecutar

```bash
bun install
bun run seed
bun dev
```

Abrir http://localhost:3000

Guía paso a paso: [teams/06-guia-instalacion.md](teams/06-guia-instalacion.md)

## Verificar tipos

```bash
bun run typecheck
```

## Módulos

| Módulo | Ruta de la API | Operaciones |
|---|---|---|
| Usuario | `/api/users` | insertar, consultar, actualizar, eliminar, mostrar todos |
| Libro | `/api/books` | insertar, consultar, actualizar, eliminar, mostrar todos |
| Préstamo | `/api/loans` | realizar, consultar, actualizar, devolver, eliminar, mostrar todos |

## Verificación de rol

Cada llamada a `/api/*` debe enviar el header `X-Role: librarian`. Sin él, o con otro valor, la API responde 403 y no ejecuta la operación.

```bash
curl -i http://localhost:3000/api/users
curl -i -H "X-Role: librarian" http://localhost:3000/api/users
```

## Reglas verificadas

- Cédula, correo e ISBN no se repiten.
- No se presta un libro sin ejemplares disponibles.
- No se elimina un usuario o libro con préstamos activos.
- La eliminación de usuarios y libros es lógica: se marca `deletedAt` y se conserva el historial de préstamos.
- La cédula, el correo y el ISBN de un registro eliminado siguen ocupados.
- Un préstamo devuelto no se puede modificar.
