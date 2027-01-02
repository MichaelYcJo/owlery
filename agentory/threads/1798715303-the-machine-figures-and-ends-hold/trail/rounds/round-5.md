# Review round 5: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: f6d1a82a06e79cc005b984383c4332027107459b against origin/release/next
```

A finding round over phase 5, for #2224. Rounds 1 to 4 read phases 1 and 2, whose findings are closed and merged, and are not weighed again here. `<clone>` is the round's clone of the branch.

## Findings

### 1. The architecture document says a command that hangs while it waits is stopped, and one whose lines go on is never stopped

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:599`, `docs/architecture.ko.md:599`, `apps/desktop/src/daemon/gate-limit.ts:53`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts`, its case P1, and `git grep -n -F -e "hangs while it waits" -e "멎은 명령" -- docs apps/desktop/src apps/desktop/test`
```

Why it matters: the suite's launcher writes its lines from a timer that stands beside the wait (`apps/desktop/scripts/suite-gate-wait.mjs`, `setInterval(tell, EVERY_MS)`), so they go on for as long as its process lives. In the probe the launcher's `tellsGate` was given a wait that never settles, and the limit of 60 minutes had stopped nothing after 12 hours. So the sentence holds for a program that writes no more, as S14 of the frame has it, and not for "a command that hangs while it waits". The everyday form is a gate that stands behind a run of the suite which hangs and still answers for its slots. Before this phase that gate ended after 60 minutes with a sentence. Now it stands until someone stops it, and keeps its turn among the heavy commands meanwhile.

That there is no second limit is decided in `frame/plan.md` *Alternatives considered*, whose reasons hold: the wait belongs to a process that stands, and the gate's line offers "Stop". This finding does not dispute that. It asks that the document say so, since no document does and the sentence that stands says the opposite.

The search printed the sentence in both editions, the comment of `gateLimit`, and a case's title in `apps/desktop/test/gate-limit.test.ts`, which says "of a command that writes no more" and is true. It is a sample of the fact's wordings. `frame/plan.md` and S14 word it rightly.

```text
docs/architecture.md, in place of "The time after the last line counts, so a command that hangs while it waits is stopped too.":

The time after the last line counts, so a program that writes no more, as one that was suspended while it waited, comes to the limit too. Owlery sets no limit over the waits themselves: a gate goes on for as long as lines cover its time, as behind a run of the suite that never ends, until it is stopped.

docs/architecture.ko.md, in place of "마지막 줄 뒤의 시간은 세므로, 기다리다가 멎은 명령도 멈춰 세웁니다.":

마지막 줄 뒤의 시간은 세므로, 기다리다가 멈춰 세워진 프로그램처럼 줄을 더 쓰지 않는 프로그램도 시간 제한에 이릅니다. 기다리는 시간 자체에는 제한을 두지 않습니다. 줄이 시간을 덮는 동안에는, 이를테면 끝나지 않는 테스트 실행 뒤에서 기다리는 동안에는, 누군가 멈출 때까지 검사가 계속됩니다.

apps/desktop/src/daemon/gate-limit.ts, in the comment of `gateLimit`, in place of "The time after the last line counts, so a command that hangs while it waits is stopped too.":

The time after the last line counts, so a program that writes no more, as a suspended one, comes to the limit too. One whose lines go on is never stopped here.
```

