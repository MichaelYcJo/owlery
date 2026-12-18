# Implementation Plan: usage-panel's S9 and korean-input's cases failed once in a run of the built-app files under load (#1450)

## Technical context

The tree as read at `d0c815568`.

- `apps/desktop/test/built-app.ts`, the harness of the built-app files: `BuiltApp#click`, `BuiltApp#rawInput` and `BuiltApp#until`. It stands at 790 lines (`frame/design.md` *Grounding* G8), which is why the held press is a module of its own (*Scope* item 1).
- `apps/desktop/test/built-app-presses.ts`, the press's wait for its element and the page's note of what a press and its release arrived on, which H1 and H2 reuse (G4).
- `apps/desktop/test/usage-panel.test.ts`, `apps/desktop/test/inspection-sheet-view.test.ts` and `apps/desktop/test/theme-controls.test.ts`, which hold the cases of G7's class.
- `apps/desktop/src/renderer/press.ts`, the renderer's hold on draws while the main button is down, which the cases' facts read and this work does not change (*Scope*, Out).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A held press in the harness, in its own module, that waits for its element as `click` waits and notes where the press and the release landed (H1, H2); the cases of G7's class press through it. | The wait before the press finds an element that never holds still, and the call fails at its bound with `click`'s words, naming the condition that did not hold. | chosen: G3 and G4 show the failing cases press at a point read once with no wait and no note, which is the press `docs/testing.md` *Waits* names as landing elsewhere (#560, #663, #970), and their failure could not say where the press landed. The harness already holds the wait and the note for `click`, so the change moves these cases onto what the rule asks of every press, and a failure that remains names its producer. |
| Keep the raw press and add a wait in each case for the panel to hold still before `pressPoint`. | Each case of the class carries its own copy of the wait, a case written later copies none, and a miss still names nothing of where the press landed. | rejected: it repeats in each case what the harness does once, and leaves G4's silence in place. |
| Keep the raw press and lengthen the case's wait for the view or the dialog, or rerun the file where it fails. | The click that never reached its element never opens anything, so a longer wait runs out later and a rerun passes over the same miss. | rejected: a wait or a rerun answers the symptom. What produces the failure is the press sent unchecked at a point read once (G3, G4), which stands in the repository. |
| Change the renderer's hold (`src/renderer/press.ts`) so a draw during a press keeps the pressed element in place. | The hold already keeps every daemon draw from the press to the release; a change there answers a defect no run showed, and changes what a person's press does. | rejected: G5 shows the hold keeping the draw in each run in which the press arrived on its element. |
| Keep korean-input in this work item, as a phase that runs the built-app layer until its case fails. | No run of G6 failed, so the phase has no end one crafter spawn closes, and no producer to frame a change against. | rejected: the issue's two files fail for different reasons (G9). The cut is the chosen row below. |
| Cut korean-input to an issue of its own, whose first *Done when* is the trace, and keep usage-panel here. | The issue's *Done when* names both files, so the issue's text has to change with the cut; until it does, an inspector reads this work against both. | chosen: G9. The orchestrator decides the cut and words the issue; the hand-back carries the draft of the new issue. Where the orchestrator keeps both files here, korean-input needs a frame of its own after a run shows its producer. |
| Where `pressedStands`'s mark lives once `pressPoint` goes: inside each case, or in a helper that only marks. | No other case, program or later phase reads the mark: it is read inside usage-panel's two cases alone. | left to the build: no reader outside the file breaks on either way. |
| The cases of H1 and H2: in `apps/desktop/test/built-app-presses.test.ts`, or in a test file of the held press's own, and the page that moves its element for S1. | A later phase reads H1's behaviour, not where its cases stand. | left to the build: no later phase, program or person breaks on either file. |
| How many slowed runs of each changed file the phase takes beyond the one `docs/testing.md` *The runs of a work item* asks for. | A count of runs on the owner's Mac shows nothing of the hosted runner, whose speed and jobs at once differ. | left to the build: the reader is the inspector, which reads the count and each run's line in `trail/phases/phase-N.md` under `## What this phase found`. The runs take the launcher's slots on the machine (`docs/testing.md` *The runs of a work item*), which bound how many run at once. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The suite gets a press whose release a case sends later, which waits for its element and says where a missed press landed, and usage-panel's held-press cases of G7 use it. *Scope* items 1, 2 and 4; H1, H2; S1, S2, S3. | `pnpm --filter @owlery/desktop run test:app`, the built-app layer, which holds the files the phase's cases change; the test files of the other layers that `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the paths the phase changes, `docs/testing.md` among them, run as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>` in `apps/desktop`; `node scripts/documents-check.mjs`, for the two editions of `docs/testing.md`; each `app` file the phase changes run slowed, `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`; `pnpm run typecheck` in `apps/desktop`. The cases of S1 and S2 seen red, as *Scope* item 1 states. On the real path, for the issue's two *Done when* items: `test/usage-panel.test.ts` passes in the whole layer's run, beside the suite's other runs as the launcher places them, and its slowed runs; a failure of either held-press case names where its press and release landed. | 3889ce0bb |
| 2 | H1, H2 | The two other cases that hold a press across a window's redraw use the same press. *Scope* item 3; S4. | `pnpm --filter @owlery/desktop run test:app`; the files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, run as phase 1's cell gives; `test/inspection-sheet-view.test.ts` and `test/theme-controls.test.ts` each run slowed, as phase 1's cell gives the command. On the real path, for S4: both files pass in the whole layer's run. | 7f51f38b4 |

## Overlap with the release

Read on 2026-12-18: of the release's items, #1493 and #1473 had frames on `origin`, and the others had none.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1493 | Its version move changes `apps/desktop/package.json`, a path of the `test:app` entry of `Check inputs` in `agentory/config.json`, so this work's broad gate after the merge of the base runs the built-app layer again. No file both change. | #1493 | It carries the version move and merges first by the release's order; this work then merges the base, and its runs of the layer read the moved version. |
| #1516 | Its *Done when* asks for a failure message that prints the checks' text, which may change `BuiltApp#until`'s failure words in `apps/desktop/test/built-app.ts`; its build changed neither `built-app.ts` nor `built-app-presses.ts`, and the two works share `docs/testing.md` and its Korean edition alone, in different paragraphs (round 1). H2's words come from the note `built-app-presses.ts#missedPress` already reads, so this work adds a method and a comment to `built-app.ts` and no word to `until`'s message. | #1450 | This work's change of the shared file is the smaller and stands apart from `until`'s message, so #1516 merges the base over it with no line both change; #1516's frame had not been committed on 2026-12-18, and where it names `built-app-presses.ts`, the order holds and its build keeps the note's words H2 reads. |
| #1451 | Its case of `apps/desktop/test/files-view.test.ts` may change the harness's waits in `apps/desktop/test/built-app.ts` once its frame names what starts the extra read. | #1450 | No file both change is known on 2026-12-18, and this work's change of `built-app.ts` is one method and a comment; #1451's trace waits on a hosted run, so it is the likelier to be cleared later. |

## Operational impact

None: the work changes the desktop suite's harness, three test files and the policy document's rule, and no build, setting or dependency.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-18 | What did the orchestrator's reading of the frame against the issue propose? 0 proposals: 0 agreed, 0 agreed with a change, 0 rejected. | The frame as the framer handed it back on 2026-12-18, committed in the work item's first commit. The frame finds the two files fail for different reasons (usage-panel's raw press and release apart across a daemon draw, korean-input's case unknown) by slowed runs, and proposes a cut; the orchestrator takes the cut, files korean-input as #1517, and Q1 stands at its default. | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-18 | Which frame statement this corrects: the #1516 row of *Overlap with the release*, rewritten in place: #1516's build changed neither `built-app.ts` nor `built-app-presses.ts`, and the two works share `docs/testing.md` and its Korean edition alone, in different paragraphs, which `git merge-tree` of the two branches merged with no conflict. H1's "`click`'s words" stands for the two forms of a press not sent and a press not reached, which the held press's failure keeps under its own subject, "the held press of". | `trail/rounds/round-1.md` and `trail/rounds/round-2.md` nits | `frame/design.md` H1 |
| 2026-12-18 | Which prefix the pull request's title takes: `test`, and the pull request carries `Closes #1450` | The issue reports cases that failed under load; the work changes the test harness and its cases only | `skills/commit-pr-convention/SKILL.md`, the prefixes; the issue's steps |
