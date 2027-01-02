// The worktree the screenshot run's repository keeps ready (#135), apart from
// ./screenshots-views.ts, which stands near its limit of lines. The view
// `settings` turns keeping on with the command the main checkout's
// `.worktreesetup` holds, as a Save of the settings with the box ticked
// sends it, so the settings show the box ticked with the ready worktree's
// state. The ready worktree's setup then waits behind the two heavy commands
// the run holds in the machine's queue, so the view `machine` lists it at the
// place `ready`, and the leave of `machine` turns keeping off again, and takes
// the approval of the command back, so every other view, the form that asks
// about the command among them, and the next appearance's `settings`, draws
// the scene as before. The view `settings-setup` types a setup of the person's
// own (#1094) into the same settings and saves the pattern of it, which keeps
// nothing out (#2036), and its leave clears that pattern. The view
// `settings-merges` opens them on a stored pattern of the branches the person
// merges that matches no branch (#2080), and its leave takes that back.
import { idleSays } from "../src/daemon/idle-patterns";
import { savedSays } from "../src/daemon/repository-settings";
import { idleMergesSay } from "../src/shared/idle-merge-patterns";
import type { HeavyQueued } from "../src/shared/protocol-machine";
import { pressRefresh } from "./refresh-press";
import { answerTo, app, listed } from "./screenshots-app";
import { MISTYPED, SETUP_FILES } from "./screenshots-scene";
import { until } from "./waits";

/** The scene's one repository, as the run stores it. */
const REPOSITORY_ID = 1;

/** The heavy commands the daemon lists at the place `ready`. */
async function readyQueued(): Promise<HeavyQueued[]> {
  return ((await listed()).machine?.heavy.queue ?? []).filter((entry) => entry.place === "ready");
}

/** What the daemon lists of the machine's heavy commands, for a wait's message. */
async function heavyNow(): Promise<string> {
  return JSON.stringify((await listed()).machine?.heavy.queue);
}

/**
 * The view `settings`: the inbox in front, keeping turned on for the scene's
 * repository, and, once its setup waits at the place `ready`, the
 * repository's settings opened, whose row says that the ready worktree waits
 * under the command the plan read, scrolled until the hint under the
 * approval's box stands whole, which the dialog's top does not reach.
 * `inbox` and `open` are the views' own ways to the inbox and to the
 * settings dialog.
 */
