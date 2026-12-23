# Review round 1: 1798017252-a-decision-reversed-after-the-merge-reaches-a-settle

```aicd
target: fcc18bff6 against release/next
```

## Findings

### 1. "New inspection" on the same view has a crafter take the late reversal in on the merged branch, after which the row reads "Applied" and the carry is gone

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/shared/new-inspection.ts:38`, `apps/desktop/src/daemon/chain/step.ts:497`, `apps/desktop/src/daemon/daemon-line-comments.ts:361`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merged-press.test.ts`, the probe of `## Probes` row 1; read `apps/desktop/src/shared/new-inspection.ts:38`, `apps/desktop/src/daemon/chain/step.ts:497`, `apps/desktop/src/daemon/chain-start-refusal.ts:141`
```

Why it matters: the reversal's own commit lapses the cleared inspection, so the view of a merged work item offers "New inspection" beside "Carry to an issue…". The two committed `after` shots show both. The press starts the chain, since neither `inspectionOffer` nor `whyNoStart` reads that the pull request merged. The first step owed is a fix pass for the decision that stands `reversed`.

The probe pressed it on a merged work item with one late reversal. The crafter's session ran and committed on the merged branch. The record then read `state: applied 32ee58e…`, and the lists held no `lateReversals`. So the row reads "Applied in" a commit that no pull request carries, and it offers no carry. That is the loss #1842 reports, and its first *Done when* item does not hold there: the reversal reached no record a settle reads, and the view no longer says so. The person also pays for the crafter's session and for each stage after it.

The offer stood before this work. This work states on the same screen that no stage takes the reversal in, and its own carry commit lapses the inspection too, so a person meets the offer again after each carry. The start after a rest, the change of a route and the retry of a pull request each refuse a merged pull request already (`apps/desktop/src/daemon/daemon-chain-start.ts:406`, `apps/desktop/src/daemon/route-change.ts:118`, `apps/desktop/src/shared/pull-request-retry.ts:30`).

The words "Inspection lapsed" are a different question. They are true of the branch's head, they stand today after any commit that follows a merge, and changing them belongs to an issue of its own.

```ts
// apps/desktop/src/shared/new-inspection.ts, before the line that offers `new` for a lapsed inspection.
// The refusal's words follow `route-change.ts` and `pull-request-retry.ts`.
if (pullRequest?.state === "merged") return { refused: `The work item's pull request #${String(pullRequest.number)} merged, so no step of its route is left to run.` };
```

The fix pass also owes these:

- The docstring of `inspectionOffer`, and the rule of `docs/architecture.md` that opens "The daemon runs a work item's review rounds", in both editions, which lists where the press starts the chain.
- `apps/desktop/test/new-inspection.test.ts:58`, whose merged case then reads the new sentence, with a lapsed and merged case and a withheld and merged case beside it.
- The view `merged` of the screenshot run, whose two `after` shots show the button.
- The other start a person's press reaches on a merged work item: a batch of line comments, which calls `startChain` at `apps/desktop/src/daemon/daemon-line-comments.ts:361`. The round read that path and did not run it.

```aicd
verdict: fixed ad56ca49f
answer: A work item whose pull request merged is offered no inspection, and the daemon refuses the press of an earlier window with the sentence a change of the route is refused with. The same refusal stands where every chain start of the daemon asks whether it may start, and before a send of comments, so no batch is committed and the comments stay pending. The send was run on the tree before the fix: on a merged work item whose chain rested or was parked it started a crafter's fix pass on the merged branch, and with no chain of the daemon's it committed the batch and left it to a pane. In those runs the reversal stayed `reversed`, since the fake role handed back no close block. A chain that was running when the pull request merged goes on, and a stage a person's own session runs in a pane is not held; `frame/design.md` names both as out.
location: `apps/desktop/src/shared/new-inspection.ts`, `apps/desktop/src/daemon/chain-start-refusal.ts`, `apps/desktop/src/daemon/comment-send.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md`, `docs/product.ko.md`, `docs/design.md`, `docs/design.ko.md`
```

### 2. The row, the documents and the changelog say that no stage takes the reversal in, and a stage can

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/decisions.ts:121`, `docs/architecture.md:428`, `docs/architecture.ko.md:428`, `docs/design.md:657`, `docs/design.ko.md:657`, `docs/product.md:37`, `docs/product.ko.md:37`, `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/changelog.md:5`, `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/user-flow.md:8`
evidence: executed `git grep -l -E "no stage takes|no stage and no settle|어느 단계도 (이 뒤집기를 )?받아들이지 않고|어느 단계도 어느 settle"` and the probe of `## Probes` row 1
```

Why it matters: the sentence is a universal about stages, and the probe of finding 1 breaks it. The fix of finding 1 narrows the gap and does not close it: the chain of a pane's session and a batch of line comments can still run a stage on the merged branch. The sentence comes from *User scenarios & acceptance* S1 of `frame/design.md`.

What holds in each of those cases is a statement about what merged. The search also printed `apps/desktop/test/view-decisions.test.ts`, which pins the sentence, `trail/phases/phase-3.md`, which owes no change, and `apps/desktop/test/role-bundle-frame.test.ts`, which speaks of another subject. It is a sample, since it finds only these words.

```text
apps/desktop/src/renderer/view/decisions.ts, LATE_SAYS, with its pin in apps/desktop/test/view-decisions.test.ts:
The commit that merged does not hold this reversal, so nothing that merged takes it in and no settle reads it.

