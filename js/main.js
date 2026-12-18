const formulario = document.getElementById("formulario-alumno");
const btnEliminarAlumnos = document.getElementById("btn-limpiar-alumnos");
const inputNombre = document.querySelector("#nombre");
const inputCurso = document.querySelector("#curso");
const inputNota = document.querySelector("#nota");
const contenedorAlumnos = document.querySelector("#contenedor-alumnos");
const mensaje = document.querySelector("#mensaje");
const totalAlumnos = document.querySelector("#total-alumnos");
const promedioGeneral = document.querySelector("#promedio-general");
const totalAprobados = document.querySelector("#total-aprobados");
const busqueda = document.querySelector("#busqueda");
const filtroCurso = document.querySelector("#filtro-curso");
const estadoCarga = document.querySelector("#estado-carga");
const estadoInforme = document.querySelector("#estado-informe");
const btnGenerarInforme = document.querySelector("#btn-generar-informe");
const sidebar = document.querySelector(".sidebar");
const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelectorAll(".nav-link");


class Alumno {
    constructor(id, nombre, materia, promedio) {
        this.id = id;
        this.nombre = nombre.toLowerCase();
        this.materia = materia.toLowerCase();
        this.promedio = promedio;
        this.aprobado = this.evaluarAprobacion();
    }

    evaluarAprobacion() {
        return this.promedio >= 6;
    }

    actualizacionPromedio(newPromedio) {
        this.promedio = newPromedio;
        this.aprobado = this.evaluarAprobacion();
    }

}

async function iniciarAplicacion() {

    estadoCarga.hidden = false;

    let datosIniciales;

    try {

        const datosGuardados = obtenerAlumnosStorage();

        if (datosGuardados !== null) {
            datosIniciales = datosGuardados;
        } else {

            const respuesta = await fetch("./data/data.json")

            if (!respuesta.ok) {

                throw new Error("No se pudieron obtener datos JSON");

            }

            datosIniciales = await respuesta.json();

            if (!Array.isArray(datosIniciales)) {
                throw new Error("El formato de los datos JSON no es valido.");

            }
        }

        alumnos = convertirAlumnos(datosIniciales);

    } catch (error) {

        alumnos = [];

        Swal.fire({
            title: "Error al cargar los datos",
            text: "Intenta de nuevo",
            icon: "error"
        });

    } finally {

        estadoCarga.hidden = true;

    }

    aplicarFiltros();
    actualizarEstadisticas();
}

function limpiarMensaje() {
    mensaje.textContent = "";
    mensaje.className = "";
}

function convertirAlumnos(datos) {

    return datos.map(({ id, nombre, materia, promedio }) => {

        return new Alumno(id, nombre, materia, promedio);

    });

}

function modificarPromedio(id, nuevoPromedio) {

    const alumno = alumnos.find((alumno) => alumno.id === id);

    if (!alumno) {

        throw new Error("No se encontró el alumno")

    }
    alumno.actualizacionPromedio(nuevoPromedio);

    guardarAlumnos(alumnos);
    aplicarFiltros();
    actualizarEstadisticas();

}

let alumnos = [];

function mostrarNotificacion(texto, tipo = "exito") {

    Toastify({
        text: texto,
        duration: 3000,
        gravity: "top",
        position: "right",
        close: true,
        stopOnFocus: true,
        style: {
            background: tipo === "exito" ?
                "green"
                : "red"
        }

    }).showToast();

}

function confirmarModificaciones(nuevoPromedio) {

    return Swal.fire({
        title: "¿Quieres guardar los cambios?",
        text: `Nuevo promedio: ${nuevoPromedio}`,
        icon: "question",
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: "Guardar",
        denyButtonText: `No guardar`,
        cancelButtonText: "Cancelar"
    })

}


async function gestionModificacionPromedio(id, nuevoPromedio) {

    try {

        const resultado = await confirmarModificaciones(nuevoPromedio);

        if (resultado.isConfirmed) {

            modificarPromedio(id, nuevoPromedio);

            Swal.fire(
                "Promedio modificado correctamente.",
                "",
                "success"
            );

        } else if (resultado.isDenied) {

            Swal.fire(
                "Cambios no realizados",
                "El promedio no fue modificado",
                "info"
            );


        }
    } catch (error) {

        Swal.fire(
            "Error",
            "No se pudo modificar el promedio.",
            "error"
        );
    }

}

