# Grounding: a pane of a deleted work item offers no resume

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *What a session survives* | What an ended pane offers follows what the daemon would refuse, which *Scope* items 1 and 2 bring to a delete and a removal |
| `docs/design.md` *Components and their states*, the row "What an ended pane offers" | A pane the daemon offers nothing on has no bar, so H2 needs no change of the window |
| `docs/testing.md` *Waits* | *Scope* item 4 waits on the state the case reads, and no wait grows longer |
| `CLAUDE.md` *Framing and research*, the rule on what produces a symptom | *Scope* items 1 and 2 change what the daemon lists and holds, and not the window that draws it |

## Facts

The probes ran on 2026-12-24 in a clone at the design's commit, one test file at a time.

| # | Fact | Shown by |
|---|---|---|
| F1 | What produces the offer: a delete and a removal end the panes before the work item leaves the store, each pane's end sends the lists, and the offer reads the stored archive and an archive under way, and neither act. | `apps/desktop/src/daemon/conversation-start.ts`, `apps/desktop/src/daemon/daemon-work-items.ts` and `apps/desktop/src/daemon/daemon-repositories.ts` |
| F2 | With one pane ended and the other ending 3 s later, past a wait of 1.5 s, the ended pane was listed with `{ can: true, cut: true }` in all three acts. A `resume` sent then was answered at the delete, and at the removal that deletes, with `work item 1 is being deleted`. At the removal that keeps the work items it was answered `done`, and the agent's command started. | `executed`: `node scripts/test-in-electron.mjs test/test_tmp_resumepty.test.ts`, a probe of three cases that print what each act gave |
| F3 | In the same run no list followed any of the three refusals. The code sends them at a refused removal only where it had deleted a work item, and at a refused delete never. | `executed`, the run of F2, and `apps/desktop/src/daemon/daemon-repositories.ts` |
| F4 | A removal that deletes holds every work item of the repository as being deleted for its whole length, and one that keeps them holds none. Every start, a pane's, a resume's, a chain's and a role session's, is refused through one function, which reads the archives and the deletes under way. | `apps/desktop/src/daemon/daemon-repositories.ts`, `apps/desktop/src/daemon/work-item-start.ts` |
| F5 | What produces #1961: a pass of the daemon reads each record from disk at its start and git after it, and sends the lists at its end. A pass that began before the case wrote the verdict, and whose git answers after the case's commit, lists two commits and no verdict. With a `git` that waits 700 ms before every command but `add`, `commit`, `worktree`, `branch`, `init` and `config`, and the verdict written 300 ms after the lists carried the first commit, the case failed at its read of the verdict, the lists being `[2 commits, no verdict]`. With the wait of *Scope* item 4 it passed under the same hold, in 25.0 s. | `executed`: `node scripts/test-in-electron.mjs test/test_tmp_vA.test.ts -t carries` and the same for `test_tmp_vAfix.test.ts`; `apps/desktop/src/daemon/daemon-reads.ts` |
| F6 | The slow `git` alone, first on the `PATH`, did not fail the unchanged case in five runs, each with another form of the delay or a pause of 100 ms before the verdict. The case took 24 to 27 s under it. So the red run needs the hold of F5, or a delay inside the daemon as the inspection of #1008 made it, which this frame did not run again. | `executed`, five one-case runs of the same launcher |
| F7 | The window draws no bar where `resume` is absent or null, and looks up the sentence of a refusal by its value, so a value an earlier window does not know has no sentence there. | `apps/desktop/src/renderer/view/pane.ts` |
| F8 | No file this work changes stands near the limit of 1,000 lines, and the longest daemon file among them holds 706. | `executed`: `wc -l`; the limit is in `scripts/file-sizes.mjs` |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The window hides "Resume" while it waits for its own delete or removal | A second window, and a press sent before the draw, still start the agent | It repairs the symptom, and the daemon's lists and its missing hold produce it |
| Refuse the `resume` alone during a removal that keeps the work items | A new pane, a role session or a chain's stage that starts meanwhile still makes the removal fail | One hold read by every start covers them all, as at a delete |
| Hold those work items as being deleted | A person reads `work item 1 is being deleted` of work that stays on disk, and an archive sent meanwhile is refused with it | The sentence would be false |
| A new refusal, such as `being-deleted`, with a sentence in the bar | A window of an earlier build finds no sentence for it, and the bar stands for the seconds before the pane goes | The person has just pressed the act, so the bar tells nothing new |
| Give `archived` during a delete or a removal | The bar tells the person to restore a work item that is being deleted | The sentence would be false |
| The daemon holds back the lists of a pane's end until the act ends | An ended pane is shown running for as long as the other panes take to end | It hides one true state to avoid one false one |
| The case of #1961 waits longer, or reads the lists again after a fixed time | A slower read passes that time too | It is a longer limit |
| The daemon reads the record again at the end of each pass | Every pass reads every record twice | The next pass, 3 s later by default, lists it, and no person meets the difference |
