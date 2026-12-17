# Review round 2: 1797542342-the-gh-stand-in-notes-a-call-before-its-answer

```iadd
target: 5334987b7, fixes 0b16fdbe7..5334987b7
```

This verifying round read the record of round 1 first, then issue #1444, then the fix diff `be455ee33` with the code it calls in `apps/desktop/test/chain-run.ts` and `apps/desktop/test/gh-stand-in.test.ts`, before it opened the frame. It carried from round 1 where the stand-in's script stands (`writeGhStandIn`), where the daemon ends a call (`apps/desktop/src/daemon/github.ts:178-192`, SIGTERM to the call's process group through the abort of `ended` or the call's own limit), and round 1's reading of A4 and A5, whose units (`answer` and the one read of the link into `r`) the fix diff does not touch. It re-derived every verdict below. It re-ran the `evidence: executed` line of each round 1 finding: the probe of finding 1, written again from its `## Probes` row, and the break of finding 2.

The fix pass asks whether line 9 of `trail/phases/phase-1.md` ("A3, A4, A5 and A6 are read in the script and in `answer`, as their rows state; no case drives them") still holds. It no longer holds at the target, since the cases of A3 and A6 now stand. That line is the phase record's account of the build at `e459ce973`, where it held, and a phase record is no record a later step acts on (`agents/proofer.md` *A round reads the records a later step acts on*; `skills/code-review/SKILL.md` *What a round does not review*). The records a later reader acts on, the *Verifiable how* cells of A3 and A6 in `frame/design.md` and the row of `gaps.md` `## Not verified`, were rewritten by the fix pass and match the target. So the line takes no finding and no nit.

## Findings

### 1. A call ended after it lets the lock go, once another call has counted, loses its body and its held process id though `calls()` lists it

```iadd
severity: must
kind: handover mismatch
location: `apps/desktop/test/chain-run.ts:264`, `apps/desktop/test/chain-run.ts:273-275`, `apps/desktop/test/gh-stand-in.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1444_r2.test.ts` in `apps/desktop` (the probe of `## Probes`, its cases "new" and "control"); read `apps/desktop/test/chain-run.ts:262-275`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the unit is the trap of the script `writeGhStandIn` writes, at `apps/desktop/test/chain-run.ts:264`, which both round 1 findings named. A6 of `frame/design.md` asks that a call ended while it holds the lock leaves nothing a later call takes. The fix added a test to the trap that removes the call's notes unless the count names the call. The defect comes from that test. It reads the shared `count` file to ask whether this call was counted, and the trap stays armed after the call lets the lock go (`rmdir "$d/lock"` at line 274, `trap - TERM` at line 275). In that window another call can take the lock and write its own number to `count`. The ended call's trap then reads a count that is not its own, and removes the `body-<n>` and `held-<n>` of a call that `calls()` already lists, along with the held mark it took. H1 of `frame/design.md` says that once `calls()` lists a call, its body (`bodies()`) and, for a held call, its process id (`heldBy`) stand. A3 promises the body. The old trap removed nothing, so the fix pass introduced this.

The fix pass's close of round 1 finding 1 says "the count is read under the lock the call holds, so a counted call keeps its notes". That is true until line 274 and false after it.

The probe held a call inside its `rmdir` of the lock, using an `rmdir` stand-in first on `PATH` that removes the lock and then waits. The call was a `gh pr view 1 --body-file note.md` under a held answer. Before the signal, `calls()` listed it, `bodies()` gave its text, and `heldBy(1)` gave its process id. The probe then ran a `gh pr edit 1`, which counted as call 2, and sent SIGTERM to the first call's process group. Afterwards `bodies()` gave `[null, null]` and `heldBy(1)` gave null. The same probe without the second call kept the body (the "control" row of `## Probes`), so the window opens only when another call counts first.

The window is narrow. The signal must land while the external `rmdir` runs, and another call must get through its whole lock before the trap reads `count`. But A3 and H1 state what holds once `calls()` lists a call, and the stand-in now breaks that within the span the fix armed. No case of `apps/desktop/test/gh-stand-in.test.ts` holds a call in that window. The probe shows a case can.

Once the count names the call, the fix sets the trap again so that it only lets the lock go. In the window between the count and that second `trap`, the call still holds the lock and the count is its own, so the first trap's test keeps its notes there. Precondition: as now, the trap runs only while it is set, from line 264 to `trap - TERM`.

