# Review round 1: 1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left

```aicd
target: 26d5415ca against release/next
```

Each probe and break below ran in a clone outside the repository.

## Findings

### 1. An interrupt typed at the terminal while Owlery ends what the run left kills that ending's own `/bin/ps`, and every process keeps running

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/gate-leftovers.ts:167`, `apps/desktop/src/daemon/chain-command-run-end.ts:74`, `docs/architecture.md:469`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_signals.test.ts` in the clone's `apps/desktop`, probe A of *Probes*
```

Why it matters: S7 of `frame/design.md` and `docs/architecture.md` promise that an ending which has begun when the signal comes goes on to its end. A terminal sends an interrupt to its whole foreground process group, and it sends `SIGHUP` to that group when it closes. `gate-leftovers.ts#ps` starts `/bin/ps` with `execFile`, so `ps` stands in the group of the chain command and dies with the same signal. The chain command catches the signal and goes on, reads the killed `ps` as a failed reading, and sends no signal to any process.

Probe A sent `SIGINT` to the group of the built `gate`, which the probe had started, at ten points up to 200 ms after the check's command had left three processes and ended. In 8 of the 10 runs all three processes kept running. Three of those said ``the processes the run left were not read: the signal SIGINT ended `/bin/ps` ``. The other five named two of the three as `not ended: the processes were not read again`. In the remaining 2 runs no `ps` ran at the signal, and all three were ended. A pane that closes in that moment leaves them with nobody to read the line.

The window is the readings, three starts of `ps` before `SIGTERM` and more before and after `SIGKILL`. The new cases miss it because each sends its signal to the chain command alone. The error is on the safe side: nothing is signalled that should not be. A signal that comes while the check's command still runs is not affected, since `ps` starts after it (probe C).

With the change below in the clone, the same ten runs ended all three processes each time and named them. It repeats a reading once, and only where a signal other than the reading's own limit ended `ps`; `error.killed` is true where the limit did. A second signal still ends the chain command at once. The fix owes a case that holds it, such as one of the layer `logic` over the condition as an exported function.

```ts
/** Runs `/bin/ps` and gives what it printed, with the processes that text holds or why it was not read (`processesRead`). It runs once more where a signal that is not this reading's own limit ended it: an interrupt typed at a terminal, and the hang-up of one that closes, reach `/bin/ps` with the pane's chain command, whose ending goes on. */
function ps(args: readonly string[], again = true): Promise<{ read: ProcessesRead; text: string; error: Error | null }> {
  return new Promise((resolve) => {
    execFile("/bin/ps", args, { encoding: "utf8", timeout: READ_LIMIT_MS, maxBuffer: READ_BYTES, env: readerEnvironment(process.env) }, (error, stdout) => {
      if (again && typeof error?.signal === "string" && error.killed !== true) resolve(ps(args, false));
      else resolve({ read: processesRead(error, stdout), text: stdout, error });
    });
  });
}
```