```aicd
verdict: fixed 6422a0b78
answer: Both editions, the comment of `gateLimit` and the release note now say that a program that writes no more comes to the limit, that the waits themselves have none, and that a person ends such a gate, by "Stop" on its line in the window or by ending the command in a pane. The documents also say that the gate keeps its turn among the heavy commands meanwhile. The text is the fix's in its own words, since "until it is stopped" named nobody. `gaps.md` *Not done* holds the limit, the two programs at once of which one waits and one hangs, and a wait the Mac slept through, which is `unverified` and a person's to answer. 76fe3dbf9 words the title of the case of S14 by a suspended program. The finding's `git grep` prints nothing now. Cases that drive another program: none in `apps/desktop/test/gate-limit.test.ts`, a title alone.
location: `docs/architecture.md:599`, `docs/architecture.ko.md:599`, `apps/desktop/src/daemon/gate-limit.ts:53`, `apps/desktop/test/gate-limit.test.ts:65`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/gaps.md`, `agentory/threads/1798715303-the-machine-figures-and-ends-hold/changelog.md`
```

### 2. The release note leaves out where a line begins, and a command written by it is stopped after half a minute of its wait is left out

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798715303-the-machine-figures-and-ends-hold/changelog.md:17`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts`, its case P2
```

Why it matters: the note gives a person the form their own gate command has to write, and says only that a line `<from> <to>` comes every 10 seconds. "From" reads as the time the wait began. A program that writes so, each line from the wait's start, has every line after the first 30 seconds passed over as too long: in the probe a wait of 20 minutes told every 10 seconds counted 30 seconds. The person's gate is then stopped for its wait as before, and nothing says why. `docs/architecture.md` and H3 both give the missing half, that each line begins where the one before ended, and the bound of 30 seconds. The same bullet is the place where the person learns that the waiting itself has no limit (finding 1).

```text
In place of the bullet's third sentence and of its last one:

A program that waits and does nothing else adds a line `<from> <to>` to that file at least every 10 seconds and once as its wait ends, both times in milliseconds since 1970, and each line begins where the one before it ended. A line that covers more than 30 seconds counts for nothing.

A command that says nothing is stopped after 60 minutes as before, and one that stops writing while it waits still comes to its limit. The waiting itself has no limit, so a gate that waits behind a run that never ends goes on until you stop it.
```

```aicd
verdict: fixed 6422a0b78
answer: The release note says that each line begins where the one before it ended, that a line of more than 30 seconds counts for nothing, and that the waiting has no limit. 9f0bd5cb4 puts the sentence on this repository's test suite directly after the form it speaks of.
```

### 3. A pipe at the path of the waits holds the background process's one thread

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/gate-folder.ts:190`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_gate.test.ts -t P4`; read `apps/desktop/src/daemon/repository-file.ts:1`
```

Why it matters: the daemon reads the file with `readFileSync`, which waits at a named pipe until something writes to it. In the probe the read held the thread for the 3 s until a writer came, and with no writer it does not return. That thread serves every pane and every client, so the window would stand still, and the limit, whose due time makes the read, would stop nothing. A link to a device that never ends is read until memory runs out (read, not run). `repository-file.ts` states the rule for input of this kind, that the read "takes a plain file" and refuses "a pipe, a device and a folder" before a byte is read.

Its reach is small: a program of the gate's command has to put such a thing there on purpose, and nothing of this repository does. A folder and a broken link read as no lines, and a link to a file is read, each as it should be (probe P3). The file of the notes is read by the same unit, and was at the base, once the command had ended. What is new is a read while the command still runs. The replaced lines handle a file that is missing and one that cannot be read, and the fix keeps both. It takes no bound on the size from `repositoryFileText`, since its 1 MiB would pass over every line of a long wait at once.

```ts
// gate-folder.ts, with closeSync, constants, fstatSync and openSync added to its import of node:fs
  /** The text of a plain file of the run's folder, or null. The open does not wait for a pipe's writer, since the read runs on the thread that serves every client. */
  const read = (file: string): string | null => {
    let fd: number | undefined;
    try {
      fd = openSync(file, constants.O_RDONLY | constants.O_NONBLOCK);
      return fstatSync(fd).isFile() ? readFileSync(fd, "utf8") : null;
    } catch {
      return null;
    } finally {
      if (fd !== undefined) closeSync(fd);
    }
  };
