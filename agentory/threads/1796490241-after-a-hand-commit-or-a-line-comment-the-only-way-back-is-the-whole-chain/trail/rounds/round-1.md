# Review round 1: 1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain

```iadd
target: 1458f33ab1e33b8a974734121e41a2ec8831ac4f against origin/release/v0.5.0
```

This round reads phases 1 and 2 at the target: the press of H1, the offer of H2, the lapse line of a round's prompt, and the earlier inspections of H3 on the sheet. Phases 3 and 4 wait for #65's and #63's merges, and nothing of them is built at the target, so their absence is no finding here; a later round reads them. No earlier round record stands, so nothing is carried from one. The *Grounding* rows G1 to G12 were read as coordinates and opened at the target where this round stands on them: G1 at `apps/desktop/src/daemon/chain/step.ts:403-446`, G2 at `apps/desktop/src/daemon/daemon-chain-start.ts:171-260`, G11 at `apps/desktop/src/shared/protocol-work-item.ts:231-259`, G12 at `apps/desktop/src/daemon/chain/record-names.ts:114-117`.

The suite is labelled `unverified` for this round: it ran the files named under `## Probes` and no whole suite, lint or typecheck, which are the orchestrator's broad run (contract rule 2).

## Findings

### 1. A work item on the review-alone route offers "First inspection", and its press runs rounds and no inspection

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/shared/new-inspection.ts:19-41`, `apps/desktop/test/new-inspection.test.ts:38-60`, `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/frame/design.md:87`
evidence: read `apps/desktop/src/daemon/inspection-state.ts:204-209`, `apps/desktop/src/daemon/chain/step.ts:419-436`, `apps/desktop/src/daemon/chain/routing.ts:372-377`, `apps/desktop/src/daemon/daemon-work-items.ts:516`, `docs/iadd.md:69`; executed `OWLERY_BACKGROUND=1 caffeinate -s -i node apps/desktop/scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in the round's clone, its second case
```

Why it matters: acceptance row 7 promises no control, and a refused press, for a work item "whose route takes no inspection". H2 reads that clause only through `reviewed`, and `inspectionOffer` keeps H2 word for word (`apps/desktop/src/shared/new-inspection.ts:33`). But `reviewed` holds the head only where the order owes the step `reviewed` at the head (`apps/desktop/src/daemon/inspection-state.ts:209`). On the review alone (`Review` `through the review chain`, `Inspection` `none`), the order owes a round or a fix pass before that step whenever a finding stands open or a commit outside the records follows the last round, a hand commit among them (`apps/desktop/src/daemon/chain/step.ts:419-436`). There `reviewed` is null, `inspection` is null and `recorded.verdict` is null, since the route writes no `inspection.md`. Where the branch's pull request is open, which a person can open by hand and which then fails the check titled `Not cleared: the work item's route takes no inspection` (`docs/iadd.md:69`), `inspectionOffer` gives `first`. The probe's second case shows it: the values `{ inspection: null, recorded: { verdict: null }, pullRequest: { state: "open" }, route: { route: "review" } }` give `{ offers: "first" }`.

So the view's foot offers "First inspection", whose title promises "the broad gate and the inspector" (`apps/desktop/src/renderer/view/new-inspection.ts:19`). The daemon judges the press by the same function (`apps/desktop/src/daemon/daemon-chain-start.ts:208`), so it starts the chain, which runs the owed rounds and rests at `reviewed` with no gate and no inspection. The person is told one thing and gets another. The case of row 7 holds the route's clause only with `reviewed` set (`apps/desktop/test/new-inspection.test.ts:48`), so it passes against this.

Phase 1's account says the frame was built to as written, and that holds: the build keeps H2, and H2 is narrower than row 7. The fix owes H2 too, which is a handover, so the orchestrator sends that part to the framer. The work item's `route` carries what the reader needs: the daemon sends the routing at the head as `chain/routing.ts#routeChoiceOf` names it, `review` for the review alone, or the person's change of route while its commit waits (`apps/desktop/src/daemon/daemon-work-items.ts:516`). A judged direct route keeps its directory and owes `reviewed` at once, so `reviewed` already refuses it; a direct route with no directory stays offered, so that row 8's `DIRECT_NO_INSPECTION` is reached.