function aplicarFiltros() {
    const textoBuscado = busqueda.value.toLowerCase().trim();
    const cursoBuscado = filtroCurso.value.toLowerCase();

    const alumnosFiltrados = alumnos.filter((alumno) => {
        const coincideNombre = alumno.nombre.includes(textoBuscado);
        const coincideCurso = cursoBuscado === "" || alumno.materia === cursoBuscado;

        return coincideCurso && coincideNombre;
    });

    renderizarAlumnos(alumnosFiltrados);
}

function limpiarAlumnos() {

    alumnos.length = 0;

    guardarAlumnos(alumnos);
    aplicarFiltros();
    actualizarEstadisticas();
};

btnEliminarAlumnos.addEventListener("click", async () => {

    if (alumnos.length === 0) {
        Swal.fire({
            icon: "info",
            title: "Lista vacia",
            text: "No hay alumnos para eliminar."
        })

        return;
    }

    const resultado = await Swal.fire({
        icon: "warning",
        title: "¿Estas seguro?",
        text: "Los cambios no se podran deshacer.",
        showCancelButton: true,
        confirmButtonText: "Sí, eliminar",
        cancelButtonText: "Cancelar",
        confirmButtonColor: "#d33"

    });

    if (!resultado.isConfirmed) {
        return;
    }

    limpiarAlumnos();

    mensaje.textContent = "Todos los alumnos han sido eliminados con exito.";
    mensaje.className = "mensaje-exito";

});

function renderizarAlumnos(lista) {
    contenedorAlumnos.innerHTML = "";

    if (lista.length === 0) {
        const estadoVacio = document.createElement("div");
        const imagenVacia = document.createElement("img");
        const mensajeVacio = document.createElement("p");

        estadoVacio.classList.add("estado-vacio");

        imagenVacia.src = "./assets/img/sin-alumnos.svg";
        imagenVacia.alt = "No hay alumnos registrados";

        mensajeVacio.textContent = alumnos.length === 0
            ? "Todavía no hay alumnos registrados."
            : `No se encontraron alumnos que coincidan con la busqueda`;


        estadoVacio.append(imagenVacia, mensajeVacio);
        contenedorAlumnos.append(estadoVacio);

        return;
    }

    lista.forEach(({ id, nombre, materia, promedio, aprobado }) => {
        const tarjeta = document.createElement("article");

        const titulo = document.createElement("h3");
        titulo.className = "tarjeta-titulo";
        titulo.textContent = nombre.toUpperCase();

        const informacion = document.createElement("div");
        informacion.className = "tarjeta-info";

        const parrafoMateria = document.createElement("p");
        const etiquetaMateria = document.createElement("strong");
        etiquetaMateria.textContent = "Materia: ";
        parrafoMateria.append(etiquetaMateria);
        parrafoMateria.append(materia.toUpperCase());

        const parrafoPromedio = document.createElement("p");
        const etiquetaPromedio = document.createElement("strong");
        etiquetaPromedio.textContent = "Promedio: ";
        parrafoPromedio.append(etiquetaPromedio);
        parrafoPromedio.append(promedio);


        const parrafoEstado = document.createElement("p");
        const etiquetaEstado = document.createElement("strong");
        etiquetaEstado.textContent = "Estado: ";
        parrafoEstado.append(etiquetaEstado);
        parrafoEstado.append(aprobado ? "Aprobado" : "Desaprobado");

        const btnEliminar = document.createElement("button");
        btnEliminar.className = "btn-eliminar btn btn--danger btn--medium";
        btnEliminar.dataset.id = id;
        btnEliminar.textContent = "Eliminar";
        btnEliminar.type = "button";

        const btnModificar = document.createElement("button");
        btnModificar.className = "btn-modificar btn btn--success btn--medium";
        btnModificar.dataset.id = id;
        btnModificar.textContent = "Modificar Promedio";
        btnModificar.type = "button";

        const formModificar = document.createElement("form");
        formModificar.className = "form-modificar";
        formModificar.dataset.id = id;
        formModificar.hidden = true;

        const inputPromedio = document.createElement("input");
        inputPromedio.type = "number";
        inputPromedio.className = "input-promedio";
        inputPromedio.id = `promedio-${id}`;
        inputPromedio.name = "promedio";
        inputPromedio.value = promedio;
        inputPromedio.min = "0";
        inputPromedio.max = "10";
        inputPromedio.step = "0.1";
        inputPromedio.required = true;


        const btnGuardar = document.createElement("button");
        btnGuardar.className = "btn-guardar btn btn--success btn--medium";
        btnGuardar.type = "submit";
        btnGuardar.textContent = "Guardar";


        const btnCancelar = document.createElement("button");
        btnCancelar.className = "btn-cancelar btn btn--danger btn--medium";
        btnCancelar.type = "button";
        btnCancelar.textContent = "Cancelar";

        formModificar.append(
            inputPromedio,
            btnGuardar,
            btnCancelar
        );

        informacion.append(
            parrafoMateria,
            parrafoPromedio,
            parrafoEstado,
            btnEliminar,
            btnModificar,
            formModificar
        );

        tarjeta.append(titulo, informacion);
        contenedorAlumnos.appendChild(tarjeta);
    });
}

