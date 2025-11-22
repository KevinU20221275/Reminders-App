// Inicializar elementos del DOM
function initDOMElements() {
    // Formulario y controles
    reminderForm = document.getElementById('reminderForm');
    submitBtn = document.getElementById('submitBtn');
    cancelBtn = document.getElementById('cancelBtn');
    
    // Sidebar
    sidebar = document.getElementById('sidebar');
    
    // Lista y estados
    remindersList = document.getElementById('remindersList');
    emptyState = document.getElementById('emptyState');
    
    // Búsqueda
    searchInput = document.getElementById('searchInput');
    clearSearchBtn = document.getElementById('clearSearch');
    
    // Tema
    darkModeToggle = document.getElementById('darkModeToggle');
    
    // Modal
    deleteModal = document.getElementById('deleteModal');
    confirmDeleteBtn = document.getElementById('confirmDelete');
    cancelDeleteBtn = document.getElementById('cancelDelete');
    modalClose = document.getElementById('modalClose');
    modalReminderTitle = document.getElementById('modalReminderTitle');
}

// Inicializar aplicación
async function initApp() {
    console.log('Iniciando aplicación...');
    
    // Inicializar elementos DOM
    initDOMElements();
    
    // Cargar preferencias
    await loadPreferences();
    
    // Aplicar tema
    applyTheme();
    
    // Cargar recordatorios
    await loadReminders();
    
    // Configurar event listeners
    setupEventListeners();

    renderReminders();
    
    console.log('Aplicación iniciada correctamente');
}

// Aplicar tema
function applyTheme() {
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.querySelector('i').className = 'fas fa-sun';
        }
    } else {
        document.body.classList.remove('dark-mode');
        if (darkModeToggle) {
            darkModeToggle.querySelector('i').className = 'fas fa-moon';
        }
    }
}

// Configurar event listeners básicos
function setupEventListeners() {
    // Formulario
    if (reminderForm) {
        reminderForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Tema
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', toggleTheme);
    }
    
    // Modal
    if (confirmDeleteBtn) {
        confirmDeleteBtn.addEventListener('click', confirmDelete);
    }
    if (cancelDeleteBtn) {
        cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    }
    if (modalClose) {
        modalClose.addEventListener('click', closeDeleteModal);
    }
    
    // Cancelar edición
    if (cancelBtn) {
        cancelBtn.addEventListener('click', resetForm);
    }
}

// Función para cancelar edición
function cancelEdit() {
    editingId = null;
    reminderForm.reset();
    submitBtn.innerHTML = '<i class="fas fa-plus"></i> Agregar';
    submitBtn.className = 'btn btn-primary';
    cancelBtn.classList.remove('show');
    document.querySelector('.sidebar-header h2').textContent = 'Nuevo Recordatorio';
}

// Alternar tema
async function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    applyTheme();
    await savePreference(THEME_KEY, currentTheme);
}

// Cerrar modal
function closeDeleteModal() {
    if (deleteModal) {
        deleteModal.classList.remove('show');
    }
    reminderToDelete = null;
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', initApp);