```ts
// apps/desktop/src/shared/new-inspection.ts, the doc comment's clause and the guard.
//  * inspection (`reviewed` holds a commit, or the route is the review alone,
//  * which takes no inspection at any step), and where its chain is `running`
export function inspectionOffer(workItem: Pick<WorkItem, "archivedAt" | "chain" | "pullRequest"> & Partial<Pick<WorkItem, "inspection" | "recorded" | "reviewed" | "route">>): Offered {
  const { inspection, recorded, reviewed, archivedAt, chain, pullRequest, route } = workItem;
  // ...the two guards above stand as they are...
  // `reviewed` holds the head only where the rounds hold, so the review alone is read from its route as well.
  if ((reviewed !== undefined && reviewed !== null) || route?.route === "review") return { refused: "The work item's route takes no inspection." };
  // ...the rest stands as it is...
}

// apps/desktop/test/new-inspection.test.ts, in the case of rows 7 and 10, after the `reviewed` line.
expect(refused({ route: { route: "review", destination: "stop" }, pullRequest: OPEN })).toBe("The work item's route takes no inspection.");
```

H2's first sentence, for the framer's fold: "Nothing where `inspection` is absent, where `archivedAt` is set, where `reviewed` holds a commit or `route.route` reads `review`, or where `chain.state` reads `running` or `parked`."

```iadd
verdict: fixed d8de0e9a
answer: The paste-ready fix was read against H2, row 7 and `chain/routing.ts#routeChoiceOf`, which names a judged review alone `review` as well, and was applied as written: `inspectionOffer` refuses with "The work item's route takes no inspection." where `route.route` reads `review`, its doc comment says so, and `apps/desktop/test/new-inspection.test.ts` holds the line `refused({ route: { route: "review", destination: "stop" }, pullRequest: OPEN })`, seen red before the guard (`Error: offered first` at `test/new-inspection.test.ts:50`, run `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/new-inspection.test.ts test/inspection-sheet-records.test.ts` in `apps/desktop`, 2 failed of 17), then green. The fix adds a guard and replaces no mechanism, so no list of what the replaced lines handled is owed. Under the coordinator's authorization the same commit folds `frame/design.md` H2, whose first sentence now holds `route.route` reads `review` and a sentence that the review alone offers neither "New inspection" nor "First inspection" while its rounds are still owed, and acceptance row 7, whose route clause names the review alone among them. `agentic mutate src/shared/new-inspection.ts` over `test/new-inspection.test.ts`: 2 mutants (the route clause taken out, `review` read as `direct`), 2 red, none survived, `git hash-object` `e74052e4` before and after. The set: `pnpm run typecheck` exited 0; the 90 non-app files `node apps/desktop/scripts/tests-reading.mjs` names for the pass's paths passed through `node scripts/test-in-electron.mjs` (1,385 cases), and `OWLERY_BACKGROUND=1 pnpm run test:app` passed 32 files, 3 skipped, all at `6adca2c2`.
```

### 2. Two inspections that cleared before the same lapse both name it on the sheet, and both sum its way back

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-sheet-records.ts:124-150`, `apps/desktop/test/inspection-sheet-records.test.ts:363-429`, `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/frame/design.md:88`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node apps/desktop/scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in the round's clone, its first case; read `apps/desktop/src/daemon/inspection-sheet-records.ts:134`, `apps/desktop/src/daemon/inspection-sheet-records.ts:145`, `apps/desktop/src/shared/inspection-sheet.ts:283`, `apps/desktop/src/daemon/chain/step.ts:440-452`
```

Why it matters: `earlierOf` gives each cleared block the oldest commit after its own commit that changed more than the closing records (`apps/desktop/src/daemon/inspection-sheet-records.ts:134`). Two cleared blocks whose commits no such commit separates get the same lapse. That happens where a run clears the same commit again, or a commit that only `trail/gate.md`, `inspection.md` and `trail/refusals.md` follow, as an inspector run again at a head its records alone moved. The bound at line 145 takes a later lapse only at an index past the earlier one's, so the second block's lapse, at the same index, bounds nothing. Both entries then carry the same `wayBack`, and `earlierPart` sums the same ledger entries under both parts (`apps/desktop/src/shared/inspection-sheet.ts:283`).

The probe committed run 1 and run 2 clearing one commit, then a commit by hand, round 2's record and run 3 clearing round 2's commit. `earlier` gave runs 1 and 2 each lapsed by the commit by hand, each with that commit in its way back. The sheet then says run 1 was lapsed by a commit that came after run 2 had cleared the branch again, and shows the cost of one way back twice. H3 asks for the list "without counting the next way back twice", and its "up to the next later lapse" does not decide two equal lapses.

Owlery's own order does not inspect again at a head whose cleared verdict the head keeps (`keeps`, `apps/desktop/src/daemon/chain/step.ts:451-452`), so the daemon's chain writes no such pair. A pane's chain and a person who runs the inspector again can, and the sheet reads every `inspection.md`. The case at `apps/desktop/test/inspection-sheet-records.test.ts:363-429` holds no pair of this kind.

The fix keeps each item the replaced lines handle: a block whose commit the head does not hold gives no lapse, a block that only closing records follow gives none, and the way back is bounded at the next later lapse. It adds one item: a block that a later block cleared again before anything lapsed it gives no lapse and no way back, so the lapse is the later block's alone. Where the next held block's commit holds the lapse, as in the existing case where run 4 clears the commit that lapsed run 1, nothing changes.

```ts
// apps/desktop/src/daemon/inspection-sheet-records.ts, earlierOf: the first loop keeps whether the head holds each cleared commit.
  const cleared: { run: number; commit: string; held: boolean; lapse: { commit: string; subject: string } | null }[] = [];
  for (const [at, verdict] of inspection.verdicts.entries()) {
    const commit = verdict.is === "cleared" ? (named.get(verdict.commit) ?? null) : null;
    if (commit === null) continue;
    const held = await holdsCommit(worktree, head, commit);
    cleared.push({ run: at + 1, commit, held, lapse: held ? await firstCommitOutside(worktree, commit, head, closing) : null });
  }
  const earlier: EarlierInspection[] = [];
  for (const [at, { run, commit, lapse }] of cleared.entries()) {
    if (run === inspection.verdicts.length) break;
    // A later block that cleared a commit the lapse does not stand in cleared the branch again before anything lapsed this one: the lapse, and its way back, are that block's.
    const again = cleared.slice(at + 1).find((later) => later.held);
    const superseded = lapse !== null && again !== undefined && !(await holdsCommit(worktree, again.commit, lapse.commit));
    if (lapse === null || superseded) {
      earlier.push({ run, commit, lapsedBy: null, wayBack: [] });
      continue;
    }
    // ...the line, the bound and the trailer read stand as they are...
  }
