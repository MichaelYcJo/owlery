# Review round 2: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: 7f158fdc1, fixes 7fb63c562..7f158fdc1
```

A verifying round of phase 1 (#1318), by the proofer of round 1. The range holds no merge of the base. Round 1's closes of findings 1, 2, 4 and 5 hold. The close of finding 3 holds where `ps` cannot be started or a signal ends it, and not where `ps` itself fails.

## Findings

### 1. A `ps` that fails with its own error still reads as the end of the process

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/built-app.ts:226`, `apps/desktop/test/built-app.test.ts:144`, `apps/desktop/test/built-app.test.ts:160`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_exit1.test.ts`, the cases "fails where `ps` cannot be started" with a failure of status 1 whose error stream reads `ps: malloc failed` (three cases, each `promise resolved "[]" instead of rejecting`); executed `/bin/ps -o stat= -p abc` (exit 1, `ps: Invalid process id: abc`), `/bin/ps -o stat= -p <an absent id>` (exit 1, nothing on either stream) and `strings /bin/ps` (`malloc failed`, `Failure calling sysctl`)
reopens: round-1#3
recurs: round-1#3
```

Why it matters: the earlier close does not hold for one part of its class. It reads the exit code 1 as the end of a process, and `ps` gives that code for its own failures too. The stop then answers `[]` with the daemon running, and the harness removes the folder under it, as in round 1's finding. The gap is round 1's own: its paste-ready text gave the exit code alone. The two findings share `printedOf` and its callers `environmentOf` and `running`.

The state is rarer than a `ps` that the machine cannot start. `ps` meets it where it gets no memory or the system refuses its read. No run met it, and the probe stood in for it. A daemon left so ends by itself 60 s after its last client went.

The two causes are told apart by the error stream. For an id that no process has, `ps` prints nothing there. For its own failure it says why. The fix keeps what the replaced line handles, the process that has ended. It reaches the two reads through `printedOf`; the list in `outliving` throws at any failure already. The fix was tried in the round's clone. The suite's stand-in for an ended process has to say that nothing was printed.

```ts
// apps/desktop/test/built-app.ts, the `catch` of `printedOf`
  } catch (error) {
    // `ps` exits 1 and prints nothing where no process has the id. Where it fails itself, such as for want of memory, it exits 1 too and says why on its error stream.
    const { status, stderr } = error as { status?: number | null; stderr?: string };
    if (status === 1 && stderr === "") return "";
    throw error;
  }

// apps/desktop/test/built-app.test.ts, in "does not kill an id it has seen gone"
throw Object.assign(new Error("ps exits 1"), { status: 1, stderr: "" });

// apps/desktop/test/built-app.test.ts, in place of the case "fails where `ps` cannot be started" and its comment
  // The stop that takes no turn of the event loop also reads with `ps` whether a process still runs.
  const READS = name === "endAppNow" ? [["environment", "-E"], ["state", "stat="]] : [["environment", "-E"]];
  const FAILURES = [
    ["cannot be started", { message: "spawnSync /bin/ps EAGAIN", status: null, stderr: undefined }],
    ["ends with its own error", { message: "Command failed: /bin/ps", status: 1, stderr: "ps: malloc failed\n" }],
  ] as const;
  it.each(READS.flatMap(([what, word]) => FAILURES.map(([how, failure]) => [how, what, word, failure] as const)))("fails where a `ps` %s for a process's %s, and does not answer that the process ended", async (_how, _what, word, { message, ...given }) => {
    const daemon = await standing("daemon", "daemon.js", [], { OWLERY_RUN_DIR: join(userData, "run"), STAYS: "1" });
    const app = await endedApp();
    listing.ps = (args, answer) => {
      if (args.includes(word as string) && args.at(-1) === String(daemon.pid)) throw Object.assign(new Error(message), given);
      return answer();
    };
    await expect((async () => end(app, userData, { app: 0, daemon: 300 }))()).rejects.toThrow(message);
    expect(alive(daemon.pid as number)).toBe(true);
  });
```

