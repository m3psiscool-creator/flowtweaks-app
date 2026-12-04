import { app, BrowserWindow, dialog, Notification, shell } from 'electron'
// electron-updater is CommonJS — under Node's ESM loader (this app is "type": "module") a named
// import silently fails at runtime with "Named export 'autoUpdater' not found" even though
// TypeScript's typecheck doesn't catch it, since ESM can't statically know a CJS module's named
// exports. Import the default and destructure instead.
import pkg from 'electron-updater'
const { autoUpdater } = pkg

const MIN_VERSION_URL = 'https://flowtweaks-backend.onrender.com/api/app/min-version'
const RELEASES_URL = 'https://github.com/m3psiscool-creator/flowtweaks-app/releases/latest'
// How long the "restarting to update" notice shows before an ordinary update installs itself.
const RESTART_DELAY_MS = 15_000
const MIN_VERSION_RECHECK_MS = 60 * 60 * 1000

// Tweak apply/disable runs in flight. An automatic restart must never land in the middle of one,
// since a half-applied session is exactly what the restore point exists to clean up after.
let busyCount = 0
let installWhenIdle = false
// True while this build is older than the server's minimum version. Tweaks stay blocked until the
// update installs, so an old build can't keep running.
let updateRequired = false
let updateReady = false
let requiredDialogOpen = false

export async function trackBusy<T>(work: () => Promise<T>): Promise<T> {
  busyCount++
  try {
    return await work()
  } finally {
    busyCount--
    if (busyCount === 0 && installWhenIdle) installNow()
  }
}

export function isUpdateRequired(): boolean {
  return updateRequired
}

function installNow(): void {
  installWhenIdle = false
  autoUpdater.quitAndInstall(true, true)
}

function installWhenSafe(): void {
  if (busyCount === 0) installNow()
  else installWhenIdle = true
}

function isOlder(current: string, minimum: string): boolean {
  const a = current.split('.').map((n) => parseInt(n, 10) || 0)
  const b = minimum.split('.').map((n) => parseInt(n, 10) || 0)
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0)
    if (diff !== 0) return diff < 0
  }
  return false
}

/**
 * Asks the server for the lowest app version still allowed to run. Fails open: if the server can't
 * be reached, nobody is locked out.
 */
async function checkMinimumVersion(): Promise<void> {
  try {
    const res = await fetch(MIN_VERSION_URL)
    if (!res.ok) return
    const body = (await res.json()) as { min_version?: string }
    if (!body.min_version) return
    const required = isOlder(app.getVersion(), body.min_version)
    if (required === updateRequired) return
    updateRequired = required
    if (!required) return
    autoUpdater.checkForUpdates().catch((err) => console.error('Required update check failed:', err))
    if (updateReady) installNow()
    else showRequiredDialog(body.min_version)
  } catch (err) {
    console.error('Minimum version check failed:', err)
  }
}

function showRequiredDialog(minVersion: string): void {
  if (requiredDialogOpen) return
  requiredDialogOpen = true
  const win = BrowserWindow.getAllWindows()[0]
  dialog
    .showMessageBox(win, {
      type: 'warning',
      buttons: ['Download manually', 'Quit'],
      defaultId: 1,
      cancelId: 1,
      title: 'Update required',
      message: `Flow Tweaks ${minVersion} or newer is required`,
      detail:
        'The new version is downloading now. Flow Tweaks will restart by itself when it is ready. If this takes too long, download it manually.'
    })
    .then(({ response }) => {
      requiredDialogOpen = false
      if (response === 0) void shell.openExternal(RELEASES_URL)
      app.quit()
    })
}

/**
 * Checks GitHub Releases (per package.json's build.publish config) once per launch, downloads
 * silently in the background, then installs and restarts by itself: no prompt, no Later button.
 * Ordinary updates show a short notice first and wait for any running tweak session to finish. A
 * build older than the server's minimum version is blocked until it has updated.
 */
export function initAutoUpdater(): void {
  // Dev/unpacked runs have no app-update.yml (electron-builder only writes it into a packaged
  // build) — checking there would just throw, so skip entirely outside a real install.
  if (!app.isPackaged) return

  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('update-downloaded', (info) => {
    updateReady = true
    if (updateRequired) {
      installWhenSafe()
      return
    }
    if (Notification.isSupported()) {
      new Notification({
        title: 'Updating Flow Tweaks',
        body: `Version ${info.version} is ready. Restarting in ${RESTART_DELAY_MS / 1000} seconds.`,
        silent: true
      }).show()
    }
    setTimeout(installWhenSafe, RESTART_DELAY_MS)
  })

  autoUpdater.on('error', (err) => {
    // Never fatal — a failed update check shouldn't block using the app.
    console.error('Auto-update check failed:', err)
  })

  void checkMinimumVersion()
  setInterval(() => void checkMinimumVersion(), MIN_VERSION_RECHECK_MS)

  autoUpdater.checkForUpdates().catch((err) => {
    console.error('Auto-update check failed:', err)
  })
}