```aicd
verdict: fixed e1377995a
answer: `gate-leftovers.ts#ps` runs `/bin/ps` once more where a signal that its own limit did not send ended it, so the retry holds for the reading at the run's end, for both runs of `/bin/ps` in each later reading and for those before a second run, which all go through it. A process group of its own was weighed and not taken: in a probe that sent `SIGINT` to the group without pause, 126 of 400 `/bin/ps` started with `detached` still ended by it, so a window stays. A second signal of the group ends the chain command itself (S7c). The race's window is held open by the case "ends what the check's command of `gate` left where a terminal sends its whole process group...", which holds each of the five readings open, sends the signal to the group the case started, and is red without the retry. The old lines handled a start that failed, an exit code, a signal, the size limit and the time limit; the first, second, fourth and fifth still give "not read" after one run, and a signal does after two. The case "is not read where a signal ended the second run too..." holds the signal, an exit code and an end through the handle, as the limit sends it; a probe read that Node gives no signal for a failed start and for the size limit, and no case holds that those two are run once.
location: `apps/desktop/src/daemon/gate-leftovers.ts`, `apps/desktop/test/leftover-ends.test.ts`, `apps/desktop/test/chain-command-real-signals.test.ts`
```

### 2. The frame's handover promises one line on the error output, and the pane prints up to three

```aicd
severity: should
kind: handover mismatch
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:50`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:34`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:35`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:36`
evidence: read `apps/desktop/src/daemon/chain-command-run-end.ts:55`, `apps/desktop/src/daemon/chain-command-run-end.ts:74`, `apps/desktop/src/daemon/gate-leftovers.ts:361`
```

Why it matters: H2 is what the person and the session that ran the command read, and an inspector holds the change to it. H2 gives one line after the line of the signal. The build is right and the frame is behind it:

- **The line before `SIGTERM`.** `Owlery sends SIGTERM to <n> processes the run left: <items>.` comes before H2, or at the signal where `SIGTERM` had gone out by then. S7c asks that each ended process is said by the time a second signal can cut the command, and names no words for it. Saying it before the signal goes out is the one order that leaves no gap: in probe B, over 14 second signals between 0 and 2.3 s after the first, no process that had ended was unnamed. That each process then stands in two lines is the cost of S7c. The repeat is needed, since the first line cannot say what became of it.
- **What earlier runs left.** Where their ending has begun, it goes on to its end, and the pane prints the same `Owlery sends SIGTERM` line with `earlier runs left`, and then the words of `gate-leftovers.ts#earlierLeftWords` as a sentence. Where it has not begun, it does not begin. S7 speaks of the run's own leftovers alone. The build is right here too: #1760's work promised that they are said, and no second run follows that would need them gone.
- **The commit of a pass.** S7b excepts the case where the commit already stands. The path does not wait for the commit, so there the processes are said once more. That is harmless, and waiting would break *Scope* item 3.

```text
Bring S7, S7b, S7c and H2 of frame/design.md in step with the target:
H2 gives the line said before SIGTERM or at the signal, for the run and for
earlier runs, with its order beside the paragraph; the sentence on what earlier
runs left, and that an ending of theirs that has not begun does not begin; and
that a signal during the commit of a pass waits for no commit and names the
processes even where the commit stands.
```

```aicd
verdict: fixed 169506935
answer: Not as proposed. The text of `frame/design.md` stays as it was framed, and H2, S7, S7b and S7c still read there as before. A dated row of `frame/plan.md` *Judgments of the run* states each departure this finding names, and that the build was judged right in it, so a reader of the frame finds both the plan and what replaced it.
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md`
```

### 3. `## Rule changes`, `## Removes` and *Scope* item 2 leave out what the build changed

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:12`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:57`, `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md:84`
evidence: executed `git diff --word-diff 386943501...26d5415ca -- docs`, `git grep -n "chain-command-run-end" 26d5415ca -- agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame` (no line)
```

Why it matters: the pull request body copies `## Removes`, and the inspector reads `## Rule changes` against the documents. Each now tells its reader that less changed than did. What the target holds and the frame does not:

- **Rule changes, both editions of `docs/architecture.md`:** the sentences on a signal while Owlery ends processes, which now speak of the daemon alone; the sentence that each process is named before its `SIGTERM` or at the signal; the sentence on an ending that has begun and on a record not committed yet; the sentence on whom the count of earlier leftovers leaves out, which *Judgments of the run* orders; and `apps/desktop/test/chain-command-run-end.test.ts` in the `check:` line. The frame's `to:` text also opens a sentence with `It does all of it`, where the document reads `The chain command does all of it`.
- **Removes:** the case of `apps/desktop/test/chain-command-gate-leftovers.test.ts` whose title opened `of earlier runs that Owlery ended are named too where a signal ends the command`. It held that no `SIGKILL` follows for what earlier runs left. The case in its place holds the opposite, so the old promise is gone and not only reworded.
- **The module:** *Scope* item 2 puts the ending in `apps/desktop/src/daemon/chain-command-stages.ts`, and the build put it in `apps/desktop/src/daemon/chain-command-run-end.ts`. The build's place is right. The module holds one subject, the end of one run of a check in a pane, whoever asks for it first, and `gateRun` and the signal both call it. So the reason `frame/grounding.md` gives against a module of the signal's own, that a run's end would be judged in two places, does not hold against it.

