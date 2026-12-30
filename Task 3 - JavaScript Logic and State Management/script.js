
/* =====================================
   TASKFLOW - TASK MANAGEMENT DASHBOARD
===================================== */

// 1. LOAD TASKS FROM LOCAL STORAGE

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];
} catch (error) {
    tasks = [];
}

let currentFilter = "all";


// 2. GET HTML ELEMENTS

const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");
const taskDialog = document.getElementById("taskDialog");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskId = document.getElementById("taskId");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const allCount = document.getElementById("allCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

const progressPercentage = document.getElementById("progressPercentage");
const progressFill = document.getElementById("progressFill");

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");

const openTaskForm = document.getElementById("openTaskForm");
const closeTaskForm = document.getElementById("closeTaskForm");
const cancelTask = document.getElementById("cancelTask");

const navItems = document.querySelectorAll(".nav-item");


// 3. SAVE TASKS

function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}


// 4. DISPLAY TODAY'S DATE

const todayDate = document.getElementById("todayDate");

if (todayDate) {
    todayDate.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


// 5. RENDER TASKS AND UPDATE DASHBOARD

function renderTasks() {

    // Calculate statistics
    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    // Update dashboard statistics
    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    // Update sidebar counts
    allCount.textContent = total;
    activeCount.textContent = pending;
    completedCount.textContent = completed;

    // Calculate progress percentage
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressPercentage.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";


    // Filter tasks according to navigation
    let filteredTasks = tasks.filter(task => {

        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });


    // Search tasks by title
    const searchText = searchInput.value.toLowerCase().trim();

    filteredTasks = filteredTasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );


    // Filter by priority
    if (priorityFilter.value !== "all") {

        filteredTasks = filteredTasks.filter(task =>
            task.priority === priorityFilter.value
        );
    }


    // Clear previous task elements
    taskList.replaceChildren();


    // Show empty message
    if (filteredTasks.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.className = "empty-message";

        emptyMessage.textContent = tasks.length === 0
            ? "No tasks yet. Add your first task!"
            : "No tasks found.";

        taskList.appendChild(emptyMessage);

        return;
    }


    // Display every task
    filteredTasks.forEach(task => {

        const taskCard = document.createElement("div");

        taskCard.className = "task-item";

        if (task.completed) {
            taskCard.classList.add("completed");
        }


        // Task details section
        const details = document.createElement("div");

        details.className = "task-details";


        // Completion checkbox
        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.dataset.action = "complete";
        checkbox.dataset.id = task.id;
        checkbox.setAttribute("aria-label", "Mark task as completed");


        // Task information
        const information = document.createElement("div");

        information.className = "task-information";


        const title = document.createElement("h3");

        title.className = "task-title";
        title.textContent = task.title;


        const description = document.createElement("p");

        description.className = "task-description";
        description.textContent = task.description || "";


        // Priority label
        const priority = document.createElement("span");

        priority.className = `priority ${task.priority}`;

        priority.textContent = task.priority;


        // Due date
        const dueDate = document.createElement("p");

        dueDate.className = "task-due-date";

        dueDate.textContent = task.dueDate
            ? "Due: " + task.dueDate
            : "No due date";


        // Add information to task
        information.append(
            title,
            description,
            priority,
            dueDate
        );


        details.append(checkbox, information);


        // Task action buttons
        const actions = document.createElement("div");

        actions.className = "task-actions";


        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.dataset.action = "edit";
        editButton.dataset.id = task.id;


        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;


        actions.append(editButton, deleteButton);


        // Add everything to task card
        taskCard.append(details, actions);

        taskList.appendChild(taskCard);

    });

}


// 6. OPEN ADD TASK FORM

openTaskForm.addEventListener("click", function() {

    taskForm.reset();

    taskId.value = "";

    taskDialog.showModal();

});


// 7. CLOSE TASK FORM

closeTaskForm.addEventListener("click", function() {

    taskDialog.close();

});

cancelTask.addEventListener("click", function() {

    taskDialog.close();

});


// 8. ADD AND UPDATE TASKS

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task title!");
        return;
    }


    // Check whether the task is being edited
    const existingId = Number(taskId.value);

    if (taskId.value) {

        const existingTask = tasks.find(task =>
            task.id === existingId
        );

        if (existingTask) {

            existingTask.title = title;

            existingTask.description = taskDescription.value.trim();

            existingTask.priority = taskPriority.value;

            existingTask.dueDate = taskDueDate.value;
        }

    } else {

        // Create a new task
        const newTask = {

            id: Date.now(),

            title: title,

            description: taskDescription.value.trim(),

            priority: taskPriority.value,

            dueDate: taskDueDate.value,

            completed: false

        };

        tasks.push(newTask);

    }


    // Save and refresh dashboard
    saveTasks();

    renderTasks();

    taskForm.reset();

    taskDialog.close();

});


// 9. EDIT TASK

function editTask(id) {

    const task = tasks.find(task => task.id === id);

    if (!task) return;


    // Fill form with existing task information
    taskId.value = task.id;

    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskPriority.value = task.priority;

    taskDueDate.value = task.dueDate;


    // Open form
    taskDialog.showModal();

}


// 10. EVENT DELEGATION FOR EDIT AND DELETE

taskList.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;


    // Edit task
    if (action === "edit") {

        editTask(id);

    }


    // Delete task
    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (confirmDelete) {

            tasks = tasks.filter(task => task.id !== id);

            saveTasks();

            renderTasks();

        }

    }

});


// 11. COMPLETE AND UNCOMPLETE TASKS

taskList.addEventListener("change", function(event) {

    if (event.target.dataset.action !== "complete") return;

    const id = Number(event.target.dataset.id);

    const task = tasks.find(task => task.id === id);

    if (task) {

        task.completed = event.target.checked;

        saveTasks();

        renderTasks();

    }

});


// 12. FILTER TASKS USING SIDEBAR

navItems.forEach(item => {

    item.addEventListener("click", function() {

        // Update current filter
        currentFilter = this.dataset.filter;


        // Update active navigation style
        navItems.forEach(nav => {

            nav.classList.remove("active");

        });

        this.classList.add("active");


        renderTasks();

    });

});


// 13. SEARCH TASKS

searchInput.addEventListener("input", function() {

    renderTasks();

});


// 14. FILTER TASKS BY PRIORITY

priorityFilter.addEventListener("change", function() {

    renderTasks();

});


// 15. INITIALIZE DASHBOARD

renderTasks();

console.log("TaskFlow is running successfully!");