function mostrarAvisoDocente() {
    const aviso = document.createElement("div");
    aviso.className = "aviso-docente";

    aviso.innerHTML = `
    <section class="aviso-limite">

        <button
            id="cerrar-aviso"
            class="btn btn--danger btn--cerrar"
            type="button"
            aria-label="Cerrar aviso"
        >
            &times;
        </button>

        <span>
            <strong>Bienvenido al sistema de gestión escolar</strong>
        </span>

        <p>Aquí podrás gestionar las calificaciones de los alumnos.</p>

        <p>Recuerda cargar los datos con total responsabilidad y antes del viernes.</p>

    </section>
    `;

    const main = document.querySelector("main");

    if (!main) return;

    main.prepend(aviso);

    const btnCerrar = aviso.querySelector("#cerrar-aviso");
    btnCerrar.addEventListener("click", () => {
        aviso.remove()
    });

} setTimeout(mostrarAvisoDocente, 3000);



contenedorAlumnos.addEventListener("click", (e) => {

    const botonModificar = e.target?.closest(".btn-modificar");

    if (botonModificar) {

        const tarjeta = botonModificar.closest("article");

        const formulario = tarjeta.querySelector(".form-modificar");

        formulario.hidden = false;

        return;
    }

    const botonCancelar = e.target?.closest(".btn-cancelar");

    if (botonCancelar) {
        const formulario = botonCancelar.closest(".form-modificar");
        formulario.hidden = true;
        return;
    }


    const boton = e.target?.closest(".btn-eliminar");

    if (!boton) return;

    const idAEliminar = Number(boton.dataset.id);

    alumnos = alumnos.filter((alumno) => alumno.id !== idAEliminar);

    guardarAlumnos(alumnos);
    aplicarFiltros();
    actualizarEstadisticas();
    limpiarMensaje();

    mostrarNotificacion(
        "Alumno eliminado correctamente", "error"
    );
});

contenedorAlumnos.addEventListener("submit", (e) => {
    e.preventDefault();

    const formulario = e.target;

    const id = Number(formulario.dataset.id);

    const inputPromedio = formulario.querySelector(".input-promedio");

    if (inputPromedio.value.trim() === "") {
        Swal.fire(
            "Sin promedio",
            "Debes ingresar un promedio",
            "error"
        );
        return;
    }

    const nuevoPromedio = Number(inputPromedio.value);

    if (!Number.isFinite(nuevoPromedio) ||
        nuevoPromedio < 0 ||
        nuevoPromedio > 10) {

        mensaje.textContent = "Ingresa un promedio valido entre 0 y 10."
        mensaje.className = "mensaje-error";

        return;
    }

    gestionModificacionPromedio(id, nuevoPromedio);
    limpiarMensaje();


});

