const taskInput = document.getElementById('taskInput');
const dueDateInput = document.getElementById('dueDateInput');
const addButton = document.getElementById('addButton');
const sortButton = document.getElementById('sortButton');
const taskList = document.getElementById('taskList');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let editingIndex = -1;

// Migrate any existing sessionStorage data to localStorage
const sessionTasks = JSON.parse(sessionStorage.getItem('tasks'));
if (sessionTasks) {
    tasks = sessionTasks;
    localStorage.setItem('tasks', JSON.stringify(tasks));
    sessionStorage.removeItem('tasks');
}

if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
    Notification.requestPermission();
}

const addTask = () => {
    let newTask = taskInput.value.trim();
    let dueDate = dueDateInput.value || null;
    if (newTask !== '') {
        tasks.push({ text: newTask, done: false, dueDate: dueDate });
        if (dueDate) {
            scheduleNotification(newTask, dueDate);
        }
        saveToLocalStorage();
        displayTasks();
        taskInput.value = '';
        dueDateInput.value = '';
    }
};

const removeTask = (index) => {
    tasks.splice(index, 1);
    saveToLocalStorage();
    displayTasks();
};

const editTask = (index) => {
    editingIndex = index;
    displayTasks();
};

const saveEdit = (index) => {
    const editInput = document.getElementById('editInput');
    const editDate = document.getElementById('editDate');
    let newTask = editInput.value.trim();
    let newDueDate = editDate.value || null;
    if (newTask !== '') {
        tasks[index].text = newTask;
        tasks[index].dueDate = newDueDate;
        if (newDueDate) {
            scheduleNotification(newTask, newDueDate);
        }
        saveToLocalStorage();
    }
    editingIndex = -1;
    displayTasks();
};

const cancelEdit = () => {
    editingIndex = -1;
    displayTasks();
};

const toggleDone = (index) => {
    tasks[index].done = !tasks[index].done;
    saveToLocalStorage();
    displayTasks();
};

const sortTasks = () => {
    tasks.sort((a, b) => a.text.localeCompare(b.text));
    saveToLocalStorage();
    displayTasks();
};

const displayTasks = () => {
    taskList.innerHTML = '';
    tasks.forEach((task, index) => {
        let listItem;
        if (index === editingIndex) {
            listItem = `
                <li>
                    <input type="text" id="editInput" class="edit-input" value="${task.text}">
                    <input type="datetime-local" id="editDate" class="edit-date" value="${task.dueDate || ''}">
                    <button class="save-btn" onclick="saveEdit(${index})"><i class="fas fa-save"></i> Save</button>
                    <button class="cancel-btn" onclick="cancelEdit()"><i class="fas fa-times"></i> Cancel</button>
                </li>
            `;
        } else {
            const dueDate = task.dueDate ? new Date(task.dueDate).toLocaleString() : 'No due date';
            listItem = `
                <li class="${task.done ? 'done' : ''}">
                    <input type="checkbox" class="task-checkbox" ${task.done ? 'checked' : ''} onclick="toggleDone(${index})">
                    <span class="task-text">${task.text || ''}</span>
                    <span class="due-date">Due: ${dueDate}</span>
                    <div class="button-group">
                        <button class="edit-btn" onclick="editTask(${index})"><i class="fas fa-edit"></i> Edit</button>
                        <button class="delete-btn" onclick="removeTask(${index})"><i class="fas fa-trash-alt"></i> Delete</button>
                    </div>
                </li>
            `;
        }
        taskList.innerHTML += listItem;
    });

    if (editingIndex !== -1) {
        const editInput = document.getElementById('editInput');
        const editDate = document.getElementById('editDate');
        editInput.focus();
        editInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                saveEdit(editingIndex);
            }
        });
    }
};

const saveToLocalStorage = () => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
};

const scheduleNotification = (taskText, dueDate) => {
    if ('Notification' in window && Notification.permission === 'granted') {
        const now = new Date();
        const due = new Date(dueDate);
        const timeDiff = due - now;
        if (timeDiff > 0) {
            setTimeout(() => {
                if (!tasks.find(t => t.text === taskText && t.done)) {
                    new Notification('Task Reminder', {
                        body: `Time to complete: ${taskText}`,
                        icon: 'https://via.placeholder.com/64'
                    });
                }
            }, timeDiff);
        }
    }
};

const checkPendingTasks = () => {
    if ('Notification' in window && Notification.permission === 'granted') {
        const pendingTasks = tasks.filter(task => !task.done);
        if (pendingTasks.length > 0) {
            const taskList = pendingTasks.map(task => task.text).join('\n');
            new Notification('Pending Tasks Reminder', {
                body: `You have pending tasks:\n${taskList}`,
                icon: 'https://via.placeholder.com/64'
            });
        }
    }
};

// Check for pending tasks every hour
setInterval(checkPendingTasks, 60 * 60 * 1000);

// Schedule initial due date notifications and display tasks
tasks.forEach(task => {
    if (task.dueDate) {
        scheduleNotification(task.text, task.dueDate);
    }
});
displayTasks();

// Ensure addButton event listener is active
addButton.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

sortButton.addEventListener('click', sortTasks);