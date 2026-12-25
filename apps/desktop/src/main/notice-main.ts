// The script of the process that shows notices for a moment, built as
// `notices.js` beside `main.js`, which loads it before it does anything else in
// such a start. Its course is `notice-process.ts`'s, and this module hands it
// Electron.
import { app, Notification } from "electron";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { startsInBackground } from "./background";
import { showNotices } from "./notice-process";

// Set before the app is ready, so the process takes no place in the Dock and no focus.
if (process.platform === "darwin") app.setActivationPolicy("accessory");

/** Opens the packaged app as a process of its own: `open` alone would hand the open to this one again. A person opens no app of a checkout by its bundle, so there it opens none. */
function openApp(): void {
  if (!app.isPackaged) return;
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("OWLERY_")));
  // The running app's bundle stands three folders above its binary.
  spawn("/usr/bin/open", ["-n", join(process.execPath, "..", "..", "..")], { detached: true, stdio: "ignore", env })
    .on("error", () => undefined)
    .unref();
}

process.stdout.on("error", () => undefined);
void showNotices(process.stdin, {
  background: startsInBackground(process.env),
  ready: () => app.whenReady(),
  make: (notice) => new Notification(notice),
  onOpen: (heard) => app.on("activate", heard),
  openApp,
  say: (text) => new Promise((resolve) => process.stdout.write(text, () => resolve())),
  end: () => process.kill(process.pid, "SIGKILL"),
});
