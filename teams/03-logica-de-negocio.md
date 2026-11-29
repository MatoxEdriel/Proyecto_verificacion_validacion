# 3. Lógica de negocio

Sistema de biblioteca pública. Hay un único rol: **bibliotecario**. No hay inicio de sesión.

## Módulo Usuario

Personas que pueden recibir libros en préstamo.

- Operaciones: añadir, consultar, actualizar, eliminar y mostrar todos.
- La cédula y el correo no se repiten entre usuarios.
- No se puede eliminar un usuario con préstamos activos.
- El listado se ordena por apellido y nombre.

## Módulo Libro

- Operaciones: insertar, consultar, actualizar, eliminar y mostrar todos.
- El ISBN no se repite.
- `totalCopies` son los ejemplares que tiene la biblioteca; `availableCopies` los que se pueden prestar.
- Al crear un libro, disponibles = total.
- `availableCopies` no se edita a mano: lo calcula el sistema.
- Si cambia el total, los disponibles cambian en la misma cantidad. No se puede bajar el total por debajo de lo que está prestado.
- No se puede eliminar un libro con préstamos activos.
- El listado se ordena por título.

## Módulo Préstamo

- Operaciones: realizar, consultar, actualizar, devolver, eliminar y mostrar todos.
- Solo se presta si el libro tiene ejemplares disponibles.
- Un préstamo nace `active` y pasa a `returned` al registrar la devolución.
- Un préstamo devuelto no se puede modificar.
- El listado muestra primero los más recientes.

## Estados del préstamo

```mermaid
stateDiagram-v2
    [*] --> active: realizar préstamo
    active --> active: cambiar fecha de devolución
    active --> returned: registrar devolución
    active --> [*]: eliminar
    returned --> [*]: eliminar
```

## Efecto en el stock

| Acción | `availableCopies` |
|---|---|
| Realizar préstamo | -1 |
| Registrar devolución | +1 |
| Eliminar préstamo activo | +1 |
| Eliminar préstamo devuelto | sin cambio |

Cada una de estas acciones modifica el préstamo y el stock dentro de una misma transacción.

## Eliminación e historial

| Registro | Tipo de borrado |
|---|---|
| Usuario | Lógico: se guarda la fecha en `deletedAt` |
| Libro | Lógico: se guarda la fecha en `deletedAt` |
| Préstamo | Físico: se elimina la fila |

Un usuario o libro eliminado:

- No aparece en el listado y no se puede consultar, actualizar, prestar ni volver a eliminar (404).
- Conserva sus préstamos devueltos, que siguen mostrando su nombre o título.
- Mantiene ocupados su cédula, correo o ISBN.

No existe una opción para restaurarlo.
