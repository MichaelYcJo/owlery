# Review round 2: 1797542312-merge-offered-on-a-body-without-the-inspection

```iadd
target: 4035dcbf9, fixes 11dc4cb3d..4035dcbf9
```

This round checks the fixes made after round 1. The range holds the merge of the base at 9b5426029, whose second parent is `5ffeda861`, the commit of #1351 (pull request #1492). So the round reviewed two things. The first is the branch's own commits, dc73a4301, c06226c91, c85b51f4b, 8f21b0096 and 4035dcbf9. The second is the merge's resolution in `followHead`. It held both against the tree as merged, and it did not review the base's own text. Since that merge, the base has moved to `6e5577830`. The `## Not judged` row names what the next merge owes.

Carried from round 1 without checking again: where the watch, the adoption and the delegated merge live in `apps/desktop/src/daemon/daemon-pull-request.ts`, and what `daemon-reads.ts#ReadsSubject.scheduleCommitRead` and `daemon-clients.ts` do with a closed socket. This round reached every verdict below itself, at the target.

The fix pass named three things for this round to judge:

- **The sentence of `trail/phases/phase-1.md`** "A daemon with no client connected holds no reading of the branch" is false at HEAD, and stays false. A phase record's account of the build is no record a later step acts on (`agents/proofer.md` *A round reads the records a later step acts on*), so the sentence gives no finding and no nit. No such record states the claim. `git grep -n -i -e "no client" -e "holds no reading" -e "last reading" -e "kept reading" -e "no window"` over the work item's directory at HEAD printed only the phase record, round 1 and `frame/design.md:61`. That row's Given ("whose branch's last reading holds a cleared inspection") is a case in which the rewrite goes. It does not say the rewrite goes only then, so HEAD does not contradict it.
- **#1351's changelog fragment** says the watch asks git for the branch's head "where GitHub's head is not the commit the daemon sent and the daemon's last reading of the branch holds that head cleared". At HEAD the watch also asks git where that reading is missing or stands at another head (`daemon-pull-request.ts:502-505`). The fragment says when git is asked and never says it is asked only then, so it stays true. It does not reach a person's view either: what a person sees is that the body is written, and this work's own `changelog.md` says that in its first and third items. Neither changelog needs a change.
- **`pull-request-watch.ts#owesMerge`** (`pull-request-watch.ts:49`) reads a routing's `Merge` row from the kept reading. This is no finding and needs no follow-up. Where the person chose the merge, `mergeChosen` answers from the stored route, which no reading changes. Otherwise the kept reading decides only whether `mergeRead` runs. That decides whether the pull request carries the hold of `chain/pull-request.ts:137`, which says Owlery does not merge it either way. The merge itself is decided by the routing that `mergeRead` reads from git at the branch's head. So a stale reading can at most leave that hold sentence off a pull request until a window connects. A window's hello re-reads git and makes every followed pull request due (`daemon-clients.ts:223`), so the stale state ends when a person looks.

`test/pane-links.test.ts` passed at both commits, nine cases of nine each time (`## Probes`). The case "shows a card under a link the pointer rests on" passed at HEAD in 5.2 s and at the base in 5.3 s. So the two failures the fix pass saw are not this change's, and this round could not reproduce them.

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `followHead` now asks git for the branch's head wherever the daemon's reading is missing or stands at another head than GitHub's (`daemon-pull-request.ts:502-505`). It reads the inspection only where git names GitHub's head, and it keeps #1351's check only where git was not asked (`daemon-pull-request.ts:511`). So a reading kept after the last window left no longer stalls the delegated merge. Also, `docs/architecture.md:386` holds again: the daemon rewrites the body at a head it did not send that is the branch's head and holds a cleared inspection. The close's `answer:` lists what the replaced lines decided and names a case for each kept input. Reading the fix diff, this round found no other input. The input "no reading and the branch at another head" runs the same branch of the condition (`reading?.head !== read.head`) as the new case of the branch that left. The case "writes the inspection into the body ... (#1463, round 1 finding 1)" (`test/chain-pull-request.test.ts:586`) opens the state of the finding: a reading kept at an earlier head, with GitHub's head cleared. The case "writes no body and merges nothing ... (#1463, round 1 finding 1)" (`test/chain-pull-request.test.ts:595`) holds the git read. Break E of `## Probes` replaced that read with GitHub's head, and that case failed on the edit while the first passed. The close reports one surviving mutant, and break E is that mutant: it is now red. The defect is a reading left stale, and no race. Read and executed.

The close claims that "a read at a current reading asks git no more than #1492 does". The code differs in one case. The stage has pushed a later head, the daemon's reading stands at it, and GitHub still lists the earlier head. There `reading?.head !== read.head` holds, so each read of the short wait asks git once (`daemon-pull-request.ts:502-503`), where #1351's code asked nothing because `rewriteOf` returned null first. This is one `git rev-parse` a read while GitHub lags, and nothing changes in what the read stores, so it is no finding. The same holds for the inspection read at `daemon-pull-request.ts:504`. With no window connected, it runs again at each short-wait read while the branch stands at GitHub's head and the inspection there is not cleared, or while a failed rewrite waits out its rest wait. `mergeRead` already reads that inspection at each read where the merge is owed.