```ts
      'echo "$n" > "$d/count"',
      // Once the count names the call, its notes are a counted call's and stay: an ended call only lets the lock go. After that, another call may count, so the trap no longer reads the count.
      'trap \'rmdir "$d/lock"; exit 143\' TERM',
      'rmdir "$d/lock"',
      "trap - TERM",
```

The fix also owes a case in `apps/desktop/test/gh-stand-in.test.ts`, the probe's case with assertions. An `rmdir` stand-in first on `PATH` removes the lock on its first call and then waits. The case starts a detached `gh pr view` with a `--body-file` under a held answer, waits for the stand-in's mark, runs a second call to its end, and sends SIGTERM to the first call's group. It then expects `bodies()[0]` to be the file's text and `heldBy(1)` to be the first call's process id. Against the trap at `5334987b7` the case is red. Mutant 3 of `## Probes` takes the trap's test of the count out, so that the trap always removes the notes, and it survived every case of the file. So no case holds a counted call ended inside the trap's span. The fix pass's answer says the one removal that no case turns red is `held-$n`. Mutant 3 is a second, and its window, a call held in its `rmdir`, is one a case can open. After the fix above, the first trap's test still guards the step from the count to the second `trap`. Both are shell builtins, so no case can open that step.

This fix stops at the notes. The trap that remains after the count still runs `rmdir "$d/lock"` when the signal lands after the call's own `rmdir` has removed the lock. If another call holds the lock by then, the trap removes that call's lock, and a third call can enter beside it. That part was already in the trap at the base (`rmdir "$d/lock"; exit 143`), predates this work item, and lies outside A6, which speaks of a call that holds the lock. The fix pass weighs it or the orchestrator files it.

### 2. A call whose spawn failed makes the case send SIGTERM to the test run's own process group

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/gh-stand-in.test.ts:100`
evidence: read `apps/desktop/test/gh-stand-in.test.ts:99-101`, `apps/desktop/scripts/test-in-electron.mjs:166`; executed `grep -rn "process.kill(-" apps/desktop/test apps/desktop/src` (every other place guards the process id)
regression: round-1#1
```

Why it matters: the unit is `endedByClose`, which the fix pass added for the two cases of A6. It sends `process.kill(-(started.call.pid ?? 0), "SIGTERM")`. Where the spawn of the call failed, Node leaves `pid` undefined, and the expression becomes `process.kill(-0)`, which is pid 0. A signal sent to pid 0 goes to the caller's own process group. That group holds the Electron process the cases run in and the launcher that starts it without `detached` (`apps/desktop/scripts/test-in-electron.mjs:166`). Under the broad gate it likely holds the gate's own processes too; the round did not run that. A case that should fail naming a spawn error would then end the whole run with SIGTERM, naming no case. Every other group kill in `apps/desktop/test` and `apps/desktop/src` checks that the process id is defined before it signals the group (the `grep` on the `evidence:` line). Against the frame: A6's *Verifiable how* cell asks for cases that end a call with SIGTERM to its process group, as the daemon's `signal` in `apps/desktop/src/daemon/github.ts` does. The fix wrote the group kill without that function's guard (`child.pid === undefined` returns), and the defect comes from there.

```ts
/** Ends a call started `detached` as the daemon's close does, with SIGTERM to its process group, and waits for it to end. */
async function endedByClose(started: { ended: Promise<Ended>; call: ChildProcess }): Promise<Ended> {
  const { pid } = started.call;
  // A call whose spawn failed has no process id, and a group of 0 is the case's own.
  if (pid === undefined) throw new Error("the call to end has no process id: its spawn failed");
  process.kill(-pid, "SIGTERM");
  return started.ended;
}
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a call ended between its lock and its count now leaves its `body-<n>`, its `held-<n>` and the held mark it took to no later call, since the trap at `apps/desktop/test/chain-run.ts:264` takes them back and `n` and `taken` start empty (line 263). The class the finding names is what an uncounted call writes under its number: `call-<n>`, `env-<n>`, `body-<n>`, `held-<n>` and the held mark. The trap removes the last three. The next call of the same number overwrites the first two unconditionally (lines 266-267). The probe's cases "a" and "b" (executed) printed `bodies` `[null]` for the next call, and `"second":"held"` with `heldBy(1)` set. Round 1 printed the ended call's body and `heldBy1` null. The fix is of a race, and both cases of the fix open its window by holding the call in a `cat` or a `touch` first on `PATH`. Mutant 4 of `## Probes` turns the held case red. Mutant 2, the trap before the fix, had no verdict, because it waited out its time for the machine. Reading settles it: the two cases assert `bodies()` `[null]` and a non-null `heldBy(1)`, and round 1's probe printed the body and a null against that trap. The fix pass's answer says no case opens the window around `held-<n>`, which lies between two shell builtins, and that holds. This close covers the calls ended before their count. Finding 1 above is the defect the same fix introduced after the count.

