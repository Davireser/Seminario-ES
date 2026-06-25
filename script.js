// ====================================
// SISTEMA DE TAREFAS - TO DO APP
// ====================================

// Elementos do DOM
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const emptyState = document.getElementById('emptyState');
const filterBtns = document.querySelectorAll('.filter-btn');
const clearBtn = document.getElementById('clearBtn');
const deleteAllBtn = document.getElementById('deleteAllBtn');
const totalCountEl = document.getElementById('totalCount');
const completedCountEl = document.getElementById('completedCount');
const progressFill = document.getElementById('progressFill');

// Variáveis de estado
let tasks = [];
let currentFilter = 'all';

// ====================================
// INICIALIZAÇÃO
// ====================================

function init() {
    loadTasksFromLocalStorage();
    renderTasks();
    updateStats();
    setupEventListeners();
}

// ====================================
// EVENT LISTENERS
// ====================================

function setupEventListeners() {
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    clearBtn.addEventListener('click', clearCompletedTasks);
    deleteAllBtn.addEventListener('click', deleteAllTasks);
}

// ====================================
// ADICIONAR TAREFA
// ====================================

function addTask() {
    const text = taskInput.value.trim();

    if (text === '') {
        taskInput.focus();
        showNotification('Digite uma tarefa antes de adicionar!', 'warning');
        return;
    }

    if (text.length > 200) {
        showNotification('A tarefa é muito longa (máximo 200 caracteres)', 'warning');
        return;
    }

    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
        createdAt: new Date().toLocaleString('pt-BR')
    };

    tasks.push(newTask);
    taskInput.value = '';
    taskInput.focus();

    saveTasksToLocalStorage();
    renderTasks();
    updateStats();
    showNotification('Tarefa adicionada com sucesso! ✓', 'success');
}

// ====================================
// DELETAR TAREFA
// ====================================

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasksToLocalStorage();
    renderTasks();
    updateStats();
    showNotification('Tarefa removida! ✓', 'success');
}

// ====================================
// ALTERNAR CONCLUSÃO
// ====================================

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasksToLocalStorage();
        renderTasks();
        updateStats();
    }
}

// ====================================
// LIMPAR TAREFAS CONCLUÍDAS
// ====================================

function clearCompletedTasks() {
    const completedCount = tasks.filter(t => t.completed).length;

    if (completedCount === 0) {
        showNotification('Nenhuma tarefa concluída para limpar!', 'warning');
        return;
    }

    if (confirm(`Você tem certeza? Isso vai remover ${completedCount} tarefa(s) concluída(s).`)) {
        tasks = tasks.filter(t => !t.completed);
        saveTasksToLocalStorage();
        renderTasks();
        updateStats();
        showNotification(`${completedCount} tarefa(s) removida(s)! ✓`, 'success');
    }
}

// ====================================
// DELETAR TUDO
// ====================================

function deleteAllTasks() {
    if (tasks.length === 0) {
        showNotification('Não há tarefas para deletar!', 'warning');
        return;
    }

    if (confirm(`Você tem certeza? Isso vai remover todas as ${tasks.length} tarefa(s).`)) {
        tasks = [];
        saveTasksToLocalStorage();
        renderTasks();
        updateStats();
        showNotification('Todas as tarefas foram removidas! ✓', 'success');
    }
}

// ====================================
// RENDERIZAR TAREFAS
// ====================================

function renderTasks() {
    taskList.innerHTML = '';

    let filteredTasks = tasks;

    if (currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    }

    if (filteredTasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.innerHTML = `
            <input 
                type="checkbox" 
                class="checkbox" 
                ${task.completed ? 'checked' : ''}
                onchange="toggleTask(${task.id})"
            >
            <span class="task-text">${escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="btn-delete" onclick="deleteTask(${task.id})" title="Deletar">
                    🗑️
                </button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

// ====================================
// ATUALIZAR ESTATÍSTICAS
// ====================================

function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const progress = total === 0 ? 0 : (completed / total) * 100;

    totalCountEl.textContent = total;
    completedCountEl.textContent = completed;
    progressFill.style.width = `${progress}%`;

    // Atualizar contadores nos filtros
    updateFilterCounts();
}

function updateFilterCounts() {
    const allCount = tasks.length;
    const pendingCount = tasks.filter(t => !t.completed).length;
    const completedCount = tasks.filter(t => t.completed).length;

    const filterButtons = {
        'all': allCount,
        'pending': pendingCount,
        'completed': completedCount
    };

    filterBtns.forEach(btn => {
        const filter = btn.dataset.filter;
        btn.textContent = `${btn.textContent.split(' ')[0]} (${filterButtons[filter]})`;
    });
}

// ====================================
// LOCAL STORAGE
// ====================================

function saveTasksToLocalStorage() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function loadTasksFromLocalStorage() {
    const savedTasks = localStorage.getItem('tasks');
    if (savedTasks) {
        try {
            tasks = JSON.parse(savedTasks);
        } catch (e) {
            console.error('Erro ao carregar tarefas:', e);
            tasks = [];
        }
    }
}

// ====================================
// UTILITÁRIOS
// ====================================

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showNotification(message, type = 'info') {
    // Criação simples de notificação (console + opcional: toast)
    console.log(`[${type.toUpperCase()}] ${message}`);
    
    // Opcional: Implementar toast visual
    // const toast = document.createElement('div');
    // toast.textContent = message;
    // toast.className = `toast toast-${type}`;
    // document.body.appendChild(toast);
    // setTimeout(() => toast.remove(), 3000);
}

// ====================================
// INICIAR APLICAÇÃO
// ====================================

document.addEventListener('DOMContentLoaded', init);
