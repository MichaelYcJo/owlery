// The window's signs that the daemon answered an act a person pressed in a
// work item's Changes tab and that the daemon carries out in git: a stage, an
// unstage and a commit. A built-app case that pressed such an act waits for
// its sign and then reads git once (issue #970). The daemon acts in the
// worktree's turn and answers only once git has exited, so on a slower
// machine the act lands later than a few seconds after the press, and a read
// of git before the answer can also meet the daemon's own chain between its
// `git add` and its `git commit` (#963).
//
// The commit bar's "Commit" holds `aria-disabled="true"` while its commit is
// on its way, and only the answer, a commit or a refusal, takes the mark
// away: the window keeps one bar for each work item through every drawing of
// the tab (src/renderer/commit-bar.ts). A press through `BuiltApp`'s presses
// returns once the page has handled it, so the mark stands by then.
//
// A pressed staging control's mark stands on the control alone
// (src/renderer/stage-controls.ts), and the tab can draw its controls anew
// before the answer, where a source is opened again, where a file's lines are
// let go and drawn again, and where a read again finds a file's lines changed
// (src/renderer/diff-view.ts). The mark would then go with no answer, and it
// can also outlive the answer until the file is read again. So the sign of a stage's or an unstage's answer is the daemon's
// own message: the page notes each `changeIndex` it sends on its socket and
// the id of each answer the daemon sends back, a refusal among them, and the
// wait reads those notes.
//
// An answer is not yet the tab a press of the bar meets. At a commit's,
// a stage's or an unstage's answer, and where the head moves, the tab reads
// its list again, and once the list answered, the sentences above the commit
// bar can change, which moves the bar (src/renderer/diff-view.ts). A press of the bar before then can meet
// the bar moving between the press's last read of the page and its send, as
// the hosted run of #970's pull request showed, so such a press waits for
// `listDrawnAt` first.
import type { BuiltApp } from "./built-app";

/** An act a person presses in the Changes tab that the daemon carries out in git. */
export type GitAct = "stage" | "unstage" | "commit";

/** The page's expression that holds once the daemon has answered the last commit pressed in the commit bar. */
const COMMIT_ANSWERED = `document.querySelector('#changes .commit-bar button[data-hand-act="commit"]')?.getAttribute("aria-disabled") !== "true"`;

/**
 * The page's script that notes, in `window.__indexActs`, each `changeIndex`
 * the page sends on a socket, with its act and its request's id, and the
 * request's id of each message the daemon sends back on that socket that
 * answers a request. Its first run in a page puts it in place, and a later
 * run in the same page does nothing, so a page loaded again takes it anew.
 */
const NOTE_INDEX_ACTS = `void (() => {
  if (window.__indexActs !== undefined) return;
  const acts = (window.__indexActs = { sent: [], answered: new Set() });
  const heard = new WeakSet();
  const send = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    const message = typeof data === "string" && data.includes('"type":"changeIndex"') ? JSON.parse(data) : null;
    if (message !== null && message.type === "changeIndex") {
      acts.sent.push({ act: message.act, requestId: message.requestId });
      if (!heard.has(this)) {
        heard.add(this);
        this.addEventListener("message", (event) => {
          const answer = JSON.parse(String(event.data));
          if (typeof answer.requestId === "number") acts.answered.add(answer.requestId);
        });
      }
    }
    return send.call(this, data);
  };
})()`;

/**
 * Waits, the harness's bound for a state, until the daemon has answered the
 * act the case pressed. For a commit, the case pressed it before the call.
 * For a stage or an unstage, the call presses through `press`, and waits until
 * the press sent an act, `act`, and the daemon answered it, a refusal among
 * the answers. A press of a staging control sends one act
 * (src/renderer/stage-controls.ts), so the wait reads the first act sent after
 * the call began. The case reads git once after it, with no deadline of its
 * own.
 */
export async function answered(app: BuiltApp, act: "commit"): Promise<void>;
export async function answered(app: BuiltApp, act: "stage" | "unstage", press: () => Promise<unknown>): Promise<void>;
export async function answered(app: BuiltApp, act: GitAct, press?: () => Promise<unknown>): Promise<void> {
  const what = `the daemon's answer to the ${act} the case pressed`;
  if (act === "commit") {
    await app.until(COMMIT_ANSWERED, what);
    return;
  }
  if (press === undefined) throw new Error(`a ${act} is pressed through the wait for its answer, which notes the acts the press sends`);
  await app.evaluate(NOTE_INDEX_ACTS);
  const from = await app.evaluate<number>(`window.__indexActs.sent.length`);
  await press();
  await app.until(`(() => { const acts = window.__indexActs; const sent = acts.sent[${String(from)}]; return sent !== undefined && sent.act === ${JSON.stringify(act)} && acts.answered.has(sent.requestId); })()`, what);
}

/** The page's expression that holds once the Changes tab stands drawn from the list it read at `head`, the commit git holds: the view's newest commit is `head`, no read of the list waits, and the bar says its source. A case waits for it, once the act before has been answered, before it presses in the tab's bar. */
export function listDrawnAt(head: string): string {
  return `(() => { const hash = document.querySelector("#view-detail section.commits .hash")?.textContent ?? ""; return hash !== "" && ${JSON.stringify(head)}.startsWith(hash) && !document.querySelector("#changes[data-reading]") && document.querySelector("#changes .changes-says") !== null; })()`;
}

/** The page's expression that holds once no read of the Changes tab's list or of a file's lines is on its way. */
export const NOTHING_READ = `!document.querySelector("#changes[data-reading], #changes .diff-file[data-reading]")`;
