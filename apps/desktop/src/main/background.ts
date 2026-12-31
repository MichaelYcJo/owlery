// The switch under which the app starts in the background, for a start that
// a test or an agent makes on a machine a person is working at, and what the
// main process decides from it. It imports nothing of Electron, so the cases
// read it without the app.

/**
 * True where the app starts in the background: `OWLERY_BACKGROUND` is `1` in
 * the environment. The app then takes neither the system's focus nor, on
 * macOS, a place in the Dock, and its window opens without the keyboard and
 * past every display, where the person's pointer does not reach it and no
 * screen shows it (`windowPlace`, `showInBackground`). Its page raises no
 * notification of the system's, and keeps each one it would have raised
 * (src/renderer/notifier.ts). It asks
 * macOS for no permission to notify, and gives the daemon it starts no
 * program of its own that would show one (./notice-process). Absent, empty or
 * any other value, the app starts as it ships.
 */
export function startsInBackground(env: NodeJS.ProcessEnv): boolean {
  return env.OWLERY_BACKGROUND === "1";
}

/** A rectangle in the points of the screen, whose origin is the top left corner of the main display. */
interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** How far past the displays the window of a start in the background stands, in points. One would do. The rest keeps what a system draws around a window off the displays too. */
const PAST = 100;

/**
 * Where the top left corner of the window of a start in the background
 * stands: right of the display that reaches furthest right, and below the one
 * that reaches furthest down. A window grows to the right and down from that
 * corner, so no display shows a part of it at any size, however the displays
 * stand to each other. Past them in both directions, it also stays clear of
 * most displays that come later, which stand beside the others and not off
 * their corner. Where the system names no display, the main one's origin
 * stands for them all.
 */
function pastDisplays(displays: readonly Area[]): { x: number; y: number } {
  const past = (edges: number[]): number => Math.max(0, ...edges) + PAST;
  return { x: past(displays.map(({ x, width }) => x + width)), y: past(displays.map(({ y, height }) => y + height)) };
}

/**
 * What a start in the background asks of its window beside what every start
 * asks: a place past every display, and no frame, since macOS may move a
 * window with a title bar back onto a display. A person's start asks for
 * nothing here, so the system places its window as it places any app's.
 */
export function windowPlace(displays: readonly Area[], background: boolean): { frame?: false; x?: number; y?: number } {
  return background ? { frame: false, ...pastDisplays(displays) } : {};
}

/**
 * Puts the window of a start in the background past the displays as they
 * stand now, where it does not stand there. The main process calls it where a
 * display is added, removed or changed, and where the window moved, since the
 * system moves windows itself where the displays change. The window of a
 * person's start stays where it is.
 */
export function standPastDisplays(win: { getPosition(): number[]; setPosition(x: number, y: number): void }, displays: readonly Area[], background: boolean): void {
  if (!background) return;
  const { x, y } = pastDisplays(displays);
  const [atX, atY] = win.getPosition();
  if (atX !== x || atY !== y) win.setPosition(x, y);
}

/**
 * Shows the window of an app started in the background, at the place past
 * every display that `windowPlace` gave it, without the keyboard. What keeps
 * the pointer of the person at the machine from it is that place alone: a
 * window under the pointer gets its moves even where it lets them through, as
 * where it comes under a pointer at rest, and a case that rests its own
 * pointer, which the debugging port moves, then fails by where the person's
 * mouse stands (#2060). In the moment between a change of the displays and
 * the window's next place (`standPastDisplays`) a display can still show a
 * part of it. For that moment it lets the system's pointer through, so no
 * click of the person's lands in it (#117), and is fully transparent, so
 * nothing of it is drawn over their windows (#148). The system counts a
 * window past the displays as unseen, as it counts every window while the
 * displays sleep, and the page of such a window is hidden and draws no frame.
 * So the window of a start in the background turns background throttling off
 * before its page's first load and at each load (main.ts). Its page is then
 * visible and draws its frames, and the debugging port's input, its reads and
 * its captures of the page reach it as on a display (#164).
 */
export function showInBackground(win: { setIgnoreMouseEvents(ignore: boolean): void; setOpacity(opacity: number): void; showInactive(): void }): void {
  win.setIgnoreMouseEvents(true);
  win.setOpacity(0);
  win.showInactive();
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
