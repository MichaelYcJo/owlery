# Phase 2: 1795962753-the-daemon-names-a-merge-of-an-unmerged-branch

## What this phase found

**The frame holds for this phase.** The coordinates of `frame/plan.md` *Technical context* for the window stood at `bbb465f5` where the plan read them at `c565955c`: `view.ts#inboxLine` at `:273`, `#lineSince` at `:301` and `#lineText` at `:2054` (read: `grep -n` at `bbb465f5`). `WorkItem.took` and `TakenWork` stood in `shared/protocol.ts` as phase 1 built them, with `says` filled by the daemon, so the renderer reads the sentence and composes none.

**Departures from the frame**, each with its grounds:

- **The scene's work item merges a commit, not a branch.** `frame/design.md` *Scope* item 10 says the work item's branch "merges a branch whose commit carries another work item's `IADD-Routing:` trailer". The run makes the other work item's commit from `main` on no branch and merges that commit by its id, so the scene's repository holds no branch it did not hold before. `worktrees.ts#takenWork` reads commits, their parents and their trailers, and no branch name (`frame/design.md` *Scope* item 1), so the reading and the sentence are the same as for a merge of a branch. The hand-back names the sentence of *Scope* item 10 for the orchestrator.
- **The committed shots are Night watch's two appearances.** `frame/design.md` *Scope* item 10 asks for the inbox's shots "in the themes the row draws differently", and `frame/plan.md` row 2 names the run `pnpm run screenshots`, whose default is Night watch in light and dark (`docs/design.md`, the paragraph on `pnpm run screenshots`). The line of this work adds a sentence and no part, token or face, so it is drawn in every theme the way the row already is. No run with `OWLERY_SCREENSHOT_THEMES` was made.

**Q2 was decided by the work, on its default (a).** The scene gains a new work item, "Filter the history by tag", stored before the app starts, seventh in `WORK_ITEMS` and in `STORED`. The work items made through the form after it each move up by one id. Each id the run uses is found by its title (`WORK_ITEMS.findIndex`), and no selector of the run names a literal id but `1`, the parked work item's, which did not move (read: `grep -n 'data-work-item="[0-9]'` in `screenshots.test.ts`). The "narrowed" view types "history", which the new title holds, beside "Decided without asking", which the new work item does not match, as it holds no decision, so that view still lists no repository, and its run passed. `frame/questions.md` Q2's Status is not a cell this phase writes, so the hand-back names it.

**The line has no age.** The shot shows the new line with no time beside its title, as `lineSince` gives null for it (`frame/design.md` *Scope* item 4, G15).

**Seen red.** The three cases of scenario 9 in `view.test.ts` failed against the tree at `bbb465f5` before `view.ts` changed (executed: `node scripts/test-in-electron.mjs test/view.test.ts -t '#457'`, exit 1): the state `waiting` was expected where the line read another state, `{ says: 'took' }` where it read `{ says: 'state' }`, and null where the age was `3000000`. Scenario 10's wait was shown red by mutation, below.

**Mutations**, each run with `agentic mutate` after the commit that holds the unit, one command each (executed):

| Unit | Break | Cases | Verdict, and the case that failed |
|---|---|---|---|
| `view.ts#tookUnmerged`, the merged pull request | `&& !mergedWorkItem(workItem)` removed | `view.test.ts -t '#457'` | red, the state case and the second row case |
| `view.ts#inboxLine`, the wait | `\|\| tookUnmerged(workItem)` removed | same | red, the state case |
| `view.ts#lineSince`, no age | `tookUnmerged(workItem) \|\| ` removed | same | red, the age case |
| `view.ts#lineText`, the sentence | the `return { says: "took", … }` removed | same | red, the second row case |
| `view.ts#lineText`, the search | `searching ? null : ` removed | same | red, the second row case |
| `view.ts#lineText`, its place after the stopped chain | the sentence returned before the chain's | same | red, the second row case |
| `view.ts#lineText`, the sentence, read by the scene | the `return { says: "took", … }` removed | `pnpm run screenshots`, under the machine lock, 78.7 s | red: the run's wait for the inbox timed out. Its failing line is the one wait for every line of the inbox, and the green run before it at `23df3010` passed the same wait with the sentence in place, so the condition that failed is the new line's |

**What the phase ran, and what it did not.**

- `node scripts/test-in-electron.mjs test/view.test.ts test/refresh.test.ts` in `apps/desktop`, at `84904ae1` (executed, exit 0, 669 cases). `refresh.test.ts` is the other file of the `logic` layer that imports `renderer/view.ts`. It belongs to the suite of the cell's command, so no command was missing from the cell.
- `pnpm run screenshots`, under the machine lock, with `OWLERY_SCREENSHOT_DIR` in this phase's scratch folder, at `23df3010`, whose tree the shots' commit `84904ae1` adds only records to (executed, exit 0, 48.3 s). Its two inbox shots were committed in `84904ae1`.
- `pnpm run screenshots` again, under the machine lock, at `84378533`, the merge of `release/v0.3.0` at `cfaf1490` that brought #453's work item judged direct into the scene (executed, exit 0, 48.4 s). Its two inbox shots replace the first ones in `47bc9482`, which `gaps.md` *Not done* links. In both appearances the inbox lists fourteen work items. "Filter the history by tag" stands under "Needs you" with no age and its sentence on its second row, cut by an ellipsis at the list's width ("Commit 5c5c1ed took a3cbfa3, a commit of the work i…"), as `docs/design.md` *A line of the inbox* has the line's text end. #453's "Reword the hero's two lines" stands under "Asleep" with "Direct: your look decides it is d…", then "1 step for you" and its badge, the count of the steps standing after the text as that row orders the second row's parts.
- `node scripts/documents-check.mjs` from the repository's top, at `23df3010` and again at `84904ae1` (executed, exit 0 each).
- `npx tsc --noEmit -p .` in `apps/desktop`, before the first commit and again after the scene changed (executed, exit 0 each). That is the desktop app's whole typecheck, which contract rule 2 leaves to the broad gate, so it ran only as the check of the files this phase commits.
- `OWLERY_BACKGROUND=1 pnpm run test:app` did not run: the spawn leaves it to the broad gate. `gaps.md` names it, with the files of the app layer that import `renderer/view.ts`.

**The read of the range corrected two things**, in `d3af832d`: the comment in `list.ts#lineElement` on what the second row says did not name the new sentence, and the scene's `const repository =` had lost its space.

**What stands that the range's read names.** The stylesheet comment on `.line .says` in `renderer/index.html` lists some of the second row's sentences and names none of the machine's wait, the stage or the pull request's words; it says what the typefaces are, and the new sentence is set in the face it names for every sentence but the branch, so it stays.
