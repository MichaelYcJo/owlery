# Phase 1: 1795891292-the-daemon-reads-git-fewer-times

## What this phase found

The phase was built on `d622a1ca`, the committed frame, in three commits. `7425001a` holds the code and the cases. `6105b963` adds one state to the comparison case after `agentic mutate` showed that a mutant survived without it. `582d1d1d`, made after this record's first commit `22272077`, corrects two comments of the cases that said no creation runs the held `for-each-ref`, which the read of the range found (`apps/desktop/src/daemon/daemon.ts`, the creation's call of `#readBranch`). It changes no code, and `daemon-inbox.test.ts` passed at it alone (executed, `<p1>/run-inbox-3.txt`). `<scratch>` is the scratchpad `frame/design.md` *Grounding* names, and `<p1>` is `<scratch>/1795891292-the-daemon-reads-git-fewer-times/phase-1`. Each run below ran alone on the owner's Mac, one command at a time.

### The frame, judged before the build

The frame holds for *Scope* items 1, 2, 5 and 6, and for the rows *Before* of *The measurements*. The phase departs from it in four places.

- **Local branches `feat` and `feat/x` cannot stand side by side.** The first row of `frame/design.md` *User scenarios & acceptance* names them as one state. Git refuses the second branch, since `refs/heads/feat` would be a file and a folder at once. The comparison cases build the two dangers that state stands for in other ways. A work item asks for `feat` where only `feat/x` stands, and its pattern lists `feat/x`. A base named `origin` lists only the remote's branches under it. A remote base `origin/main` stands beside the local branch `origin/main/x`, which its local pattern lists. The last state is what turned the mutant of `baseRefIn` that compares by prefix red (*Seen red*, below). The frame's line is one the orchestrator folds.
- **A branch that is gone sends the read of its whole repository to the fallback.** The atom `%(ahead-behind:refs/heads/<branch>)` of a branch that is gone fails the one process, as `frame/design.md` *Grounding* says of every atom that names a missing ref. So while one open work item's branch is deleted and its work item not archived, each read of that repository starts the failed process, one `for-each-ref` and up to two `rev-list` for each work item that has a head. The counts stay what the commands of today give. The design names the fallback for every failure and does not name this cost, so this record names it and the hand-back puts it to the orchestrator.
- **`Daemon#readBranch` keeps what was asked beside the answer.** *Data & interfaces* has `#readCommits` "apply each answer to its work item as `#readBranch` does after its reads". The first build applied it with the branch name read from the work item after the answer came. The daemon changes its store's work item in place, so a rename that landed while the read was held gave the check the new name on both sides, and the read of the old name was applied. `daemon-work-items.test.ts` *drops a read of a branch's old name that began before the rename and ends after it* failed on that build (executed, `<p1>/run-daemon-1.txt`). `#readCommits` now passes `{ asked, read }`, and `#readBranch` compares the work item's branch with `asked.branch`. Judged against `docs/architecture.md`, the rule that opens "A press of the sidebar's refresh button has the daemon read again": what a client is sent is what git gave of the branch it holds.
- **`BranchAsk` and `BranchRead` are exported.** The design gives both interfaces without `export`. The daemon and the cases name them.

### Q3: the conditions of the cases that hold or count the branch read

Each case holds the same fact. A condition that matches nothing makes its case wait until its timeout, so each of the first three conditions is checked by its case's own wait (read).

| Case | Before | After |
|---|---|---|
| `daemon-inbox.test.ts` *asks git for a branch's log and diff only where its head moved since it last read them* | waits for 6 more `rev-list`, two for each read | waits for 3 more `for-each-ref` lines whose format holds `%(ahead-behind:`, one for each read |
| `daemon-inbox.test.ts` *reads git again for a `readLists` once the read under way has ended* | holds `rev-parse` with `refs/heads/<branch>` as its fourth argument | holds `daemon-run.ts#READ_OF_THE_BRANCHES`: `for-each-ref` whose second argument holds `ahead-behind` |
| `daemon-inbox.test.ts` *waits at its close for the read of git under way* | the same as the row above | the same as the row above |
| `daemon-work-items.test.ts` *drops a read of a branch's old name that began before the rename and ends after it* | holds every `rev-parse` | holds `READ_OF_THE_BRANCHES` |
| `daemon-inbox.test.ts` *reads no count while no client is connected, and reads them at the next hello* | expects no `rev-list` | unchanged. Its work item has no branch, so its read is `worktrees.ts#headCounts`'s `rev-list`, which this work keeps (*Out, and why*, the second bullet) |

`chain.test.ts`'s case that holds the second `rev-parse --git-path` is phase 2's.

### The measurements before

All ran at `d622a1ca`, whose `apps/` is the same as at `d181e877`, in `<p1>/before`, a `git clone --no-local` of the worktree whose two `node_modules` folders are links to the worktree's. The script is `<p1>/measure.sh`, and each run's line, with its load before and after, is in `<p1>/before-out/runs.txt`. The 1-minute load average stood between 2.10 and 3.89.