```text
Add the sentences above and the check: path to `## Rule changes`, one entry for
each edition, quoted from the documents at the head. Add the second case to
`## Removes`, with the case that replaced it and that its promise is reversed.
Name apps/desktop/src/daemon/chain-command-run-end.ts and
apps/desktop/test/chain-command-run-end.test.ts in Scope item 2.
```

```aicd
verdict: fixed 169506935
answer: Not as proposed. `## Rule changes`, `## Removes` and *Scope* item 2 of `frame/design.md` stay as they were framed. A second dated row of `frame/plan.md` *Judgments of the run* names each changed document sentence, the `check:` path, the second case removed with its promise reversed, and the module with its test file. `pr.md` says the reversed promise too, since the pull request's body copies `## Removes`.
location: `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/plan.md`
```

### 4. No case holds what a signal says once the ending of earlier runs' leftovers is over

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-command-run-end.test.ts:107`, `apps/desktop/src/daemon/chain-command-run-end.ts:71`, `apps/desktop/src/daemon/chain-command-run-end.ts:81`
evidence: executed `agentic mutate apps/desktop/src/daemon/chain-command-run-end.ts`, the first call of *Probes*, mutants 1 and 4
```

Why it matters: the hold stands until the run's folder is removed, so a signal can come after that ending is over. Two lines of `paneRunEnd` decide what it says then, and both can go with every case green. Without the reset of `unsaid`, the pane says that Owlery sends `SIGTERM` to processes that have already ended. Without the condition on `became`, it speaks of processes of earlier runs where Owlery signalled none of them. The build's mutation run did not break either. The case below passes at the target and turns red at each of the two.

```ts
  it("that comes once what earlier runs left was ended says what became of them and no longer that `SIGTERM` goes out, and says nothing of them where none got a signal (S7)", async () => {
    // The folder names this process as its maker, which holds no such run, so its run has ended.
    const inside = `/private/tmp/owlery-gate-${String(process.pid)}-AbC123/tmp`;
    const earlier = { ...grouped(501), group: 501, command: `/bin/sleep ${inside}/a` };
    for (const [environment, said] of [[` TMPDIR=${inside}`, ["1 process left by earlier runs was running, using 0.0 cores (pid 501), which Owlery ended."]], ["", []]] as const) {
      const on = runOver({ processes: [{ ...earlier, environment }, { ...grouped(process.pid), group: process.pid }] });
      on.ends();
      await on.run.earlier();
      const before = on.log.length;
      await on.run.atSignal();
      expect(on.log.slice(before)).toEqual(["stop", ...said, "removed"]);
    }
  });
```

```aicd
verdict: fixed e1377995a
answer: The record's case stands in `apps/desktop/test/chain-command-run-end.test.ts`, with the issue's number added to its S7. It is red without `unsaid = null;` and red without the condition on `became`, each in a run of its own.
```

## Confirmations

What matched: the change does what #1773 and #1774 ask, but for finding 1. The built `gate` names what its run left before it ends by the signal, at a signal to it alone, at an interrupt typed at a terminal and at a terminal that closes (probe C), and the cases of `apps/desktop/test/chain-command-real-signals.test.ts` send the three real signals to `gate` and to `run`.

What matched: the owner's limit on #1761 holds on the new path. `chain-command-run-end.ts#paneRunEnd` awaits the run's `ended` before it reads anything, also after a stop of a moment before, and every signal then goes through `leftover-ends.ts#endShown`, whose judgment the change leaves as it was. A nested `gate` that the stop's `SIGTERM` reached and that still ends its own run holds its folder and its id, so `sparedOf` spares it and what descends from it. A maker that cannot be told, a person's process and a failed reading get no signal, and each process that gets one is said first. What earlier runs left is signalled only by an ending that the run's own end had begun.

What matched: the command ends by its signal and neither hangs nor ends with another code. Every run of probes A, B and C ended by a signal the probe had sent, a second signal at 14 points and a reader that was gone among them. The path awaits the stop, readings bounded at ten seconds each, two waits of two seconds and the folder's removal, and nothing of the daemon or of git. A pending removal or write keeps the process alive until the signal is raised, so a refusal that comes first does not turn the end into code 1. Before the command starts no handler stands, as before, and the hold is taken in the step that starts it. Two signals in one moment count as one: in probe B a `SIGINT` sent directly after a `SIGTERM` was dropped with it, and the ending ran on.

What matched: what #1760's fix promised still stands, except that `SIGKILL` now follows after a signal, which this work decides. What was ended is said before the signal is raised, for this run and for earlier ones; the hold covers the folder's removal; the first run's leftovers are said before the second asks for its turn; nothing is committed; and a throw in the run releases the hold or leaves it to a command that is ending.

