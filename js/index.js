const taskManager = new TaskManager();

document.addEventListener("DOMContentLoaded", () => {
    console.log("Aplicación inicializada correctamente.");

    const contenedorTareas = document.querySelector("#lista-tareas");
    const contenedorSecciones = document.querySelector(".barra-secciones");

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
    }

    taskManager.load();
    if (taskManager.tasks.length > 0 && contenedorTareas) {
        taskManager.render(contenedorTareas);
    }
    if (contenedorSecciones) {
        taskManager.renderSections(contenedorSecciones);
    }
    vincularCheckboxes();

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
                    taskManager.render(contenedorTareas);
                    vincularCheckboxes();
                }
            }

            if (event.target.classList.contains("delete-button")) {
                const parentTask = event.target.closest(".listaTareas");
                if (!parentTask) return;
                const taskId = Number(parentTask.dataset.taskId);

                taskManager.deleteTask(taskId);
                taskManager.save();
                taskManager.render(contenedorTareas);
                vincularCheckboxes();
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

    const taskForm = document.querySelector("#taskForm");
    const alertError = document.querySelector("#alertError");
    const modalTareaEl = document.querySelector("#modalTarea");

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

                taskManager.addTask(
                    formData.name,
                    formData.description,
                    formData.date,
                    formData.status
                );
                taskManager.save();
                taskManager.render(contenedorTareas);
                vincularCheckboxes();
                console.log(taskManager.tasks);

                console.log("Resultado: ¡Formulario de tarea válido!");
                taskForm.reset();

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
                taskManager.renderSections(contenedorSecciones);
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