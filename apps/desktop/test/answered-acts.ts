// The window's signs that the daemon answered an act a person pressed in a
// work item's Changes tab and that the daemon carries out in git: a stage, an
// unstage and a commit. A built-app case that pressed such an act waits for
// its sign and then reads git once (issue #970). The daemon acts in the
// worktree's turn and answers only once git has exited, so on a slower
// machine the act lands later than a few seconds after the press, and a read
// of git before the answer can also meet the daemon's own chain between its
// `git add` and its `git commit` (#963). A pressed staging control holds
// `aria-disabled="true"` until the daemon answers its act, and the tab then
// draws its list anew (src/renderer/stage-controls.ts). The commit bar's
// "Commit" holds `aria-disabled="true"` while its commit is on its way, and
// the answer, a commit or a refusal, takes the mark away
// (src/renderer/commit-bar.ts). A press through `BuiltApp`'s presses returns
// once the page has handled it, so the mark stands by then.
import type { BuiltApp } from "./built-app";

/** An act a person presses in the Changes tab that the daemon carries out in git. */
export type GitAct = "stage" | "unstage" | "commit";

/** The page's expression that holds once no staging control of the Changes tab waits for the daemon's answer to its act. */
const INDEX_ANSWERED = `!document.querySelector('#changes button[data-index-act][aria-disabled="true"]')`;

/** The page's expression for each act that holds once the daemon has answered the last one pressed. */
export const ANSWERED: Record<GitAct, string> = {
  stage: INDEX_ANSWERED,
  unstage: INDEX_ANSWERED,
  commit: `document.querySelector('#changes .commit-bar button[data-hand-act="commit"]')?.getAttribute("aria-disabled") !== "true"`,
};

/** Waits, the harness's bound for a state, until the window shows that the daemon answered the `act` the case pressed last. The case reads git once after it, with no deadline of its own. */
export async function answered(app: BuiltApp, act: GitAct): Promise<void> {
  await app.until(ANSWERED[act], `the daemon's answer to the ${act} the case pressed`);
}
