# Review round 2: 1798017252-a-decision-reversed-after-the-merge-reaches-a-settle

```aicd
target: 964970b15, fixes fcc18bff6..964970b15
```

## Findings

### 1. A send of comments on a merged work item is refused with a sentence about the route, which says neither that the comments can never be sent nor where to take them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/comment-send.ts:119`
evidence: read `apps/desktop/src/daemon/comment-send.ts:23`, `apps/desktop/src/daemon/comment-send.ts:119`, `apps/desktop/src/daemon/pull-request-find.ts:41`, `apps/desktop/src/renderer/line-comments.ts:144`
regression: round-1#1
```

Why it matters: a work item whose pull request merged keeps the Changes tab with its "+", its composer and an enabled "Send comments". A person who reads the merged diff can write several comments, and learns at the send alone that "no step of its route is left to run". The sentence is about a route, and the person asked about comments. Every other hold of this module ends with time or with an act of the person's, and its sentence names that act: "Send the comments once it rests", "Commit it or remove it before you send". This one never ends, since the daemon looks for no other pull request once one merged. The comments then count as pending until the person removes them or deletes the work item.

The refusal itself stands, for a pane's chain as well as for the daemon's. The batch a pane takes in is a commit on the merged branch, and the order that pane reads next owes a fix pass for the reversal, which writes it as applied there. The person can still tell the pane's session what to change in the terminal.

```ts
// apps/desktop/src/daemon/comment-send.ts:119. The words serve a batch of line comments and a hand of what others wrote.
if (item.pullRequest?.state === "merged") return `The work item's pull request #${String(item.pullRequest.number)} merged, so no pass of a crafter's takes the comments in. They stay here unsent: copy what still holds into a new work item or an issue.`;
```

The fix pass also owes the sentence in `apps/desktop/test/comment-send.test.ts:129` and at the send in `apps/desktop/test/daemon-new-inspection.test.ts`, and `frame/design.md` *Scope* item 7, which says that each of the three refusals gives the sentence of a change of the route.

```aicd
verdict: fixed aa6b19241
answer: The refusal of a send takes the record's sentence, and the frame's Scope item 7 and S22 no longer say that the three refusals share one. Both cases failed with the new sentence in the code and the old one in the cases, then passed.
```

### 2. The frame's sentence on a chain that was running at the merge leaves out that the chain opens a second pull request, and that a chain can still start until the daemon has read the merge

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/frame/design.md:24`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_starts.test.ts`, the probe of `## Probes` row 1; read `apps/desktop/src/daemon/pull-request-watch.ts:63`, `apps/desktop/src/daemon/pull-request-send.ts:126`, `apps/desktop/src/daemon/github.ts:76`
regression: round-1#1
```

Why it matters: an issue is to be filed from this sentence, and it says only that the chain "goes on to its end" and can write the reversal as applied on the merged branch. The probe ran one. While the chain runs, the watch does not read the pull request, so the store keeps it as open. The chain took the reversal in, ran a round, the gate and the inspector, and its last stage found no open pull request of the branch and called `gh pr create`. So the person gets a second pull request they did not ask for, which after a squash holds the merged work's commits again beside the reversal. In that case the reversal is not lost, which is another defect than the one the sentence names.

The same follows for a chain that starts after the merge and before the daemon has read it. The watch reads an open pull request with settled checks every five minutes, and at once only at a merge pressed in Owlery, a window that connects or a press of the refresh. A person who merges on GitHub, comes back and presses "New inspection" within that time meets it.

```md
- **A stage that a pane's session runs on the merged branch, a chain that was running when the pull request merged, and a chain started before the daemon read the merge.** The first is the person's own act in a terminal, whose order the daemon only prints. The second goes on to its end, and the third runs as it does: the daemon does not read the pull request of a work item while its chain runs, and otherwise reads one whose checks have settled every five minutes. A pane's stage can still write the reversal as applied on the merged branch, in a commit no pull request carries. A chain of the daemon's writes it as applied too, and its pull request stage, which finds no open pull request of the branch, opens a second one that carries it.
```

```aicd
verdict: fixed aa6b19241
answer: The frame takes the record's sentence, and names the issue that holds the two chains, #1892. A second pull request a person opens by hand is #1893.
```

## Confirmations

```aicd
confirms: round-1#1
```

What holds: `apps/desktop/src/shared/new-inspection.ts:39` offers nothing for a merged pull request, and `apps/desktop/src/daemon/chain-start-refusal.ts` refuses before it reads the route, the records or git. Every start of the daemon's goes through that refusal (`apps/desktop/src/daemon/daemon-chain-start.ts:276`), and `apps/desktop/src/daemon/comment-send.ts:119` refuses both kinds of batch before a commit. The probe started a chain in two more ways on a merged work item, an answer to a parked chain and the daemon's start after a cut, and no session ran in either. The four new shots of `merged` hold no "New inspection" after the change.

```aicd
confirms: round-1#2
```

What holds: the row, both editions of the three documents, the changelog, `user-flow.md` and the frame say that nothing that merged takes the reversal in and no settle reads it. The search of round 1 finds the old words in `trail/phases/phase-3.md`, in the round's own record and in one test that is about another sentence.

```aicd
confirms: round-1#3
```

What holds: the seven comments say that the merged commit does not hold the reversal, or may not. A search of `apps/desktop/src` for a reversal that "came after" the merge finds none.

```aicd
confirms: round-1#4
```

What holds: the new case of `apps/desktop/test/late-reversal-carry.test.ts` fails with `workItemId` taken out of `keyOf`, at the empty number it expects in the settle's dialog, and the file's five other cases pass (`## Probes` row 2).

