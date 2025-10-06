const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const progressFill = document.getElementById("progressFill");
const analyticsText = document.getElementById("analyticsText");
const dayTabs = document.querySelectorAll(".day-tab");

let selectedDay = "Monday";

// Load tasks from localStorage
window.onload = () => {
    renderTasks();
    activateTab(selectedDay);
};

// Add new task
addBtn.addEventListener("click", () => {
    const subject = document.getElementById("subject").value.trim();
    const task = document.getElementById("task").value.trim();
    const time = document.getElementById("time").value;
    const priority = document.getElementById("priority").value;
    const day = document.getElementById("day").value;

    if (!subject || !task || !time) return alert("Please fill all fields");

    const taskObj = { subject, task, time, priority, day, completed: false };
    saveTask(taskObj);
    renderTasks();
    clearInputs();
});

// Save task
function saveTask(taskObj) {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push(taskObj);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Render tasks
function renderTasks() {
    taskList.innerHTML = "";
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.filter(t => t.day === selectedDay);
    // Sort by priority High -> Medium -> Low, then time
    const priorityOrder = { "High": 1, "Medium": 2, "Low": 3 };
    tasks.sort((a,b) => priorityOrder[a.priority]-priorityOrder[b.priority] || a.time.localeCompare(b.time));
    tasks.forEach(taskObj => addTaskToDOM(taskObj));
    updateProgress();
}

// Add task to DOM
function addTaskToDOM(taskObj) {
    const li = document.createElement("li");
    li.className = taskObj.priority;
    if(taskObj.completed) li.classList.add("completed");

    li.innerHTML = `<span>${taskObj.time} - [${taskObj.subject}] ${taskObj.task}</span>
                    <div>
                        <button class="completeBtn">${taskObj.completed ? "⛔" : "✔"}</button>
                        <button class="deleteBtn">✖</button>
                    </div>`;
    li.setAttribute("draggable", true);
    taskList.appendChild(li);

    const completeBtn = li.querySelector(".completeBtn");
    const deleteBtn = li.querySelector(".deleteBtn");

    completeBtn.addEventListener("click", () => toggleComplete(taskObj));
    deleteBtn.addEventListener("click", () => deleteTask(taskObj));
}

// Toggle complete
function toggleComplete(taskObj) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.map(t => {
        if(t.subject===taskObj.subject && t.task===taskObj.task && t.time===taskObj.time && t.day===taskObj.day){
            t.completed = !t.completed;
        }
        return t;
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
}

// Delete task
function deleteTask(taskObj) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.filter(t => !(t.subject===taskObj.subject && t.task===taskObj.task && t.time===taskObj.time && t.day===taskObj.day));
    localStorage.setItem("tasks", JSON.stringify(tasks));
    renderTasks();
}

// Clear input fields
function clearInputs() {
    document.getElementById("subject").value = "";
    document.getElementById("task").value = "";
    document.getElementById("time").value = "";
    document.getElementById("priority").value = "Low";
    document.getElementById("day").value = "Monday";
}

// Update progress bar & analytics
function updateProgress() {
    const tasks = Array.from(taskList.children);
    const completed = tasks.filter(t=>t.classList.contains("completed")).length;
    const percent = tasks.length === 0 ? 0 : Math.round((completed / tasks.length) * 100);
    progressFill.style.width = percent + "%";
    progressFill.innerText = percent + "%";
    analyticsText.innerText = `Completed: ${completed} | Pending: ${tasks.length - completed}`;
}

// Weekly tab switching
dayTabs.forEach(tab => {
    tab.addEventListener("click", () => {
        selectedDay = tab.dataset.day;
        activateTab(selectedDay);
        renderTasks();
    });
});

function activateTab(day){
    dayTabs.forEach(tab=>tab.classList.remove("active"));
    document.querySelector(`.day-tab[data-day="${day}"]`).classList.add("active");
}
