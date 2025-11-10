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

// IPC Handlers para recordatorios
ipcMain.handle('get-reminders', async () => {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
});

ipcMain.handle('save-reminders', async (event, reminders) => {
  try {
    await fs.writeFile(DATA_FILE, JSON.stringify(reminders, null, 2));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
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