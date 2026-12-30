// layer: logic
// The window the main process makes (src/main/main.ts, `createWindow`), read
// from the main process's own code with a stand-in for Electron, for the
// start that no case can make on a machine a person works at: a person's own,
// whose window would come in front of them with the keyboard. A person's
// window is asked for with no place and stays where it stands when the
// displays change, and the same start in the background asks for a place past
// them. The built app's window in the background stands in
// `background-window.test.ts`.
import { mkdtempSync, realpathSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type Area, shows } from "./display-places";
import { removeFolder } from "./remove-folder";
import { until } from "./waits";

/** What the stand-in for Electron keeps for a case, set before the main process's code loads. */
const electron = vi.hoisted(() => ({
  userData: "",
  displays: [] as { x: number; y: number; width: number; height: number }[],
  /** Each listener the main process gave the screen, by its event. */
  heard: new Map<string, () => void>(),
  /** Each window made: its options, where it stands, how often it was moved, and what its page was told of its throttling and its load, in their order. */
  windows: [] as { options: Record<string, unknown>; at: number[]; moves: number; throttled: string[] }[],
}));

vi.mock("electron", () => {
  /** A stand-in for what the case asks nothing of: every property of it is one, and so is what a call of it gives. It is no promise. */
  const anything = (): unknown => new Proxy(() => undefined, { get: (_target, key) => (key === "then" || typeof key === "symbol" ? undefined : anything()), apply: () => anything() });
  const beside = (named: Record<string, unknown>): unknown => new Proxy(named, { get: (target, key) => (key in target ? target[key as string] : anything()) });
  /** The window: it stands where the options say, or where the system would put it, at 212, 96. */
  class BrowserWindow {
    static getAllWindows = (): BrowserWindow[] => [];
    readonly webContents = beside({ setBackgroundThrottling: (allowed: boolean) => void this.made.throttled.push(`throttling ${String(allowed)}`) });
    private readonly made: (typeof electron.windows)[number];
    constructor(options: Record<string, unknown>) {
      this.made = { options, at: [Number(options.x ?? 212), Number(options.y ?? 96)], moves: 0, throttled: [] };
      electron.windows.push(this.made);
      return beside(this as unknown as Record<string, unknown>) as BrowserWindow;
    }
    getPosition = (): number[] => this.made.at;
    getBounds = (): Area => ({ x: this.made.at[0] ?? 0, y: this.made.at[1] ?? 0, width: 1440, height: 900 });
    setPosition = (x: number, y: number): void => {
      this.made.at = [x, y];
      this.made.moves += 1;
    };
    loadFile = (): Promise<void> => {
      this.made.throttled.push("load");
      return Promise.resolve();
    };
  }
  const app = beside({ whenReady: () => Promise.resolve(), getPath: () => electron.userData, getVersion: () => "0.0.0", isPackaged: false, requestSingleInstanceLock: () => true });
  const screen = beside({ getAllDisplays: () => electron.displays.map((bounds) => ({ bounds, workArea: bounds })), getDisplayMatching: () => ({ workArea: electron.displays[0] }), on: (event: string, listener: () => void) => void electron.heard.set(event, listener) });
  return { app, screen, BrowserWindow, autoUpdater: anything(), clipboard: anything(), dialog: anything(), ipcMain: anything(), Menu: anything(), nativeTheme: { shouldUseDarkColors: true }, Notification: { getHistory: () => Promise.resolve([]) }, shell: anything() };
});

const MAIN = { x: 0, y: 0, width: 1728, height: 1117 };
/** The changes of the displays a case goes through, each with the event that tells it and the displays that stand after it. The first two bring a display over the place chosen before them. */
const CHANGES: [string, Area[]][] = [
  ["display-added", [MAIN, { x: 1728, y: 0, width: 5120, height: 2880 }]],
  ["display-added", [MAIN, { x: 1728, y: 0, width: 5120, height: 2880 }, { x: 0, y: 2880, width: 9000, height: 2880 }]],
  ["display-removed", [MAIN]],
  ["display-metrics-changed", [{ ...MAIN, width: 1024, height: 768 }]],
];

describe("the window of a start of the app (#2060)", () => {
  const folders: string[] = [];
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    electron.heard.clear();
    electron.windows.length = 0;
    for (const folder of folders.splice(0)) removeFolder(folder);
  });

  /** Runs the main process's code as a start with that value of `OWLERY_BACKGROUND`, and answers the window it made. */
  async function started(background: string | undefined): Promise<(typeof electron.windows)[number]> {
    electron.userData = realpathSync(mkdtempSync(join(tmpdir(), "owlery-start-")));
    folders.push(electron.userData);
    electron.displays = [MAIN];
    vi.stubEnv("OWLERY_BACKGROUND", background);
    await import("../src/main/main");
    return until(() => electron.windows[0], "the window the main process makes");
  }

  it("asks for no place and keeps the frame in a person's start, and leaves their window where it stands through each change of the displays", async () => {
    const win = await started(undefined);
    expect(["x", "y", "frame", "center"].filter((option) => option in win.options)).toEqual([]);
    expect(win.options.show).toBe(true);
    expect(win.throttled).toEqual(["load"]);
    for (const [event, displays] of CHANGES) {
      electron.displays = displays;
      electron.heard.get(event)?.();
      expect([event, win.at, win.moves]).toEqual([event, [212, 96], 0]);
    }
    expect([...electron.heard.keys()].sort()).toEqual(["display-added", "display-metrics-changed", "display-removed"]);
  });

  it("asks for a place past every display with no frame in the background, with its page unthrottled before the page's first load, and goes there again at each change of the displays that brings one over its place", async () => {
    const win = await started("1");
    expect([win.options.frame, win.options.show]).toEqual([false, false]);
    expect(win.throttled).toEqual(["throttling false", "load"]);
    for (const [event, displays] of [["the start", [MAIN]] as [string, Area[]], ...CHANGES]) {
      electron.displays = displays;
      electron.heard.get(event)?.();
      const [x = 0, y = 0] = win.at;
      expect([event, displays.filter((display) => shows(display, { x, y, width: 1440, height: 900 }))]).toEqual([event, []]);
    }
    expect(win.moves).toBeGreaterThan(0);
  });
});
