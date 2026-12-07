class TaskManager {
    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
        this.sections = [
            { name: 'Todas', active: false },
            { name: 'Estudios', active: false },
            { name: 'Personal', active: true },
            { name: 'Trabajo', active: false }
        ];
    }

    addTask(name, description, dueDate, status) {
        this.currentId++;
        this.tasks.push({
            id: this.currentId,
            name: name,
            description: description,
            dueDate: dueDate,
            status: 'PORHACER'
        });
    }

    deleteTask(taskId) {
        const newTasks = [];
        for (let task of this.tasks) {
            if (task.id !== taskId) {
                newTasks.push(task);
            }
        }
        this.tasks = newTasks;
    }

    getTaskById(taskId) {
        let foundTask;
        for (let task of this.tasks) {
            if (task.id === taskId) {
                foundTask = task;
            }
        }
        return foundTask;
    }

    addSection(name) {
        const exists = this.sections.some(
            (section) => section.name.toLowerCase() === name.toLowerCase()
        );
        if (!exists) {
            this.sections.push({
                name: name,
                active: false
            });
        }
    }

    setActiveSection(name) {
        for (let section of this.sections) {
            section.active = section.name === name;
        }
    }

    save() {
        const tasksJson = JSON.stringify(this.tasks);
        const sectionsJson = JSON.stringify(this.sections);
        localStorage.setItem('tasks', tasksJson);
        localStorage.setItem('currentId', String(this.currentId));
        localStorage.setItem('sections', sectionsJson);
    }

    load() {
        const tasksJson = localStorage.getItem('tasks');
        const currentIdSaved = localStorage.getItem('currentId');
        const sectionsJson = localStorage.getItem('sections');
        if (currentIdSaved) {
            this.currentId = Number(currentIdSaved);
        }
        if (tasksJson) {
            this.tasks = JSON.parse(tasksJson);
        }
        if (sectionsJson) {
            this.sections = JSON.parse(sectionsJson);
        }
    }

    createTaskHtml(task) {
        const esCompletada = task.status === 'COMPLETADO' || task.status === 'DONE';
        const textoEstado = esCompletada ? 'Completado' : 'Por hacer';
        const claseEstado = esCompletada ? 'estado-completado' : 'estado-pendiente';
        const claseTarjeta = esCompletada ? 'tarea-completada' : 'activa-azul';
        const checkedAttr = esCompletada ? 'checked' : '';

        return `
            <div class="listaTareas ${claseTarjeta} d-flex align-items-center justify-content-between p-3 text-white" data-task-id="${task.id}">
                <div class="d-flex flex-column px-3">
                    <span class="tarea-titulo">${task.name}</span>
                    <span class="tarea-descripcion">${task.description}</span>
                </div>
                <div class="d-flex align-items-center gap-3 px-2">
                    <span class="estado-etiqueta ${claseEstado}">${textoEstado}</span>
                    <span class="tarea-fecha">${task.dueDate}</span>
                    <button type="button" class="delete-button btn btn-danger btn-sm">Eliminar</button>
                    <input type="checkbox" class="form-check-input checkbox-wireframe" ${checkedAttr}>
                </div>
            </div>
        `;
    }

    render(container) {
        if (!container) return;
        const tasksHtmlList = [];
        for (let task of this.tasks) {
            tasksHtmlList.push(this.createTaskHtml(task));
        }
        container.innerHTML = tasksHtmlList.join('');
    }

    renderSections(container) {
        if (!container) return;
        const btnNuevaSeccion = container.querySelector('[data-bs-target="#modalSeccion"]');
        container.innerHTML = '';

        if (btnNuevaSeccion) {
            container.appendChild(btnNuevaSeccion);
        }

        for (let section of this.sections) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = section.name;
            button.className = section.active
                ? 'btn btn-seccion-amarilla px-4 py-2 text-nowrap flex-shrink-0'
                : 'btn btn-seccion-naranja text-white px-4 py-2 text-nowrap flex-shrink-0';

            button.addEventListener('click', () => {
                this.setActiveSection(section.name);
                this.save();
                this.renderSections(container);
            });

            container.appendChild(button);
        }
    }
}