What matched: the tests protect the seams the diff touches. The phase record claims a break for the entry's hand and its error handler, `gateRun`'s hold, its release and its stop, `leftover-ends.ts#Ending.sending` and the words, each red. This round broke the line and the wait for what earlier runs left, both red.

The case of the second signal in `apps/desktop/test/chain-command-real-signals.test.ts` can fail under load, and only where the case's own process gets no turn for about 1.8 s after the detached process has gone. In probe B the line before `SIGTERM` came about 0.2 s after the signal and the wait lasted to about 2.3 s. The built program takes no other wait, so the case cannot hold the order itself. The order is held with no clock in `apps/desktop/test/chain-command-run-end.test.ts`, and a late case fails with what the program printed. The two cases of `apps/desktop/test/chain-command-gate-leftovers.test.ts` that open `are ended to the end` and `of earlier runs that Owlery was ending` send within the same two seconds, as the cases they replace did. The case stands: it alone shows the built program taking a second real signal.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `paired`, for the case of S10 in `apps/desktop/test/chain-command-signals.test.ts`. The case stands: it shares with the others the shape of one `expect` over one sentence, and no other case pins the line said at the signal.

The sentences the change adds to both editions of `docs/architecture.md` say what the code does, but for the one finding 1 names, and the two editions agree.

## Nits

| What differs | Location |
|---|---|
| `The commands themselves behave as before.` was written for phase 1. The bullets above it say how `gate` changes. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/changelog.md` in the bullet on #1774 |
| `Each process is named before Owlery asks it to end` leaves out that one asked before the signal came is named at the signal. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/changelog.md` in the bullet on the second interrupt |
| The dropped row `Name them first, and end them after` gives as its reason that one line says what became of each, and S7c has since brought two lines. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/grounding.md` *Alternatives dropped* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| `user-flow.md`, which is drawn once the rounds end. | `agentory/threads/1797939884-a-panes-gate-ended-by-a-signal-names-what-it-left/frame/design.md` *User flow* | the orchestrator |
| How often the case of the second signal misses its two seconds on a loaded machine or on the hosted runner. This round read the margin and took no run under load. | `apps/desktop/test/chain-command-real-signals.test.ts` | the broad run and `check` on GitHub |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_signals.test.ts` in the clone's `apps/desktop`, probe A: the built `gate`, in a process group of its own, over a command that leaves a `perl` that ignores `SIGTERM`, a detached `node` with a child, and exits with 3; `SIGINT` to that group 0, 15, 30, 45, 60, 80, 100, 130, 160 and 200 ms after the command left them | Ended by `SIGINT` each time, with the folder gone. At 80 and 200 ms all three were ended. At the other eight all three kept running: at 0, 15 and 30 ms as not read, and at the other five as `not ended: the processes were not read again`. |
| Probe A again with the change of finding 1 in the clone | All three ended and named in each of the ten runs. |
| The same file, probe B: `SIGTERM` to the built `gate` while its command runs, and `SIGINT` 0, 1, 5, 20, 60, 100, 150, 200, 250, 300, 400, 700, 1500 and 2300 ms later | At 0 ms the ending ran to its end in 2.4 s. At each other point the command ended by `SIGINT` within 10 ms, and no process that had ended was unnamed. |
| The same file, probe C: the built `gate` in a terminal of the probe's own, which is closed in one run and sent the interrupt key in the other. Its first two starts failed in the probe's own script. | Ended by `SIGHUP` and by `SIGINT` after 2.4 s, with no process of the run left and no folder. The interrupt's run printed the line of the signal, the line before `SIGTERM` and H2. |
| `agentic mutate apps/desktop/src/daemon/chain-command-run-end.ts --cwd apps/desktop`, four breaks: 1 the `unsaid = null;` of `earlier` out; 2 the line of what earlier runs left not said; 3 `earlierEnding` read as null; 4 the condition on `became` out. `--tests "node scripts/test-in-electron.mjs test/chain-command-run-end.test.ts test/chain-command-gate-leftovers.test.ts"` | 2 and 3 red by the case that opens `of earlier runs that Owlery was ending`; 1 and 4 survived. |
| Breaks 1 and 4 again, over `test/chain-command-run-end.test.ts` with the case of finding 4 | 2 red, 0 survived |
