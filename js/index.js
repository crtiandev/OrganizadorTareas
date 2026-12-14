const taskManager = new TaskManager();

document.addEventListener("DOMContentLoaded", () => {
    console.log("Aplicación inicializada correctamente.");

    const contenedorTareas = document.querySelector("#lista-tareas");
    const contenedorSecciones = document.querySelector(".barra-secciones");
    const vistaPomodoro = document.querySelector("#vista-pomodoro");
    const btnTareas = document.querySelector("#btn-tareas");
    const btnPomodoro = document.querySelector("#btn-pomodoro");
    const btnVolverTareas = document.querySelector("#btn-volver-tareas");
    const btnFlotante = document.querySelector(".btn-flotante");
    const barraRelleno = document.querySelector(".barra-relleno");
    const etiquetaTotalCompletado = document.querySelector(".total-completado-label");

    let tareaEnEdicionId = null;

    function mostrarVistaPomodoro() {
        if (contenedorSecciones) contenedorSecciones.classList.add("d-none");
        if (contenedorTareas) contenedorTareas.classList.add("d-none");
        if (btnFlotante) btnFlotante.classList.add("d-none");
        if (vistaPomodoro) vistaPomodoro.classList.remove("d-none");

        if (btnPomodoro) {
            btnPomodoro.classList.remove("btn-seccion-naranja");
            btnPomodoro.classList.add("btn-seccion-amarilla");
        }
        if (btnTareas) {
            btnTareas.classList.remove("btn-seccion-amarilla");
            btnTareas.classList.add("btn-seccion-naranja");
        }
    }

    function mostrarVistaTareas() {
        if (vistaPomodoro) vistaPomodoro.classList.add("d-none");
        if (contenedorSecciones) contenedorSecciones.classList.remove("d-none");
        if (contenedorTareas) contenedorTareas.classList.remove("d-none");
        if (btnFlotante) btnFlotante.classList.remove("d-none");

        if (btnTareas) {
            btnTareas.classList.remove("btn-seccion-naranja");
            btnTareas.classList.add("btn-seccion-amarilla");
        }
        if (btnPomodoro) {
            btnPomodoro.classList.remove("btn-seccion-amarilla");
            btnPomodoro.classList.add("btn-seccion-naranja");
        }

        refrescarVista();
    }

    if (btnPomodoro) {
        btnPomodoro.addEventListener("click", mostrarVistaPomodoro);
    }
    if (btnTareas) {
        btnTareas.addEventListener("click", mostrarVistaTareas);
    }
    if (btnVolverTareas) {
        btnVolverTareas.addEventListener("click", mostrarVistaTareas);
    }

    function actualizarBarraProgreso() {
        if (!barraRelleno) return;

        const totalTareas = taskManager.tasks.length;
        const tareasCompletadas = taskManager.tasks.filter(
            (task) => task.status === "COMPLETADO" || task.status === "DONE"
        ).length;

        const porcentaje = totalTareas === 0
            ? 0
            : Math.round((tareasCompletadas / totalTareas) * 100);

        barraRelleno.style.width = `${porcentaje}%`;
        barraRelleno.setAttribute("aria-valuenow", String(porcentaje));

        if (etiquetaTotalCompletado) {
            etiquetaTotalCompletado.textContent = `TOTAL COMPLETADO · ${porcentaje}% (${tareasCompletadas}/${totalTareas})`;
        }
    }

    function reordenarTareas() {
        if (!contenedorTareas) return;
        const tarjetas = Array.from(contenedorTareas.querySelectorAll(".listaTareas"));
        const pendientes = tarjetas.filter((t) => {
            const cb = t.querySelector(".checkbox-wireframe");
            return cb && !cb.checked;
        });
        const completadas = tarjetas.filter((t) => {
            const cb = t.querySelector(".checkbox-wireframe");
            return cb && cb.checked;
        });

        [...pendientes, ...completadas].forEach((tarjeta) => {
            contenedorTareas.appendChild(tarjeta);
        });
    }

    function actualizarEstadoVisual(checkbox, debeReordenar = true) {
        const tarjeta = checkbox.closest(".listaTareas");
        if (!tarjeta) return;

        const titulo = tarjeta.querySelector(".tarea-titulo");
        const etiqueta = tarjeta.querySelector(".estado-etiqueta");
        const taskId = Number(tarjeta.dataset.taskId);
        const tareaEnLista = taskManager.getTaskById(taskId);

        if (checkbox.checked) {
            tarjeta.classList.remove("activa-azul");
            tarjeta.classList.add("tarea-completada");
            if (etiqueta) {
                etiqueta.textContent = "Completado";
                etiqueta.classList.remove("estado-pendiente");
                etiqueta.classList.add("estado-completado");
            }
            if (tareaEnLista) {
                tareaEnLista.status = "COMPLETADO";
                taskManager.save();
            }
        } else {
            tarjeta.classList.remove("tarea-completada");
            if (titulo) titulo.style.textDecoration = "none";
            if (etiqueta) {
                etiqueta.textContent = "Por hacer";
                etiqueta.classList.remove("estado-completado");
                etiqueta.classList.add("estado-pendiente");
            }
            if (tareaEnLista) {
                tareaEnLista.status = "PORHACER";
                taskManager.save();
            }
        }

        actualizarBarraProgreso();

        if (debeReordenar) {
            reordenarTareas();
        }
    }

    function vincularCheckboxes() {
        const checkboxes = document.querySelectorAll(".checkbox-wireframe");
        checkboxes.forEach((checkbox) => {
            actualizarEstadoVisual(checkbox, false);
            checkbox.addEventListener("change", () => {
                actualizarEstadoVisual(checkbox, true);
            });
        });
        reordenarTareas();
        actualizarBarraProgreso();
    }

    function refrescarVista() {
        if (contenedorTareas) {
            taskManager.render(contenedorTareas);
        }
        vincularCheckboxes();
        actualizarBarraProgreso();
    }

    taskManager.load();
    if (taskManager.tasks.length > 0 && contenedorTareas) {
        taskManager.render(contenedorTareas);
    }
    if (contenedorSecciones) {
        taskManager.renderSections(contenedorSecciones, refrescarVista);
    }
    vincularCheckboxes();
    actualizarBarraProgreso();

    const taskForm = document.querySelector("#taskForm");
    const alertError = document.querySelector("#alertError");
    const modalTareaEl = document.querySelector("#modalTarea");
    const modalTareaLabel = document.querySelector("#modalTareaLabel");

    if (contenedorTareas) {
        contenedorTareas.addEventListener("click", (event) => {
            if (event.target.classList.contains("done-button")) {
                const parentTask = event.target.closest(".listaTareas");
                if (!parentTask) return;
                const taskId = Number(parentTask.dataset.taskId);
                const task = taskManager.getTaskById(taskId);

                if (task) {
                    task.status = "COMPLETADO";
                    taskManager.save();
                    refrescarVista();
                }
            }

            if (event.target.classList.contains("edit-button")) {
                const parentTask = event.target.closest(".listaTareas");
                if (!parentTask) return;
                const taskId = Number(parentTask.dataset.taskId);
                const task = taskManager.getTaskById(taskId);
                if (!task) return;

                tareaEnEdicionId = taskId;

                const newTaskNameInput = document.querySelector("#newTaskNameInput");
                const newTaskDescriptionInput = document.querySelector("#newTaskDescriptionInput");
                const newTaskDateInput = document.querySelector("#newTaskDateInput");
                const newTaskStatusInput = document.querySelector("#newTaskStatusInput");

                if (newTaskNameInput) newTaskNameInput.value = task.name || "";
                if (newTaskDescriptionInput) newTaskDescriptionInput.value = task.description || "";
                if (newTaskDateInput) newTaskDateInput.value = task.dueDate || "";
                if (newTaskStatusInput) {
                    newTaskStatusInput.value =
                        task.status === "COMPLETADO" || task.status === "DONE"
                            ? "Completado"
                            : "Por hacer";
                }

                if (modalTareaLabel) {
                    modalTareaLabel.textContent = "EDITAR TAREA";
                }
                if (alertError) {
                    alertError.classList.add("d-none");
                }

                if (modalTareaEl) {
                    const modalInstance = bootstrap.Modal.getInstance(modalTareaEl) || new bootstrap.Modal(modalTareaEl);
                    modalInstance.show();
                }
            }

            if (event.target.classList.contains("delete-button")) {
                const parentTask = event.target.closest(".listaTareas");
                if (!parentTask) return;
                const taskId = Number(parentTask.dataset.taskId);

                if (tareaEnEdicionId === taskId) {
                    tareaEnEdicionId = null;
                }

                taskManager.deleteTask(taskId);
                taskManager.save();
                refrescarVista();
            }
        });
    }

    if (modalTareaEl) {
        modalTareaEl.addEventListener("hidden.bs.modal", () => {
            tareaEnEdicionId = null;
            if (taskForm) taskForm.reset();
            if (alertError) alertError.classList.add("d-none");
            if (modalTareaLabel) {
                modalTareaLabel.textContent = "¿QUÉ TAREA DESEAS AGREGAR?";
            }
        });
    }

    function validFormfieldInput(data) {
        if (!data.name || data.name.trim() === "" ||
            !data.description || data.description.trim() === "" ||
            !data.date ||
            !data.status) {
            return false;
        }
        return true;
    }

    if (taskForm) {
        taskForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const newTaskNameInput = document.querySelector("#newTaskNameInput");
            const newTaskDescriptionInput = document.querySelector("#newTaskDescriptionInput");
            const newTaskDateInput = document.querySelector("#newTaskDateInput");
            const newTaskStatusInput = document.querySelector("#newTaskStatusInput");

            const formData = {
                name: newTaskNameInput ? newTaskNameInput.value.trim() : "",
                description: newTaskDescriptionInput ? newTaskDescriptionInput.value.trim() : "",
                date: newTaskDateInput ? newTaskDateInput.value : "",
                status: newTaskStatusInput ? newTaskStatusInput.value : ""
            };

            console.log("name: " + formData.name);
            console.log("description: " + formData.description);
            console.log("date: " + formData.date);
            console.log("status: " + formData.status);

            if (!validFormfieldInput(formData)) {
                if (alertError) {
                    alertError.classList.remove("d-none");
                }
                console.log("Resultado: Datos de tarea incompletos o inválidos.");
            } else {
                if (alertError) {
                    alertError.classList.add("d-none");
                }

                if (tareaEnEdicionId !== null) {
                    taskManager.updateTask(
                        tareaEnEdicionId,
                        formData.name,
                        formData.description,
                        formData.date,
                        formData.status
                    );
                    console.log("Resultado: ¡Tarea actualizada con éxito!");
                } else {
                    taskManager.addTask(
                        formData.name,
                        formData.description,
                        formData.date,
                        formData.status
                    );
                    console.log("Resultado: ¡Formulario de tarea válido!");
                }

                taskManager.save();
                refrescarVista();
                console.log(taskManager.tasks);

                taskForm.reset();
                tareaEnEdicionId = null;

                if (modalTareaEl) {
                    const modalInstance = bootstrap.Modal.getInstance(modalTareaEl) || new bootstrap.Modal(modalTareaEl);
                    modalInstance.hide();
                }
            }
        });
    }

    const seccionForm = document.querySelector("#seccionForm");
    const alertSeccionError = document.querySelector("#alertSeccionError");
    const modalSeccionEl = document.querySelector("#modalSeccion");

    if (seccionForm) {
        seccionForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const nuevaSeccionInput = document.querySelector("#nuevaSeccionInput");
            const nombreSeccion = nuevaSeccionInput ? nuevaSeccionInput.value.trim() : "";

            console.log("seccion: " + nombreSeccion);

            if (nombreSeccion === "") {
                if (alertSeccionError) {
                    alertSeccionError.classList.remove("d-none");
                }
                console.log("Resultado: El nombre de la sección no puede estar vacío.");
            } else {
                if (alertSeccionError) {
                    alertSeccionError.classList.add("d-none");
                }

                taskManager.addSection(nombreSeccion);
                taskManager.save();
                taskManager.renderSections(contenedorSecciones, refrescarVista);
                console.log(taskManager.sections);

                console.log("Resultado: ¡Sección válida creada con éxito!");
                seccionForm.reset();

                if (modalSeccionEl) {
                    const modalSeccionInstance = bootstrap.Modal.getInstance(modalSeccionEl) || new bootstrap.Modal(modalSeccionEl);
                    modalSeccionInstance.hide();
                }
            }
        });
    }
});