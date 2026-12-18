# Gestor de Alumnos

Aplicación web desarrollada con JavaScript que permite administrar alumnos, registrar sus promedios y consultar información académica de manera sencilla.

## Funcionalidades

- **Agregar alumnos:** registrar nombre, curso y promedio.
- **Modificar promedios:** actualizar la nota de un alumno.
- **Eliminar alumnos:** borrar registros individuales o limpiar toda la lista.
- **Buscar alumnos:** localizar registros por nombre.
- **Filtrar por curso:** visualizar alumnos según la materia seleccionada.
- **Estadísticas:** consultar la cantidad de alumnos, el promedio general y los alumnos aprobados.
- **Persistencia de datos:** conservar los registros mediante `localStorage`.
- **Datos iniciales:** cargar alumnos desde un archivo JSON cuando no existen datos guardados.

## Cómo ejecutar el proyecto

Como la aplicación utiliza `fetch()` para cargar el archivo JSON inicial, es necesario ejecutarla mediante un servidor HTTP.

**Opción 1: Visual Studio Code**

1. Abrir la carpeta del proyecto.
2. Instalar la extensión Live Server.
3. Hacer clic derecho sobre `index.html`.
4. Seleccionar `Open with Live Server`.

**Opción 2: Python**

1. Abrir una terminal en la carpeta del proyecto.
2. Ejecutar:

   ```bash
   python -m http.server 8000
   ```

3. Abrir en el navegador:

   `http://localhost:8000`

## Demo online

[🚀 Abrir Gestor de Alumnos](https://jeremiasavila22lp.github.io/Simulador-JS/)
