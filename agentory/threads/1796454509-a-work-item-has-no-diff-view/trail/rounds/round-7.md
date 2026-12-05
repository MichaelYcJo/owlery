# Review round 7: 1796454509-a-work-item-has-no-diff-view

```iadd
target: f9819d1f, fixes 6548a21b..f9819d1f
```

This is the verifying round after round 6's fix pass, kept to its range as the spawn prompt narrows it. The range `6548a21b..f9819d1f` holds round 6's record `aaa6fabc`, the orchestrator's row of `frame/plan.md` *Judgments of the run* `e4617a46`, the fixes `98da9c26`, `05307b10` and `bf6513dc`, the record texts `01c1f745`, the cases `d2a6a669`, and the close blocks `f9819d1f`. The range holds no merge of the base. The round read the range's diff whole (`git diff 6548a21b..f9819d1f -- apps/desktop agentory/threads/1796454509-a-work-item-has-no-diff-view/frame agentory/threads/1796454509-a-work-item-has-no-diff-view/changelog.md`), `apps/desktop/src/daemon/worktree-snapshot.ts` whole and `apps/desktop/src/daemon/turn-bounds.ts:140-212` at the target, the new cases at `apps/desktop/test/turn-bounds.test.ts:268-285` and `apps/desktop/test/worktree-snapshot.test.ts:217-241` with the helper `heldGit` (`apps/desktop/test/daemon-run.ts:171-195`), `gaps.md` and `pr.md` at the target, and the fake clock vitest 4.1.12 bundles (`setSystemTime` and `hrtime` of `node_modules/.pnpm/vitest@4.1.12_*/node_modules/vitest/dist/chunks/test.DNmyFkvJ.js:2120-2121`, `:2734-2740`, `:2775-2777`).

Carried from rounds 1 to 6 as coordinates, not re-established: where each subject of the work lives, the reading of H1 to H5 and of the code the range does not touch, the merge resolutions rounds 2 to 4 read, and round 6's reading of the daemon's stop and of the other group kills of the daemon. Round 1's finding 7 stands deferred to the framer's fold, which `a9c78de0` made, and is not written up again. Re-derived here: the three closes of round 6, the range's new code and cases, the range's record sentences against the code, the new cases' runs, and the notice of the files the work grew.

The chains, by `apps/desktop/role-bundle/agents/orchestrator.md`, where a chain runs back only through a `reopens:` or a `recurs:` line. Before this round, round 4's finding 1 and round 5's finding 1 make a chain of two, and round 5's finding 2 and round 6's finding 3 make another chain of two. Finding 1 below carries `reopens: round-6#3` and `recurs: round-6#3`. **It is the third finding of the chain round 5 #2, round 6 #3, round 7 #1.** By this repository's CLAUDE.md *Review*, the fix pass from this round on takes the open `must` findings alone, and the session files a follow-up issue for each open `should` and closes it `deferred #<issue>`. Finding 1 is a `should`, so it is that issue's. No other finding stands, and no finding joins round 4's chain.

## Findings

### 1. No case holds that `run` decodes git's output as UTF-8, and a snapshot of a repository under a folder whose name is not ASCII silently drops each tracked file its ignore rules match where that decoding is lost

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-snapshot.ts:54`, `apps/desktop/test/worktree-snapshot.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts` in `apps/desktop` of a `git clone --no-local` at `f9819d1f`, which printed `{"probe":"non-ascii","out":{"ascii":[".gitignore","a.txt","kept.log"],"named":[".gitignore","a.txt","kept.log"]}}`; executed the same command with `test/worktree-snapshot.test.ts` added and `worktree-snapshot.ts:54` changed to `setEncoding("latin1")` in the clone, which printed `{"probe":"non-ascii","out":{"ascii":[".gitignore","a.txt","kept.log"],"named":[".gitignore","a.txt"]}}`, the probe failed and the 16 cases of `worktree-snapshot.test.ts` passed; read `apps/desktop/src/daemon/worktree-snapshot.ts:112-126`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/trail/rounds/round-6.md:98`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/trail/rounds/round-6.md:126`
reopens: round-6#3
recurs: round-6#3
```

