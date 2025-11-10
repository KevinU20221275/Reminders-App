// Manejar envío del formulario
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const category = document.getElementById('category').value;
    const priority = document.getElementById('priority').value;
    let dueDate = document.getElementById('dueDate').value;
    
    // Convertir fecha si existe
    if (dueDate) {
        try {
            const [datePart, timePart] = dueDate.split(' ');
            const [day, month, year] = datePart.split('/');
            const [hour, minute] = timePart.split(':');
            const dateObject = new Date(year, month - 1, day, hour, minute);
            dueDate = dateObject.toISOString();
        } catch (error) {
            dueDate = null;
        }
    }
    
    const reminderData = {
        title,
        description,
        category,
        priority,
        dueDate
    };
    
    if (!title) {
        showNotification('El título es obligatorio', 'error');
        return;
    }
    
    try {
        if (editingId) {
            // Actualizar
            reminderData.id = editingId;
            const updated = await window.electronAPI.updateReminder(reminderData);
            if (updated) {
                const index = reminders.findIndex(r => r.id === editingId);
                if (index !== -1) {
                    reminders[index] = updated;
                }
                showNotification('Recordatorio actualizado', 'success');
                resetForm();
            }
        } else {
            // Crear
            const newReminder = await window.electronAPI.saveReminder(reminderData);
            if (newReminder) {
                reminders.push(newReminder);
                showNotification('Recordatorio creado', 'success');
                resetForm();
            }
        }
        
        updateStats();
        renderReminders();
    } catch (error) {
        showNotification('Error al guardar', 'error');
    }
}

// Resetear formulario
function resetForm() {
    reminderForm.reset();
    editingId = null;
    submitBtn.innerHTML = '<i class="fas fa-plus"></i> Agregar';
    submitBtn.className = 'btn btn-primary';
    cancelBtn.classList.remove('show');
    document.querySelector('.sidebar-header h2').textContent = 'Nuevo Recordatorio';
}