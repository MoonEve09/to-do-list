const form = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const input = document.getElementById('task');
const emptyState = document.getElementById('emptyState');

// Compteurs
const totalCounter = document.getElementById('totalCounter');
const doneCounter = document.getElementById('doneCounter');
const todoCounter = document.getElementById('todoCounter');

function saveData() {
    const tasks = [];
    const items = taskList.querySelectorAll('li:not(.empty-state)');
    
    items.forEach(item => {
        const text = item.querySelector('.task-content')?.textContent || '';
        const checkbox = item.querySelector('input[type="checkbox"]');
        const completed = checkbox ? checkbox.checked : false;
        
        tasks.push({
            text: text,
            completed: completed
        });
    });
    
    localStorage.setItem('savedTasks', JSON.stringify(tasks));
}

function loadData() {
    const saved = localStorage.getItem('savedTasks');
    if (!saved) return;
    
    const tasks = JSON.parse(saved);
    
    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        
        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="updateCounters()">
            <span class="task-content">${task.text.replace(/\n/g, '<br>')}</span>
            <div class="task-actions">
                <button class="btn-edit" onclick="editTask(this)">Edit</button>
                <button class="btn-delete" onclick="deleteTask(this)">Delete</button>
            </div>
        `;
        
        taskList.appendChild(li);
    });
    
    updateCounters();
}

// Fonction pour ajuster automatiquement la hauteur du textarea
function autoResize(textarea) {
    textarea.style.height = 'auto'; // Réinitialise la hauteur
    textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px'; // Limite à 100px max
}

function updateCounters() {
    const tasks = taskList.querySelectorAll('li:not(.empty-state)');
    const total = tasks.length;
    
    let done = 0;
    tasks.forEach(task => {
        const checkbox = task.querySelector('input[type="checkbox"]');
        if (checkbox && checkbox.checked) {
            done++;
            task.classList.add('completed');
        } else {
            task.classList.remove('completed');
        }
    });
    
    totalCounter.textContent = total;
    doneCounter.textContent = done;
    todoCounter.textContent = total - done;
    
    // Afficher/masquer l'état vide
    if (total === 0 && emptyState) {
        emptyState.style.display = 'block';
    } else if (emptyState) {
        emptyState.style.display = 'none';
    }
}

function addTask() {
    const taskText = input.value.trim();
    if (taskText === "") {
        return;
    }
    
    const li = document.createElement('li');
    li.className = 'task-item';
    
    li.innerHTML = `
        <input type="checkbox" onchange="updateCounters()">
        <span class="task-content">${taskText.replace(/\n/g, '<br>')}</span>
        <div class="task-actions">
            <button class="btn-edit" onclick="editTask(this)">Edit</button>
            <button class="btn-delete" onclick="deleteTask(this)">Delete</button>
        </div>
    `;
    
    // Ajouter au début de la liste
    if (emptyState && emptyState.style.display !== 'none') {
        taskList.insertBefore(li, emptyState);
    } else {
        taskList.appendChild(li);
    }
    
    input.value = '';
    input.style.height = 'auto'; // Réinitialise la hauteur
    input.focus();
    updateCounters();
    saveData(); // AJOUTE CET APPEL
}

function editTask(button) {
    const li = button.parentElement.parentElement;
    const span = li.querySelector('.task-content');
    const text = span.innerHTML.replace(/<br>/g, '\n'); // Convertit les <br> en sauts de ligne
    const checkbox = li.querySelector('input[type="checkbox"]');
    const isChecked = checkbox.checked;
    
    li.innerHTML = `
        <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="updateCounters()">
        <textarea class="edit-input" oninput="autoResize(this)">${text}</textarea>
        <div class="task-actions">
            <button class="btn-save" onclick="saveTask(this)">Save</button>
            <button class="btn-cancel" onclick="cancelEdit(this, \`${text.replace(/`/g, '\\`')}\`, ${isChecked})">Cancel</button>
        </div>
    `;
    
    const editInput = li.querySelector('.edit-input');
    editInput.focus();
    autoResize(editInput); // Ajuste la hauteur initiale
}

function saveTask(button) {
    const li = button.parentElement.parentElement;
    const textarea = li.querySelector('.edit-input');
    const newText = textarea.value.trim();
    const checkbox = li.querySelector('input[type="checkbox"]');
    const isChecked = checkbox.checked;
    
    if (newText === "") {
        alert("Task cannot be empty!");
        textarea.focus();
        return;
    }
    
    li.innerHTML = `
        <input type="checkbox" ${isChecked ? 'checked' : ''} onchange="updateCounters()">
        <span class="task-content">${newText.replace(/\n/g, '<br>')}</span>
        <div class="task-actions">
            <button class="btn-edit" onclick="editTask(this)">Edit</button>
            <button class="btn-delete" onclick="deleteTask(this)">Delete</button>
        </div>
    `;
    
    updateCounters();
    saveData(); 
}

function cancelEdit(button, oldText, wasChecked) {
    const li = button.parentElement.parentElement;
    
    li.innerHTML = `
        <input type="checkbox" ${wasChecked ? 'checked' : ''} onchange="updateCounters()">
        <span class="task-content">${oldText.replace(/\n/g, '<br>')}</span>
        <div class="task-actions">
            <button class="btn-edit" onclick="editTask(this)">Edit</button>
            <button class="btn-delete" onclick="deleteTask(this)">Delete</button>
        </div>
    `;
    
    updateCounters();
    saveData(); 
}

function deleteTask(button) {
    const li = button.parentElement.parentElement;
    li.style.opacity = '0';
    li.style.transform = 'translateX(20px)';
    
    setTimeout(() => {
        li.remove();
        updateCounters();
        saveData(); 
    }, 300);
}

function deleteAllTasks() {
    const tasks = taskList.querySelectorAll('li:not(.empty-state)');
    if (tasks.length === 0) {
        alert("No tasks to delete!");
        return;
    }
    
    if (confirm("Are you sure you want to delete all tasks?")) {
        tasks.forEach(task => {
            task.style.opacity = '0';
            task.style.transform = 'translateX(20px)';
            setTimeout(() => task.remove(), 300);
        });
        
        setTimeout(() => {
            updateCounters();
            saveData(); 
        }, 350);
    }
}

input.addEventListener('keydown', function(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        addTask();
    }
});

form.addEventListener('submit', function(event) {
    event.preventDefault();
    addTask();
});

updateCounters();

window.addEventListener('load', function() {
    input.focus();
    loadData(); 
});