Why it matters: the close of round 6's finding 3 does not hold for one item of its list. The finding named `run` of `apps/desktop/src/daemon/worktree-snapshot.ts:38-97`, a mechanism that replaced `execFile`, and listed what the replaced call handled. Its first item is "the output decoded as UTF-8, which `setEncoding` keeps" (`round-6.md:98`). By `skills/code-review/SKILL.md` *A close is confirmed only where the fix covered its class*, each kept item needs a case. The close's `answer:` claims the item is "held by every case that reads a tree's name, and with no case of a non-ASCII path" (`round-6.md:126`). The code keeps the item (`worktree-snapshot.ts:54`). No case holds it. A tree's name is ASCII hex, so a case that reads one reads the same under any decoding. The mutant run in the clone shows it: with `setEncoding("latin1")` on git's output stream, all 16 cases of `worktree-snapshot.test.ts` passed.

The unit `run` is the one round 5's finding 2 and round 6's finding 3 named, hence the `recurs:` line. The probe also shows that a lost decoding is no harmless mutant. `rev-parse --git-path index` prints the index's path, which holds the repository's folder. Under a folder named `작업 폴더`, a wrong decoding garbles that path. The copy then fails with `ENOENT`, and `snapshotWorktree` reads that as a repository with no index yet (`worktree-snapshot.ts:119-121`). `git add --all` then starts from no index and leaves out `kept.log`, a file the index tracks and `.gitignore` matches. The tree comes out with no refusal and one file short. The code at the target decodes correctly, and the probe's first run kept `kept.log` under both folders. The gap is a case the next change of `run` can fail. A folder name that is not ASCII is a likely path for a person whose home folder or project folder carries their own language.

The case belongs in `apps/desktop/test/worktree-snapshot.test.ts`, beside the case at `:84`, whose tracked-and-ignored file it reuses. It uses the helpers the file imports already. It fails with `setEncoding("latin1")` at `worktree-snapshot.ts:54`, as the probe's second run shows (`kept.log` missing), and it passes at the target. The fix pass shows it red that way before it commits it.

```ts
  // The index's path git prints holds the repository's folder, so a decoding other than UTF-8 names no file, and the snapshot would start from no index and leave the tracked file out.
  it("keeps each file the index tracks in a repository whose folder's name is not ASCII, which git prints in its index's path", async () => {
    const { repo, base } = repository("작업 폴더");
    written(repo, { "tracked.log": "tracked\n" });
    git(repo, "add", "tracked.log");
    git(repo, "commit", "--quiet", "-m", "tracked");
    written(repo, { ".gitignore": "*.log\n" });
    const tree = await snapshotWorktree(repo, join(base, "snapshots"));
    expect(pathsOf(repo, tree)).toEqual([".gitignore", "README.md", "tracked.log"]);
  });
```

