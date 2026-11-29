# 6. Guía de instalación y ejecución en Windows

## ¿Qué es Bun?

Bun es un programa para ejecutar proyectos hechos en JavaScript y TypeScript fuera del navegador, como lo hace Node.js, pero reúne varias herramientas en una sola.

| Función | Para qué sirve en este proyecto |
|---|---|
| Ejecutar código | Corre el backend escrito en TypeScript |
| Gestor de paquetes | Instala las librerías con `bun install` |
| Servidor web | Entrega las pantallas y la API desde el mismo programa |
| Empaquetador | Prepara el código de React y los estilos para el navegador |
| Base de datos | Trae SQLite incluido |

Por eso no hace falta instalar Node.js ni un servidor de base de datos.

## Paso 1: abrir PowerShell

Presionar la tecla **Windows**, escribir `PowerShell` y abrirlo.

## Paso 2: instalar Bun

Copiar este comando, pegarlo en PowerShell y presionar **Enter**:

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Cerrar PowerShell, abrirlo de nuevo y comprobar:

```powershell
bun --version
```

Debe mostrar un número de versión.

## Paso 3: entrar a la carpeta del proyecto

Abrir la carpeta del proyecto en el Explorador de archivos, hacer clic derecho en un espacio vacío y elegir **Abrir en Terminal**.

También se puede desde PowerShell, cambiando la ruta por la de la carpeta:

```powershell
cd "C:\ruta\de\la\carpeta\del\proyecto"
```

Todos los comandos siguientes se ejecutan dentro de esa carpeta, donde está el archivo `package.json`.

Si la carpeta se copió desde otra computadora y trae una carpeta `node_modules`, borrarla antes de continuar.

## Paso 4: instalar las dependencias

```powershell
bun install
```

## Paso 5: cargar los datos de ejemplo

```powershell
bun run seed
```

Debe responder `Datos de ejemplo cargados`. Crea el archivo `library.db` con 3 usuarios, 5 libros y 2 préstamos. Si la base ya tiene datos, no cambia nada.

## Paso 6: correr el proyecto

```powershell
bun dev
```

Debe mostrar `Servidor en http://localhost:3000`. No cerrar PowerShell mientras se usa la aplicación.

## Paso 7: abrir la aplicación

En el navegador, entrar a http://localhost:3000

Deben verse las pestañas **Usuarios**, **Libros** y **Préstamos**. No hay inicio de sesión.

## Paso 8: detener el proyecto

En la ventana donde está corriendo, presionar `Ctrl + C`.

## Las siguientes veces

Entrar a la carpeta del proyecto (paso 3) y ejecutar:

```powershell
bun dev
```

## Empezar con la base de cero

Con el proyecto detenido:

```powershell
del library.db
bun run seed
```

Esto elimina toda la información registrada. Si se omite `bun run seed`, la aplicación inicia sin datos.

## Problemas frecuentes

| Problema | Solución |
|---|---|
| `bun` no se reconoce como comando | Cerrar y abrir PowerShell. Si sigue, repetir el paso 2 |
| `EADDRINUSE` o el puerto 3000 está ocupado | Cerrar la otra ventana que corre el proyecto, o usar otro puerto |
| `Cannot find module` o la página sale sin estilos | Ejecutar `bun install` y correr desde la carpeta del proyecto |
| La página se ve desactualizada | Recargar con `Ctrl + Shift + R` |

Usar otro puerto:

```powershell
$env:PORT=3001; bun dev
```

Después entrar a http://localhost:3001
