// The switch under which the app starts in the background, for a start that
// a test or an agent makes on a machine a person is working at, and what the
// main process decides from it. It imports nothing of Electron, so the cases
// read it without the app.

/**
 * True where the app starts in the background: `OWLERY_BACKGROUND` is `1` in
 * the environment. The app then takes neither the system's focus nor, on
 * macOS, a place in the Dock, and its window opens without the keyboard,
 * lets the system's pointer through and draws nothing on the screen
 * (`showInBackground`). It sets what is to keep its page drawing while the
 * displays are off, a closed lid among them (`appendDrawingSwitches`,
 * `blockSuspension`). Its page raises no notification of the system's, and keeps each one it would
 * have raised (src/renderer/notifier.ts). Absent, empty or any other value,
 * the app starts as it ships.
 */
export function startsInBackground(env: NodeJS.ProcessEnv): boolean {
  return env.OWLERY_BACKGROUND === "1";
}

/**
 * Shows the window of an app started in the background: it lets the
 * system's pointer through to what is under it, turns fully transparent, and
 * then shows below the window in front, without the keyboard. The system
 * routes the pointer of the person at the machine to the windows under this
 * one, so none of their clicks lands in it. Their pointer passing over the
 * window then moves no pointer in the page either, and a case's pointer,
 * which the debugging port moves, stays where the case put it (#117). At
 * opacity 0 the screen shows nothing of the window, so a test's or an
 * agent's run draws nothing over the windows of the person at the machine
 * (#148). Its page stays visible and draws its frames under the windows over
 * it, where at full opacity it was hidden and drew none (measured for #148),
 * so the debugging port's input, its reads and its captures of the page
 * reach it as before. While the displays are off the system counts every
 * window as unseen, and such a page is hidden. The window of a start in the
 * background turns background throttling off at each load of its page
 * (main.ts, #164), and the app starts with Chromium's switches against
 * backgrounding and timer throttling and held from suspension
 * (`appendDrawingSwitches`, `blockSuspension`), so that the page keeps
 * drawing with the displays off, a closed lid among them (#496).
 */
export function showInBackground(win: { setIgnoreMouseEvents(ignore: boolean): void; setOpacity(opacity: number): void; showInactive(): void }): void {
  win.setIgnoreMouseEvents(true);
  win.setOpacity(0);
  win.showInactive();
}

/**
 * Appends, in a start in the background, Chromium's switches that keep a
 * page drawing while the system counts its window as unseen: no
 * backgrounding of a hidden renderer or of an occluded window's, and no
 * throttling of its timers. With the lid closed macOS turns the display off
 * whatever an assertion asks, and the built-app cases, each a start in the
 * background, timed out then, though its throttling was off (#496). A
 * person's start appends none and draws as the app ships. Called before the app is ready,
 * where Chromium still reads its command line.
 */
export function appendDrawingSwitches(background: boolean, commandLine: { appendSwitch(name: string): void }): void {
  if (!background) return;
  for (const name of ["disable-renderer-backgrounding", "disable-backgrounding-occluded-windows", "disable-background-timer-throttling"]) commandLine.appendSwitch(name);
}

/**
 * Holds a start in the background from suspension by the system (App Nap on
 * macOS) for the app's life: the hold is never stopped, and the system
 * releases a process's assertions when it ends, however it ended. On macOS
 * the hold is an assertion against the system's idle sleep, so the Mac does
 * not idle-sleep while such an app runs, whatever keep-awake choice a person
 * made for the daemon, "Never" among them. A person's start holds nothing.
 */
export function blockSuspension(background: boolean, blocker: { start(type: "prevent-app-suspension"): number }): void {
  if (background) blocker.start("prevent-app-suspension");
}

/**
 * Reads the switch and takes the variable out of `env`, whatever its value,
 * so that the daemon the app starts, and every pane's process that daemon
 * starts, runs without it.
 */
export function takeBackground(env: NodeJS.ProcessEnv): boolean {
  const background = startsInBackground(env);
  delete env.OWLERY_BACKGROUND;
  return background;
}

/**
 * True where the app quits once its last window closes. On macOS the app
 * stays, as a Mac app does, but in the background it has no Dock icon and no
 * menu bar, so with no window nothing would reach it.
 */
export function quitsWithLastWindow(platform: NodeJS.Platform, background: boolean): boolean {
  return platform !== "darwin" || background;
}

/**
 * True where a close of the window hides it and leaves its page loaded: on
 * macOS, in an app that was not started in the background and is not
 * quitting. The page raises the notifications, so a session that begins to
 * wait while the window is closed still notifies, and a click on the Dock
 * icon or on a notification shows the window again. From Quit on, a close
 * closes, so the app ends. An app started in the background has no Dock
 * icon that would bring a hidden window back, and another platform quits
 * with its last window (`quitsWithLastWindow`), so both close the window.
 */
export function closeHides(platform: NodeJS.Platform, background: boolean, quitting: boolean): boolean {
  return platform === "darwin" && !background && !quitting;
}