```iadd
verdict: deferred #923
answer: The finding stands at the third finding of the chain `round-5#2`, `round-6#3`, `round-7#1`, which `chain_check.py --baseline origin/release/v0.5.0 --worktree` named at `f9819d1f`, so under `CLAUDE.md` *Review* no fix pass takes this `should`: #923 carries it, with the round's case. The code at `f9819d1f` decodes as UTF-8 (`worktree-snapshot.ts:54`), and the round's probe kept the tracked file under a folder whose name is not ASCII, so no record promises what the code does not do; what lacks is the case alone. Round 6's close of finding 3 says the decoding is "held by every case that reads a tree's name", which this round showed false; that close is a record no later step acts on, and #923 states the gap.
```

## Confirmations

```iadd
confirms: round-6#1
```
What holds: `bounded` reads its deadline and the queued snapshot's check on `performance.now()` (`turn-bounds.ts:181`, `turn-bounds.ts:192`), and no other line of `apps/desktop/src` reads `performance.now()` (`git grep -n "performance\.now()" -- apps/desktop/src`, executed). Node's `performance.now()` and its timers both read libuv's high-resolution clock, so a step of the wall clock moves neither, and a wake from sleep moves both alike (read; not run on a sleeping Mac). A timer that fires a little before the clock reaches the deadline aborts the signal, and the check reads the signal first, so the two clocks' rounding fails no snapshot early or late (read). The new case at `turn-bounds.test.ts:268-285` means what it says. vitest fakes `performance` by default, and the bundled `setSystemTime` adds its step to `adjustedSystemTime`, which the fake `performance.now()` subtracts (`test.DNmyFkvJ.js:2120-2121`, `:2740`, `:2777`). So `vi.setSystemTime` moves `Date.now()` alone, as the case's comment says (read). The proving files passed once at the target, 34 cases, the new one among them (executed). The red run and the three mutants the `answer:` names are read as the builder's claims and were not run here. The finding carried no `recurs:` line, and the fix replaced no mechanism, so its class is the clock the bound reads: both reads moved, and the timer was already on the monotonic clock.

```iadd
confirms: round-6#2
```
What holds: the English `to` (`frame/design.md:126`), the Korean `to` (`frame/design.md:131`) and `changelog.md:16` now hold 30 seconds for the prompt's, a read's and an archive's waits, and say that the daemon's close waits that long and then for each git the bound ended. That matches `TurnBounds.close`, which waits for the queues and then for each git in `gits` (`turn-bounds.ts:153-158`), and `run`'s SIGKILL 2 s after the SIGTERM (`worktree-snapshot.ts:74-81`) (read). `git grep -n -i -E "quit|close.{0,60}(30 (seconds|s)|bound)|종료" f9819d1f` over the work item's records outside `trail/` and `frame/plan.md` printed only `changelog.md:16`, `frame/design.md:109` and `frame/design.md:131`, each now true (executed; a sample, since a sentence that says it in other words escapes it). `pr.md` states no bound on the close (read). Two readings were weighed and are no finding. First, a read's snapshot waits in no queue, so the close also waits for a git still inside its bound, which the sentence's "30 seconds after the last snapshot asked for" covers. Second, `changelog.md:16` says the SIGKILL ends the close's wait, while a git that no signal ends holds it longer. H5 (`frame/design.md:109`) accepts that case, and a person reading the changelog acts no differently on it.

```iadd
confirms: round-6#3
```
What holds: `run` keeps the signal in `by` (`worktree-snapshot.ts:49-50`), sets it at `close` (`worktree-snapshot.ts:91-95`), and refuses a git that printed nothing with `git <command> ended with <code or signal>` (`worktree-snapshot.ts:72`). The comment at `worktree-snapshot.ts:85` is true: `exit` settles only once `killed` is set, which only the abort's timer sets, and a settle after the abort refuses with the abort's words (`worktree-snapshot.ts:69`, `:77-81`, `:86-90`). The `run` doc comment (`worktree-snapshot.ts:31-32`) states the new refusal (read). The cases for SIGKILL, `exit 3` and a missing git passed once at the target (executed). The finding carries `recurs:`, so the fix owed each path into and out of `run`. The round listed them from the code at the target and found a case for each. An abort before the start has a case at `:208`. A git that cannot start has one at `:227-241`. A git that exits 0 has the tree cases. A git that exits with a code and words has the "cannot write the tree" case. A git that exits with a code and no words has the `exit 3` case, and one a signal ended has the `SIGKILL` case. An abort ended at SIGTERM, one at SIGKILL, and one settled at SIGKILL with a pipe held out of git's group have the cases of round 5's finding 2 (read, and executed in the run below). Of the `execFile` list the `answer:` names, the dropped 1 MiB bound stands on reasoning the round shares. The input pipe set to `ignore` is a mutant no case can tell, since no git of the snapshot reads its input. The UTF-8 decoding is kept and held by no case, which finding 1 above is. The red run and the mutants the `answer:` names are read as the builder's claims and were not run here, beside the one mutant finding 1 ran.

What matched, the new cases against their group: the `SIGKILL` case and the `exit 3` case each hold a refusal no earlier case of `worktree-snapshot.test.ts` held, git silent with a signal and git silent with a code. The missing-git case holds the `error` path, which no earlier case reached. The wall-clock case of `turn-bounds.test.ts` holds the clock of the queue's check, which the case at `:220` does not separate, since there both clocks move together. The missing-git case sets `process.env.PATH` and restores it in `finally`, and the file's cases run one at a time, so no other case sees the empty `PATH` (read).

What matched, the row `e4617a46` adds to `frame/plan.md` *Judgments of the run*: it counts the chains as `apps/desktop/role-bundle/agents/orchestrator.md` links them, and its plan of an inspector's confirmation in place of a seventh round is conditional on the pass staying small by count. A seventh round now reads the pass, so no later reader acts wrongly on that sentence (read). The range changes no row of `gaps.md`, which keeps the broad gate's row open under the orchestrator, so the suite's label stays honest. The range changes no path the `screenshots` entry of `Check inputs` selects.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the daemon's root alone. The range does not change it, and its 968 lines against 946 at the merge base are round 6's count.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` still holds the panes alone. The range does not change it, and this work's 30 lines over the merge base (849 against 819) hand the turns a pane's prompt, its turn's end and its exit.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page alone, its markup and its style with no logic. The range does not change it, and this work's share stays 50 lines over the merge base (1603 against 1553).