```aicd
verdict: fixed fb1bc4c9d
answer: `printedOf` reads a `ps` as the end of a process where it exits 1 and its error stream is empty, and throws every other failure. The paths into the unit are its two callers, `environmentOf` (a stop of either end) and `running` (the end that takes no turn of the event loop). The paths out, with the case of `apps/desktop/test/built-app.test.ts` that holds each: what `ps` printed of a process that runs, "asks the daemons of the run folder to end" for the environment and "kills an app, a daemon and a helper that do not end" for the state; a state of `Z`, "ends processes at once"; nothing, for an id no process has, "does not kill an id it has seen gone"; a `ps` that could not be started and one that ended with its own error, "fails where a `ps`" for each caller. A `ps` that a signal ended leaves by the path of one that could not be started, since neither gives an exit code. The replaced line handled the exit code 1: the ended process is kept, and `ps`'s own failure was the defect and is dropped. The three cases of a `ps` that ends with its own error are red with the exit code read alone (`agentic mutate`, 1 mutant, 1 red). The three nits are fixed in the same commit. Cases that drive another program: `apps/desktop/test/built-app.test.ts` "fails where a `ps`": the stop at line 172 stands on a daemon having noted itself, shown reached by `standing` at line 166, and on the app's end, shown reached by `endedApp` at line 167; the read at line 173 stands on the daemon ignoring the request to end, which its stand-in does before it notes itself; `apps/desktop/test/built-app.test.ts` "does not kill an id it has seen gone": the stop at line 148 stands on two daemons having noted themselves, shown reached by `standing` at lines 130 and 131, and on the app's end, shown reached by `endedApp` at line 132.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: each of the three files stops its app in a hook of its own at `STOP_MS` (`apps/desktop/test/heavy-decision-view.test.ts:29`, `apps/desktop/test/kept-findings-view.test.ts:32`, `apps/desktop/test/merge-left-view.test.ts:21`), and none pushes the stop into `cleanups` any more. In a copy of `merge-left-view.test.ts` whose app held its quit back for 12 s, the stop took 25.2 s and 12.4 s in that hook in two runs, and the case passed in both. The row of `frame/plan.md` *Alternatives considered* names the three.

```aicd
confirms: round-1#2
```
What holds: `untilGone` and `untilGoneNow` answer with the ids no read found gone. The new case is red in each end with that end's old reading put back. The answer lists the empty set, the wait that runs out, the process that ends during it and the dropped second read, and names a case for each.

```aicd
confirms: round-1#4
```
What holds: `## Removes` and *Operational impact* part the two phases, and each sentence of them is true of phase 1 merged alone.

```aicd
confirms: round-1#5
```
What holds: the four sentences and the changelog's title say what the tree holds. Each sentence of `changelog.md` was read again at the target. The measurements and the typed runs each call `stopNow` from their handler of `SIGINT`.

What matched: whether the change does what #1318 asks in its first *Done when* item, in the cases of round 1, which the fix diff leaves as they were but for a failed `ps`: finding 1. The second item is the open row S9 of `gaps.md`.

What matched: whether what worked before still works. `untilGone` has callers outside the harness's stop, and each reads the ids that are left, which it still gets. In `draft-releases-view.test.ts` the three parts of an answer stand in one file that a rename puts in place, read at one opening, and its nine cases passed.

What matched: whether the tests protect the change. The seams of the fix diff are the two waits and the reading of `ps`, and each broken one failed a case. The case of `endNow`, with its shell slowed by 2 s, passed, and failed once its wait for the shell's line was taken out.

Of the lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: it prints the export `StopShares` alone, which stands as round 1 says.

Cases that drive another program:

