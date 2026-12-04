// Brightboard for Windows (Microsoft Store). Loads the same app as the phone versions,
// bundled offline, with the store config (bought through the Store, so no paywall).
const { app, BrowserWindow, shell, Menu } = require("electron");
const path = require("node:path");

if (!app.requestSingleInstanceLock()) app.quit();

function createWindow() {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    minWidth: 360,
    minHeight: 500,
    backgroundColor: "#f6f3ec",
    title: "Brightboard",
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false
    }
  });
  Menu.setApplicationMenu(null);

  // Links that leave the app open in the person's browser, never inside Brightboard.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (e, url) => {
    if (!url.startsWith("file:")) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });

  win.loadFile(path.join(__dirname, "www", "index.html"), { hash: "talk" });
}

app.on("second-instance", () => {
  const [w] = BrowserWindow.getAllWindows();
  if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
});
app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