What matched: whether the change does what the issue asks. It does, now also with no window connected. A pull request the look adopts, or the watch reads, at a cleared head the branch stands at has its body written before the merge's reads. This holds whether the daemon's reading is current, kept from before the last window left, or missing (`daemon-pull-request.ts:500-511`, `pull-request-watch.ts:99-106`). Read, and executed by break E.

What matched: whether what worked before still works. Inside `followHead`, #1351's check that the branch still stands at GitHub's head now runs only where git was not asked first. Where git was asked, it named GitHub's head, or `rewriteOf` was given no reading and returned null. So every read that rewrites has had the branch's head confirmed by git at that read, as at the base. The merge's resolution at 9b5426029 kept both blocks, and dc73a4301 and c06226c91 joined them. `watchedAtOlderReading`, the base's helper for #1351's two cases, keeps its assertions. Only one of its comments changed. Read.

What matched: whether the tests protect the change. The fix diff touches the seams from `followHead` to git (`branch-since-base.ts#branchHead`), to `inspectionOf` and to `rewriteOf`, and the skip of #1351's check. The close reports four mutants on these seams. This round ran break E again, on the git read. Two edits stay without a case, and neither can be told apart by behaviour. One drops `head === undefined &&` and asks git twice. The other keeps the stale reading where git names another head, and `rewriteOf` returns null for it either way. Executed and read.

What matched: the two new cases read under `skills/code-review/when-a-case-acts.md`. Each case drives a daemon it does not own. Each next act or read waits on a state the daemon sets. The window's reading is awaited through `window.until` on the work item's commits. The daemon reads the branch only on its timer (`commitPollMs` of ten minutes) or at a hello, so the reset and the push after `window.socket.close()` start no read. The case of the branch that left asserts after the watch's second `pr view`. The watch follows the pull request only once the adoption has stored it, so the adoption's `followHead` has ended by then. Read.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no new or changed case is a candidate to remove or merge. Executed.

What matched: the suite label. `gaps.md` `## Not verified` names the orchestrator for the broad gate. It now also names the orchestrator for the built-app run over the fix pass's change of `followHead`, which the fix pass did not take whole. Read.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the one subject of a work item's pull request: the stage that sends it, the watch, the adoption and the delegated merge. The fix range changed only `followHead`'s read of the branch for the body's rewrite.

One subject: `apps/desktop/test/chain-pull-request.test.ts` still holds the cases of a chain's pull request stage and the merge that follows it. The fix range added two cases of that merge's adoption after the last window left, over one helper. At 984 lines it stands 16 under the limit of 1000 that `scripts/file-sizes.mjs` sets, so the next case added to this file comes close to the limit.

## Nits

| What differs | Location |
|---|---|
| The row on #1351 names only a case of `apps/desktop/test/chain-pull-request.test.ts` as where both works change. #1351 also added a check to `followHead` in `apps/desktop/src/daemon/daemon-pull-request.ts`, and the merge at 9b5426029 resolved a conflict there. | `agentory/threads/1797542312-merge-offered-on-a-body-without-the-inspection/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The next merge of the base. Since 9b5426029 the base has taken #1420's change of `mergeOwed` (9998a799b) and #1444's change of the stand-in for `gh` (e1cc7571d). After #1444, a call takes the answer that stands when the stand-in counts it. The rows of *Overlap with the release* on both items name the runs that the later merge owes: `test/pull-request-owed.test.ts`, `test/daemon-pull-request.test.ts` and `test/chain-pull-request.test.ts`. The last of these holds the two cases this fix range added, which set the look's `list` answer after counting the calls. This round's target does not hold that merge. | `agentory/threads/1797542312-merge-offered-on-a-body-without-the-inspection/frame/plan.md` *Overlap with the release* | the orchestrator |
| The runs on the real path, the screenshot run, the cost of the watch's reads in GitHub's points, the built-app run over the fix pass's change and the broad gate | `gaps.md` `## Not verified` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2`, from the repository's top | Named `apps/desktop/src/daemon/daemon-pull-request.ts` (847 lines, 833 at the merge base) and `apps/desktop/test/chain-pull-request.test.ts` (984, 899 at the merge base). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2`, from the repository's top | Printed no line, exit 0. |
| `node scripts/test-in-electron.mjs test/pane-links.test.ts` in `apps/desktop` at HEAD 4035dcbf9 | Exit 0, nine cases of nine passed. "shows a card under a link the pointer rests on" took 5229 ms. |
| The same command with the tree of `origin/release/v0.10.2` at `6e5577830` put in the worktree through a scratch index (contract rule 22), restored to HEAD after, `git status --porcelain` empty before and after | Exit 0, nine cases of nine passed. "shows a card under a link the pointer rests on" took 5333 ms. |
| Break E: `head = await branchHead(repository.folder, item.branch);` at `daemon-pull-request.ts:503` replaced with `head = read.head;`, then `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts -t "round 1 finding 1"` in `apps/desktop`, restored after | Exit 1. "writes no body and merges nothing ... the branch has left the pull request's head" failed, at `expected [ [ 'pr', 'edit', …(3) ] ] to deeply equal []`. "writes the inspection into the body ... and merges it" passed. |
