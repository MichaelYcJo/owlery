# Review round 4: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

```aicd
target: 6a3cc2e5e09c9f343a1345a3f5414ad7080dfc4e, fixes d8d53d32b..6a3cc2e5e
```

A verifying round by the proofer of the rounds before it. It read round 3's closes, the branch's own commits of the range, the merge's resolution with the code of #1983 that this work calls, and the records the range changed. What earlier reading carried is coordinates alone. The probes S1 and S2 are cases of one file in the round's clone, `apps/desktop/test/test_tmp_r4.test.ts`, on the `cut()` of `apps/desktop/test/cut-commit.test.ts`. The round leaves no finding open.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```

What holds: a step that a commit of the branch holds is never removed by a take-back, whatever `landed` answers. `withoutKept` asks one thing of every block, whether the head holds it, with the one exception H4 names, and that block holds no word for the person. The case with some of the closes holds it for a refused commit and for a cut one.

What matched: whether the rule holds the class. It holds every step on the head. One loss of round 3's shape stays outside it, and I raise no finding for it. Where the person commits the round's record with some of the pass's closes and leaves `decisions.md` uncommitted, no commit holds the step, so it goes, and the pass that follows is owed the other findings alone (S1). H4, the document and the changelog all say so: what stays is what a commit holds. It takes a close removed on purpose and a commit of that one file, and `git commit -a` carries both files. Keeping an uncommitted step too would double it after each plain second refusal in which the agent words it otherwise, which is the more common case and the complaint of the issue.

What matched: the comparison of a `left` step by what it does and how. It is the better choice. The same act by another command can be another act, and dropping it would be a loss nobody sees, while a step whose command is worded otherwise stands beside the first, where the person sees it. A step already marked taken is left anew, which is right, since the act can be owed again after a second run.

What matched: `round-3#2` stands deferred to #1982.

What matched: a stage's commit that #1983's limit ends. `worktree-stands.ts#commitPaths` gives it as a refusal with the command and the limit, so the kept commit is marked refused and the next start makes it again. A hook that never ends holds the decision's commit too, so the chain stops, the kept commit stays and no session is paid for (S2). No `index.lock` was left.

What matched: a stage's commit the daemon's close ends. The kept commit is written neither as refused nor as gone, since the keeper and `finishCut` both read that the daemon closed first, and the next daemon finishes it.

What matched: the wait of `left-git.ts`. The limit of #1983 lives in the daemon's process, so a git whose daemon was killed has none, and the wait is still what bounds it. It reads the lock and not the git, so it covers each git of #1983 that writes the index. One of those may run ten minutes where the wait gives five. The chain then stops with the lock's name, and the kept commit stays for the next start.

What matched: a read that #1983's limit ends. `uncommittedPaths` throws, so a slow file system monitor stops the chain and is never read as a file the person put back.

What matched: the merge. No line of either side is lost in the seven files. `daemon-work-items.ts` holds both sentences, on the copies and on the close. `cut-daemon-run.ts` holds what the base's `killed-commit.ts` did, and nothing names that file any more. `suite-reads.mjs` names the helper that bundles the daemon, with the base's entry for `full-process.ts`. The typecheck of the desktop app printed no error for the merged tree.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` (987 lines) holds the loop over the steps a chain owes, and the range changed an import there.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` (830 lines) holds the start of a chain, and the work changes comments there alone.

One subject: `apps/desktop/test/chain-judgments.test.ts` (854 lines) holds the chain's judged rounds and passes, and the work alters one case's setting.

One subject: `apps/desktop/test/chain-prompts.test.ts` (856 lines) holds the texts and subjects of the chain, and the work adds one subject.

The lines `case-candidates.mjs --new` prints are the eight of round 3, and none is new:

- `cut-commit.test.ts:362` with `cut-commit.test.ts:379`: both stand, since the first is a record a person's commit holds and the second Owlery's own commit of a pass that closed nothing.
- `chain-build-cut.test.ts:109` with `chain-inspection-cut.test.ts:67`: both stand, since a build writes a Status cell and an inspection names a verdict.
- `chain-frame-cut.test.ts:95` with `chain-inspection-cut.test.ts:67`: both stand, since a frame's commit carries its session's files and a batch.
- `chain-build-cut.test.ts:109` with `chain-frame-cut.test.ts:95`: both stand, for the reasons above.
- `chain-route-left.test.ts:108` with `chain-stage-cut.test.ts:59`: both stand, since a route's judgment is found in the records and a stage's commit in the run folder.
- `chain-judgment-cut.test.ts:210` with `chain-route-left.test.ts:108`: both stand from before this work.
- `chain-judgment-cut.test.ts:210` with `chain-stage-cut.test.ts:59`: both stand, for the reason of the route's line.
- `chain-judgments.test.ts:100` with `comment-stages.test.ts:161`: both stand, since each function holds a put-back of its own.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite and the repository-wide lint at the target | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified*, row 1 | the orchestrator's broad run |
| The runs with a real agent, and the screenshot run | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified* | the orchestrator, after this round |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts` | exit 0, each probe printing what stood |
| S1: a kept fix pass that closed findings 1 and 2, refused once; the record with the first close alone committed by hand, `decisions.md` left uncommitted; then the finishing | taken back, and no step in the worktree or on the head |
| S2: a kept fix pass, a hook that sleeps 30 s and a limit of 1.5 s; the finishing twice | first a refusal that names `git commit` and the limit; then the stop over the decision's commit, with the same words; the kept commit stays both times, and no `index.lock` |
| `node scripts/test-in-electron.mjs` on `cut-commit`, `stage-outcome`, `left-git`, `chain-stage-cut` and `chain-stage-cut-worktree`, the first of which holds round 3's R1 as a case | 67 passed |
