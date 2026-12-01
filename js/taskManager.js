class TaskManager {
    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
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

    save() {
        const tasksJson = JSON.stringify(this.tasks);
        localStorage.setItem('tasks', tasksJson);
        localStorage.setItem('currentId', String(this.currentId));
    }

    load() {
        const tasksJson = localStorage.getItem('tasks');
        const currentIdSaved = localStorage.getItem('currentId');
        if (currentIdSaved) {
            this.currentId = Number(currentIdSaved);
        }
        if (tasksJson) {
            this.tasks = JSON.parse(tasksJson);
        }
    }

    createTaskHtml(task) {
        const esCompletada = task.status === 'COMPLETADO';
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
}