busqueda.addEventListener("input", aplicarFiltros);

filtroCurso.addEventListener("change", aplicarFiltros);

btnGenerarInforme.addEventListener("click", solicitarInformeAcademico);


formulario.addEventListener("submit", (e) => {

    e.preventDefault();

    const nombre = inputNombre.value.trim();
    const nombreValido = /^[\p{L}\p{M}\s'-]+$/u.test(nombre);

    if (nombre === "" || !nombreValido) {
        mensaje.textContent = "Ingresa un nombre valido.";
        mensaje.className = "mensaje-error";
        return;
    }

    limpiarMensaje();

    const curso = inputCurso.value;

    const nota = parseFloat(inputNota.value);
    if (
        !Number.isFinite(nota)
        || nota < 0
        || nota > 10
    ) {
        mostrarNotificacion(
            "Ingresá una nota válida entre 0 y 10.", "error"
        )
        return
    }

    const ultimoId = Math.max(
        0,
        ...alumnos.map(alumno => alumno.id)
    );

    let siguienteId = Math.max(
        Number(localStorage.getItem("siguienteId")) || 1,
        ultimoId + 1
    );

    const nuevoAlumno = new Alumno(
        siguienteId,
        nombre,
        curso,
        nota
    );

    alumnos.push(nuevoAlumno);

    siguienteId++;

    localStorage.setItem("siguienteId", siguienteId);

    guardarAlumnos(alumnos);
    aplicarFiltros();
    actualizarEstadisticas();
    limpiarMensaje();



    mostrarNotificacion(
        `Alumno ${nombre.toUpperCase()} agregado con exito!`
    );

    formulario.reset();
})

function generarInformeAcademico() {

    return new Promise((resolve, reject) => {

        setTimeout(() => {

            const estadisticas = obtenerEstadisticas();

            if (estadisticas.total === 0) {
                reject(new Error("No hay alumnos para generar el informe."));
                return;
            }

            resolve(estadisticas);
        }, 2000);

    });

}

async function solicitarInformeAcademico() {

    estadoInforme.textContent = "Generando Informe en PDF (simulado)...";
    btnGenerarInforme.disabled = true;

    try {

        const informe = await generarInformeAcademico();

        estadoInforme.textContent = "Informe Generado";

        Swal.fire({

            title: "Informe generado con exito",
            html: `
                <p><strong>Total de alumnos:</strong> ${informe.total}</p>
                <p><strong>Promedio general:</strong> ${informe.promedio.toFixed(2)}</p>
                <p><strong>Alumnos aprobados:</strong> ${informe.aprobados}</p>
            `,
            icon: "success"

        });

    } catch (error) {

        estadoInforme.textContent =
            "Error: No se pudo generar el informe.";

        Swal.fire({
            title: "Error",
            text: error.message,
            icon: "error"
        });

    } finally {

        btnGenerarInforme.disabled = false;

    }

}

function obtenerEstadisticas() {

    const aprobados = alumnos.filter((alumno) => alumno.aprobado);

    const suma = alumnos.reduce(
        (acumulador, alumno) => acumulador + alumno.promedio,
        0
    );

    return {
        total: alumnos.length,
        aprobados: aprobados.length,
        promedio: alumnos.length > 0
            ? suma / alumnos.length
            : null
    };

}


function actualizarEstadisticas() {
    const estadisticas = obtenerEstadisticas();

    totalAlumnos.textContent = estadisticas.total;

    totalAprobados.textContent = estadisticas.aprobados;

    promedioGeneral.textContent =
        estadisticas.promedio !== null
            ? estadisticas.promedio.toFixed(2)
            : "-";
}

function cerrarMenu() {
    sidebar.classList.remove("is-open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
}

menuToggle.addEventListener("click", () => {
    const menuAbierto = sidebar.classList.toggle("is-open");

    menuToggle.setAttribute("aria-expanded", menuAbierto);
    menuToggle.setAttribute(
        "aria-label",
        menuAbierto ? "Cerrar menú" : "Abrir menú"
    );
});

navLinks.forEach((link) => {
    link.addEventListener("click", cerrarMenu);
});

iniciarAplicacion();