export async function readySettings(inbox: () => Promise<void>, open: () => Promise<void>): Promise<void> {
  await inbox();
  await listed({ type: "setRepository", requestId: 1, id: REPOSITORY_ID, setupApproved: SETUP_FILES[".worktreesetup"], keepReady: { setupCommand: SETUP_FILES[".worktreesetup"] } });
  await until(async () => ((await readyQueued()).some((entry) => entry.state === "waiting") ? true : undefined), "the ready worktree's setup waiting at the place ready", { poll: 100, fails: async () => `the ready worktree's setup never waited at the place ready: ${await heavyNow()}` });
  // The dialog reads whether the box is ticked from the lists the window holds as it opens, and never again, and the wait above reads the daemon's own. The refresh ends once the window holds them.
  await pressRefresh(app);
  await open();
  // A base in the menu besides the default branch comes with the plan alone. The rest is what the lists already say at the first frame.
  await app.until(`document.querySelectorAll("#settings-base optgroup option").length > 0 && document.getElementById("settings-ready").checked && !document.getElementById("settings-ready-field").hidden && document.getElementById("settings-ready-command").textContent === ${JSON.stringify(`The repository's setup command: ${SETUP_FILES[".worktreesetup"].trim()}`)} && document.getElementById("settings-ready-says").textContent.startsWith("Waiting to be set up, for ") && !document.getElementById("settings-command-field").hidden`, "the settings with the plan's bases, keeping ticked, the command and the ready worktree waiting, and the command's approval");
  await app.evaluate(`document.getElementById("settings-command-says").scrollIntoView({ block: "end" })`);
}

/** Whether a ready worktree's setup waited as the view `settings-setup` began, as it does after the view `settings`: the daemon then makes the ready worktree again at each change of the person's patterns. */
let keptReady = false;

/** Waits, where a ready worktree's setup waited before the view, until the one the daemon made after `at` waits in its place, so no view and no later save meets the daemon between the two. */
async function madeAgain(at: number): Promise<void> {
  if (!keptReady) return;
  await until(async () => ((await readyQueued()).some((entry) => entry.state === "waiting" && entry.since >= at) ? true : undefined), "the ready worktree made again after the change of the person's patterns", { poll: 100, fails: async () => `the ready worktree was not made again: ${await heavyNow()}` });
}

/**
 * The view `settings-setup`: the inbox in front, the repository's settings
 * opened and a pattern of the person's own saved that keeps nothing out, at
 * which they stay open and name it; then a command of the person's own typed
 * and not saved, and the dialog scrolled to its end. The command ends with a
 * character of no width, whose code stands under the field.
 */
export async function ownSettings(inbox: () => Promise<void>, open: () => Promise<void>): Promise<void> {
  const type = (id: string, text: string): Promise<unknown> => app.evaluate(`(() => { const field = document.getElementById("${id}"); field.value = ${JSON.stringify(text)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await inbox();
  await open();
  await app.until(`!document.getElementById("settings-patterns-part").hidden && !document.getElementById("settings-command-field").hidden`, "the repository's command and patterns in the settings");
  keptReady = (await readyQueued()).length > 0;
  await type("settings-own-patterns", MISTYPED);
  const at = Date.now();
  await app.click("#settings-submit");
  await app.until(`document.getElementById("settings-error").textContent === ${JSON.stringify(savedSays([idleSays({ lines: [{ line: MISTYPED, leavesOut: true }], failure: null })]))} && !document.getElementById("settings-submit").disabled`, "the settings still open, naming the saved line that keeps nothing out");
  await madeAgain(at);
  await type("settings-own-command", "pnpm install --prefer-offline\npnpm build\u200b");
  await app.evaluate(`document.getElementById("settings-dialog").scrollTop = document.getElementById("settings-dialog").scrollHeight`);
  await app.until(`document.getElementById("settings-command").disabled && document.getElementById("settings-own-command-says").textContent.includes("U+200B")`, "the approval's box off and the code of the command's last character");
}

/** The leave of the view `settings-setup`, after the settings closed: the pattern it saved cleared, so the scene's repository holds no setup of the person's own again. */
export async function ownNone(): Promise<void> {
  const at = Date.now();
  await answerTo({ type: "setRepository", requestId: 1, id: REPOSITORY_ID, setupOwn: { patterns: null } });
  await madeAgain(at);
  // The window's settings fill their fields from the lists the window holds, and the status line drops what it said of the save at the refresh's answer.
  await pressRefresh(app);
}

/** A pattern of the branches the person merges that no branch of the scene matches, and no release of it, so what its releases wait for stays as it is. */
const IDLE_MERGE = "support/*";

/**
 * The view `settings-merges`: the inbox in front, `IDLE_MERGE` stored for the
 * scene's repository, and its settings opened, at their top, once the plan
 * they read names the pattern under the field.
 */
export async function idleMergeSettings(inbox: () => Promise<void>, open: () => Promise<void>): Promise<void> {
  await inbox();
  await answerTo({ type: "setRepository", requestId: 1, id: REPOSITORY_ID, personMerges: [IDLE_MERGE] });
  // The field is filled from the lists the window holds, which the refresh brings.
  await pressRefresh(app);
  await open();
  await app.until(`document.getElementById("settings-merges-idle").textContent === ${JSON.stringify(idleMergesSay([IDLE_MERGE]))} && document.getElementById("settings-merges").value === ${JSON.stringify(IDLE_MERGE)}`, "the settings naming the stored pattern that matches no branch");
}

/** The leave of the view `settings-merges`, after the settings closed: the scene's repository holds no pattern of the branches the person merges again. */
export async function noMerges(): Promise<void> {
  await answerTo({ type: "setRepository", requestId: 1, id: REPOSITORY_ID, personMerges: null });
  await pressRefresh(app);
}

/** The leave of the view `machine`, after its own: keeping turned off for the scene's repository and the approval of its command taken back, once the daemon lists no heavy command at the place `ready`. */
export async function keepNoneReady(): Promise<void> {
  await listed({ type: "setRepository", requestId: 1, id: REPOSITORY_ID, setupApproved: null, keepReady: null });
  await until(async () => ((await readyQueued()).length === 0 ? true : undefined), "no heavy command at the place ready", { poll: 100, fails: async () => `a heavy command still stood at the place ready: ${await heavyNow()}` });
}
