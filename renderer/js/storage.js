// Cargar preferencias
async function loadPreferences() {
    try {
        currentTheme = await window.electronAPI.getPreference(THEME_KEY) || 'light';
        const sidebarPref = await window.electronAPI.getPreference(SIDEBAR_KEY);
        sidebarCollapsed = sidebarPref === true || sidebarPref === 'true';
    } catch (error) {
        currentTheme = 'light';
        sidebarCollapsed = false;
    }
}

// Guardar preferencia
async function savePreference(key, value) {
    try {
        await window.electronAPI.setPreference(key, value);
    } catch (error) {
        console.error('Error guardando preferencia:', error);
    }
}

// Cargar recordatorios
async function loadReminders() {
    try {
        reminders = await window.electronAPI.getReminders();
        renderReminders();
    } catch (error) {
        console.error('Error al cargar recordatorios:', error);
        reminders = [];
    }
}

// Guardar recordatorios
async function saveReminders() {
    try {
        const result = await window.electronAPI.saveReminders(reminders);
        return result.success;
    } catch (error) {
        console.error('Error al guardar recordatorios:', error);
        return false;
    }
}


// Función temporal de renderizado (se mejorará en Parte 3)
function renderReminders() {
    const container = document.getElementById('remindersList');
    if (!container) return;
    
    if (reminders.length === 0) {
        container.innerHTML = '<p>No hay recordatorios todavía.</p>';
    } else {
        container.innerHTML = `<p>Tienes ${reminders.length} recordatorio(s)</p>`;
    }
}