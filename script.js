// ==================================================
// Persistent Task List
// Day 28 - localStorage
// ==================================================
// localStorage keeps data in the browser, so it is still there after a refresh.
// It can only store text, so the tasks array is converted with JSON.stringify() and JSON.parse().


// ---------- SELECT THE ELEMENTS ----------
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const formError = document.querySelector("#form-error");
const emptyMessage = document.querySelector("#empty-message");
const taskList = document.querySelector("#task-list");
const taskSummary = document.querySelector("#task-summary");

// The name (key) the tasks are saved under in localStorage
const STORAGE_KEY = "day28-tasks";


// ---------- SAVE AND LOAD ----------

// Saves the tasks array as JSON text in localStorage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Reads the saved tasks. Returns an empty array when nothing has been saved yet
function loadTasks() {
    const savedText = localStorage.getItem(STORAGE_KEY);

    // getItem gives null when the key does not exist (the first visit)
    if (savedText === null) {
        return [];
    }

    // JSON.parse turns the saved text back into an array. It throws an error if the text is damaged
    try {
        const savedTasks = JSON.parse(savedText);
        return Array.isArray(savedTasks) ? savedTasks : [];
    } catch (error) {
        console.log("Saved data could not be read, starting with an empty list.");
        return [];
    }
}

// The list of tasks. Each task looks like { id: 1700000000000, text: "Buy milk", completed: false }
let tasks = loadTasks();


// ---------- SHOW THE TASKS ON THE PAGE ----------

// Builds the whole list again from the tasks array
function renderTasks() {
    taskList.replaceChildren();   // remove the old items

    tasks.forEach((task) => {
        const listItem = document.createElement("li");
        listItem.classList.add("task-item");
        if (task.completed) {
            listItem.classList.add("completed");
        }

        // A label with a checkbox, so clicking the text also ticks the box
        const label = document.createElement("label");
        label.classList.add("task-label");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        const taskText = document.createElement("span");
        taskText.classList.add("task-text");
        taskText.textContent = task.text;   // textContent keeps typed text safe (it is never read as HTML)

        label.append(checkbox, taskText);

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.classList.add("delete-button");
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", "Delete task: " + task.text);

        // Event listeners for this task (no inline onclick)
        checkbox.addEventListener("change", () => toggleTask(task.id));
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        listItem.append(label, deleteButton);
        taskList.append(listItem);
    });

    // Show the "no tasks" message only when the array is empty
    emptyMessage.hidden = tasks.length > 0;

    // Summary line
    const completedCount = tasks.filter((task) => task.completed).length;
    taskSummary.textContent = tasks.length === 0
        ? ""
        : completedCount + " of " + tasks.length + " tasks completed";
}


// ---------- CHANGE THE TASKS ----------

// Adds a new task
function addTask(text) {
    tasks.push({ id: Date.now(), text: text, completed: false });
    saveTasks();
    renderTasks();
}

// Flips the completed value of one task (true becomes false, false becomes true)
function toggleTask(taskId) {
    const task = tasks.find((item) => item.id === taskId);
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
}

// Removes one task by keeping every task except the one with this id
function deleteTask(taskId) {
    tasks = tasks.filter((item) => item.id !== taskId);
    saveTasks();
    renderTasks();
}


// ---------- EVENT LISTENERS ----------

taskForm.addEventListener("submit", (event) => {
    event.preventDefault();   // stop the page from reloading

    const text = taskInput.value.trim();

    if (text === "") {
        formError.textContent = "Please type a task first.";
        return;
    }

    formError.textContent = "";
    addTask(text);
    taskInput.value = "";
    taskInput.focus();
});

// Remove the error message as soon as the user starts typing
taskInput.addEventListener("input", () => {
    formError.textContent = "";
});


// ---------- WHEN THE PAGE OPENS ----------
// Show the saved tasks (or the "no tasks" message if there are none)
renderTasks();