- **One whole chain** on the fake adapter, by the framer's probe `test_tmp_chain_git.test.ts`, started 179 and 178 git processes in two runs and took 1,354 ms and 1,346 ms. Git's own time was 431 ms and 425 ms (executed, `<p1>/before-out/chain-git.count.txt`). The frame read 179 and 180.
- **Each file alone, by the reporter's line** (`OWLERY_TEST_TIMES`, executed, `<p1>/before-out/time-<file>.json`):

| File | Time alone |
|---|---|
| `daemon.test.ts` | 43.1 s |
| `daemon-work-items.test.ts` | 42.8 s |
| `daemon-inbox.test.ts` | 49.4 s |
| `daemon-word.test.ts` | 43.2 s |
| `chain.test.ts` | 46.8 s |
| `chain-judgments.test.ts` | 33.1 s |
| `chain-gate.test.ts` | 30.4 s |
| `chain-inspection.test.ts` | 27.5 s |
| `chain-pull-request.test.ts` | 32.4 s |

- **Each traced file alone**, with `GIT_TRACE2_EVENT` naming a folder, counted by #200's `argvcount.mjs` (executed, `<p1>/before-out/trace-<file>.count.txt`, one line for each command):

| File | Processes | Top level | Git's own time | `for-each-ref` | `rev-list` | `rev-parse` | `symbolic-ref` | `merge-base` |
|---|---|---|---|---|---|---|---|---|
| `daemon.test.ts` | 2,674 | 2,574 | 6.9 s | 418 | 330 | 732 | 134 | 6 |
| `daemon-work-items.test.ts` | 3,989 | 3,787 | 10.8 s | 587 | 421 | 884 | 233 | 6 |
| `daemon-inbox.test.ts` | 3,965 | 3,865 | 10.2 s | 582 | 754 | 1,026 | 232 | 10 |
| `daemon-word.test.ts` | 2,158 | 2,097 | 6.0 s | 263 | 242 | 520 | 184 | 4 |
| `chain-command.test.ts` | 4,452 | 4,449 | 9.6 s | 252 | 32 | 1,448 | 495 | 616 |

The command columns count top-level processes by their first word.

### Whole run W0

The orchestrator made W0 at `d622a1ca`, alone on the machine (executed by the orchestrator, read here from `<scratch>/377/w0-meta.txt`, `<scratch>/377/w0.json` and `<scratch>/377/w0.log`). It exited 0 with a wall time of 293 s, and vitest's summary reads 289.98 s. 91 files passed and 2 were skipped, 2,702 cases passed and 7 were skipped, and the budget reporter printed nothing, since the run's command named `--reporter` (`docs/testing.md` *The budget*), so the spans below are the files' times. The load average was 1.50 before and 8.19 after. The spawn named `<scratch>/377/w0-times.json` for each file's time, and no such file stands. Each file's span read from `w0.json`, in seconds: `chain` 66.5, `pr-check` 64.6, `daemon-inbox` 55.8, `daemon-work-items` 51.6, `daemon` 49.7, `chain-judgments` 49.3, `worktrees` 47.0, `daemon-word` 46.9, `chain-inspection` 40.9, `chain-gate` 39.1, `chain-command` 36.0 and `chain-pull-request` 34.3. Issue #379's two files, `chain.test.ts` and `pr-check.test.ts`, stand above the `pty` layer's 60 s in W0. `frame/plan.md` puts W0's row in `apps/desktop/measurements/suite-times.md` in phase 3. This phase writes it here, where phase 3 reads it.

### Seen red

Each new case was seen red against the break its row of *User scenarios & acceptance* names, with `agentic mutate` over the committed file and the case's own file, and the failing line was read for that break (executed, `<p1>/mutate-*.txt`). `<fix>` is `<scratch>/1795891292-the-daemon-reads-git-fewer-times/fix-inspection`, where the fix pass of the inspection's withheld verdict ran its mutants, each with `agentic mutate` over the committed `worktrees.ts` and the named cases alone by `-t`.