```iadd
confirms: round-1#2
```
What holds: the case "lists a call only once the text of its `--body-file` stands" (`apps/desktop/test/gh-stand-in.test.ts:238`) is red against round 1's break, which moves the two lines of the body's copy after `trap - TERM`, and its failing line is the order the case pins: `expected [ [ 'pr', 'edit', …(3) ] ] to deeply equal []` (mutant 1 of `## Probes`, executed). The case reads states and waits no fixed time.

What matched: the change does what issue #1444 asks. A call that no held answer holds reads the link `answer-<kind>` once, under the lock and before the count (`apps/desktop/test/chain-run.ts:271-273`). A held call reads it again after its release (line 278). The fix diff leaves both as they were. Read.

What matched: what worked before still works across the fix diff. `startedView` is now a call of `startedCall` with the same arguments, `detached` false, and the same `ended` (`apps/desktop/test/gh-stand-in.test.ts:94-96`). The cases that called it are unchanged and pass at the baseline of the mutation run (executed). The trap of a call ended before its count also lets the lock go, as before.

What matched: the tests protect the fix diff, except where finding 1 says otherwise. The seams it touches are the trap against the stand-in's cases and `startedCall` against its callers. The breaks of `## Probes` show which cases go red.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` printed that no file grew past the guide of 800 lines, so no file is judged. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no case is judged.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite: no broad run was taken by this round, so it stands `unverified` | the whole suite | the orchestrator, at its broad run after the rounds |
| The three files of the layer `app` that set answers of the stand-in, which only the builder's runs reached | `apps/desktop/test/merge-pull-request-view.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `apps/desktop/test/pull-request-comments-view.test.ts` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1444_r2.test.ts` in `apps/desktop`, a probe of four cases: round 1's two cases again ("a": a call ended after its body's copy, then a `gh pr view`; "b": a call ended after its held mark, then a second `gh pr view`); "new": a held `gh pr view --body-file` held in its `rmdir` of the lock by an `rmdir` stand-in, a `gh pr edit` run to its end, then SIGTERM to the first call's group; "control": the same with no second call | 4 cases ran. "a" printed `{"code":143,"secondCode":0,"calls":[["pr","view","1"]],"bodies":[null]}`. "b" printed `{"code":143,"second":"held",...,"heldBy1":<a process id>}`. "new" printed, before the signal, `bodies` with the first call's text and `heldBy1` a process id, and after it `"code":143,"secondCode":0`, two calls listed, `"bodies":[null,null],"heldBy1":null`. "control" printed `{"code":143,...,"bodies":["the counted call's body\n"]}`. The probe file was removed after the run. |
| `agentic mutate apps/desktop/test/chain-run.ts` with four `--replace` pairs and `--tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/gh-stand-in.test.ts"`, run from `<root>` through a script in the round's scratch that passes the exact strings | Baseline: the cases pass. Mutant 1, round 1's break of the body's place (the two lines of the body's copy moved after `trap - TERM`): red, at "lists a call only once the text of its `--body-file` stands" (`expected [ [ 'pr', 'edit', …(3) ] ] to deeply equal []`) and at "leaves no body to the next call …" (`expected null to be 143`). Mutant 2, the trap as it stood before the fix (`rmdir "$d/lock"; exit 143` alone): no verdict, since the run waited its whole 900 s for the machine's slots and no case ran. Mutant 3, the trap's test of the count taken out (`rm -f` always): SURVIVED, every case green. Mutant 4, the held mark taken out of the trap's `rm -f`: red, at "holds the next call of a kind when the daemon's close ends a call after it took the held mark …" (`timed out after 30000 ms waiting for the next call counted and held`). `git status --porcelain` printed no line of the code after the run. |
