import { app, BrowserWindow, dialog } from 'electron'
// electron-updater is CommonJS — under Node's ESM loader (this app is "type": "module") a named
// import silently fails at runtime with "Named export 'autoUpdater' not found" even though
// TypeScript's typecheck doesn't catch it, since ESM can't statically know a CJS module's named
// exports. Import the default and destructure instead.
import pkg from 'electron-updater'
const { autoUpdater } = pkg

// Tweak apply/disable runs in flight. An automatic restart must never land in the middle of one,
// since a half-applied session is exactly what the restore point exists to clean up after.
let busyCount = 0
let installWhenIdle = false

export async function trackBusy<T>(work: () => Promise<T>): Promise<T> {
  busyCount++
  try {
    return await work()
  } finally {
    busyCount--
    if (busyCount === 0 && installWhenIdle) installNow()
  }
}

function installNow(): void {
  installWhenIdle = false
  autoUpdater.quitAndInstall()
}

/**
 * Checks GitHub Releases (per package.json's build.publish config) once per launch, downloads
 * silently in the background, then restarts the app to install it automatically (after a short
 * notice, and never while tweaks are being applied). Matches CLAUDE.md's "resident piece"
 * philosophy: nothing runs unless the app itself is open.
 */
export function initAutoUpdater(): void {
  // Dev/unpacked runs have no app-update.yml (electron-builder only writes it into a packaged
  // build) — checking there would just throw, so skip entirely outside a real install.
  if (!app.isPackaged) return

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('update-downloaded', (info) => {
    const win = BrowserWindow.getAllWindows()[0]
    // One button, no "Later": the update installs as soon as this is acknowledged. If a tweak
    // session is running, the restart waits until it finishes.
    dialog
      .showMessageBox(win, {
        type: 'info',
        buttons: ['Restart and Update'],
        defaultId: 0,
        title: 'Updating Flow Tweaks',
        message: `Flow Tweaks ${info.version} is ready`,
        detail: 'The app will restart now to finish updating.'
      })
      .then(() => {
        if (busyCount === 0) installNow()
        else installWhenIdle = true
      })
  })

  autoUpdater.on('error', (err) => {
    // Never fatal — a failed update check shouldn't block using the app.
    console.error('Auto-update check failed:', err)
  })

  autoUpdater.checkForUpdates().catch((err) => {
    console.error('Auto-update check failed:', err)
  })
}