docs/architecture.md:428:
... say on its row that the commit that merged does not hold the reversal, so nothing that merged takes it in and no settle reads it, and the view offers "Carry to an issue…" there.
docs/architecture.ko.md:428:
... 머지된 커밋에 이 뒤집기가 없으므로 머지된 것에는 반영되지 않았고 어느 settle도 읽지 않는다고 말하고, ...

docs/design.md:657:
... shows on the decision's row the sentence that nothing that merged takes the reversal in and no settle reads it, ...
docs/design.ko.md:657:
... 결정의 줄에서 머지된 것에는 이 뒤집기가 반영되지 않았고 어느 settle도 읽지 않는다고 말하고, ...

docs/product.md:37:
Where the commit that merged does not hold the reversal, the view says that nothing that merged takes it in and no settle reads it, and offers to carry it to an issue.
docs/product.ko.md:37:
머지된 커밋에 그 뒤집기가 없으면 작업 화면은 머지된 것에 반영되지 않았고 어느 settle도 읽지 않는다고 말하고, 이슈로 넘기는 길을 내놓습니다.

changelog.md:5:
... the decision's row says that nothing that merged takes it in and no settle reads it, and offers "Carry to an issue…".
user-flow.md:8:
The row says that nothing that merged takes the reversal in and no settle reads it

