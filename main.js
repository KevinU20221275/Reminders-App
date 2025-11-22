const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs').promises;

let mainWindow;
const DATA_FILE = path.join(__dirname, 'renderer', 'data', 'reminders.json');
const PREFERENCES_FILE = path.join(__dirname, 'preferences.json');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    minWidth: 1200,
    minHeight: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false
  });

  mainWindow.loadFile('renderer/views/index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });
}

// Cargar recordatorios desde archivo JSON
async function loadReminders() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      // Si el archivo no existe, devolver lista vacía
      return [];
    }
    console.error('Error cargando recordatorios:', error);
    return [];
  }
}


// Guardar recordatorios en archivo JSON
async function saveReminders(reminders) {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(reminders, null, 2));
    return true;
  } catch (error) {
    console.error('Error guardando recordatorios:', error);
    return false;
  }
}

// IPC Handlers para recordatorios
ipcMain.handle('get-reminders', async () => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
});

// IPC Handlers para recordatorios
ipcMain.handle('save-reminder', async (event, reminder) => {
  const reminders = await loadReminders();
  reminder.id = Date.now().toString();
  reminder.createdAt = new Date().toISOString();
  reminder.completed = false;
  reminders.push(reminder);
  const success = await saveReminders(reminders);
  return success ? reminder : null;
});


ipcMain.handle('update-reminder', async (event, updatedReminder) => {
  const reminders = await loadReminders();
  const index = reminders.findIndex(r => r.id === updatedReminder.id);
  if (index !== -1) {
    reminders[index] = { ...reminders[index], ...updatedReminder };
    const success = await saveReminders(reminders);
    return success ? reminders[index] : null;
  }
  return null;
});

ipcMain.handle('delete-reminder', async (event, id) => {
  const reminders = await loadReminders();
  const filtered = reminders.filter(r => r.id !== id);
  return await saveReminders(filtered);
});

ipcMain.handle('toggle-reminder', async (event, id) => {
  const reminders = await loadReminders();
  const index = reminders.findIndex(r => r.id === id);
  if (index !== -1) {
    reminders[index].completed = !reminders[index].completed;
    const success = await saveReminders(reminders);
    return success ? reminders[index] : null;
  }
  return null;
});

// IPC Handlers para preferencias
ipcMain.handle('get-preference', async (event, key) => {
  try {
    const data = await fs.readFile(PREFERENCES_FILE, 'utf-8');
    const preferences = JSON.parse(data);
    return preferences[key];
  } catch (error) {
    return null;
  }
});

ipcMain.handle('set-preference', async (event, key, value) => {
  try {
    let preferences = {};
    try {
      const data = await fs.readFile(PREFERENCES_FILE, 'utf-8');
      preferences = JSON.parse(data);
    } catch (error) {}
    
    preferences[key] = value;
    await fs.writeFile(PREFERENCES_FILE, JSON.stringify(preferences, null, 2));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});