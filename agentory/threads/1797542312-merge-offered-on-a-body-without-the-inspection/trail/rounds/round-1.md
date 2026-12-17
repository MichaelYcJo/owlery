# Review round 1: 1797542312-merge-offered-on-a-body-without-the-inspection

```iadd
target: 9391b2f89 against origin/release/v0.10.2
```

This is the work item's first round, so it carries no fact from an earlier round, and every verdict below was reached at the target. The diff was read against the merge base `90c6132ee`. The base has since moved to `5ffeda861`, whose #1492 changes the same function as finding 1, and the row of `## Not judged` names what that leaves for the merge of the base.

## Findings

### 1. With no window connected, a pull request found open at a head that cleared after the window closed is never written, so Owlery's delegated merge holds until a window connects

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:496-501`, `apps/desktop/test/chain-pull-request.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-pull-request.ts:496-503`, `apps/desktop/src/daemon/pull-request-watch.ts:100`, `apps/desktop/src/daemon/daemon-reads.ts:160-168`, `apps/desktop/src/daemon/daemon-reads.ts:284`, `apps/desktop/src/daemon/daemon-reads.ts:293`, `apps/desktop/src/daemon/daemon-work-items.ts:402`, `apps/desktop/src/daemon/daemon-clients.ts:203-207`, `apps/desktop/src/daemon/daemon-clients.ts:398-403`, `apps/desktop/src/daemon/chain/pull-request.ts:149`, `docs/architecture.md:386`
```

Why it matters: the acceptance row *The delegated merge of a pull request found open* of `frame/design.md` promises that the body is written when the look adopts the pull request, and that the merge then goes at that head. The build fills the case of a daemon with no window by reading the branch itself, but only where the daemon holds no reading at all. The phase record claims that a daemon with no client connected holds no reading of the branch, and the comment at `daemon-pull-request.ts:496` says the same. The code does not bear that out. The daemon keeps its last reading after the last window leaves. `daemon-reads.ts:167` stops the reads while no client is connected, and nothing removes a reading then: the map is cleared only when the branch is gone (`daemon-reads.ts:284`) or the work item is removed (`daemon-work-items.ts:402`), and a socket's close removes the client alone (`daemon-clients.ts:203-207`). The daemon also keeps running with no window while a pane stays alive (`daemon-clients.ts:401`), and a pane's session is the one that opens the pull requests this issue is about.

So the case runs like this. A window reads the branch at head A and then closes. A pane's session commits the inspection at head B, pushes B and opens the pull request. The look adopts it at B with `pushed` `""`. `followHead` finds a reading, so it reads no branch, and `rewriteOf` returns null because the reading's head A is not GitHub's head B (`pull-request-watch.ts:100`). `mergeRead` then reads B and its cleared inspection from git itself, and `mergeOwed` holds the merge with H2's sentence (`chain/pull-request.ts:149`). Every read of the watch after that repeats this, once each 30 seconds, until a window connects and its reading reaches B. No wrong merge goes out, because the hold fails closed. But the merge the person delegated waits for a window, which `pull-request-watch.ts#owesMerge` says it does not need. This also breaks `docs/architecture.md:386`, which says the daemon rewrites the body each time its watch reads an open pull request at a head it did not send that is the branch's head and holds a cleared inspection. Before this change the same stale reading let such a merge go with the person's body, so the H2 hold turns a wrong merge into a stalled one in this state.

The fill also reads the inspection at the branch's head where that head is not GitHub's head. There `rewriteOf` rewrites nothing, so the read is wasted, and with no window it is repeated at each 30-second read of every followed pull request whose head is not `pushed`. That includes a pull request found open at a head that never clears. `inspectionOf` runs several git reads (`inspection-state.ts#workItemInspection`), so the cheaper order is the branch's head first and the inspection only where that head is GitHub's head.

The fix reads the branch wherever the daemon's reading is missing or stands at another head than GitHub's, and reads the inspection only where the branch stands at GitHub's head. A case in `apps/desktop/test/chain-pull-request.test.ts` should hold it. In that case one daemon has a client that reads the branch at an earlier head and then disconnects. The head then moves to a cleared one, which is pushed, and the pull request is adopted there. The case then asserts the edit before the merge's reads, and the merge itself. The comment's claim is rewritten in the same commit.

```ts
    // The daemon reads the branch only while a client is connected (`daemon-reads.ts#ReadsSubject.scheduleCommitRead`) and keeps its last reading after the last client leaves, so where it holds none, or holds one at another head than GitHub's, and the head is one the body may be rewritten for, the branch's head is read now, as the merge reads it (`mergeRead`), and the inspection only where the branch stands at GitHub's head, the one head `rewriteOf` rewrites at.
    let reading: RewriteReads["reading"] = this.branches.get(item.id);
    if (reading?.head !== read.head && read.state === "open" && read.head !== read.pushed && item.branch !== null) {
      const head = await branchHead(repository.folder, item.branch).catch(() => null);
      if (head === read.head) reading = { head, inspection: await this.inspectionOf(item, head) };
    }
