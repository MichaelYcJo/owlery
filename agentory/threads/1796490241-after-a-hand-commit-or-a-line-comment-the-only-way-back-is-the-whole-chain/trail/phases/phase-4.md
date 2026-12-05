# Phase 4: 1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain

## What this phase found

**The merge of #63.** Phase 4 stands on #63's merge into `release/v0.5.0`, which landed as #955 at `103c14d1`.

- `origin/release/v0.5.0` at `103c14d1` was merged into the branch at `8bffcc0b`, with no rebase, in commit `00cb71ea`.
- Six files conflicted. Each resolution keeps both works whole:
  - `src/daemon/daemon-handlers.ts` and `src/daemon/daemon.ts`: the handler table takes both `chainStart` (this work item's H1) and `handGit` (#63's).
  - `test/screenshots.ts`: the views run in the order "staging", "staged", "cleared-again", and the account of the views says each.
  - `test/screenshot-command.test.ts`: it names the files of all three views, and the count is 330.
  - `test/screenshots-scene.ts`: the scene's constants of both works stand one after the other.
  - `test/screenshots-views.ts`: both import lines are united, and both works' views stand. The view "staged" took back the closing brace the conflict cut.
- After the merge, `pnpm run typecheck` exited 0 and `node scripts/file-sizes.mjs` exited 0.
- `src/daemon/daemon.ts` stands at 983 lines, under the limit of 1,000, so no subject's construction was moved out.
- Every `from` text of `frame/design.md` `## Rule changes` still stands in its document after the merge. A script compared all 26 entries that change or remove a text against the merged documents.

**The frame held, with two gaps in acceptance row 13 that the build filled.** Before the build, *Scope* item 3, H1, H2, row 4 of `frame/plan.md` and acceptance row 13 were read against #63's H3 in the merged tree. #63's H3 is the element of the commit bar (`src/renderer/commit-bar.ts`) that carries `data-way-back`.

**Gaps of the frame, and what the build took.**

- **The fake adapter in the built app.** Row 13 asks for "the built app with the fake adapter". The built app's daemon runs the Claude adapter alone: `src/daemon/main.ts` passes `claudeAdapter` and reads no switch to another adapter.
  - The build added no switch to product code. It added a test helper, `apps/desktop/test/role-stand-in.ts`: a stand-in CLI, of the kind every built-app case already puts where `claude` stands.
  - The stand-in speaks the CLI's stream-json. It answers the sessions of one worktree as the fake roles of `test/chain-roles.ts#roles` answer them: a proofer's round with no finding, an inspector's section that clears, and an orchestrator's judgment. The case writes each answer, so the record formats stay in TypeScript, in `chain-roles.ts`.
  - Judged against `docs/testing.md`, whose built-app cases run no real `claude`.
  - The proofer reads the helper, and the orchestrator reads the gap for the frame's fold.
- **The press after one hunk of two.** Row 13 has a press bring the inspection back to `cleared` right after one hunk of two is committed. The daemon refuses that press while the worktree holds the other hunk: `src/daemon/stage-commit.ts` stops a chain at a change no commit holds, outside the work item's directory.
  - The case presses once with the other hunk standing. The refusal stands under the control in both places, and no session starts.
  - It then stages and commits the other hunk from the bar too, and the next press clears.
  - Judged against H1, whose refusal sentences the press shows, and against #63, whose Changes tab stages and commits but discards nothing.
  - The orchestrator reads the gap for the fold of row 13.

**Choices the frame left to the build.**

- **One press, two places.** The control is made once for the foot and once for each commit bar (`src/renderer/new-inspection.ts#newInspectionIn`). The window keeps one press. A press of either place sends the one `startInspection`, and its waiting state and its refusal are drawn in both places. *Scope* item 3 says "A refusal's sentence stands under it", and the build reads "it" as each place's control.
- **When the bar's place stands.** #63's H3 shows the place while the inspection is lapsed. The build also shows it where the work item offers a first inspection with no lapse to say, holding the control alone (`src/renderer/view/new-inspection.ts#wayBackStands`). Judged against *Scope* item 3, which puts the control in the place, and H2, which offers "First inspection" with no lapse.
- **The place's form.** The place is a `div` that holds the sentence, in a `p` of class `way-back-says`, and the control after it on the same line where the line has room. #63's built-app case read the sentence as the place's whole text. It now reads `.way-back-says`, in `apps/desktop/test/hand-git-view.test.ts`. The view "staging" of the screenshot run waits for the control too.

**Departures from the frame.**

- Acceptance row 13 names the built-app case of `apps/desktop/test/new-inspection-view.test.ts`. Its cases stand there, in three parts:
  - row 13's flow;
  - the place with "First inspection" alone, on a third work item whose pull request the store holds as open;
  - neither place offering the way back while the gate of the way back runs.
- The case's records root sets `"Broad gate": "sleep 4"`, so the gate's run can be watched. While it runs, no session runs and the head has not moved.
- The case's `PATH` for `gh` is the stand-in shell's `/usr/bin:/bin`, where no `gh` stands. The stored pull request is therefore never read from GitHub.

**Seen red.** Each new case was run with its unit missing or broken, and failed:

- **`test/view-new-inspection.test.ts`**, the case of `wayBackStands`: `TypeError: wayBackStands is not a function`. Then 3 of 3 passed.
- **`test/new-inspection-view.test.ts`**, row 13's flow, against `00cb71ea`'s renderer:
  - The stage and the commit passed.
  - The wait for "the lapse, and New inspection in the bar's place and at the foot" never held.
  - After the build, 2 of 2 passed.