frame/design.md: S1, and the `to:` texts of `## Rule changes` that quote the three documents, in both editions.
```

```aicd
verdict: fixed ad56ca49f
answer: Each place says that nothing that merged takes the reversal in and no settle reads it, in the record's wording. The changelog and the user flow changed in a6b088841, the frame's design in 7d460396e and 4777cee82, and the frame's plan in 7d460396e and 36aa1def8. The finding's `git grep` run again prints three files. `trail/phases/phase-3.md` quotes the row as it read at the phase's own commit and stays as written; HEAD holds the new sentence. `trail/rounds/round-1.md` is this record. `apps/desktop/test/role-bundle-frame.test.ts` speaks of another subject.
location: `apps/desktop/src/renderer/view/decisions.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/design.md`, `docs/design.ko.md`, `docs/product.md`, `docs/product.ko.md`, `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/changelog.md`, `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/user-flow.md`, `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/frame/design.md`, `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/frame/plan.md`
```

### 3. Comments say the reversal came after the merge, where the code goes by whether the merged commit holds it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/late-reversals.ts:1`, `apps/desktop/src/daemon/decision-carry.ts:6`, `apps/desktop/src/daemon/decision-carry-checkout.ts:2`, `apps/desktop/src/daemon/daemon-carry.ts:3`, `apps/desktop/src/daemon/daemon-parts.ts:142`, `apps/desktop/src/daemon/daemon-reads.ts:230`, `apps/desktop/src/shared/protocol-carry.ts:6`
evidence: executed `git grep -n -i -E "came late|merged before the person|after (its|their|the) work item" -- apps/desktop/src/daemon apps/desktop/src/shared`
```

Why it matters: a reversal made before the merge on a branch that was not pushed again is late as well, as the new rule of `docs/architecture.md` says. An agent that reads the head of `late-reversals.ts` as the definition would compare times, which `frame/grounding.md` *Alternatives dropped* rejects. The command also prints lines on other subjects. The comments of the case files `daemon-late-reversals.test.ts` and `late-reversal-carry.test.ts` use the same words as titles, and the round asks no change of them.

```text
late-reversals.ts:1        Which reversals of a person's the merged commit of their work item does not hold (issue #1842): ...
decision-carry.ts:6        A reversal that the commit its work item merged at does not hold is carried in the work item's worktree (issue #1842), where no settle reads it, and the draft then says so.
decision-carry-checkout.ts:2   ... or the worktree of a merged work item whose merged commit does not hold the reversal (issue #1842), which `carry-place.ts` chooses.
daemon-carry.ts:3          ... or in the worktree of a merged work item whose merged commit does not hold the reversal (issue #1842): ...
daemon-parts.ts:142        The late reversals: the decisions that stand `reversed` in a merged work item's worktree and not at the commit that merged (`late-reversals.ts`).
daemon-reads.ts:230        ... since its preview says that the merged commit does not hold a reversal.
protocol-carry.ts:6        ... in that work item's worktree, for a reversal the merged commit does not hold, or may not hold (H2 of #1842, ...
```

```aicd
verdict: fixed ad56ca49f
answer: The seven comments say that the merged commit does not hold the reversal, or may not hold it, in the record's wording. The finding's `git grep` run again prints lines of `base-bring-up.ts`, `daemon-work-items.ts`, `daemon.ts` and `last-look.ts` alone, each on another subject.
```

### 4. No case holds that the dialog keeps a carry from the view apart from one of the settle for the same decision

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/carry.ts:64`, `apps/desktop/test/late-reversal-carry.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/late-reversal-carry.test.ts test/carry-dialog.test.ts test/view-carry.test.ts` with `workItemId` taken out of `keyOf`, exit 0, 21 cases passed
```

Why it matters: `keyOf` gained the work item's id, so what the person typed, a carry under way and the sentence said again at the next opening are kept for each place. Both places are offered for one decision where the clone lacks the merged commit (S3). With the id gone, the number of an issue that one place opened and could not write would stand in the other place's dialog, and no case would fail. `trail/phases/phase-3.md` says that no case holds it.

```text
In apps/desktop/test/late-reversal-carry.test.ts, a case whose clone lacks the merged commit and whose main checkout holds the decision `reversed` too:
open the carry from the view, type a number and cancel; open the settle's carry of the same decision and expect its field of a number to be empty; open the view's carry again and expect the number.
```

```aicd
verdict: fixed ad56ca49f
answer: A case of `apps/desktop/test/late-reversal-carry.test.ts` opens the carry of one decision from the view, types a number, opens the settle's carry of the same decision and finds the field empty, then opens the view's again and finds the number. Its work item stores a merged commit the clone lacks, and its record stands in the main checkout with the reversal. With `workItemId` taken out of `keyOf` the case fails.
```

## Confirmations

What matched: whether the change does what the issues ask, but for finding 1. For #1842 the comparison reads the head the pull request merged at and never the base, so a squash, a rebase, a merge commit and a settled base give one answer (`apps/desktop/src/daemon/late-reversals.ts`, `reversedAt`). A clone that lacks the commit, as after a branch deleted on the remote, reads `known: false` and keeps the offer. The list holds each late decision by its id. For #1859 `own.refused` is thrown before anything of the checkout or of `gh` is read, and a carry to a given number skips it. For #1857 `gh` reads the alias in a repository whose one remote it is.

What matched: whether what worked before still works. A message with no `workItemId` takes the queue, the folder and the trailer it took before, an `https` address is still handed to `gh` as an argument, and a window with an earlier daemon is sent no `lateReversals` and offers nothing new. A window that sent `workItemId` to an earlier daemon would name a commit the main checkout does not stand at, and that daemon refuses it as moved.

What matched: what a carry in the worktree commits. `commitPaths` names the record's path alone, so what else is staged or changed stays so. A rebase, a merge, a cherry-pick, a revert, a detached HEAD, another branch, a word not committed yet and work under way each refuse before `gh` opens an issue. No path of the carry pushes.

What matched: whether an address of `origin` reaches a shell or another repository. Each call takes its arguments as a list, and `gh` handed each odd host to `ssh -G` as one argument, with no command run and no file written (`## Probes` row 3). The opening and the read of an issue take `--repo` with the address the draft named, and the issue's own address is held to it.

What matched: whether the tests protect the change, but for finding 4. The seams between the daemon's modules and from the window to the daemon are held by the mutation claims of the phase records, which name the replaced text and the case files of both sides.

What matched: the committed screenshots. Between the two pairs the view `merged` differs in the sentence and the button on the decision's row, in the column's scroll and in the commits' short ids.

What matched: `## Rule changes` against the diff. Each `from:` stands in its document on the base and each `to:` in its document at the target, in the section named, and no hunk of the three documents lacks an item (`## Probes` row 4).

One subject: `apps/desktop/src/renderer/index.html` It holds the window's one page, its markup and its style, and `scripts/file-sizes.mjs` names it an exception; the change adds two rules for the decision's row.

One subject: `apps/desktop/src/renderer/renderer.ts` It holds the wiring of the window's modules, and the change adds only which place the dialog of a carry gives the person back to.

One subject: `apps/desktop/test/screenshots-views.ts` It holds the steps that bring each view of the screenshot run up, and the change adds to the steps of the view `merged` alone.

The pair `case-candidates.mjs` names stands: `daemon-carry.test.ts:402` ends the carry of a main checkout, in the queue of its changes, and `daemon-late-reversals.test.ts:330` ends one in a worktree's turn, which the daemon's close waits for in another way.

## Nits

| What differs | Location |
|---|---|
| S1 has the row say "that the work item had merged by then", and the row says that the commit that merged does not hold the reversal. Wording that holds: "then the row of the decision says that the commit that merged does not hold the reversal", with the rest as finding 2 gives it. | `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/frame/design.md:30` |
| S6 has the drafted body say "that the work item had merged when the person reversed the decision". Wording that holds: "The drafted body says that the commit that merged does not hold the reversal, or that Owlery could not read that commit." | `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/frame/design.md:35` |
| Phase 2 "tells which reversals came after the merge". Wording that holds: "tells which reversals the merged commit does not hold". | `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/frame/plan.md:28` |
| The phase record says that the items of `## Rule changes` say "made after the merge" and that one paragraph has no item. The items were rewritten after it and now quote the documents. | `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/trail/phases/phase-3.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a second issue is opened after the app itself restarts between an issue opened with no commit and the next press. The daemon keeps nothing of a carry once it is answered, and the page keeps the issue's number in memory alone, so by reading it can be. It stood so before this work. | `apps/desktop/src/daemon/daemon-carry.ts`, `apps/desktop/src/renderer/carry.ts` | the orchestrator |
| Whether two repositories of the window with one remote may each open an issue for one decision. The key of a waiting carry holds the repository's id, so by reading they do not know of each other. It stood so before this work. | `apps/desktop/src/daemon/daemon-carry.ts` | the orchestrator |
| Whether "no settle reads it" needs a limit for a person who merges the branch into its base again by hand after the reversal, where a settle then reads it. | `apps/desktop/src/renderer/view/decisions.ts:121` | the orchestrator |
| The alias read with a real alias in the person's own SSH configuration. The round ran the machine's `gh` on odd hosts alone and takes the real run from `trail/phases/phase-1.md` as a claim. | `apps/desktop/src/daemon/origin-repository.ts` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck, `unverified` as `gaps.md` states. | `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merged-press.test.ts`: a daemon on the world `stageWorld("cleared")` with fake roles, one decision committed, the stored pull request set to `merged` at that head, the decision reversed through `reverseDecision`, then `startInspection` | Exit 0. Before the press `lateReversals` named decision 1 with `known: true`, and `inspectionOffer` gave `new`. The answer was `inspectionStarted`. The chain ran a fix pass that finished and a round that failed on the fake proofer's record. The roles were crafter and proofer. After it `lateReversals` was absent, the decision read `applied`, and the merged branch had gained "fix: end the greeting" and "chore: record the fix pass of round 1". |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/late-reversal-carry.test.ts test/carry-dialog.test.ts test/view-carry.test.ts`, with `workItemId` taken out of `keyOf` in `apps/desktop/src/renderer/carry.ts` | Exit 0, 21 cases passed: no case failed on the break. |
| `gh repo view --json url,hasIssuesEnabled` in a scratch repository whose one remote was in turn `git@-oProxyCommand=touch…:o/n.git`, `ssh://-oProxyCommand=…/o/n.git`, `git@-Epwn:o/n.git`, `git@-Fpwn:o/n.git`, `git@$(touch pwn):o/n.git` and one with a line break, with an `ssh` first on `PATH` that notes its arguments | Exit 1 for each, with "none of the git remotes configured for this repository point to a known GitHub host" or "no git remotes found". `ssh` was called with `-G` and the host alone, and no file was made. |
| A script that looks up each `from:` of `## Rule changes` in its document at `origin/release/next` and each `to:` in its document at the target, with the heading above it | Each was found, under the section its item names. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Exit 0 each: three files past the guide, and one pair. Each is judged under `## Confirmations`. |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>` on the committed tree, `<root>` being the worktree | Exit 0. It named the round records, the gate record and the inspection as not written yet. |