```

The method doc of `followHead` at `daemon-pull-request.ts:489-490` is rewritten to match: "It reads the branch's head itself where the daemon's reading of the branch is missing or stands at another head than GitHub's, and the inspection there only where the branch stands at GitHub's head." The base's #1492 adds a check to the same function, after `rewriteOf`, that the branch still stands at GitHub's head. Where the fix pass merges the base first, the head this block read answers that check, so `followHead` asks git for the branch's head once per read.

## Confirmations

What matched: whether the change does what the issue asks. It does, for a pull request this build's look adopts. The adoption stores `pushed` as `""` (`daemon-pull-request.ts:666`) and writes the body before it asks the merge (`daemon-pull-request.ts:667-668`). The offer and the press refuse until the body is written (`merge-offer.ts:89`, `daemon-merge-pull-request.ts:161`). The delegated merge holds with H2 (`chain/pull-request.ts:149`). `docs/aicd.md` item 7 and its `.ko.md` edition say the merge waits for the written body. Read, and executed by breaks A to D of `## Probes`. A pull request an earlier build adopted keeps its offer. The issue leaves that open, and `frame/design.md` *Scope* puts it under *Out* with a rejected alternative that says why.

What matched: whether what worked before still works. The pull request stage's judgment (`chain/pull-request.ts:26-30`) owes the stage for `pushed` `""`, which the frame's scenario *The chain's pull request stage* asks for. The watch's rewrite of a head the person pushed reads as before where the daemon holds a current reading. A body rewrite that fails at a head the person pushed now shows H2's hold in place of a check's hold, which the `chosen` row on H2 names. The exception is finding 1. Read.

What matched: whether the tests protect the change. Each of the four seams the diff adds in `daemon-pull-request.ts` was broken in turn. Those seams are the adoption's call of `followHead`, the `pushed` the merge's decision is given, the fill of the branch's reading, and the adoption's first wait. Each break failed a case of `test/chain-pull-request.test.ts` or `test/daemon-pull-request.test.ts` (`## Probes`). Executed.

What matched: the gaps the build filled. The adoption's first wait is the same expression as the watch's own wait at `daemon-pull-request.ts:455`, and the `chosen` row on the 30-second wait holds it. The two existing cases of `test/daemon-pull-request.test.ts` that now run with `prPollMs` of a minute assert the first read's calls. Their facts stay as they were, and the new case of the short wait holds what the longer wait leaves out. Break D failed that case. The fill of the branch's reading is finding 1. Read and executed.

What matched: the new cases at `pushed` `""` in `test/merge-offer.test.ts`, `test/pull-request-watch.test.ts` and `test/pull-request-owed.test.ts` each run code an existing case of their group already runs, but each holds the empty value as an input of its own. A guard that reads `""` as "nothing sent yet" would pass the group's existing cases and fail these. The build's mutant on `rewriteOf` was such a guard. Read.

What matched: `## Rule changes`. Each of the four `to:` texts stands once in `docs/aicd.md` or `docs/aicd.ko.md`, and neither `from:` text of the press's clause remains (`git grep -c -F` on each, executed). Read for meaning, the Korean edition says what the English one says. In the press's clause the English puts the adopted pull request in a relative clause ("of which ... stores none until"). The Korean joins it to the condition with `커밋이며, ... 없는 것`. Read as a condition, that conjunct is a fact that always holds, so the condition reads the same.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no new or changed case is a candidate to remove or merge. Executed.

What matched: the suite label. `gaps.md` `## Not verified` names the orchestrator for the broad gate and for each run on the real path that the plan's *Verified by* cell gives it, and the phase record labels its runs as runs of the phase's files. Read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the one subject of a work item's pull request (the stage that sends it, the watch, the adoption and the delegated merge), and what it grew by serves the adoption's store, its rewrite of the body and the branch read for that rewrite.

One subject: `apps/desktop/test/chain-pull-request.test.ts` still holds the cases of a chain's pull request stage and the merge that follows it, and the case it gained is that merge's hold on a pull request found open.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| How the fill of finding 1 and the base's #1492 check, both in `followHead`, combine at the merge of the base. #1492 merged into the release branch after this branch was cut, and *Overlap with the release* does not list it. This round reviewed the branch against its merge base and not that merge. | `apps/desktop/src/daemon/daemon-pull-request.ts`, `followHead` | the orchestrator |
| The runs on the real path of the scenarios *A pull request found open at a cleared head* and *The rewrite fails or cannot go*, and the GitHub points one read of the watch costs (G7) | `gaps.md` `## Not verified` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, from the repository's top | Named `apps/desktop/src/daemon/daemon-pull-request.ts` (841 lines, 830 at the merge base) and `apps/desktop/test/chain-pull-request.test.ts` (888, 861 at the merge base). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, from the repository's top | Printed no line, exit 0. |
| Break A: the fill's condition at `daemon-pull-request.ts:498` prefixed with `false &&`, then `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t "pane's session"` in `apps/desktop`, restored after | 2 failed: "merges, with no client connected, the cleared pull request a pane's session opened ..." and "merges nothing of the pull request a pane's session opened where the rewrite of its body is refused ...". |
| Break B: `pushed: read.pushed` at `daemon-pull-request.ts:569` replaced with `pushed: viewed.head`, then the same command, restored after | 1 failed: "merges nothing of the pull request a pane's session opened where the rewrite of its body is refused ...". |
| Break C: the adoption's call `found = await this.followHead(held, found, cli);` at `daemon-pull-request.ts:667` commented out, then the same command, restored after | 2 failed: the two cases named under break A. |
| Break D: the adoption's wait at `daemon-pull-request.ts:675` reverted to `found.checks === "pending" ?`, then `node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t "look found open again after the short wait"` in `apps/desktop`, restored after | 1 failed: "reads a pull request the look found open again after the short wait ...", timed out waiting for two more reads. |
