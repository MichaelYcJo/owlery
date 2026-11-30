# Phase 1: 1795925893-a-work-items-route-changes-from-the-view

## What this phase found

**Every new case and every changed sentence was seen red before green.** The cases of `decision-record.test.ts` (scenario 1) failed with `changedInView is not a function` and those of `repositories.test.ts` (scenario 2) failed on the missing `routeChange`, each before its unit was written. The cases of the other six files were run against `55e400d6`'s source, with this phase's source set aside and its tests in place: 13 cases failed, among them every case that names #393 and each case whose sentence the phase rewrote (`mergeOwed`'s two held sentences, `standsSays`, `routeKept`, the pane's route question). The same cases then passed with the source back.

**Each unit that adds behaviour was mutation-tested, one `agentic mutate` command each, and no mutant survives.**

- The store's `setRoute`, `routeWritten`, the reader of `routeChange` and the load: 6 mutants, 6 red.
- The writer's view arm of `withRoute` and `groundsSaid`: 10 mutants, 9 red at first. The survivor dropped the read-back of a route left to the orchestrator. The case of scenario 1 that throws now also writes over a routing whose `route` block does not read and one whose `Automation` row is written twice, and the mutant is red.
- `routingText`'s view sentence and grounds, `changedInView` and `viewWords`: 6 mutants, 6 red.
- `Daemon#changeRoute`'s refusals, its store and `mergeBase`'s view sentence: 12 mutants, 12 red.
- `Daemon#commitRouteChange` and `sameRoute`: 10 mutants, 9 red at first. The survivor dropped `sameRoute`'s comparison of the `route` block. The case of scenarios 25 and 26 now changes a route to "Leave it to the orchestrator", sees the block committed, and sees the same change again refused, and the mutant is red.
- `declaredDirectory`'s grounds: 1 mutant, red.

`commitRouteChange`'s waits on a working session, a pane's stage or gate, a running chain and `whyNoCommit` were not mutated. No case of this phase meets them: rows 15, 16, 17 and 21 are phase 2's, and those cases read them.

**A change that changes nothing also reads whether the stored route grants the merge.** `frame/design.md` *Scope* item 3 calls a change none where the routing already holds its rows, block and destination. Item 5 has the merge read the stored answer alone. Under the first rule, a work item whose routing a session rewrote to `Merge` `Owlery`, while the person chose "Open the pull request", could never be given the merge from the view: the change to "Merge into the work item's base" holds rows the routing already holds. `Daemon#changeRoute` therefore refuses a change as none only where the stored route's destination is the merge exactly when the choice's is. The end-to-end case of scenario 4 is that work item. Judged against `frame/design.md` *Scope* items 3 and 5.

**The merge the view grants waits for an inspection of the change's commit.** `frame/design.md` *User scenarios* row 4 says the watch merges once the change's commit stands. At HEAD the order owes the inspection on any commit of the records after the cleared commit other than a closing record (`chain.ts#CLOSING_RECORDS` holds `trail/gate.md`, `inspection.md` and the refusals), and `routing.md` is no closing record. So the watch first holds the merge with "No inspection is cleared at the pull request's head", and merges once an inspection clears the head the change moved to. The case writes that inspection's run by hand. In the product the chain's restart after a commit made outside `runChain` (*Scope* item 4, phase 2) runs it.

**The writer's refusal at the message is met by a routing that names the branch and whose rows it cannot rewrite.** *User scenarios* row 20 gives a `routing.md` that declares no route. At HEAD `declaredBranch` reads the branch through `routeRows`, so such a routing names no branch, no directory of the work item stands, and the change takes the arm of a work item with no directory. The case of the refusal uses a routing whose `Merge` row is written twice. A routing broken that way is also passed over by the view's commit, which then declares a directory beside it, as `Daemon#chainDirectory` already does for a chain.