```

The precondition of `holdsCommit(worktree, again.commit, lapse.commit)` is that both name commits the repository holds, which the first loop and `firstCommitOutside` give. The case owed beside it, in `apps/desktop/test/inspection-sheet-records.test.ts`, is the probe's: two cleared blocks of one commit, a commit by hand and a third cleared block, where run 1 gives `lapsedBy: null, wayBack: []` and run 2 the commit by hand. The doc comment of `earlierOf` and of `EarlierInspection.lapsedBy` (`apps/desktop/src/shared/protocol-back-records.ts:53-61`) take the same clause, and H3's `lapsedBy` sentence takes it through the framer's fold: "or null where none stands, or where a later block that clears a commit the head holds was cleared before that commit".

```iadd
verdict: fixed 5b879c9f
location: `apps/desktop/src/shared/protocol-back-records.ts:58`
answer: The paste-ready fix was read against H3 and the existing cases and applied as written to `earlierOf`: the first loop keeps whether the head holds each cleared commit, and a block whose next later held block cleared a commit that does not hold the lapse gives `lapsedBy: null, wayBack: []`. The fix adds a guard and replaces no mechanism; each item the old lines handled stays held by the cases that stood (a commit the head does not hold, only closing records after it, the bound at the next later lapse, in the two earlier cases of the describe "the earlier inspections of the inspection sheet (#66, H3)"). The new case in `apps/desktop/test/inspection-sheet-records.test.ts`, run 1 and run 2 clearing one commit then a commit by hand, round 2 and run 3, was seen red before the fix: run 1 came back lapsed by the commit by hand with its way back. Its fix also edits the doc comment of `earlierOf` and of `EarlierInspection.lapsedBy` in `apps/desktop/src/shared/protocol-back-records.ts`, which this block's `location:` names. Under the coordinator's authorization the same commit folds H3's `lapsedBy` sentence to "or null where none stands, or where the next later block that clears a commit the head holds cleared a commit before that one, so that the lapse is that later block's alone", worded for the next held block the code reads rather than any later one. `agentic mutate src/daemon/inspection-sheet-records.ts` over `test/inspection-sheet-records.test.ts`: 4 mutants, 3 red (the superseded guard taken out, its `!` taken out, the head's hold read as always true), 1 SURVIVED: `.find((later) => later.held)` read as `.find(() => true)`, which takes a later block the head does not hold. Commit `6adca2c2` closes it: the case adds a run 2 that cleared a commit of the base the head's line does not hold before the commit by hand, and run 1 keeps its lapse; against the mutant that case was red at `test/inspection-sheet-records.test.ts:456`, run 1's `lapsedBy` `null` given. `git hash-object` `4d48ba97` before and after both runs. Phase 2's *Verified by* cell names no command for built-app files, and `tests-reading.mjs` names six of them for `inspection-sheet-records.ts`, so they ran under `OWLERY_BACKGROUND=1 pnpm run test:app`, the command the cell leaves out: 32 files passed, 3 skipped, at `6adca2c2`; the typecheck and the 90 non-app files passed at the same commit. The read of the range: `agentic range agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain --fix-pass --from 1458f33a --out <scratch>/fix-1/range.txt` printed `agentic range: 1458f33ab1e33b8a974734121e41a2ec8831ac4f..6adca2c2f478121e4320a3f3d36eada2200323dd` and `wrote: …, 468 lines`, with `changelog.md` absent and the frame files and `routing.md` printed by their hunks; the file was read with Read at lines 1 to 200 and 200 to 469, and found no statement of the records or the code that HEAD contradicts, other than one the pass does not own: phase 1's *Verified by* cell in `frame/plan.md` still gives the real-path run to the orchestrator before the pull request, while `gaps.md` row 1 gives it to the owner after the merge as #931, which is the orchestrator's fold. The pass stayed small by no count: after the round's target it changes three counted paths, `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/src/daemon/inspection-sheet-records.ts` and `apps/desktop/src/shared/protocol-back-records.ts`, which `lib/small_change.py` reads as not small, so a verifying round is owed.
```

## Confirmations

What matched: H1, word for word. `startInspection` with `requestId` and `workItemId` stands at `apps/desktop/src/shared/protocol.ts:128`, and `inspectionStarted` with `offered: InspectionOffer`, `"new" | "first"`, at `apps/desktop/src/shared/protocol.ts:267`. The answer is sent after `beginChain` stored the chain `running` and before `broadcastInbox` (`apps/desktop/src/daemon/daemon-chain-start.ts:211-213`), and every refusal goes out as `error` through the one `catch`. Executed: the case of rows 1, 7, 9 and 10 in `apps/desktop/test/daemon-new-inspection.test.ts` passed in the round's run, the answer before the lists that carry `running` among its lines.

What matched: H2's refusals and offers, other than finding 1. The seven sentences stand at `apps/desktop/src/shared/new-inspection.ts:31-41`: no reading of the branch, archived, a route that takes no inspection, a chain running, a chain parked, a cleared inspection, and nothing to offer. Each is pinned by `apps/desktop/test/new-inspection.test.ts:38-60`, a cleared verdict the head does not hold and a merged or closed pull request among them. `new` is given for a lapse whatever a `stopped` or `rested` chain says, and for a newest verdict `withheld` or `undecided`; `first` for no verdict and an open pull request, an absent `recorded` among them. The direct route with no directory passes H2 as `first` and is refused by `DIRECT_NO_INSPECTION` before the start (`apps/desktop/src/daemon/daemon-chain-start.ts:210`), and its sentence names "Route…". Executed: `test/new-inspection.test.ts` 3 passed, `test/view-new-inspection.test.ts` 2 passed, and in `test/daemon-new-inspection.test.ts` the cases of rows 5 and 8 passed, row 8's second press giving `first` once the change of route declared the directory.

What matched: the press is judged inside the daemon's queue of changes. `startInspection` reads `whyNoRun`, the stored work item and `inspectionOffer(workItemOf(held))` inside the step it queues (`apps/desktop/src/daemon/daemon-chain-start.ts:200-214`), so a second press finds the chain the first stored `running`, and `chain` and `archivedAt` are the store's at the press's turn. `inspection`, `recorded` and `pullRequest` are the daemon's last reading of the branch (`apps/desktop/src/daemon/daemon-work-items.ts:511-532`), not a git read at the press, which is what H2's "read from the values of its `WorkItem` alone" states. A reading older than the head can offer what the head no longer owes. The chain then runs what the records owe at the head (`apps/desktop/src/daemon/daemon-chain-start.ts:230-238`), so such a press starts no step the records do not owe. Read; the two presses executed in the case of row 10.

What matched: the round's prompt names the lapse as *Scope* item 5 asks. `lapseOf` gives a line only where the newest block clears (`Standing.clearedCommit`, `apps/desktop/src/daemon/chain/standing.ts:292`) and the head holds its commit (`apps/desktop/src/daemon/build-stages.ts:352-357`). So its run, `verdicts.length`, is that block's place counted from 1, as the inspection's own prompt counts runs. The commits are those after the cleared one on the head's own line that change more than the closing records, the oldest first, each with its subject (`apps/desktop/src/daemon/commit-reads.ts:362-385`). Both chains reach it through `roundStage` (`apps/desktop/src/daemon/daemon-chain-run.ts:514`, `apps/desktop/src/daemon/chain-command-stages.ts:299`). Executed: `test/chain-prompts.test.ts` 33 passed, `test/round-commits.test.ts` 6 passed, and the case of row 1 holds the line with the run, the cleared commit and the commit by hand through the daemon.

What matched: the mark of a commit made outside the chain reads the lapsing commit's own trailers. `carriesTrailer` asks `git log -1 --format=%(trailers:key=IADD-Routing,key=Seal-Routing) <commit> --` (`apps/desktop/src/daemon/commit-reads.ts:263-266`), and git's `key=` option takes either key, whatever the value, as H3 states. The case of rows 11 and 15 commits a closing record with the trailer right before the commit by hand. Executed: with the read moved to the commit's parent in the round's clone, that case failed on run 1's `outsideChain`, `true` expected and `false` given, so the case holds the commit's own read. Phase 2's claim of that mutant is confirmed.

What matched: within one earlier inspection's part, a stage is counted once. `earlierPart` sums the chain's entries alone (`chain` not null) whose `head` is a commit of that part's way back, and an entry with no `head` counts toward none (`apps/desktop/src/shared/inspection-sheet.ts:278-290`). Way backs of distinct lapses do not overlap, since each ends before the next later lapse on the same first-parent line. The one overlap is finding 2. Executed: `test/inspection-sheet.test.ts` 20 passed and `test/inspection-sheet-records.test.ts` 13 passed.

What matched: the promises phases 1 and 2 own each have a case on the path the frame names. Rows 1, 2, 4, 5, 7, 8, 9 and 10 go through the daemon's socket with the fake adapter (`apps/desktop/test/daemon-new-inspection.test.ts`), row 1 and row 9 also in the built app (`apps/desktop/test/new-inspection-view.test.ts`), and rows 11, 14 and 15 in the sheet's three files, the built app's view among them. The run on the real path of *Done when* 1, 3, 4 and 5 is the first row of `gaps.md` `## Not verified`, given to a person through the orchestrator as the phase 1 *Verified by* cell gives it, so the open row is no finding. Row 6 is held by the offer's logic case alone, as its *Verifiable how* cell names.