- `apps/desktop/test/built-app.test.ts` "sends no signal to the id of an app that has ended": the stop at line 120 stands on the daemon having noted itself, shown reached by `standing` at line 116, and on the app's end, shown reached by the wait for its `exit` in `endedApp` at line 111.
- `apps/desktop/test/built-app.test.ts` "does not kill an id it has seen gone": the stop at line 148 stands on two daemons having noted themselves, shown reached by `standing` at lines 130 and 131, and on the app's end, shown reached by `endedApp` at line 132. The 300 ms run out on purpose, since both daemons ignore the request to end.
- `apps/desktop/test/built-app.test.ts` "fails where `ps` cannot be started": the stop at line 167 stands on a daemon having noted itself, shown reached by `standing` at line 161, and on the app's end, shown reached by `endedApp` at line 162; the read at line 168 stands on the daemon ignoring the request, which its stand-in does before it notes itself.
- `apps/desktop/test/built-app.test.ts` "ends processes at once": the request to the shell at line 180 stands on its trap, shown reached by the wait for its line at line 176.
- `apps/desktop/test/built-app.ts`, the harness: the kill at line 255 stands on the ids that `untilGone` or `untilGoneNow` left, shown reached by the wait at line 254.
- none in `apps/desktop/test/heavy-decision-view.test.ts`, `apps/desktop/test/kept-findings-view.test.ts`, `apps/desktop/test/merge-left-view.test.ts`: the hook that stops the app; `apps/desktop/test/draft-releases-view.test.ts`: the stand-in for `gh`, whose answer is in place before each act as it was.

One subject: `apps/desktop/test/built-app.ts` it holds how the suite starts the built app, speaks to its window and stops it, as round 1 says, and the fixes added to that stop alone.

## Nits

| What differs | Location |
|---|---|
| "It is handed back as an issue's text", where the issue is filed. In its place: "It is #2109." | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/gaps.md:22` |
| "changes the tests' harness alone", where the branch also changes how a case of `draft-releases-view.test.ts` answers as `gh`. In its place: "Phase 1 (#1318) changes the tests and their harness alone, and nothing of how a pull request is checked or a release is closed." | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/frame/plan.md:44` |
| No row says why `d2bf348d5` is in this work, which no *Scope* item holds. A row for it: "2026-12-27 / The stand-in for `gh` of `draft-releases-view.test.ts` answers from one file, in this work / Round 1 met its race as it read phase 1's failed `test:app` run, and S9's ten runs read each such failure / `docs/roadmap.md` *How a finding becomes an issue*" | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `running-case.test.ts` passes ten runs of `test:app` under a second worktree's run, #1318's second *Done when* item | `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/gaps.md`, the row S9 | the orchestrator's run, before the preflight |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_slowstop.test.ts test/draft-releases-view.test.ts test/test_tmp_exit1.test.ts` | `merge-left-view.test.ts` with its app's quit held back: for 12 s, the stop took 25.2 s in the file's own hook, on a machine at a load of about 39, and the case passed. That is the main process's whole share of 25 s, so the stop most likely killed it there; the run did not print the answer. The nine cases of `draft-releases-view.test.ts` passed. `ps` of status 1 with its own error: finding 1 |
| `agentic mutate test/built-app.ts` with four breaks over `test/built-app.test.ts`: each wait reading every id again, any failure of `ps` read as an end, no failure read as an end | 4 mutants, 4 red. The first two: "does not kill an id it has seen gone", in `endApp` and in `endAppNow`. The third: the three cases "fails where `ps` cannot be started". The fourth: three cases of `endAppNow` |
| `node scripts/test-in-electron.mjs test/built-app.test.ts test/test_tmp_endnow.test.ts test/test_tmp_hold12.test.ts test/test_tmp_plain.test.ts`, with finding 1's fix in the clone | The 15 cases of `built-app.test.ts` passed, the new ones of a `ps` that ends with its own error among them. The case of `endNow` with its shell slowed by 2 s: passed as it stands, and failed at `expected [] to deeply equal [ <the shell's id> ]` without its wait. The same copy of `merge-left-view.test.ts`: the stop took 12.4 s with the quit held back for 12 s and 0.3 s without, and answered `[]` both times |
