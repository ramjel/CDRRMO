const { app, BrowserWindow } = require("electron");
const isDev = require("electron-is-dev"); // detects dev mode

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  const url = isDev
    ? "http://localhost:3000" // dev server
    : `file://${__dirname}/out/index.html`; // prod build

  mainWindow.loadURL(url);

  if (isDev) mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
