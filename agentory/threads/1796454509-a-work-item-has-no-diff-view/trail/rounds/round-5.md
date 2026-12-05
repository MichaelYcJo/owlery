# Review round 5: 1796454509-a-work-item-has-no-diff-view

```iadd
target: 9a32be23, fixes 7c9fcc8f..9a32be23
```

This is the verifying round after round 4's fix pass. Its range `7c9fcc8f..9a32be23` holds round 4's record `7b33aeb5`, the orchestrator's fold `420e7805` of H5, the fix `876d6872`, its cases `f7bb3150` and `11f06080`, the close `b327eeeb`, and the orchestrator's fold `9a32be23` of the rule text for `docs/architecture.md` *Overall layout*. The range holds no merge of the base. The round read the fix diff whole (`git diff 7c9fcc8f..9a32be23 -- apps/desktop`), `apps/desktop/src/daemon/turn-bounds.ts` whole at the target, the code the fix calls into (`run` and `snapshotWorktree` of `apps/desktop/src/daemon/worktree-snapshot.ts`, the wait of `ArchiveSubject.removing` at `apps/desktop/src/daemon/daemon-archive.ts:286-288`, the daemon's close at `apps/desktop/src/daemon/daemon.ts:794-795`, and the hold of `HookServer` in `apps/desktop/src/daemon/hooks.ts`), and the records a later step acts on, each to its end at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md`.

Carried from rounds 1 to 4 as coordinates, not re-established: where each subject of the work lives (*Scope* items 2 to 10), the reading of H1 to H4 and of the code the range does not touch, the merge resolutions rounds 2 to 4 read, and round 4's reading that `endSessions` bounds the archive's wait on the panes at 3 s. Round 1's finding 7 stands deferred to the framer's fold, which `a9c78de0` made, and is not written up again. Re-derived here: round 4's close, the new code of the range on every axis, H5, `## Rule changes` and `changelog.md` against the code, the new cases' runs, and the notice of the files the work grew.

## Findings

### 1. Each snapshot of a worktree waits its own 30 s in turn, so an archive that removes the folder, and the daemon's close, still wait for as long as the worktree's backlog of snapshots, which nothing bounds

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/turn-bounds.ts:154-156`, `apps/desktop/src/daemon/turn-bounds.ts:181-183`, `apps/desktop/src/daemon/turn-bounds.ts:148-151`, `apps/desktop/src/daemon/daemon-archive.ts:288`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:109`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_backlog.test.ts` in `apps/desktop` of a `git clone --no-local` at `9a32be23`, which printed "written after 600 ms, closed after 600 ms, bound 100 ms, 6 snapshots queued"; executed `git grep -n -E "longer than th(at|e) bound|longer than that|any longer|30 seconds" 9a32be23 -- apps/desktop/src agentory/threads/1796454509-a-work-item-has-no-diff-view docs`; read `apps/desktop/src/daemon/turn-bounds.ts:27-36`, `apps/desktop/src/daemon/turn-bounds.ts:102-127`, `apps/desktop/src/daemon/turn-bounds.ts:148-190`, `apps/desktop/src/daemon/daemon-archive.ts:286-288`, `apps/desktop/src/daemon/daemon.ts:794-795`
recurs: round-4#1
```

Why it matters: the fix bounds each snapshot, and not the waits on the queue of a worktree. `write` chains each snapshot after the one before it, `before.then(() => this.bounded(worktree))` (`turn-bounds.ts:183`), and `bounded` starts its timer only when the queue reaches it (`turn-bounds.ts:166-177`). `TurnBounds.written` gives the tail of that queue (`turn-bounds.ts:154-156`), the method round 4's finding 1 stood in, and `close` gives the tails of every queue (`turn-bounds.ts:148-151`). So the archive's wait at `daemon-archive.ts:288` and the daemon's close each last 30 s for every snapshot queued behind a slow git, one after another. The probe gave six queued snapshots whose git never ends a bound of 100 ms: `written` and `close` came out after 600 ms, six bounds.

The backlog has no cap. Each turn queues two snapshots (`started` at `turn-bounds.ts:105` and `ended` at `turn-bounds.ts:125`), and the prompt's hook lets the agent go at 2 s whatever the snapshot does. The cause that makes one snapshot run past 30 s usually holds for the next. H5 names one such cause, untracked files that git hashes first, and a clean filter or a file system that hangs is another. Every snapshot of that worktree then costs 30 s, and each turn adds 60 s to the queue. Where turns are shorter than a minute, the queue grows with each turn. The person who then archives the work item waits that whole backlog at a dialog whose button is off and that says nothing, and every creation, delete and restore behind the archive in the daemon's chain waits with it, as round 4's finding 1 described. A single cut turn whose start snapshot is still running already holds the archive for up to 60 s.

The frame does not decide this. H5 now says the archive waits "until every snapshot of that worktree under way or waiting has been written or has failed", that "each snapshot is bounded at 30 s", and "so no snapshot holds an archive, a read, the daemon's close or a prompt longer than that bound" (`frame/design.md:109`). Each sentence is true of one snapshot. None says how long an archive or the close may wait in all, and the "so" reads as a promise that the archive waits 30 s at most. The rule text for `docs/architecture.md` (`frame/design.md:126`), the changelog's bullet ("so a stuck git holds no archive, read or prompt longer than that", `changelog.md:16`) and the comment of `SNAPSHOT_BOUND_MS` (`turn-bounds.ts:33-34`) say the same of one snapshot. The `git grep` above printed those four places and `frame/plan.md:92`. It is a sample, since a sentence that says it in other words escapes it, and the Korean rule text, which finding 3 names, says nothing of the bound. Whichever answer H5 takes, the fix pass owes each of those sentences.

The class, taken from what waits on a queue's tail rather than on one snapshot: `written` (the archive's), `close` (the daemon's quit), and `started`, whose promise is the start snapshot queued behind every snapshot before it, which the hook socket holds the prompt's connection on and `lateStart` is read from. A read of an ended turn awaits `turn.start` and `turn.end`, each queued the same way. A read of a running turn writes its own snapshot outside the queue, and so waits one bound at most for it.

```text
The choice the frame leaves open: how long an act that waits on a worktree's queue of snapshots may wait in all, where each snapshot runs to its bound.

- Count each snapshot's bound from its event, when `write` queues it, rather than from when the queue reaches it. Every snapshot then comes out at most 30 s after its event, so `written`, `close` and a prompt's hold end within 30 s of the last event. A snapshot queued behind a slow one gets what is left of its 30 s, and a turn's end snapshot may then fail where it alone would have been written.
- Or fail at once the snapshots queued behind one that ran to its bound, with the same sentence, until a snapshot of the worktree comes out in time. A slow worktree then costs one bound per run of failures, and every turn in it is refused, as it is now.
- Or bound the archive's `written` itself at one bound from its call and go on: the snapshots still queued then run against a folder the archive removed, and fail with the sentence of a worktree that is gone.
- Or keep the sum, and say it: H5, the rule texts in both editions and the changelog then say that an archive and the daemon's close wait 30 s for each snapshot still queued.

Which of these, and the sentences of H5, `## Rule changes` and `changelog.md` that follow from it, is the framer's to answer.
```

### 2. The bound ends git and leaves running every process git started, so a clean filter that hangs leaves one more process on the machine at each snapshot

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-snapshot.ts:22-30`, `apps/desktop/test/worktree-snapshot.test.ts:89`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_filter.test.ts` in `apps/desktop` of a `git clone --no-local` at `9a32be23`, which printed `{"before":[],"during":["79623"],"outcome":"refused: The operation was aborted","after":["79623"],"gitLeft":""}`; executed the same command with `test/worktree-snapshot.test.ts` and the paste-ready `run` below in the clone, 8 cases passed and `"after":[]`; read `apps/desktop/src/daemon/worktree-snapshot.ts:22-30`, `apps/desktop/src/daemon/worktree-snapshot.ts:43-58`
regression: round-4#1
```

Why it matters: the unit is `run` of `apps/desktop/src/daemon/worktree-snapshot.ts:22-30`, which the fix `876d6872` changed to pass the bound's abort signal to `execFile`. H5 says that past the bound "the daemon ends its git" (`frame/design.md:109`). The fix ends git's own process, since `execFile`'s `signal` sends SIGTERM to the one child it spawned. Git ends, and nothing reaches the processes git started. The defect came from ending git and not the processes git started.

The probe made a repository with `filter.hang.clean` set to `sleep 4321` for `*.txt`, began a snapshot, and aborted its signal after 1.5 s. The snapshot was refused with "The operation was aborted", no `git add --all` was left, and the filter's process 79623 still ran 1.5 s later, with git gone. The probe then ended it by its PID.

A clean filter that hangs is one of the causes the bound exists for: `git add --all` waits on it. Before the fix, such a git stood, holding its worktree's queue, so one git and one filter stood per worktree. Now each snapshot past its bound leaves its filter running, and the next snapshot starts another git and another filter. With finding 1's backlog, a worktree whose filter hangs gains two processes on the person's machine at each turn and one at each read of a running turn, each holding the file it was handed, until the person ends them. No case reads what git started: `apps/desktop/test/worktree-snapshot.test.ts:89` reads the stand-in's own process gone, and the stand-in starts nothing.

The class, listed from what git runs during the three commands of a snapshot (`rev-parse`, `add --all` and `write-tree`): a single-shot clean filter (`filter.<driver>.clean`), which the probe ran and which stays; a long-running filter (`filter.<driver>.process`), which git itself marks to be ended with it, not run here; and an fsmonitor hook (`core.fsmonitor` naming a command), not run here. This is a sample of git's configuration. A signal to git's process group reaches each of them that stays in the group.

```ts
// apps/desktop/src/daemon/worktree-snapshot.ts: `import { spawn } from "node:child_process";` in place of `execFile`.
/** Runs git in a folder with `GIT_INDEX_FILE` set where `index` is given, and gives what it printed. It throws git's words where git failed, and where `ended` aborts it ends git and every process git started, a clean filter among them. */
function run(cwd: string, args: string[], ended: AbortSignal, index?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    // `detached` makes git the leader of a process group of its own (POSIX `setsid`), so the abort's signal to the group reaches each process git started that stays in the group. `execFile` passes no `detached` to `spawn`, so git is spawned here.
    const child = spawn("git", args, { cwd, detached: true, stdio: ["ignore", "pipe", "pipe"], ...(index === undefined ? {} : { env: { ...process.env, GIT_INDEX_FILE: index } }) });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk: string) => (stdout += chunk));
    child.stderr.setEncoding("utf8").on("data", (chunk: string) => (stderr += chunk));
    function end(): void {
      try {
        if (child.pid !== undefined) process.kill(-child.pid, "SIGTERM");
      } catch {
        // The group has ended already.
      }
    }
    if (ended.aborted) end();
    else ended.addEventListener("abort", end, { once: true });
    child.on("error", (error) => {
      ended.removeEventListener("abort", end);
      reject(error);
    });
    child.on("close", (code, signal) => {
      ended.removeEventListener("abort", end);
      if (ended.aborted) reject(new Error("The operation was aborted"));
      else if (code === 0) resolve(stdout);
      else reject(new Error(stderr.trim() || `git ${args[0] ?? ""} ended with ${String(code ?? signal)}`));
    });
  });
}
```

The precondition: POSIX process groups, which the daemon has on macOS. A process git started that makes a group of its own escapes the signal. The snippet waits for the group's pipes to close before it refuses, where `execFile` refused at the abort; `bounded` comes out at the bound either way. `execFile` with `detached: true` does not work: the round tried it first, and the group kill failed with ESRCH, since `execFile` hands `spawn` no `detached`. The snippet was run in the clone, not typechecked. The case the fix pass owes stands in `apps/desktop/test/worktree-snapshot.test.ts`: a repository whose clean filter hangs, an abort, and the filter's process read gone, each by a marker its own case names.

### 3. The Korean rule text for `docs/architecture.ko.md` *전체 구성* says nothing of the bound that the English one now states

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:131`
evidence: executed `git grep -n -E "30 seconds|30초" 9a32be23 -- agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md`, which printed line 126 alone; read `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/design.md:123-132`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/plan.md:92`, `agentory/threads/1796454509-a-work-item-has-no-diff-view/trail/rounds/round-4.md:47`
```

Why it matters: the settle writes each `to` of `## Rule changes` into its policy document. The fold `9a32be23` added the 30-second bound to the English rule text (`frame/design.md:126`) and left its Korean pair (`frame/design.md:131`) as it stood. The two editions of `docs/architecture.md` *Overall layout* would then state different rules after the settle. The fix pass's close named both editions as the sentence it left for the fold (`round-4.md:47`). The fold's row of `frame/plan.md:92` asks the question of `docs/architecture.md` alone.

The Korean sentence to replace, if finding 1 keeps the English as it stands; where finding 1's answer changes the English sentence, the Korean follows it:

```text
데몬은 시작 스냅숏을 다 썼거나 쓰지 못한 다음에야 `UserPromptSubmit` 훅의 연결을 닫습니다. git이 30초가 지나도 끝나지 않는 스냅숏은 데몬이 그 git을 끝내고 실패로 칩니다. 그래서 스냅숏 하나가 프롬프트나 읽기나 보관을 그보다 오래 붙잡지 않습니다. 훅의 `nc`는 그 닫힘을 최대 2초 기다립니다.
```

It replaces "데몬은 시작 스냅숏을 다 썼거나 쓰지 못한 다음에야 `UserPromptSubmit` 훅의 연결을 닫고, 훅의 `nc`는 그 닫힘을 최대 2초 기다립니다." in the `to` of `frame/design.md:131`, and the sentence after it, "그래서 프롬프트 뒤에 에이전트가 만든 변경은 턴 안에 들어갑니다.", stays.

## Confirmations

```iadd
confirms: round-4#1
```
What holds: a snapshot whose git never ends no longer holds the archive unanswered. `bounded` races the snapshot against a timer of `boundMs`, 30 s where the daemon gives none (`turn-bounds.ts:36`, `turn-bounds.ts:166-177`). At the timer it aborts the signal it handed the snapshot and comes out failed with `snapshotOverSays`, and `finally` clears the timer either way. `write` queues `bounded` (`turn-bounds.ts:183`), and `read` of a running turn calls it (`turn-bounds.ts:142`), so each of the four waits round 4's class listed, `written`, `close`, `started` and a read, ends each snapshot it waits on at the bound (read). The abort reaches each `execFile` of a snapshot: `run` takes the signal as a required parameter ahead of `index`, so a call that left it out would not typecheck, and the three calls at `worktree-snapshot.ts:49`, `:53` and `:54` pass it (read). `daemon.ts:343` hands `snapshotWorktree` the signal and `TurnBounds` the option `snapshotBoundMs` (read). The close's proving files, run once at the target, passed 23 cases, among them the four cases of the bound (executed). The `answer:` names a red run of each new case with the bound's timer set to `1e9`, and mutants of the abort, the tree, the option, the value, the queue, the read and the `clearTimeout`, the last of which survived and was then killed by `11f06080`'s count of timers. Those are read as the builder's claims, and the round did not run them. The fix replaced no mechanism and is of no race. The finding held no `recurs:` line. What the fix leaves is findings 1 and 2: the waits on a queue's tail add one bound per snapshot queued, and the abort ends git and not what git started.

What matched, the new cases: the unit case of `turn-bounds.test.ts:179` runs on fake timers and reads the prompt's wait, the abort, `written`, the refusal of a read, the default sentence, a running read refused at a bound of 50 ms, the close at that bound, and no timer left after a snapshot written in time. The real-path case of `turn-bounds.test.ts:459` reads the archive's `done` and the folder gone while the end snapshot's `write-tree` is held, and the held git's stand-in gone before its release. The relay case of `turn-bounds.test.ts:481` reads the relay ended before the hook's own 2 s. Each passed in the run above (executed). They are three facts apart, a unit, the archive's path and the hook's path, and none repeats another of its group.

What matched, the time margins under load: the relay case gives the snapshot 500 ms to reach the held `write-tree` through the stand-in, and the probe `test_tmp_reach.test.ts` timed that reach at 27 to 36 ms in five runs at a 1-minute load of 2.5 (executed), about 14 times the room. The case then asserts the relay ended under 2,000 ms, and it took 666 ms whole in the run above, pane included. The archive case gives its answer 6,000 ms and took 1,419 ms. Neither failed here, and no run shows either failing, so no finding.

What matched, `heldGit`: `running` (`apps/desktop/test/daemon-run.ts:186-193`) reads `pgrep -f` over the stand-in's path. The stand-in runs as `/bin/sh <bin>/git …` until it `exec`s the real git, so `pgrep` lists a held command and the moment before each other command's `exec`, and lists nothing once those end. `pgrep` runs with no shell, so no process of the call itself carries the path. The release now writes its file only where the case's folder stands (`daemon-run.ts:182`), and it still resets `PATH`. Where the folder stands at the release, the release does what it did before (read); the round did not read the other files that use `heldGit`. `apps/desktop/test/worktree-snapshot.test.ts` now imports `daemon-run.ts`, so `node apps/desktop/scripts/tests-reading.mjs` selects that file for any change of the daemon's graph. It is a file of the layer `process` and passed in under a second here.

What matched, the rest of H5 against the code: the sentence "Git did not write the snapshot within 30 s, so Owlery ended it." is `snapshotOverSays(30000)`, which the unit case reads whole. A read after the restore of a turn whose end snapshot failed is refused with "Owlery could not take the snapshot of the worktree when the turn ended, so it cannot read the turn:" and that sentence, as the archive case reads it. The bound's grounds, 150 times the 0.197 s of G8, hold arithmetically (30 / 0.197 is about 152).

What matched, the records the range changed: `frame/plan.md:91-92` names the orchestrator's choice of the third form and the fold of the rule text, each with its grounds. `changelog.md:16` names the 30 seconds and the person's effect, apart from finding 1. `gaps.md` is unchanged by the range and keeps the broad gate's row. No record of the range calls the suite passed, so the suite's label stays honest. The fix pass changes no path of the `screenshots` entry of `Check inputs`, and the `test:app` run the close names at `11f06080` was followed by records alone.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the daemon's root alone. The range adds two lines over round 4's count (968 against 946 at the merge base), the option `snapshotBoundMs` and its doc comment, and the call at `daemon.ts:343` passes it and the signal to the turns it builds.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` still holds the panes alone; this work's 30 lines over the merge base (849 against 819) hand the turns a pane's prompt, its turn's end and its exit, and the range did not change the file.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page alone, its markup and its style with no logic; this work's share stays 50 lines over the merge base (1603 against 1553), and the range did not change the file.

When findings 1 to 3 are closed and a round reads the closes, the next steps are the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real Claude Code pane waits at its prompt for the start snapshot, and whether its last turn then holds a committed and an uncommitted file | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q1, #916 | The owner |
| Whether each prompt's wait for the start snapshot is acceptable | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q2, #916 | The owner |
| The typecheck, the whole suite and the broad gate at the target, and the typecheck of finding 2's snippet | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:7` | The orchestrator |
| Whether a long-running filter (`filter.<driver>.process`) and an fsmonitor hook outlive a git the bound ended, which finding 2's class names and the round did not run | `apps/desktop/src/daemon/worktree-snapshot.ts:22-30` | The fix pass of finding 2 |
| Whether a `UserPromptSubmit` can reach the daemon after its pane's process exited, which round 4 left and the fix pass's close says the orchestrator files | `apps/desktop/src/daemon/daemon-panes.ts:369-393` | The orchestrator, to probe it or file it |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree, with `origin/release/v0.5.0` at `6aa1bcf0` | Exited 0 and named `apps/desktop/src/daemon/daemon-panes.ts` (849 lines, 819 at the merge base), `apps/desktop/src/daemon/daemon.ts` (968, 946) and `apps/desktop/src/renderer/index.html` (1603, 1553) |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/turn-bounds.test.ts test/worktree-snapshot.test.ts --reporter=verbose` in `apps/desktop` of a `git clone --no-local` at `9a32be23` under the round's scratch folder, its `node_modules` linked to the worktree's, at a 1-minute load of 2.60 | 2 files, 23 cases passed, exit 0; the archive case at the bound took 1,419 ms and the relay case 666 ms |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_backlog.test.ts` in the same clone: a `TurnBounds` of bound 100 ms on fake timers, whose snapshot never ends, with six snapshots of one worktree queued | Printed "written after 600 ms, closed after 600 ms, bound 100 ms, 6 snapshots queued", 1 case passed, exit 0 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_filter.test.ts` in the same clone: a repository whose clean filter is `sleep 4321`, a snapshot aborted after 1.5 s | The snapshot refused with "The operation was aborted", no `git add --all` left, the filter's process still running 1.5 s after the abort; the probe ended it by its PID, and `pgrep -fl "sleep 4321"` then listed nothing |
| The same command with `test/worktree-snapshot.test.ts`, with `run` of `apps/desktop/src/daemon/worktree-snapshot.ts` passing `detached: true` to `execFile`, written through the Edit tool | 2 cases failed at 20 s, and the filter's process stood; a check in plain `node` showed the group kill failing with ESRCH, since `execFile` hands `spawn` no `detached`. The leftover processes were ended by their PIDs |
| The same command, then `node scripts/test-in-electron.mjs test/turn-bounds.test.ts -t bound`, with `run` replaced by finding 2's snippet | 8 cases passed with `"after":[]`, then 4 cases passed and 12 skipped, exit 0 each; `git checkout` of the file then read `git hash-object` `7bec95897c64cc3f478efd1b964d879f1c6daa58`, the hash before the edit |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_reach.test.ts` in the same clone, at a 1-minute load of 2.50: five snapshots through `heldGit` on `write-tree` | Reached the held `write-tree` after 36, 27, 30, 29 and 31 ms, 1 case passed, exit 0 |
