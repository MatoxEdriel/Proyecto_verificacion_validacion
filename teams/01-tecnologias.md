# 1. Tecnologías

| Tecnología | Versión | Para qué se usa |
|---|---|---|
| Bun | 1.4.5 | Runtime, gestor de paquetes, servidor web y empaquetador del frontend |
| TypeScript | 7 | Lenguaje de todo el proyecto, en modo `strict` |
| React | 19 | Interfaz web |
| Tailwind CSS | 4 | Estilos (con `bun-plugin-tailwind`) |
| daisyUI | 5 | Componentes y tema de colores `paper` |
| Nunito (`@fontsource-variable/nunito`) | 5 | Fuente de la interfaz, incluida en el proyecto |
| lottie-web | 5 | Animación del título de cada módulo; las animaciones son propias (`assets/animations`) |
| Drizzle ORM | 0.45 | Definición de tablas y consultas |
| drizzle-kit | 0.31 | Generación de migraciones SQL |
| SQLite | la que trae Bun (`bun:sqlite`) | Base de datos relacional en un archivo |

## Por qué estas

- **Bun:** un solo proyecto sirve frontend y backend, sin Express ni Vite.
- **SQLite:** no requiere instalar ni levantar un servidor de base de datos.
- **Drizzle:** las tablas se escriben en TypeScript y las consultas quedan tipadas.

## Instalación

Requisito: tener Bun instalado.

```bash
brew install oven-sh/bun/bun
bun install
bun run seed
bun dev
```

La aplicación queda en http://localhost:3000. El puerto se cambia con la variable `PORT`.

## Comandos

| Comando | Qué hace |
|---|---|
| `bun dev` | Levanta la aplicación con recarga automática |
| `bun run seed` | Carga datos de ejemplo si la base está vacía |
| `bun run typecheck` | Verifica los tipos |
| `bun run db:generate` | Genera una migración cuando cambia `schema.ts` |
