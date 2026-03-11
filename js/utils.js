import { doneSvg, pinnedSvg, delSvg, editSvg } from "./svg.js";

const DEFAULT_TASKS = [
    { id: 1, task: "Добро пожаловать в TODO список!", done: false, pinned: true, position: 0 },
    { id: 2, task: "Задачу можно закрепить сверху", done: false, pinned: false, position: 1 },
    { id: 3, task: "Выполненные задачи уходят вниз", done: true, pinned: false, position: 2 },
    { id: 4, task: "Задачи можно перетаскивать мышкой", done: false, pinned: false, position: 3 },
    { id: 5, task: "Задачи можно редактировать", done: false, pinned: false, position: 4 },
];

export function getTasksLocalStorage() {
    const tasksJSON = localStorage.getItem('tasks')
    if (!tasksJSON) {
        return DEFAULT_TASKS;
    }

    try {
        return JSON.parse(tasksJSON)
    } catch (error) {
        console.error('Ошибка парсинга задач из localStorage:', error)
        localStorage.removeItem('tasks')
        return DEFAULT_TASKS;
    }
}

export function setTasksLocalStorage(tasks) {
    try {
        localStorage.setItem('tasks', JSON.stringify(tasks || []))
    } catch (error) {
        console.error('Ошибка сохранения задач в localStorage:', error)
    }
}


export function generateUniqueId() {
    const timeStamp = Date.now()
    const randomPart = Math.floor(Math.random() * 10000)
    const randomPartTwo = Math.floor(Math.random() * 10000)
    return timeStamp + randomPart + randomPartTwo
}



export function updateListTasks() {
    const output = document.querySelector('.output');
    if (!output) return;
    output.textContent = '';
    const arrayTasksLS = getTasksLocalStorage();
    renderTasks(arrayTasksLS);
}


function renderTasks(tasks) {
    if (!tasks || !tasks.length) return;

    tasks.sort((a, b) => {
        if (a.done !== b.done) {
            return a.done ? 1 : -1;
        }
        if (a.pinned !== b.pinned) {
            return a.pinned ? -1 : 1;
        }
        return a.position - b.position;
    })
    .forEach((value, i) => {
        const { id, task, pinned, done } = value;
        const item = 
            `
            <div class="task ${done ? 'done' : ''} ${pinned ? 'pinned' : ''}" data-task-id="${id}" draggable="true">
                <p class="task__text">${task}</p>
                <span class="task__index ${done ? 'none' : ''}">${i + 1}</span>
                <div class="task__btns">
                    <button class="task__done ${done ? 'active' : ''}">${doneSvg}</button>
                    <button class="task__pinned ${pinned ? 'active' : ''}">${pinnedSvg}</button>
                    <button class="task__edit">${editSvg}</button>
                    <button class="task__del">${delSvg}</button>
                </div>
            </div>
            `
        document.querySelector('.output').insertAdjacentHTML('beforeend', item)
    });

    activationDrag();
}


function activationDrag() {
    const tasks = [...document.querySelectorAll('.task')]

    tasks.forEach(item => {
        item.addEventListener('dragstart', () => {
            setTimeout(() => item.classList.add('dragging'), 0);
        })
        item.addEventListener('dragend', () => {
            item.classList.remove('dragging')
            if (tasks.length > 1) {
                savePositionTask()
            }
        })
    });
}

function savePositionTask() {
    const arrayTasksLS = getTasksLocalStorage()
    const tasks = [...document.querySelectorAll('.task')]

    tasks.forEach((item, i) => {
        const id = Number(item.dataset.taskId)
        const index = arrayTasksLS.findIndex(value => value.id === id)
        if (index !== -1) {
            arrayTasksLS[index].position = i
        }
    });

    setTasksLocalStorage(arrayTasksLS)
    updateListTasks()
}

export function initSortableList(event) {
  event.preventDefault()

  const output = document.querySelector('.output')
  const draggingItem = output.querySelector('.dragging')
  if (!draggingItem) return

  const siblings = [...output.querySelectorAll('.task:not(.dragging)')]

  const nextSibling = siblings.find(sibling =>
    event.clientY <= sibling.offsetTop + sibling.offsetHeight / 2
  )

  output.insertBefore(draggingItem, nextSibling ?? null)
}