// ===========================================
// FUNCIONES DE RECORDATORIOS
// ===========================================

// Editar recordatorio
function editReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;
    
    // Llenar formulario
    document.getElementById('title').value = reminder.title;
    document.getElementById('description').value = reminder.description || '';
    document.getElementById('category').value = reminder.category;
    document.getElementById('priority').value = reminder.priority;
    
    // Formatear fecha si existe
    if (reminder.dueDate) {
        const date = new Date(reminder.dueDate);
        const formatted = `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
        document.getElementById('dueDate').value = formatted;
    }
    
    // Actualizar estado de edición
    editingId = id;
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar';
    submitBtn.className = 'btn btn-primary';
    document.querySelector('.sidebar-header h2').textContent = 'Editar Recordatorio';
    cancelBtn.classList.add('show');
    
    // Mostrar sidebar si está oculta
    if (sidebar.classList.contains('collapsed')) {
        toggleSidebar();
    }
    
    // Scroll al inicio del formulario
    sidebar.scrollTop = 0;
}

// Mostrar modal de eliminación
function showDeleteModal(id) {
    const reminder = reminders.find(r => r.id === id);
    if (!reminder) return;
    
    reminderToDelete = id;
    modalReminderTitle.textContent = `"${reminder.title}"`;
    deleteModal.classList.add('show');
}

// Cerrar modal de eliminación
function closeDeleteModal() {
    deleteModal.classList.remove('show');
    reminderToDelete = null;
}

// Confirmar eliminación
async function confirmDelete() {
    if (!reminderToDelete) return;
    
    try {
        const success = await window.electronAPI.deleteReminder(reminderToDelete);
        if (success) {
            reminders = reminders.filter(r => r.id !== reminderToDelete);
            showNotification('Recordatorio eliminado correctamente', 'success');
            updateStats();
            renderReminders();
        } else {
            showNotification('Error al eliminar recordatorio', 'error');
        }
    } catch (error) {
        showNotification('Error al eliminar recordatorio', 'error');
    }
    
    closeDeleteModal();
}

// Alternar estado completado
async function toggleReminder(id) {
    try {
        const updated = await window.electronAPI.toggleReminder(id);
        if (updated) {
            const index = reminders.findIndex(r => r.id === id);
            if (index !== -1) {
                reminders[index] = updated;
            }
            updateStats();
            renderReminders();
        }
    } catch (error) {
        showNotification('Error al actualizar recordatorio', 'error');
    }
}

// ===========================================
// RENDERIZADO DE RECORDATORIOS
// ===========================================

// Renderizar lista de recordatorios
function renderReminders() {
    const filtered = getFilteredReminders();
    
    if (filtered.length === 0) {
        remindersList.style.display = 'none';
        emptyState.style.display = 'block';

        // Actualizar mensaje según contexto
        const hasSearch = searchInput && searchInput.value.trim();
        const hasFilters = document.getElementById('filterCategory')?.value || 
                          document.getElementById('filterStatus')?.value;
        
        if (hasSearch || hasFilters) {
            emptyState.querySelector('h3').textContent = 'No se encontraron resultados';
            emptyState.querySelector('p').textContent = 'Intenta con otros filtros o búsqueda';
        } else {
            emptyState.querySelector('h3').textContent = 'No hay recordatorios';
            emptyState.querySelector('p').textContent = 'Comienza creando tu primer recordatorio';
        }
        
        return;
    }
    
    remindersList.style.display = 'grid';
    emptyState.style.display = 'none';
    
    remindersList.innerHTML = filtered.map(reminder => createReminderCard(reminder)).join('');
    updateStats();
}

// Crear tarjeta de recordatorio
function createReminderCard(reminder) {
    const dueDate = reminder.dueDate ? new Date(reminder.dueDate) : null;
    const now = new Date();
    let dueDateClass = '';
    let dueDateText = '';
    
    if (dueDate) {
        const timeDiff = dueDate - now;
        const daysDiff = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
        
        if (timeDiff < 0) {
            dueDateClass = 'overdue';
            dueDateText = 'Vencido';
        } else if (daysDiff === 0) {
            dueDateClass = 'due-today';
            dueDateText = 'Hoy';
        } else if (daysDiff === 1) {
            dueDateClass = 'due-tomorrow';
            dueDateText = 'Mañana';
        } else if (daysDiff <= 7) {
            dueDateClass = 'due-soon';
            dueDateText = `En ${daysDiff} días`;
        } else {
            dueDateText = dueDate.toLocaleDateString('es-ES', {
                day: 'numeric',
                month: 'short',
                year: dueDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
            });
        }
    }
    
    const categoryIcons = {
        'personal': 'fas fa-user',
        'trabajo': 'fas fa-briefcase',
        'estudio': 'fas fa-graduation-cap',
        'salud': 'fas fa-heart',
        'otro': 'fas fa-tag'
    };
    
    const priorityColors = {
        'alta': 'priority-high',
        'media': 'priority-medium',
        'baja': 'priority-low'
    };
    
    return `
        <div class="reminder-item ${reminder.completed ? 'completed' : ''} ${priorityColors[reminder.priority]}" data-id="${reminder.id}">
            <div class="reminder-header">
                <div class="reminder-checkbox">
                    <input type="checkbox" id="check-${reminder.id}" ${reminder.completed ? 'checked' : ''} onchange="toggleReminder('${reminder.id}')">
                    <label for="check-${reminder.id}">
                        <i class="fas fa-check"></i>
                    </label>
                </div>
                <div class="reminder-actions">
                    <button class="btn-icon" onclick="editReminder('${reminder.id}')" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon" onclick="showDeleteModal('${reminder.id}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="reminder-body">
                <h3 class="reminder-title">${escapeHtml(reminder.title)}</h3>
                ${reminder.description ? `<p class="reminder-description">${escapeHtml(reminder.description)}</p>` : ''}
                <div class="reminder-meta">
                    <span class="reminder-category">
                        <i class="${categoryIcons[reminder.category]}"></i>
                        ${reminder.category}
                    </span>
                    <span class="reminder-priority">
                        <i class="fas fa-flag"></i>
                        ${reminder.priority}
                    </span>
                    ${dueDate ? `<span class="reminder-due ${dueDateClass}">
                        <i class="fas fa-calendar"></i>
                        ${dueDateText}
                    </span>` : ''}
                </div>
            </div>
        </div>
    `;
}

// Obtener recordatorios filtrados
function getFilteredReminders() {
    return reminders;
}

// Actualizar estadísticas
function updateStats() {
    const total = reminders.length;
    const completed = reminders.filter(r => r.completed).length;
    const pending = total - completed;
    
    document.getElementById('totalReminders').textContent = total;
    document.getElementById('pendingReminders').textContent = pending;
    document.getElementById('completedReminders').textContent = completed;
}

// Escapar HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Mostrar notificación
function showNotification(message, type = 'info') {
    console.log(`[${type.toUpperCase()}] ${message}`);
}


// ===========================================
// BÚSQUEDA Y FILTROS
// ===========================================

// Manejar búsqueda
function handleSearch() {
    const searchTerm = searchInput.value.trim();
    
    if (searchTerm) {
        clearSearchBtn.style.display = 'block';
    } else {
        clearSearchBtn.style.display = 'none';
    }
    
    renderReminders();
}

// Limpiar búsqueda
function clearSearch() {
    searchInput.value = '';
    clearSearchBtn.style.display = 'none';
    renderReminders();
}

// Limpiar todos los filtros
function clearAllFilters() {
    // Limpiar búsqueda
    if (searchInput) {
        searchInput.value = '';
        if (clearSearchBtn) {
            clearSearchBtn.style.display = 'none';
        }
    }
    
    // Restablecer filtros
    const filterCategory = document.getElementById('filterCategory');
    const filterStatus = document.getElementById('filterStatus');
    const sortBy = document.getElementById('sortBy');
    
    if (filterCategory) filterCategory.value = '';
    if (filterStatus) filterStatus.value = '';
    if (sortBy) sortBy.value = 'newest';
    
    renderReminders();
    showNotification('Filtros limpiados', 'info');
}

// Obtener recordatorios filtrados (actualizar esta función)
function getFilteredReminders() {
    const categoryFilter = document.getElementById('filterCategory')?.value || '';
    const statusFilter = document.getElementById('filterStatus')?.value || '';
    const sortBy = document.getElementById('sortBy')?.value || 'newest';
    const searchTerm = searchInput?.value.toLowerCase().trim() || '';
    
    // Aplicar filtros
    let filtered = reminders.filter(reminder => {
        // Filtro por categoría
        const categoryMatch = !categoryFilter || reminder.category === categoryFilter;
        
        // Filtro por estado
        let statusMatch = true;
        if (statusFilter === 'pending') {
            statusMatch = !reminder.completed;
        } else if (statusFilter === 'completed') {
            statusMatch = reminder.completed;
        }
        
        // Filtro por búsqueda
        const searchMatch = !searchTerm || 
            reminder.title.toLowerCase().includes(searchTerm) ||
            (reminder.description && reminder.description.toLowerCase().includes(searchTerm)) ||
            reminder.category.toLowerCase().includes(searchTerm);
        
        return categoryMatch && statusMatch && searchMatch;
    });
    
    // Aplicar ordenamiento
    filtered.sort((a, b) => {
        switch(sortBy) {
            case 'oldest':
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'priority':
                const priorityOrder = { 'alta': 3, 'media': 2, 'baja': 1 };
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            case 'dueDate':
                if (!a.dueDate && !b.dueDate) return 0;
                if (!a.dueDate) return 1;
                if (!b.dueDate) return -1;
                return new Date(a.dueDate) - new Date(b.dueDate);
            case 'newest':
            default:
                return new Date(b.createdAt) - new Date(a.createdAt);
        }
    });
    
    return filtered;
}