What matched: which starts can stand on a merged pull request, and whether a refusal is said. An answer to a parked chain, and a chain the daemon's end cut, were run: each leaves the chain `stopped` with "The chain did not go on after the answers." or "The chain did not start again after the daemon's end.", then the sentence that the pull request merged, and the line reads "Needs you". The answer is committed to the record. A request's turn takes the same refusal and stores the same sentence (`apps/desktop/src/daemon/request-hold.ts`, `turnStopped`), by reading. A creation stores no pull request, and the look adopts an open one alone, so none stands merged at that start. The bring-up runs from the read of an open pull request, and carries a refusal on that pull request (`apps/desktop/src/daemon/daemon-bring-up.ts:142`). Nothing waits in silence.

What matched: whether the person can end that line. A chain stopped so reads "Needs you" until the work item is archived, which its view offers. The chain that rested on a usage limit does the same today, so the round names it and raises no finding.

What matched: the merge of the base, `ea6654b7f`. Git made it with no conflict and no change by hand. Of the files the fix changes, what came with it changed `docs/architecture.md` and its twin alone, in other rules than those of this work, and the work item's diff reads the same against the merged tree.

What matched: the shots. Between the old and the new the "New inspection" button is gone, the sentence beside the mark takes its width, and the row's new sentence and "Carry to an issue…" stand whole in both appearances. The "before" shots were made again on the merged base and still show the button.

What matched: `## Rule changes` against the diff, the six new items among them, in both editions (`## Probes` row 3).

One subject: `apps/desktop/src/renderer/index.html` It holds the window's one page, its markup and its style, and `scripts/file-sizes.mjs` names it an exception; the fixes do not touch it.

One subject: `apps/desktop/src/renderer/renderer.ts` It holds the wiring of the window's modules, and the fixes do not touch it.

One subject: `apps/desktop/test/screenshots-views.ts` It holds the steps that bring each view of the screenshot run up, and the fixes do not touch it.

The pair `case-candidates.mjs` names is the one round 1 judged, and it stands: `daemon-carry.test.ts:402` ends the carry of a main checkout, in the queue of its changes, and `daemon-late-reversals.test.ts:330` ends one in a worktree's turn. The command names no case the fixes added.

## Nits

| What differs | Location |
|---|---|
| The changelog names "Send comments" as refused, and the hand of what others wrote on the pull request and of failed checks is refused as well. Wording that holds: "and "Send comments" and "Hand to the crafter" are refused with the comments kept". | `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/changelog.md` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether Owlery should follow a second pull request that a person opens by hand from the branch of a merged work item. The daemon looks for none once one merged, so the view goes on naming the merged one, and now every start is refused with it. The follow-up then gets its inspection from a pane's chain alone, where a start of the daemon's gave one before. The daemon opened and followed no such pull request before this work either, unless the merge was not read yet. It is an issue of its own beside the one of finding 2. | `apps/desktop/src/daemon/pull-request-find.ts:41` | the orchestrator |
| A request's turn on a merged work item, which the round read and did not run: its probe's batch was not ready, so the daemon refused the answers. | `apps/desktop/src/daemon/daemon-chain-start.ts:481` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck after the fix pass, `unverified` as `gaps.md` states. | `agentory/threads/1798017252-a-decision-reversed-after-the-merge-reaches-a-settle/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_starts.test.ts`: a daemon on the world `stageWorld("cleared")` with fake roles and a stand-in for `gh`, with the stored pull request and chain set for each start | Exit 0 in two runs. Parked and answered on a merged pull request: `stopped` with the sentence, no session, and the answer's commit alone. Cut by the daemon's end on one: `stopped` with the sentence, no session. A press while the pull request was open, which `gh` read as merged once the crafter worked: the store kept it as open for the 1.5 s the round held the crafter, with a watch of 0.2 s. After it the stages fix-pass, round, gate, inspection and pull-request finished, the calls of `gh` held `pr create`, and the decision read `applied`. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/late-reversal-carry.test.ts`, with `workItemId` taken out of `keyOf` in `apps/desktop/src/renderer/carry.ts` | Exit 1: the new case failed, and five passed. |
| The script of round 1 that looks up each `from:` and `to:` of `## Rule changes` | Each was found, under the section its item names. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Three files past the guide, and one pair. Each is judged under `## Confirmations`. |
| `node scripts/documents-check.mjs` | It passed: 8 documents, each with its Korean twin. |