What matched: *Scope* item 7. `git grep -n -i -E "no client message (starts|reaches)|which no client message|nothing (in the window|to press)|window starts no chain|no button starts|starts no chain|foot holds no button|holds nothing to press" HEAD -- apps` printed no line that says the window starts no chain. The lines it printed name a daemon's own start, a headless session, a cleared or a stopped work item's foot, or the control's hidden state. The search is a sample under contract rule 12.

What matched: each subject stands where the frame placed it. The offer is in `apps/desktop/src/shared/new-inspection.ts`, the control in `apps/desktop/src/renderer/new-inspection.ts` with its words in `apps/desktop/src/renderer/view/new-inspection.ts`, the press in `apps/desktop/src/daemon/daemon-chain-start.ts` reached by one entry of the handler table, and the earlier inspections' read in `apps/desktop/src/daemon/inspection-sheet-records.ts`. `apps/desktop/src/renderer/column.ts` and `apps/desktop/src/renderer/renderer.ts` only call into the control's module, which is wiring.

What matched: the four committed shots. The lapsed view's two show "New inspection" after the lapsed inspection's words at the view's foot. The cleared-again view's two show "Run 1 cleared", "Lapsed by" with the subject and "Made outside the chain" in the muted ink, and the sum, above the record of run 2, in both editions.