// and a case in apps/desktop/test/gate-folder.test.ts: a folder, and a pipe made with /usr/bin/mkfifo, at the path give null for the notes and "" for the waits. Run the pipe's read in a child process with a timeout, since a read that waits would hold the case's own thread.
```

```aicd
verdict: fixed e742cbf23
answer: The notes and the waits are read through `repositoryFileText`, the repository's reader of a plain file, which now takes a bound from its caller: no second reader stands beside it, which the finding's fix would have added. The replaced read handled these: a missing file, held by the case "is made under `/tmp` by its real path"; a link to a file, a file of any size, a folder, a link to nothing and a file that may not be read, each held for both files by the new case "gives the command's notes and its waits through a link and however long they are" of `gate-folder.test.ts`, green before the change and red with the old read's handling of each broken alone. Dropped: the wait at a pipe, which is the finding, and the read of a device, which now gives nothing as the reader's other callers have it. The new cases "does not wait on a pipe a check's command left in place of the file of its notes" and "of its waits" failed before the change, and fail with `O_NONBLOCK` taken out. No mutant survived. They stand in `repository-file.test.ts`, since `gate-folder.test.ts` may start no process, and hold the read with a later opener as the file's other case does, and not with a child process. 94f03dc01 gives the case of `chain-gate.test.ts` that the round's confirmations name 6 s in place of 3 s, and both breaks of it are red still. Cases that drive another program: none in `apps/desktop/test/gate-folder.test.ts`, files the case writes itself; `apps/desktop/test/repository-file.test.ts`, whose opener acts alone and which no act or read of a case stands on; `apps/desktop/test/chain-gate.test.ts`, whose case keeps the statement this round gives it and changed in its times alone.
location: `apps/desktop/src/daemon/gate-folder.ts:194`, `apps/desktop/src/daemon/repository-file.ts:43`, `apps/desktop/test/repository-file.test.ts:75`, `apps/desktop/test/gate-folder.test.ts:50`, `apps/desktop/test/chain-gate.test.ts:435`
```

## Confirmations

What matched: the change does what the second item of the issue's *Done when* asks, in each case its words cover. A gate of the daemon's chain and one in a pane each go past the limit beside a wait and pass, and the pane's case does so behind the suite's own launcher. A wait before the work, one in the middle of it, and two at once are counted each moment once. Where the command tells of no wait, the limit stands at 60 minutes.

What matched: what worked before still works. A gate that waited and then hangs is stopped at its limit in the daemon and in a pane, both run as P5, with the sentence a limit had before. The limit of a run ends with that run in both, so it stops no later run of the same work item.

What matched: a run can hold itself open by what it writes, for as long as it writes lines that cover its time, in the past or ahead of it. `frame/plan.md` chose that, since the command is the repository's own and can as well exit with 0. Within that, each bound holds: lines ahead of the clock count up to the moment of the read, a line of more than 30 s counts for nothing, a file that grows while it is read gives whole lines alone, and a file that was removed counts as no wait. The wait for the next look is the limit less the work so far, so 60 minutes at most, far under the 24 days a timer of Node takes. Only lines that cover time the Mac's clock was set forward over could lengthen it. A clock set back has the lines lie before the run's start, so the wait counts as work and the gate ends early and not late.

What matched: a launcher whose wait a signal ends loses the last line, of at most 2 s, and the command ends with it. A launcher that a case starts is handed no file. Two launchers at once append a line each in one write, and the sum counts a moment once. Where one of the two works while the other waits, the time is left out, as `gaps.md` says, and this repository's gate starts its programs one after another (`scripts/gate-course.mjs`, `run`).

What matched: the tests protect the change, and each new case can fail. The seams the diff touches are the read handed to each limit, the limit's end, the variable in the command's environment and out of the launcher's, and the wait told. The build's breaks in `trail/phases/phase-5.md` name each, over the modules on both sides, and none was run again.

What matched: the runner's speed. In `chain-command-gate-waits.test.ts` the launcher worked 0.7 s beside its wait, at a load of 18, under a limit of 10 s. In `chain-gate.test.ts` the second command has the 3 s of its limit to start a shell and write its line. That is the one span in the new cases a slow machine could use up. The limit is the case's own fact, which `docs/testing.md` *Stand-ins* leaves standing, its neighbours run under 1 s and 300 ms, and the build ran it with 2 s added.

What matched: `case-candidates.mjs --new` printed one line, `paired`, for `gate-limit.test.ts` "counts each moment once" beside cases of `path-section.test.ts`, `paths.test.ts` and `protocol.test.ts`. The case stands: the others call other units and share only the form of three plain assertions, and no other case holds the overlap of lines.

Cases that drive another program:

- `apps/desktop/test/chain-command-gate-waits.test.ts` "leaves out the time the suite's launcher waited": the release of the slots stands on the launcher having waited past the limit, shown reached by `until` on the lines it wrote; the reads of the end and of the head stand on the command's end, shown reached by `await ran`.
- `apps/desktop/test/chain-gate.test.ts` "leaves out of its time limit the time the command says it waited": the second start stands on the chain stopped, shown reached by the wait for `stopped`; the read of the stages stands on the chain at rest, shown reached by the wait for `rested`.
- `apps/desktop/test/suite-turn.test.ts` "tells the gate it runs in how long it waited": the release of the slots stands on the launcher's wait, shown reached by `until` on its first sentence; the reads of the lines and of `a.gate` stand on vitest's stand-in at work, shown reached by `until` on `a.started`, which comes after both; the read of the exit stands on the launcher's end, shown reached by `await run.exit`.
- none in `apps/desktop/test/gate-limit.test.ts`, `apps/desktop/test/suite-gate-wait.test.ts`: the units over the case's own clock; `apps/desktop/test/gate-folder.test.ts`: files the case writes itself; `apps/desktop/test/gate.test.ts`: one constant taken out of an assertion.

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` its subcommands each commit or run one stage of the chain in a pane, and the phase put the limit in a module of its own and adds the call.

