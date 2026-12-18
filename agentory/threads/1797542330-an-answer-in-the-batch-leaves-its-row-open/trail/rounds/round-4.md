# Review round 4: 1797542330-an-answer-in-the-batch-leaves-its-row-open

```iadd
target: a0b61c871, fixes ab691492c..a0b61c871
```

This is a verifying round. It read round 3's record first, then issue #1034 (no comments) and `routing.md`. It then read the fix pass from `1d2d4e79a` to `a0b61c871`: the case `3a0722ee9` added, with the code that case calls, and the orchestrator's correction of the frame in `a0b61c871`. Only after that did it read the frame (correction rows first), `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and the records of rounds 1 to 3.

The range holds a merge of the base, `e859bea5e`. The round reviewed the branch's own commits, which `git log --no-merges -p ab691492c..a0b61c871 ^origin/release/v0.10.2` printed, and the merge's resolution. `git show --cc e859bea5e` printed no hunk, so the merge had no conflict. Of the files this work changes, the merge touched `docs/architecture.md` and `docs/architecture.ko.md`. In both it changed two sentences of other rules, one that lists the files a commit after the verdict may carry and one on a check run again on GitHub. It touched none of the lines this work's `## Rule changes` writes: each `to:` line of `frame/design.md` (`:98`, `:103`, `:109`, `:115`, `:120`, `:126`) stands once in its document at the target. The base has moved again since, to `132afee09` (#1506). The 29 files of that move hold no file this work changes, and this round read nothing else of it.

What this round carried and did not establish again:

- Round 3's reading of the order a person's word waits in, and of the acts that take it (its confirmation of `round-2#1`). The fix range changes no file under `apps/desktop/src` outside the merge, and the merge touched no file of this work's code.
- The fix pass's runs at `aa48ccb75` in its close, read as claims.

Round 3's executed evidence of finding 1 was run again (`## Probes`), and so were the two commands of `CLAUDE.md` *Review*.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-3#1
```
What holds: a case now holds that the chain's merge of the base takes the order of the commits that stage the record. The case of `apps/desktop/test/daemon-prerequisites.test.ts` that opens "writes a person's word sent while the chain's merge of the base is under way" (lines 343-365) follows the steps of the case of P16. It holds the chain's `git merge --no-ff` before git starts it, waits until the held command has arrived (`until(() => held.waiting() ...)`), sends a `reverseDecision`, and then reads that no `done` comes within 300 ms and that `done` comes after the release.

The round ran round 3's break again: `apps/desktop/src/daemon/daemon-chain-run.ts:381` put back outside the order, as `bc5a73e50` had it. The new case failed, and it was the one case of the four files that did, at its line 362, `expect(c().messages.some((m) => m.type === "done" && m.requestId === 2)).toBe(false)` (expected true to be false). So the case fails where the merge runs outside the order, and the fix pass's `seen red` claim holds. The `check:` line of the rule opening **The daemon commits a person's word** now names the file, at `docs/architecture.md:393` and `docs/architecture.ko.md:393`, and the frame's two `to: check:` lines (`frame/design.md:103` and `:120`) match those lines.

The close names no mechanism it replaced and no race whose window it opens anew. The fix adds a case and changes no code under `apps/desktop/src`, and its mutation run is the break above, so no list of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate* is owed beyond it.

What matched: the case reads the decision's id from what `decided` returns, in place of round 3's sketched `decisionId: 1`. The second work item's record can hold earlier blocks at that point, so an id read back from the write is the right one to reverse. `Daemon.decided` (`apps/desktop/src/daemon/daemon.ts:313`) returns the decision as read back from the record, or nothing where the work item or the write is refused (`apps/desktop/src/daemon/daemon-record.ts:73-83`). The fallback `decision?.id ?? 0` cannot make the case pass without the decision. A reversal of id 0 is refused by the record's writer with an `error`, and no `done` comes, so the case's last line, `await c().message("done", ...)`, waits until the case's limit and fails. Other cases of the suite write `d.decided(...)!` (`apps/desktop/test/daemon-record-reads.test.ts:140`), which would fail at the call. The fallback only names the failure later, and the round opens no finding for it.

What matched: each act of the new case stands on a state it waits for (`skills/code-review/when-a-case-acts.md`). These are `restsOn` twice, the pull request read `open`, `startChain` answered `done`, the held merge seen arriving, and `c().message` for `done`. The one span, 300 ms, asserts that `done` does not come within it. It carries the comment `docs/testing.md` asks for. With the merge in the order, `done` cannot come before the release, so a slow machine cannot turn the case red. A slow machine can only let the case pass with the merge outside the order, where the word's write takes longer than the span. That limits what the case catches and is no false failure.

What matched: the new case holds a fact the frame now states, *User flow* and the rule's `to:` lines, and no other case of `daemon-prerequisites.test.ts` holds it. The case of P16 beside it starts the build after the merge and sends no word. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no case stands to be judged by it.

What matched: the change still does what the issue asks, and what worked before still works. The branch's own commits since round 3 change one test file, two `check:` lines and the work item's records. They change no code under `apps/desktop/src`. The diff touches no seam beyond the merge's call, which the break above covered.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file. The fix diff names no path of a machine and no other product.

The records the fix range rewrote hold against the target. Round 3's first nit is answered in `gaps.md` `## Not done`, and its second in *User flow*, the `chosen` row and `changelog.md:7`. The correction row of `frame/plan.md:69` opens with the correction row's words, and names the parts it rewrote. The frame's script-read parts, the `to: check:` lines, match the documents.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target. The round ran none of them (contract rule 2), and the fix pass's runs are its claims. The suite is `unverified`. | the broad gate | the orchestrator |
| The built-app run at the target. The merge `e859bea5e` brought in changes under `apps/desktop/src/`, which the `test:app` entry of `Check inputs` selects, and the round ran no built-app file. | `apps/desktop/src/` | the orchestrator |
| The base's move since the merge of `e859bea5e`, to `132afee09`, which this round did not read beyond the list of its files. | `origin/release/v0.10.2` | the orchestrator, at its next merge of the base |

Nothing of this round stays open. What comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-prerequisites.test.ts test/chain-start.test.ts test/daemon-word-questions.test.ts test/daemon-word.test.ts` in `apps/desktop`, with `apps/desktop/src/daemon/daemon-chain-run.ts:381` edited to `await this.word.inWorktree(worktree, () => mergeBase(...))`, the merge outside the order, then restored with the `Edit` tool; `git status --porcelain` printed nothing after the restore | Exit 1, `Test Files  1 failed \| 3 passed (4)`, `Tests  1 failed \| 63 passed (64)`. The one failure is the new case of `daemon-prerequisites.test.ts`, at its line 362, expected true to be false |
| `git diff --name-only 1d2d4e79a e859bea5e` against the files this work changes since the merge base | `docs/architecture.md` and `docs/architecture.ko.md`; the merge's word diff of `docs/architecture.md` changes two sentences of other rules |
| `git diff --name-only b21328f30 132afee09` against `git diff --name-only origin/release/v0.10.2...a0b61c871` | 29 files moved, none of them a file this work changes |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | No line, exit 0 |
