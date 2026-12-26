# Review round 4: 1798200998-what-a-cut-stage-left-is-told

```aicd
target: 8d4d6ea432f9473a67d5161e9583a3a8cc77e2e3, fixes fdab210fa..8d4d6ea43
```

A verifying round by the proofer that wrote round 3. It read the fix pass with the code it calls, and each record the pass changed. The range holds no merge of the base.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: a stage cut a second time with the same files is told again, after a reversal, over a new daemon and over a chain's rest. The read kept before the session names the decisions that stood (`run-files-kept.ts`, `daemon-chain-stage.ts#decisionIds`), and `untold` counts none of them. What the replaced comparison handled still holds: two askers at once, an end between the write and the commit, an end before the read was let go of, the words of the stage's own end, and the decision on unsigned commits once for the work item. An empty list is written as such, so a daemon that ended half way over a work item's first decision tells it once.

The pass differs from round 3's text for a read that names no ids, and the difference is sound. Such a read counts none of the decisions that stand as the act begins, and the daemon holds that list until the read is let go of, so its own second try says nothing twice. A daemon that ended half way through that one telling is followed by one that tells it again, as H1 says. It also closes the limit round 3 named: a kept read that does not read twice over one stage is told twice.

```aicd
confirms: round-3#2
```
What holds: `beforeMerge` reads the work item from the store after its caller's wait. The two other values the answer names are read after their waits too. While the chain runs the act holds the merge with a sentence of its own, at both places where it asks. `finishCut` reads the kept commit once the acts that held the worktree's turn have ended. Each of the three has a case, and the breaks of the last two turned one red each.

```aicd
confirms: round-3#3
```
What holds: `changelog.md` says that nothing is said of the `.env` files where their read is missing, which is so for a stage cut before the update. Its sentence on a commit Owlery cannot read is true of the new behaviour: one heavy decision, and no merge that time.

What matched: a merge given to Owlery goes out by itself once the chain rests. A chain made to run at the merge's turn and to rest 1.5 s later got the sentence, no list a window receives carried it, no merge was asked while the chain ran, and one was asked after it, with no word of a person. The watch drops a read whose work item's chain runs and leaves the pull request due (`daemon-pull-request.ts#readPullRequest`), and the end of the chain's run starts the watch again (`daemon-chain-run.ts`).

What matched: no state of a chain is held for ever or told something false by that sentence. A chain that waits for a person, for its limit or for a prerequisite rests or stops, so the daemon counts it as not running and the act judges it as any other. One at the pull request's own stage runs, and the watch passes over it as before. One that waits for a working session of the work item runs too, and ends with that session, and a press got the same sentence before this pass.

What matched: the turn `finishCut` waits for cannot lock the chain. It runs outside any turn there, as the acts below it do, a close is asked after the wait, and `isStage` compares only the kind, the round and the start, which no act of a merge changes. No merge's act can enter between that wait and the finishing, since the chain runs by then.

What matched: the mark on a kept commit that does not read harms nothing a later build could use. `notesStood` keeps every field of a file that is an object of JSON, and only a file cut short, which no build reads, is replaced. A file that cannot be read or written keeps its bytes and is told once by this daemon. The mark hides no second one: a new commit is written over the file whole and names no ids, and a second unreadable one was told again. Where a hook refuses the commit of that decision, it stands written, and another daemon says nothing again.

What matched: the sentences the pass changed are true state by state: the two bullets of `changelog.md`, the paragraph on the kept commit in both editions of `docs/architecture.md`, T11, T15 and H1 of `frame/design.md`, and the changed rows of `frame/plan.md`. The two editions say one thing. The pass did not touch the changelog of `1798183522-a-role-session-commits-where-commits-are-signed`, and nothing in the pass makes its sentences false. The work item has no `user-flow.md`, and its frame says that no flow changes.

What matched: no case the pass added acts before its state or ends by a short deadline. The daemon case waits for the file the second pass writes before it closes the daemon, and passes with that pass slowed by 2 s. Each other added case awaits the act it judges.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the two lines round 3 judged, both on the title `%s` of `cut-files-merge.test.ts:187`. The case stands: it holds what a press says of an agent's unsigned commit and of the person's, which no case of `left-steps.test.ts` does.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the loop of one run of the chain, and this pass left it alone.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it holds the watch's work on a pull request, and this pass left it alone.

One subject: `apps/desktop/src/daemon/daemon-word.ts` it holds the turns of a worktree and the person's words committed in them, and this pass left it alone.

Chains of findings, as `CLAUDE.md` *Review* counts them: none grew. The one in `beforeMerge` ends at two, and the one in `untold` at one.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The second case of `role:run:run-files` once more, and the screenshot run | `gaps.md` rows 4 and 2 | the orchestrator |
| The whole suite and the lint of the repository, which are `unverified` | `gaps.md` row 3 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over `chain-cut-files`, `cut-stage-files`, `cut-commit`, `cut-files-merge`, `run-files` and `chain-run-files-live`, which hold the daemon probe of round 3's finding 1 as a case | 126 of 126 passed |
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, round 3's module probes again: a second cut after a reversal, over a new daemon; a kept commit that does not read with nothing beside it; an item read before the stage was listed | each told once and the merge held, then null; round 3 got null for each |
| the same file: a second kept commit that does not read; a second kept read that does not read; a hook that refuses the decision, then another daemon; a mark on a file of a later form; an end half way with an empty `stood` | told again; told again; one decision; every field kept; one decision |
| `node scripts/test-in-electron.mjs test/test_tmp_runs.test.ts`: the watch's merge over a chain that runs at its turn and rests 1.5 s later | no merge asked while it ran, one asked after, the pull request merged, and no list with the sentence |
| `chain-cut-files`, `cut-stage-files` and `cut-commit` with one line broken at a time: a read with no ids read as one with none; the exemption of the unsigned decision out; the wait in `finishCut` out; a chain that began in the turn read as nothing owed; the mark not written; the daemon keeping no ids; the ids first met never dropped | one or two cases red for each |
| the same with `beforeStage` judging its caller's item | none red, and no defect: the act reads the store again in the turn, and the chain's run reads the item just before |
| `chain-cut-files` with the second pass slowed by 2 s before it writes | 8 of 8 passed |
| `tsc --noEmit`; `node scripts/documents-check.mjs`; `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; exit 0; the three files judged above |