What matched: each new test against its group. The cases added to `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/round-commits.test.ts`, `apps/desktop/test/inspection-sheet-records.test.ts`, `apps/desktop/test/inspection-sheet.test.ts`, `apps/desktop/test/inspection-sheet-view.test.ts` and `apps/desktop/test/daemon-reads-records.test.ts` each hold a behaviour the diff added that no other case of their file holds. The four new files are the new modules' and the press's own, as *Scope* item 8 names them.

One subject: `apps/desktop/src/daemon/daemon.ts` is still the root that builds the daemon's subjects and wires them, and the change adds the handler table's entry for the chain's start and two arrows that subject takes, which is wiring (970 lines, under the limit of 1,000).

One subject: `apps/desktop/src/renderer/index.html` is still the window's one document with its styles, named among the exceptions of `scripts/file-sizes.mjs`, and the change adds the rules of the control and of the earlier inspections, which hold no logic.

A note for the orchestrator, outside the findings. The issue's request names the run on the real path as left to the owner through #931, after the merge. At the target, `gaps.md` row 1 and `frame/plan.md` phase 1's *Verified by* cell still give that run to the orchestrator before the pull request, and neither names #931. Where the run is now an act after the merge, `skills/code-review/SKILL.md` *A promise is read four ways* asks the row to name that act and its party as the cell does; that fold is the orchestrator's. The work item's directory holds no `changelog.md` at the target either, which the inspection reads.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phases 3 and 4: the batch's round and prompt lines, and the control in #63's bar, built after #65's and #63's merges | `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/frame/plan.md` *Phases* | the round that follows those phases |
| The run on the real path of *Done when* 1, 3, 4 and 5, with real `claude` sessions and the check `inspection` on an open pull request | `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/gaps.md` `## Not verified`, row 1 | the orchestrator, through #931 and Q1 |
| The whole suite, the lint and the typecheck at the head the inspection reads | the broad gate | the orchestrator, by its broad run |
| The mutation runs phases 1 and 2 report, other than the one re-run under `## Probes` | `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/trail/phases/phase-1.md`, `agentory/threads/1796490241-after-a-hand-commit-or-a-line-comment-the-only-way-back-is-the-whole-chain/trail/phases/phase-2.md` | read as claims; the inspector where it weighs them |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the worktree | named `apps/desktop/src/daemon/daemon.ts` (970 lines, 968 at the merge base) and `apps/desktop/src/renderer/index.html` (1,614 lines, 1,603 at the merge base); exit 0 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node apps/desktop/scripts/test-in-electron.mjs <file>`, in the round's clone at the target, once for each of `test/new-inspection.test.ts`, `test/view-new-inspection.test.ts`, `test/inspection-sheet-records.test.ts`, `test/inspection-sheet.test.ts`, `test/round-commits.test.ts` and `test/chain-prompts.test.ts` | each exit 0: 3, 2, 13, 20, 6 and 33 cases passed |
| the same launcher with `test/daemon-new-inspection.test.ts`, through the launcher's turn | exit 0: 6 cases passed |
| `test/test_tmp_round1.test.ts`, the round's probe file in the clone, run once through the same launcher | 2 passed. Case 1: two cleared blocks of one commit, a commit by hand, round 2 and a third cleared block give runs 1 and 2 each lapsed by the commit by hand, with it in both way backs (finding 2). Case 2: the review-alone values with an open pull request give `{ offers: "first" }` (finding 1) |
| `carriesTrailer` changed to read `<commit>^`, then `test/inspection-sheet-records.test.ts -t "earlier inspections"` through the same launcher, then the file restored with `git checkout` | 1 failed, on run 1's `outsideChain`: `true` expected, `false` given; the clone's tree is the target's again |
