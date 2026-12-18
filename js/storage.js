const STORAGE_KEY = "gestorAlumnos";

function guardarAlumnos(alumnos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alumnos, null, 2));
}

function obtenerAlumnosStorage() {

    const datosGuardados = localStorage.getItem(STORAGE_KEY);

    if (datosGuardados === null) {
        return null;
    }

    try {

        const datos = JSON.parse(datosGuardados);

        if (!Array.isArray(datos)) {
            throw new Error(`Los datos en el storage no son un array: ${datosGuardados}`);
        }

        return datos;

    } catch (error) {

        localStorage.removeItem(STORAGE_KEY);
        return null;

    }
}