// Seletores
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");
const addBtn = document.getElementById("addBtn");
const pendingList = document.getElementById("pendingList");
const doneList = document.getElementById("doneList");
const search = document.getElementById("search");
const themeToggle = document.getElementById("themeToggle");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// -----------------------------
//  Tema Claro/Escuro
// -----------------------------
function loadTheme() {
    const saved = localStorage.getItem("theme") || "dark";
    document.body.classList.toggle("light", saved === "light");
    themeToggle.textContent = saved === "light" ? "🌙" : "☀️";
}
loadTheme();

themeToggle.addEventListener("click", () => {
    const newTheme = document.body.classList.contains("light") ? "dark" : "light";
    document.body.classList.toggle("light");
    themeToggle.textContent = newTheme === "light" ? "🌙" : "☀️";
    localStorage.setItem("theme", newTheme);
});

// -----------------------------
//  Add task
// -----------------------------
addBtn.addEventListener("click", () => {
    if (!taskInput.value.trim()) return alert("Digite uma tarefa!");

    const newTask = {
        id: Date.now(),
        text: taskInput.value.trim(),
        date: taskDate.value,
        time: taskTime.value,
        done: false
    };

    tasks.push(newTask);
    saveTasks();
    renderTasks();

    taskInput.value = "";
    taskDate.value = "";
    taskTime.value = "";
});

// -----------------------------
//  Salvar no LocalStorage
// -----------------------------
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// -----------------------------
//  Renderizar listas
// -----------------------------
function renderTasks(filterType = "all", searchValue = "") {
    pendingList.innerHTML = "";
    doneList.innerHTML = "";

    let filtered = [...tasks];

    // ---------------------
    // FILTRO POR BUSCA
    // ---------------------
    if (searchValue) {
        filtered = filtered.filter(t =>
            t.text.toLowerCase().includes(searchValue.toLowerCase())
        );
    }

    // ---------------------
    // FILTRO POR CATEGORIA
    // ---------------------
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

    if (filterType === "today") filtered = filtered.filter(t => t.date === today);
    if (filterType === "tomorrow") filtered = filtered.filter(t => t.date === tomorrow);
    if (filterType === "week") {
        const weekLimit = new Date();
        weekLimit.setDate(weekLimit.getDate() + 7);

        filtered = filtered.filter(t => {
            if (!t.date) return false;
            const d = new Date(t.date);
            return d <= weekLimit;
        });
    }
    if (filterType === "done") filtered = filtered.filter(t => t.done);

    // ---------------------
    // ORDENAR POR DATA + HORA
    // ---------------------
    filtered.sort((a, b) => {
        const dateA = new Date(a.date + " " + a.time);
        const dateB = new Date(b.date + " " + b.time);
        return dateA - dateB;
    });

    // ---------------------
    // GERAR HTML
    // ---------------------
    filtered.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

        const dateInfo = task.date
            ? `${task.date.split("-").reverse().join("/")} ${task.time || ""}`
            : "Sem data";

        li.innerHTML = `
            <div class="task-top">
                <span>${task.done ? "✔ " : ""}${task.text}</span>
                <small>${dateInfo}</small>
            </div>

            <div class="task-actions">
                <span class="mark-done" data-id="${task.id}">
                    ${task.done ? "Desfazer" : "Concluir"}
                </span>
                <span class="delete-btn" data-id="${task.id}">Excluir</span>
            </div>
        `;

        if (task.done) doneList.appendChild(li);
        else pendingList.appendChild(li);
    });
}

// -----------------------------
//  Marcar como concluída
// -----------------------------
document.addEventListener("click", e => {
    if (e.target.classList.contains("mark-done")) {
        const id = Number(e.target.dataset.id);
        tasks = tasks.map(t =>
            t.id === id ? { ...t, done: !t.done } : t
        );
        saveTasks();
        renderTasks();
    }

    // -----------------------------
    //  Excluir
    // -----------------------------
    if (e.target.classList.contains("delete-btn")) {
        const id = Number(e.target.dataset.id);
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }
});

// -----------------------------
//  Filtros
// -----------------------------
const filterButtons = document.querySelectorAll(".filter");

filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        renderTasks(filter, search.value);
    });
});

// -----------------------------
//  Pesquisa em tempo real
// -----------------------------
search.addEventListener("input", () => {
    renderTasks("all", search.value);
});

// Inicializa a renderização
renderTasks();