- **The place with "First inspection" alone** was written to close a surviving mutant. It was red against that mutant with "the window never showed the bar's place of the way back".
- **The watch while the gate runs** came green against the build. It was red against a mutant of `src/shared/new-inspection.ts#inspectionOffer` that drops the refusal of a running chain: "the window never showed no control in the bar's place or at the foot while the chain runs".

**Mutation runs.** Each ran through `agentic mutate` after a commit, over the case that reads the unit. `git hash-object` of the file was the same before and after each run.

- **`src/renderer/view/new-inspection.ts#wayBackStands`**, over `test/view-new-inspection.test.ts`, hash `d133c007`: 3 mutants, 3 red.
  - They broke the lapse's side, the offer's side, and the `||` into `&&`.
  - The first run's `&&` mutant carried a literal backslash, which no build would take. It ran again with a plain `&&` and was red on the case's assertion.
- **`src/renderer/commit-bar.ts`**, over `test/new-inspection-view.test.ts`, hash `5e2513a8`: 3 mutants, 2 red, 1 SURVIVED.
  - The red ones made the place always stand and drew no control in it.
  - The survivor stood the place by #63's rule, `wayBack === null`. The two rules differ only where a first inspection is offered with no lapse.
  - The case of the place with "First inspection" alone, commit `0b6654d8`, was red against it.
- **`src/renderer/new-inspection.ts`** at `0b6654d8`, hash `b09fb1b8`: 3 mutants, 2 red, 1 SURVIVED.
  - The red ones drew the foot alone again after a press, and dropped the button's press.
  - The survivor drew each control again from the work item it was last drawn for, in place of the copy the window's lists held at that moment.
  - Two cases were written in turn to watch that lookup. The first held the inspector's answer (`5be64ae0`). The second, which watches the gate's run, replaced it and took the hold out of `test/role-stand-in.ts` (`1fa370a4`). The mutant survived three runs, the first before either case and one over each case, with the same hash before and after each.
  - The reason: the tab's key (`src/renderer/view/diff.ts#changesKey`) moves with the head and with the work item's sessions, and something draws the bar again from the lists while the gate runs.
  - The lookup did nothing the next drawing does not do, so commit `edc3abae` takes it out.
- **`src/renderer/new-inspection.ts`** at `edc3abae`, hash `d9eae957`: 3 mutants, 3 red.
  - They drew the foot alone again after a press, dropped the button's press, and emptied the refusal under it.

**The phase's set** (`frame/plan.md` *Verified by* of phase 4), at `edc3abae`:

- **The typecheck.** `pnpm run typecheck` in `apps/desktop` exited 0.
- **The files that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>`, the code's and the cases', named 10 files.
  - The 6 outside the `app` layer ran through `node scripts/test-in-electron.mjs <files>`: 6 files and 59 cases passed.
  - The other 4 are built-app files, and ran in `test:app`.
- **`OWLERY_BACKGROUND=1 pnpm run test:app`**, through the launcher's turn: 36 files. 32 passed, 3 were skipped and 1 failed, with 314 cases passed, 11 skipped and 1 failed.
  - The failure was `test/diff-view.test.ts`, the case that keeps the person's scroll when the head moves: `expected 5477 to be 5469`.
  - Run alone at the same head, the file passed 7 of 7.
  - Its work item holds no records and no pull request, so the bar's place stays hidden there before and after this phase.
  - It is labelled failing in one run of two, and not chased.
- **Two built-app files in one invocation.** In an earlier run during the build, `test/hand-git-view.test.ts` and `test/new-inspection-view.test.ts` ran together in one invocation of `test-in-electron.mjs`. Four of `hand-git-view.test.ts`'s cases failed where its keyboard walk lost the focus to the other app. Alone, it passed 11 of 11. In `test:app` at `edc3abae` it passed.
- **The screenshots.** `pnpm --filter @owlery/desktop run screenshots` exited 0, written to the scratch folder: 110 shots of the theme the run takes.
  - The shots of the views "staging" and "staged" are committed under `screenshots/` in both appearances: `night-watch-dark-staging.png`, `night-watch-light-staging.png`, `night-watch-dark-staged.png` and `night-watch-light-staged.png`.
  - Each shows the lapse's sentence in the commit bar with "New inspection" after it, and the same control at the view's foot.
  - The run ran every view, since the command takes no view.
- **The promise of *Done when* 7.** The case of row 13 ran in the built app with the stand-in CLI in place of `claude`: one hunk of two staged and committed in the Changes tab, the lapse, the press and `cleared` again, with the inbox line reading `cleared`.

**The range read before the phase closed.** Run from the top of the worktree, with `A` the plugin's `agentic` binary of AgenticSeal 0.51.0:

- `"$A" range agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain --from 8bffcc0b --out <scratch>/range.txt` wrote 6,807 lines. That range carries all of #63 through the merge, so it was not read whole.
- `git show --cc --format="%H %s" 00cb71ea > <scratch>/merge-cc.txt` wrote 207 lines, the merge's resolutions, read whole.
- `"$A" range agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain --from 00cb71ea --out <scratch>/range-phase.txt` wrote 1,472 lines, the phase's own commits with `routing.md`, `frame/` and `gaps.md` whole, read whole at `ac0cbb88`.
- The read found two things, each fixed in the commit that adds this paragraph: the doc comment of `src/renderer/commit-bar.ts#commitBar` said the place stands "where it holds either" in one overlong line, and now says it stands only where it holds the sentence or the control; and this record said two cases watched the lookup of `src/renderer/new-inspection.ts`, where the second replaced the first.
