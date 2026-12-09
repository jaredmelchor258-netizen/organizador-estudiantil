const formulario = document.querySelector("#formulario-tarea");
const lista = document.querySelector("#lista-tareas");
const filtro = document.querySelector("#filtro");
const resumen = document.querySelector("#resumen");
const mensajeVacio = document.querySelector("#vacio");

let tareas = JSON.parse(localStorage.getItem("organizador-tareas")) || [];

function guardar() {
  localStorage.setItem("organizador-tareas", JSON.stringify(tareas));
}

function mostrarTareas() {
  lista.innerHTML = "";
  const tipo = filtro.value;
  const visibles = tareas.filter(tarea => {
    if (tipo === "pendientes") return !tarea.completada;
    if (tipo === "completadas") return tarea.completada;
    return true;
  });

  const terminadas = tareas.filter(tarea => tarea.completada).length;
  resumen.textContent = `${tareas.length} tarea(s) · ${terminadas} completada(s) · ${tareas.length - terminadas} pendiente(s)`;
  mensajeVacio.hidden = visibles.length > 0;
  if (tareas.length === 0) resumen.textContent = "Aún no tienes tareas registradas.";
  if (tareas.length > 0 && visibles.length === 0) mensajeVacio.textContent = "No hay tareas en este filtro.";
  else mensajeVacio.textContent = "Agrega tu primera actividad usando el formulario.";

  visibles.forEach(tarea => {
    const elemento = document.createElement("li");
    elemento.className = `tarea${tarea.completada ? " completada" : ""}`;

    const informacion = document.createElement("div");
    informacion.className = "tarea-info";
    const titulo = document.createElement("strong");
    titulo.textContent = tarea.titulo;
    const detalle = document.createElement("span");
    detalle.className = "detalle";
    detalle.textContent = [tarea.materia || "Sin materia", tarea.fecha ? `Entrega: ${tarea.fecha}` : "Sin fecha"].join(" · ");
    informacion.append(titulo, detalle);

    const acciones = document.createElement("div");
    acciones.className = "acciones";
    const botonEstado = document.createElement("button");
    botonEstado.className = "terminar";
    botonEstado.textContent = tarea.completada ? "Reabrir" : "Completar";
    botonEstado.addEventListener("click", () => {
      tarea.completada = !tarea.completada;
      guardar();
      mostrarTareas();
    });

    const botonEliminar = document.createElement("button");
    botonEliminar.className = "eliminar";
    botonEliminar.textContent = "Eliminar";
    botonEliminar.addEventListener("click", () => {
      tareas = tareas.filter(item => item.id !== tarea.id);
      guardar();
      mostrarTareas();
    });

    acciones.append(botonEstado, botonEliminar);
    elemento.append(informacion, acciones);
    lista.append(elemento);
  });
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault();
  const datos = new FormData(formulario);
  const titulo = datos.get("titulo").trim();
  if (!titulo) return;

  tareas.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    titulo,
    materia: datos.get("materia").trim(),
    fecha: datos.get("fecha"),
    completada: false
  });
  guardar();
  formulario.reset();
  mostrarTareas();
});

filtro.addEventListener("change", mostrarTareas);
mostrarTareas();