One subject: `apps/desktop/test/chain-gate.test.ts` its cases all hold the broad gate of a work item's chain, and the phase adds one.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the first item of the issue's *Done when*, one turn for a set of breaks, is still to be built. Nothing of it is, and the pull request says `Part of #2224` | `frame/questions.md` Q1 | a person |
| Whether the whole suite passes over phase 5 | `gaps.md` *Not verified*, row 4 | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round5.test.ts` in `<clone>/apps/desktop`, P1: `tellsGate` over a wait that never settles beside `gateLimit` of 60 minutes, on a clock moved 12 hours | the limit stopped nothing |
| the same file, P2: `waitedMs` over lines that each begin at the wait's start, one each 10 s for 20 minutes | 30 s counted |
| the same file, P3: a folder, a link to nothing and a link to a file at the path of the waits | no lines, no lines, and the file's text |
| `node scripts/test-in-electron.mjs test/test_tmp_gate.test.ts test/chain-gate.test.ts -t "P4\|P5\|S12 of #2224"`, P4: `GateFolder.waits` at a pipe whose writer comes after 3 s | the read held the thread for 3007 ms |
| the same run, P5: a gate of the chain and one in a pane, under a limit of 3 s, whose command tells of 5 s of waiting and then hangs | both stopped, each with "the command reached its time limit and was stopped" |
| the same run, the phase's case S12 of `chain-gate.test.ts` as it stands | passed in 5.9 s |
| `node scripts/test-in-electron.mjs test/chain-command-gate-waits.test.ts test/suite-turn.test.ts -t "S12 of #2224\|S16 of #2224"`, the first with its times printed | both passed; the gate took 10.7 s, of which 10.0 s were the told wait |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `chain-command-stages.ts` 917 lines, 911 before; `chain-gate.test.ts` 860, 849 before |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the one line judged above |