**`Daemon#mergeBase` takes the repository, the base and the creation's name.** `frame/design.md` *Data & interfaces* gives `mergeBase(repo, base)`. The creation passed its title and name to `planWorktree`, so the method keeps a third parameter, `naming`, null for the view, and a creation's refusals read as before. The view's sentences end on `Choose "Open the pull request".`, and a work item with no stored base is refused with "The work item stores no base, so Owlery has no base to merge its pull request into." The base is read against the clone's default branch, which the plan reads from the remote's `HEAD`, as the form's plan does. Where no remote names a `HEAD`, as in the chain's test world, every merge the view asks is refused, as a creation's is, so the case of scenario 4 names `refs/remotes/origin/HEAD` before it asks.

**A failed commit at the message leaves `routing.md` written.** The write-back after a failed commit is phase 2's (`frame/plan.md` *Phases* row 2). Until it stands, the next change writes over the file the failed one left, and the case of scenario 32 goes through that.

**The store keeps the grounds trimmed and cut at the length the lists carry, with their line breaks.** The writer joins them on one line (`decision-record.ts#groundsSaid`, through `oneLine`). `routeChange.at` is the change's `answeredAt`, so two changes stored in one millisecond hold one time; row 28 is phase 2's.

**A pane reads a route the view set as the form's.** The store keeps the view's answer with no `in`, and `Daemon#routeAsked` answers `in` `form` for it. The case of scenario 31 in `chain-command.test.ts` is the line of a route stored in the window that already stood; the case in `daemon-word.test.ts` sends the view's change and sees `routeKept` refuse with the sentence that names "Route…".

**The case of scenario 30 in `chain.test.ts` reads `stepOwed` over the rows `changedInView` writes.** It runs no chain. The commit of the block that waits for the judgment is held end to end by the case of scenarios 25 and 26 in `daemon-word.test.ts`.

**The merged pull request's refusal of row 32 stands in `chain-pull-request.test.ts`.** `frame/design.md` *User scenarios* row 32 names `daemon-work-items.test.ts` beside it. The refusal needs a stored pull request that merged, which the pull request stage's world makes and the work items' world does not, so the case ends the first case of that file, after its merge.

**Row 19's case holds one of the three edits the row names.** The worktree's `routing.md` differs from HEAD's by a person's edit of its *Why this way*, and the commit holds that edit under the change. The batch's answer whose word is owed and a rename's `Branch` row leave the same kind of state, a file the worktree holds and no commit holds, which `Daemon#commitRouteChange` reads through `repositoryFileText` whoever wrote it; no case of this phase writes them. `gaps.md` names it.

**A change to the direct route that changes nothing is refused with the route alone.** *The window's words* gives "The work item's route is already <route> and <destination>." The direct route carries no destination, so its sentence is `The work item's route is already "Direct, no records".`

**The built-app suite passed at `c17b18fb`'s source**: 18 files passed and 2 skipped, 276 cases passed and 8 skipped, under `OWLERY_BACKGROUND=1 pnpm run test:app`. The skips are the suite's own: `role-session.test.ts` and `pane-session.test.ts` whole, and cases of `screenshots.test.ts`, `korean-input.test.ts` and `launch.test.ts`.

**Row 14's second half waits for #54.** `git grep isRecordSubject` finds nothing at HEAD, so neither that case nor this work's subject in `chain.ts#isRecordSubject` is built.

**The case of scenario 4 waits for the merged state before it ends.** One mutation baseline failed at the case's cleanup with `ENOTEMPTY` on the run folder, as the watch still wrote there after the merge. The case now has GitHub's view say the pull request merged and waits until the work item holds it as merged; three runs of the case alone passed after that.

**The search of `frame/design.md` *The search* prints nothing.** No settle had removed a directory the keep file names, so `frame/keep-1.txt` stands as the framer wrote it.

**Sixty-two test files read a path this phase changed**, counted from their imports, directly or through a helper of `apps/desktop/test/`. The 42 of the layers `logic`, `process` and `pty` ran in one run of the unit runner, all passing. The 20 of the layer `app` belong to the built-app suite, which `pnpm run test:app` runs, as the phase's *Verified by* cell names.
