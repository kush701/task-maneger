
const taskForm = document.getElementById("taskForm");
const tasksContainer = document.getElementById("tasks");
const searchInput = document.getElementById("searchTask");

let tasks = [];
let editingTaskId = null;

// Load tasks from database
async function loadTasks() {
    try {
        const response = await fetch("/api/tasks");
        if (!response.ok) throw new Error("Could not load tasks");

        tasks = await response.json();
        displayTasks();
    } catch (error) {
        tasksContainer.textContent = "Error loading tasks. Please check Flask.";
        console.error(error);
    }
}

// Add or update task
taskForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const taskData = {
        title: document.getElementById("taskTitle").value,
        description: document.getElementById("taskDescription").value,
        priority: document.getElementById("taskPriority").value,
        date: document.getElementById("taskDate").value,
        status: editingTaskId === null
            ? "Pending"
            : tasks.find(task => task.id === editingTaskId).status
    };

    try {
        const url = editingTaskId === null
            ? "/api/tasks"
            : `/api/tasks/${editingTaskId}`;

        const method = editingTaskId === null ? "POST" : "PUT";

        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(taskData)
        });

        if (!response.ok) throw new Error("Could not save task");

        editingTaskId = null;
        taskForm.reset();
        await loadTasks();

    } catch (error) {
        alert("Unable to save task. Please try again.");
        console.error(error);
    }
});

function updateDashboard() {
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => task.status === "Pending").length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.status === "Completed").length;
}

// Display tasks
function displayTasks(taskList = tasks) {
    tasksContainer.innerHTML = "";
    updateDashboard();
    if (taskList.length === 0) {
        tasksContainer.textContent = "No tasks found.";
        return;
    }

    taskList.forEach(function(task) {
        const taskCard = document.createElement("div");
        taskCard.className = "task-card";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description;

        const priority = document.createElement("p");
        priority.textContent = "Priority: " + task.priority;

        const date = document.createElement("p");
        date.textContent = "Due Date: " + task.due_date;

        const status = document.createElement("p");
        status.textContent = "Status: " + task.status;

        // Status dropdown
        const statusSelect = document.createElement("select");

        ["Pending", "In Progress", "Completed"].forEach(function(option) {
            const optionElement = document.createElement("option");
            optionElement.value = option;
            optionElement.textContent = option;
            statusSelect.appendChild(optionElement);
        });

        statusSelect.value = task.status;

        statusSelect.addEventListener("change", async function() {
            await updateTask(task, { status: statusSelect.value });
        });

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.style.marginRight = "10px";

        editButton.addEventListener("click", function() {
            document.getElementById("taskTitle").value = task.title;
            document.getElementById("taskDescription").value = task.description;
            document.getElementById("taskPriority").value = task.priority;
            document.getElementById("taskDate").value = task.due_date;

            editingTaskId = task.id;
        });

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async function() {
            try {
                const response = await fetch(`/api/tasks/${task.id}`, {
                    method: "DELETE"
                });

                if (!response.ok) throw new Error("Could not delete task");

                await loadTasks();
            } catch (error) {
                alert("Unable to delete task.");
                console.error(error);
            }
        });

        taskCard.append(
            title,
            description,
            priority,
            date,
            status,
            statusSelect,
            editButton,
            deleteButton
        );

        tasksContainer.appendChild(taskCard);
    });
}

// Update task in database
async function updateTask(task, changes) {
    const updatedTask = {
        title: task.title,
        description: task.description,
        priority: task.priority,
        date: task.due_date,
        status: changes.status || task.status
    };

    try {
        const response = await fetch(`/api/tasks/${task.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedTask)
        });

        if (!response.ok) throw new Error("Could not update task");

        await loadTasks();
    } catch (error) {
        alert("Unable to update task.");
        console.error(error);
    }
}

// Search tasks
searchInput.addEventListener("input", function() {
    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(function(task) {
        return task.title.toLowerCase().includes(searchText);
    });

    displayTasks(filteredTasks);
});

// Load tasks when page opens
loadTasks();
