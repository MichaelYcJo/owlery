# Review round 2: 1798017255-a-closing-release-waits-for-work-the-person-kept

```aicd
target: e06281286, fixes 166d57741..e06281286
```

This round reads the fixes of round 1 and the merge of the base at `0c25fe594`. It leaves nothing open. From round 1 it carries where the watch, the look and the hold live, and what the base's sources did. Every verdict below was reached again at the target.

One defect that stood before this work was run and belongs in an issue of its own: a work item whose worktree goes while it holds its base's bring-up turn keeps the turn. *Not judged* gives it, with a fix of one line.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```

What holds: the close reads each work item of the release as merged where GitHub's list names its pull request merged, whoever has the merge. The store takes that merge for one it held closed, before the hold is applied, so delegated work left out gets it too. The replaced line handled delegated work alone, and that is kept. The three cases on a pull request stored closed and then listed merged pass at the target and fail with the base's sources, since the base's store stays closed. The five mutants the close's `answer:` names were read against the code and not run again.

```aicd
confirms: round-1#2
```

What holds: with the worktree's folder gone, the pull request of a merge Owlery owes says that Owlery does not merge it, why, and that the merge on GitHub is the person's. The two cases on it in `watch-merge.test.ts` pass at the target and fail with the base's sources. The probe on the bring-up turn stored that sentence at each of its five reads. With the base's sources it stored the failure of a `gh` that did not start.

```aicd
confirms: round-1#3
```

What holds: both editions, the module's header and docstring, H1 and the changelog give the rule by which a routing holds the close, and examples of what it leaves out, with no count of the states. Each of the four states round 1 ran is covered: no branch, commits the clone's branch lacks, a text that does not read as a routing (a link at the branch's head among them), and another branch's name in a directory that already held a routing. Both editions say the same, and the sentence is limited to work given to Owlery in the window, which is right, since work kept in the window holds the close in each of these states.

What matched: what a stored merge starts. It starts what the watch's own stored merge starts, through the same `setWorkItem` and the same send of the lists. The close is read once more, builds that wait on the work are judged again, the line and the notification say merged, and the window offers the archive. Nothing deletes a branch or archives by itself, and Owlery asks GitHub for no merge, since the merge pass reads open pull requests alone. An archived work item's stored pull request is corrected too, which offers nothing and holds nothing.

What matched: the merge taken is the right one. The list is of one repository and one base, and a number is unique in a repository, so another base's pull request is not in the list, and a fork's has its own number. The merge commit is the one GitHub gives. Where the list gives none, the store holds none, and a build that waits on the work goes on without the check that its base holds the commit, as it does for a merge the watch stored without one. The loop reads the store after the last wait and writes with no wait between, so it overwrites no pull request stored meanwhile.

What matched: the cost and failure of the list. The fixes add no call: the close made this one before. It lists the pull requests into the release's branch, not the repository's. A page that fails, a line that does not read, or a call past its 60 seconds ends the read before any write, the release's row says so, and the next read asks again. A pull request opened while the pages are read can repeat a row and hides none.

What matched: the sentence on a gone worktree. It stands only on an open pull request whose merge Owlery owes, also a draft, one with failed checks and one no inspection cleared, and it says nothing false there. It can stand beside `rewriteFailure`. It stands in place of the sentences that need the worktree's records and of the release's hold. During a hold that leaves the release's tag unsaid, but both sentences leave the merge to the person, and Owlery would not merge after the tag either. A merge the person makes then reaches the branch's tip, which the close reads again. The next read after the folder returns, or after the pull request closes, drops it.

What matched: the merge with #1706. It had no conflict. #1706 reads an archived work item's issue from the archive's store for the release's milestone and for prerequisites. The close still reads the issue from the worktree, and only to name work it waits for. Archived work is never named there, so the store's issue would change no sentence. A worktree that went without an archive has no store, so its row names the branch, as before.

What matched: the ten items of `## Rule changes`. Each `from` stands once in the base's document at `0c25fe594`, each `to` once at the target, and the base's text with all ten applied is each edition byte for byte.

What matched: the one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, `paired`, names the two tables of `apps/desktop/test/release-left-out.test.ts` at `:59` and `:67`. They share a body and hold opposite answers over different states, so both stand. The added cases on delegated work left out and on one the watch reads open each hold a state no other case does.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts`, 963 lines, still holds the watch of a work item's pull request, its read, its body and its merge. The fix adds one sentence of that merge, so nothing is to split.

One subject: `apps/desktop/test/daemon-pull-request.test.ts`, 978 lines, still holds what the daemon stores of a pull request it reads, and the fixes did not touch it.

## Nits

| What differs | Location |
|---|---|
| The row "#1706, later" has this work merge first and #1706 take its finding from `release-left-out.ts`. #1706 merged first and reads the archive's store instead. | `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/plan.md` *Overlap with the release* |
| *Scope* item 5 says that the close reads a listed merge, and not that the store takes it for a pull request it held closed, which the build does and the changelog says. | `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| A work item that holds its base's bring-up turn when its worktree's folder goes keeps the turn while its pull request is open, so the next work item of that base is not brought up. Run: the same with the base's sources, so this work neither made it nor makes it worse. One line ends it, `this.bringUp.onRead(item.id, { given: false });` before the return on a gone worktree in `mergeRead`, and with it the next work item was brought up at the first read. It owes a case beside the A12 cases of `apps/desktop/test/daemon-bring-up.test.ts` | `apps/desktop/src/daemon/daemon-pull-request.ts#mergeRead` | the orchestrator, as an issue of its own |
| Whether a release that GitHub itself merges and tags waits for renamed work (Q2) | `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/frame/questions.md` | a person |
| The runs on the real path and the mutants that the closes of round 1 name, read as claims and not run again | `agentory/threads/1798017255-a-closing-release-waits-for-work-the-person-kept/trail/rounds/round-1.md` | the orchestrator for the real path |

## Probes

Each command ran in `apps/desktop` of the round's clone, which is removed. The base's sources are `apps/desktop/src` of `0c25fe594`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_turn.test.ts`: two delegated work items on one base, the first brought up and holding the turn, its worktree then removed, and five reads of the watch | At the target and with the base's sources: the second still waits behind the first after all five. With the one line of *Not judged*: brought up by the first read |
| `node scripts/test-in-electron.mjs test/daemon-release-left-out.test.ts`, for round 1's finding 1 | At the target: exit 0, 28 passed. With the base's sources: 12 failed, the three on a pull request stored closed and then merged among them, and 16 passed |
| `node scripts/test-in-electron.mjs test/watch-merge.test.ts`, for round 1's finding 2 | At the target: exit 0, 25 passed. With the base's sources: 2 failed, both on the gone worktree's sentence, and 23 passed |