When finding 1 is closed `deferred #<issue>` as CLAUDE.md *Review* has it at a chain's third finding, nothing of this round stays open. The next steps are the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck, the whole suite and the broad gate at the target, and the typecheck of finding 1's snippet | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:7` | The orchestrator |
| Whether libuv's clock on macOS counts the time a Mac sleeps; finding 1 of round 6 no longer depends on it, since the deadline and the timer read the same clock | `apps/desktop/src/daemon/turn-bounds.ts:181` | Nobody owes it; named for the record |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree, with `origin/release/v0.5.0` at `6aa1bcf0` | Exited 0 and named `apps/desktop/src/daemon/daemon-panes.ts` (849 lines, 819 at the merge base), `apps/desktop/src/daemon/daemon.ts` (968, 946) and `apps/desktop/src/renderer/index.html` (1603, 1553) |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/turn-bounds.test.ts test/worktree-snapshot.test.ts --reporter=verbose` in `apps/desktop` of a `git clone --no-local` at `f9819d1f` under the round's scratch folder, its `node_modules` linked to the worktree's, at a 1-minute load of 2.57 | 2 files, 34 cases passed, exit 0, in 9.29 s; then `pgrep -fl "held-bin\|hanging-filter\|sleep 600\|setsid"` listed nothing, exit 1 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round7.test.ts` in the same clone: two repositories of the same files, one under `plain` and one under `작업 폴더`, each with a tracked `kept.log` that `.gitignore` matches, snapshotted and listed | The first start refused the file for its missing layer line, before any case ran; with `// layer: process` added it printed `{"probe":"non-ascii","out":{"ascii":[".gitignore","a.txt","kept.log"],"named":[".gitignore","a.txt","kept.log"]}}`, 1 case passed, exit 0 |
| The same probe with `test/worktree-snapshot.test.ts`, with `worktree-snapshot.ts:54` changed to `setEncoding("latin1")` in the clone and then changed back, `git status` of the clone then listing no change to a tracked file | Printed `{"probe":"non-ascii","out":{"ascii":[".gitignore","a.txt","kept.log"],"named":[".gitignore","a.txt"]}}`; the probe failed and the 16 cases of `worktree-snapshot.test.ts` passed, exit 1 |