| Break | Case | Its failing line |
|---|---|---|
| `readBranches` swaps ahead and behind | the comparison case | at `6105b963` the batch run's red (`<p1>/mutate-worktrees.txt`, mutant 1) came from the one-process case alone, since each distance the comparison case expected had ahead equal to behind. From `fa1d5007` each base stands one commit further from `start` than the branch read against it, and the case alone is red: `{ ahead: 3, behind: 2 }` where `{ ahead: 2, behind: 3 }` is expected for the local base and for the branch that names another, and `{ ahead: 2, behind: 1 }` where `{ ahead: 1, behind: 2 }` is expected for the remote's base (`<fix>/mutate-swap.txt`) |
| `baseRefIn` compares a ref by prefix | the comparison case | at `7425001a` it survived (mutant 2): the exact lookup of the base's line held the same fact. With the local branch `origin/main/x` added in `6105b963` the remote base's distance is `null` where `{ ahead: 1, behind: 1 }` is expected (`<p1>/mutate-prefix.txt`), and at `fa1d5007` `null` where `{ ahead: 1, behind: 2 }` is expected, with `ref === name` made `ref.startsWith(name)` (`<fix>/mutate-prefix.txt`) |
| the one process skipped | *reads the branches of a repository's work items with one git process* | `for-each-ref` and four `rev-list` where `["for-each-ref"]` is expected (`<p1>/mutate-one.txt`) |
| the guard of `)` removed | *reads a branch whose name holds `)`* | the distance's `ahead` is `NaN`, since git reads the atom as `refs/heads/fix` and prints `b)` after its numbers (`<p1>/mutate-paren.txt`) |
| the fallback removed | the cases of a branch that is gone, a pruned base commit and a git that knows no `ahead-behind` | all three fail (`<p1>/mutate-fallback.txt`) |
| `%(HEAD)` not read | the cases of *the default base* | red in the batch run, mutant 6. At `fa1d5007`, with the line that sets `checkout` from a `* ` line removed and `-t "the default base"`, red on *is, where no remote holds one, the local branch of the name init.defaultBranch gives, then `main`, then `master`, then the branch the checkout stands on* and on *is the default base of a plan and the base of a creation without one* (`<fix>/mutate-head.txt`) |
| `branchOfHead` put back in `basesOf` | *is read with three git processes* | red in the batch run, mutant 7. At `fa1d5007`, with `await branchOfHead(repo)` added before the refs' read and that case alone, red on a `symbolic-ref` the expected list does not hold (`<fix>/mutate-branchofhead.txt`) |
| `#readCommits` passes no answer | *reads the branches of a repository's two work items with one git process at each read* | three `for-each-ref` lines where one is expected (`<p1>/mutate-daemon-one.txt`) |
| `#readBranch` reads the branch from the work item | *drops a read of a branch's old name* | an inbox with the old name's `null` count (`<p1>/mutate-daemon-rename.txt`) |

The daemon's case was also run against the daemon of `d622a1ca`, in `<p1>/before` with the case copied in and then taken out again. Each read started eight processes there: two `rev-parse --verify --quiet refs/heads/<branch>`, two `rev-list --count`, two `for-each-ref` of `main` and two `rev-list --left-right --count` (executed, `<p1>/red-daemon-before.txt`).

The batch run prints no case's name, and its mutants 1, 6 and 7 ran over the whole of `worktrees.test.ts`, where six cases call `readBranches` at `6105b963` (`git grep -n "readBranches(" 6105b963 -- apps/desktop/test/worktrees.test.ts`). So each of the three was run again at `fa1d5007` over its own cases alone, and the rows above give where each is red (executed, `<fix>/mutate-swap.txt`, `<fix>/mutate-head.txt`, `<fix>/mutate-branchofhead.txt`).

### The parity probe

`<p1>/test_tmp_parity_apply.py` gave the committed `worktrees.ts` a `readBranches` that runs the new read and then the reader of `d181e877` on the same repository. That reader is `branchHead`, `newCommits`, and `baseRef` and `baseDistance` copied as they stood at `d181e877`. The probe reads the refs before the new read and after the old one, and a pair where a ref moved in between is set aside. `basesOf` wrote the branch the checkout stands on beside what `branchOfHead` gives, each as `basesOf` uses it. `<p1>/test_tmp_parity_compare.py` compared the pairs.

- **Over `worktrees.test.ts` and the four daemon files**, the comparison printed 512 reads of the branches compared, which held 571 asks, 39 reads set aside, 478 reads of the checkout's branch compared, and 0 that differ. It exited 0 (executed, `<p1>/parity-a.jsonl`, `<p1>/parity-b.jsonl`). Three cases failed under the probe: the one-process case of `worktrees.test.ts`, the case that counts a plan's processes, and the daemon's one-process case. Each counts processes, and the probe's old reader adds processes.
- **With the old reader's ahead and behind swapped**, over `worktrees.test.ts`, it printed 5 that differ and exited 1 (executed, `<p1>/parity-break.jsonl`).
- `worktrees.ts` was then put back from the copy taken before the probe, `<p1>/worktrees.ts.committed`, and `git status` printed nothing (executed).

### The phase's set

At `6105b963`, with nothing uncommitted, `<p1>/set-run.sh` ran the 50 files `<set>` lists under `<unit>` and the 19 files `<built>` lists under `<app>`. It ran three files to a command, one command at a time, 24 commands in all. Each exited 0: 1,568 cases passed in the unit set, and 251 passed and 7 were skipped in the built-app set (executed, `<p1>/set-out/runs.txt`, one line for each command). The list `frame/plan.md` *Technical context* gives for the helpers printed the same six helpers the set's second pattern names, so no helper was added to it.

No linter or formatter is configured in `apps/desktop`. The changed files and what they import were typechecked with `tsc -p <p1>/tsconfig.json`, which extends `apps/desktop/tsconfig.json` and names those files alone, and it exited 0 at `6105b963` (executed). The repository's own typecheck is the broad gate's.
