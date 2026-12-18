# Review round 3: 1797542342-the-gh-stand-in-notes-a-call-before-its-answer

```iadd
target: 843ca9d31, fixes 890a71c24..843ca9d31
```

This verifying round read the record of round 2 first, then issue #1444, then the fix diff `890a71c24..843ca9d31` with the code it calls in `apps/desktop/test/chain-run.ts` (`writeGhStandIn`) and `apps/desktop/test/gh-stand-in.test.ts`, before it opened the frame. It carried from the earlier rounds where the stand-in's script stands and round 1's reading of A4 and A5, whose units (`answer` and the one read of the link into `r`) the fix diff does not touch. It read again where the daemon ends a call (`apps/desktop/src/daemon/github.ts:178-192`: SIGTERM to the call's process group, then SIGKILL `GATE_KILL_AFTER_MS` later unless the call has exited). It re-derived every verdict below. It re-ran round 2's probe of its finding 1, written again from its `## Probes` row with the `rmdir` stand-in waiting on a mark, since at the target that `rmdir` ignores the signal.

The fix pass's close of round 2's finding 1 makes two claims this round found false. It claims that round 2's mutant 6, the count test put back into the first trap, is equivalent, because `count` "holds the last call's number or is absent, never this call's `n`". That holds only where `n` is the count plus one. Finding 1 shows a call ended while it reads the count takes `n` as 1. It also claims that the step between the lock's `mkdir` and the first trap "is `mkdir`'s exit and two builtins, and no case can open it". A `mkdir` first on `PATH` opens it, as the `rmdir` of the fix pass's own cases opens the release. Finding 2 is that window.

## Findings

### 1. A call that the daemon's close ends while it reads the count removes the body and held process id of call 1, which `calls()` lists

```iadd
severity: must
kind: handover mismatch
location: `apps/desktop/test/chain-run.ts:264`, `apps/desktop/test/chain-run.ts:265`, `apps/desktop/test/gh-stand-in.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1444_r3.test.ts` in `apps/desktop` (case "count" of `## Probes`), and `node scripts/test-in-electron.mjs test/test_tmp_1444_r3_fix.test.ts test/gh-stand-in.test.ts` against the snippets of findings 1 and 2; read `apps/desktop/test/chain-run.ts:262-266`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is the first trap of the script `writeGhStandIn` writes, at `apps/desktop/test/chain-run.ts:264`, with the line that gives `n` its value at line 265. Round 2's finding 1 named the same function. The line reads `n=$(($(cat "$d/count" 2>/dev/null || echo 0) + 1))`. The `cat` and the subshell of the command substitution are processes of the call's group, so the close's SIGTERM ends them too. The substitution then gives nothing, and `$(( + 1))` is 1. The shell runs its trap only once the assignment ends, so the trap runs with `n` at 1. It then removes `body-1` and `held-1`, which belong to the first call the count named, whatever the count holds.

H1 of `frame/design.md` says that once `calls()` lists a call, its body (`bodies()`) and, for a held call, its process id (`heldBy`) stand. The probe broke that. It held a `gh pr edit --body-file` under a held answer until `calls()` listed it and `heldBy(1)` named it. It then started a `gh pr view` with a `cat` first on `PATH` that waits where its argument is the count file, and sent SIGTERM to that call's group. The ended call exited with 143. Afterwards `bodies()` gave `[null]` and `heldBy(1)` gave null, where before the signal they gave the body and a process id.

Against the frame: H1 holds the notes of a listed call. The fix of round 2's finding 1 (`b83bba054`) took the count test out of the first trap, on the reading that `n` is always the count plus one. The defect comes from that reading, and from the `rm -f` with which round 1's finding 1 armed the trap (`be455ee33`). With the count test, the probe's case with one call counted kept the body, and a case with two or more counted calls would have lost `body-1` as now. So mutant 6 is not equivalent, and neither trap is right while `n` can be 1.

The class is each process in the first trap's span whose output feeds a value the trap reads. Taking the span apart, from line 265 to the second trap at line 274, lists two such processes. The `cat` of the count gives `n`, and that is this defect. The `readlink` of the answer's link gives `r`, and through `[ -e "$r/held" ]` it gives `taken`. Ended, `readlink` gives nothing, `r` names no answer, `taken` stays empty, and the trap removes only the notes of its own number. So the count's read is the one member.

The window is a `cat` of a small file while the call holds the lock, which a loaded machine widens. Round 2's finding 1 was as narrow, and the window is open in every run whose daemon closes with a call holding the lock.

The fix reads the count in the shell itself. `read` is a builtin, so no process stands between the read and `n` for the close to end. `n` is then empty or the call's own number when the trap reads it. Precondition: `/bin/sh` runs `read` as a builtin, as POSIX asks and as macOS's `/bin/sh` does. The count is written only under the lock, which the call holds, so it does not change between the test and the read. The round ran this snippet with finding 2's, and the probe's case then kept the body and the process id (`## Probes`).

```ts
      'n=""; taken=""',
      'trap \'rm -f "$d/body-$n" "$d/held-$n" ${taken:+"$taken"}; rmdir "$d/lock"; exit 143\' TERM',
      // The shell reads the count itself. A `cat` that the close ends would leave `n` at 1, the number of a call `calls()` lists, so the trap reads an `n` that is empty or the call's own.
      'c=0; if [ -e "$d/count" ]; then read -r c < "$d/count"; fi',
      'n=$((c + 1))',
```

The fix also owes a case in `apps/desktop/test/gh-stand-in.test.ts`. The case stops the second call at the first process it runs once it holds the lock: the `cat` of the count at `843ca9d31`, the `readlink` of the answer's link once the shell reads the count itself. It is red at `843ca9d31`, as the probe's case "count" was, and green with the snippet.

```ts
  it("keeps the body and held process id of a call `calls()` lists when the daemon's close ends a later call where it reads the count", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    const folder = dirname(gh.gh[0]);
    const note = join(made.base, "note.md");
    writeFileSync(note, "The counted call's body.\n");
    gh.answer("edit", { held: true });
    const first = startedCall(gh, made.repo, ["pr", "edit", PULL_REQUEST_URL, "--body-file", note]);
    cleanups.push(() => gh.release("edit"));
    await until(() => (gh.calls().length === 1 && gh.heldBy(1) !== null ? true : undefined), "the first call counted and held");
    // The second call stops at the first process it runs once it holds the lock: a `cat` of the count, or the `readlink` of its answer where the shell reads the count itself.
    const bin = join(made.base, "bin");
    const arrived = join(bin, "arrived");
    mkdirSync(bin);
    const waits = `touch '${arrived}'; while [ -e '${bin}' ]; do /bin/sleep 0.02; done`;
    standIn(join(bin, "cat"), `if [ "$1" = '${folder}/count' ]; then ${waits}; fi\nexec /bin/cat "$@"`);
    standIn(join(bin, "readlink"), waits);
    const second = startedCall(gh, made.repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], bin, true);
    await until(() => (existsSync(arrived) ? true : undefined), "the second call holding the lock at its count");
    expect((await endedByClose(second)).code).toBe(143);
    expect([existsSync(join(folder, "lock")), gh.bodies(), gh.heldBy(1)]).toEqual([false, ["The counted call's body.\n"], first.call.pid]);
    gh.release("edit");
    expect((await first.ended).code).toBe(0);
  });
```

The header comment of `apps/desktop/test/gh-stand-in.test.ts` counts the cases that end a call ("Three more hold what a call notes", "The last three end a call after its count"), so it changes with this case and with finding 2's. The comment at `apps/desktop/test/chain-run.ts:262` says what holds until the count, and its words stay true with the snippet.

```iadd
verdict: fixed 0856e74af
answer: The finding held, and I applied the record's script lines after reading them against the script and H1 of `frame/design.md`. The comment above them is in my own words. In `writeGhStandIn` of `apps/desktop/test/chain-run.ts`, the shell now reads the count with `c=0; if [ -e "$d/count" ]; then read -r c < "$d/count"; fi`, and `n=$((c + 1))` is a command of its own. `[` and `read` are builtins of `/bin/sh`, so no process of the call's group reads the count, and the close's signal ends none. The shell runs the trap between commands, so the trap reads an `n` that is either empty or this call's own number. The count is written only under the lock, which the call holds. Class: I took the first trap's span apart line by line at 0856e74af, from the trap's arming to `ended=""; trap ended=1 TERM`, which is contract rule 12's second method. The count's read and `n=$((c + 1))` run no process. The two `printf` lines and `prev=""` are builtins. The body's `cat "$arg" > "$d/body-$n"` is a process, but its output goes to `body-$n`, which the trap removes by its own `n`, so it gives no value the trap reads. `r="$d/$(readlink …)"` runs a subshell and `readlink`, and gives `r`, which the trap does not read. `taken` is set only on the next line, so an end there leaves `taken` empty. The `touch "$taken"` is a process, but `taken` is set before it runs, so the trap removes the mark whether or not `touch` made it. So the count's read was the one member. Paths into and out of the first trap at 0856e74af, each with the case of `apps/desktop/test/gh-stand-in.test.ts` that holds it. A signal where the call reads the count or just after it, with no body to copy, ends in the first process the call runs next, its `readlink`. The trap then removes only its own number's notes and the lock, and the call exits 143. That path is held by the new case "keeps the body and held process id of a call `calls` lists when the daemon's close ends a later call where it reads the count". It holds a call counted and held, then holds a later call at its `cat` of the count or else at its `readlink`, and asserts no lock, one call listed, call 1's body and `heldBy(1)` the first call's process id. A signal in the body's copy takes back the body and exits 143 ("leaves no body to the next call when the daemon's close ends a call after its copy of its body and before its count"). A signal at the held mark's `touch` takes back the mark and `held-<n>` and exits 143 ("holds the next call of a kind when the daemon's close ends a call after it took the held mark and before its count, as the held call that was meant"). A signal inside the `read` builtin or between two builtins is a step no stand-in on `PATH` can hold, so no case opens it. A signal between the lock's `mkdir` and the trap's arming is finding 2, which the orchestrator closes. A call that no signal reaches leaves the span at the second trap and answers, and every other case of the file holds that path. Red, executed: `agentic red --from b1f65bfc9 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/gh-stand-in.test.ts" apps/desktop/test/chain-run.ts` printed `agentic red: red (exit 1 with the paths as b1f65bfc9 holds them, exit 0 at HEAD 0856e74af; …)`. The new case failed there with `expected [ false, 1, [ null ], null ] to deeply equal [ false, 1, …(2) ]`: the ended call's trap removed call 1's body and held process id, which is this finding. Mutation, executed: one `agentic mutate apps/desktop/test/chain-run.ts` batch of two pairs, with the same `--tests` and a green baseline. Mutant 1 takes out the test of the count file before the `read`, and is red in four cases (for example "keeps a call waiting at its lock …" and "answers a call that a held answer holds …") on their `err: ""`, because a first call prints the redirect's error. Mutant 2 reads the count with `c=$(cat "$d/count")` and SURVIVED. It is equivalent: `c` takes the `cat`'s output in its own command, and the shell runs the trap before `n=$((c + 1))`, so an end of that `cat` leaves `n` empty, never 1. No input changes what a case or the daemon observes. The defect was the `cat` inside the same assignment as `n`. Round 2's mutant 6 was not run again. Narrow set, executed: `node scripts/test-in-electron.mjs test/gh-stand-in.test.ts` in `apps/desktop`, 14 of 14 passed, run on the tree that 0856e74af committed unchanged. With `OWLERY_TEST_SLOW=1` at 0856e74af, 14 of 14 passed. `pnpm run typecheck` in `apps/desktop` exited 0. The other files that read `apps/desktop/test/chain-run.ts` are the broad run's, and stay `unverified` for the orchestrator. `agentory/config.json` holds no `Fast checks` key, so none ran. The header comment of `gh-stand-in.test.ts` now counts four cases that hold what a call notes. `changelog.md` is unchanged: its bullet on a call the close ends stays true, and the defect never stood outside this work item's branch.
```

### 2. A call that the daemon's close ends between its `mkdir` of the lock and the first trap leaves the lock, and every later call waits at it until the case removes the folder

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-run.ts:261`, `apps/desktop/test/chain-run.ts:262-264`, `apps/desktop/test/gh-stand-in.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_1444_r3.test.ts` in `apps/desktop` (case "mkdir" of `## Probes`), and `node scripts/test-in-electron.mjs test/test_tmp_1444_r3_fix.test.ts test/gh-stand-in.test.ts` against the snippets; read `apps/desktop/test/chain-run.ts:261-264`
recurs: round-2#1
```

Why it matters: the unit is the lock's taking in the script `writeGhStandIn` writes, which round 2's finding 1 named. The call takes the lock with `until mkdir "$d/lock"` at line 261 and arms its first trap at line 264, so until line 264 no trap stands. The close's SIGTERM ends a call there by the signal's default action. That happens where the signal lands after `mkdir` made the lock and before the trap, in `mkdir` itself or in the builtins after it. The lock then stands with no call holding it. Every later call waits at line 261 until the case removes the stand-in's folder. The script's own comment at line 262 states that consequence ("or every later call would wait for it").

A6 of `frame/design.md` takes a call that the close ends while it holds the lock, and promises that the next call takes the same number and nothing the ended call left. In this window the next call takes no number. The probe held a `gh pr view` in a `mkdir` first on `PATH` that makes the lock and then waits, and sent SIGTERM to its group. The call ended by the signal (code null, signal `SIGTERM`), the lock stood, and a later `gh pr view` was still waiting after 2 s.

The window was in the stand-in at the base, so this work does not open it, and it takes no `regression:` line. The fix pass named it and claimed that no case can open it. Claimed: "it is `mkdir`'s exit and two builtins, and no case can open it". Found: the `mkdir` first on `PATH` opens it, the way the fix pass's `rmdir` opens the release. In a real run the window is the end of `mkdir` and three builtins.

The fix takes the lock the way the target lets it go. The `mkdir` runs in a subshell that ignores the signal, a trap armed before the wait notes the end, and the call lets the lock go once it holds it. A subshell the signal ends, with a code past 128, ended before its `mkdir` ran, so it made no lock. This replaces the lock's taking, which handles three cases: a lock taken, which goes on; a lock another call holds, which waits 0.01 s and tries again; and a stand-in that is gone, where the call exits 1. The snippet keeps the three. It adds the end while waiting, where the call exits with 143 and holds no lock. At the target the signal ends such a call by its default action, so the daemon reads a code of 143 where it read the signal `SIGTERM`. A call the close ends inside the lock already exits with 143 at the target. The fix pass runs the files that read `apps/desktop/test/chain-run.ts` for any case that reads the old end. Precondition: the signal is not ignored when the shell starts, as the daemon's `spawn` leaves it. The snippet stands above finding 1's, and the round ran the two together.

```ts
      // A daemon's close ends the calls under way, the comments read it starts after a read among them, with SIGTERM to each call's process group, wherever the call stands. The call takes the lock in a subshell that ignores the signal, so no signal ends `mkdir` once it runs, and the trap notes an end that lands while the call waits. A subshell the signal ends, with a code past 128, ended before its `mkdir` ran and made no lock.
      'ended=""; trap ended=1 TERM',
      'until (trap "" TERM; exec mkdir "$d/lock") 2>/dev/null; do [ -z "$ended" ] || exit 143; [ -e "$0" ] || exit 1; sleep 0.01; done',
      // Until its count, a call holds the lock and is counted by no one, so an ended call takes back its body, its held process id and the held mark it took, which the next call of the same number would take, and lets the lock go, or every later call would wait for it.
      'n=""; taken=""',
      'trap \'rm -f "$d/body-$n" "$d/held-$n" ${taken:+"$taken"}; rmdir "$d/lock"; exit 143\' TERM',
      '[ -z "$ended" ] || { rmdir "$d/lock"; exit 143; }',
```

The fix also owes a case in `apps/desktop/test/gh-stand-in.test.ts`. At `843ca9d31` the case is red at its exit code, since the signal ends the call (the probe's case "mkdir"). With the snippet it is green (the probe of the fix).

```ts
  it("lets the lock go and ends the call with 143 when the daemon's close ends a call after its `mkdir` took the lock, and the next call answers", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const gh = ghStandIn(cleanups, made.base);
    const lock = join(dirname(gh.gh[0]), "lock");
    const bin = join(made.base, "bin");
    mkdirSync(bin);
    // The call's `mkdir` takes the lock and then waits at a mark, so the call holds the lock before any step after its `mkdir`.
    standIn(join(bin, "mkdir"), `/bin/mkdir "$@" || exit 1; touch '${bin}/arrived'; while [ ! -e '${bin}/released' ] && [ -e '${bin}' ]; do /bin/sleep 0.02; done`);
    const started = startedCall(gh, made.repo, ["pr", "view", PULL_REQUEST_URL, "--json", VIEW_FIELDS], bin, true);
    cleanups.push(() => writeFileSync(join(bin, "released"), ""));
    await until(() => (existsSync(join(bin, "arrived")) ? true : undefined), "the call holding the lock its `mkdir` took");
    signalledByClose(started.call);
    writeFileSync(join(bin, "released"), "");
    expect((await started.ended).code).toBe(143);
    expect(existsSync(lock)).toBe(false);
    expect(await startedView(gh, made.repo)).toMatchObject({ code: 0 });
  });
```

The *Verifiable how* cell of A6 in `frame/design.md` names the cases of the windows it covers. With this case it names one more, and the fix pass corrects the cell.

```iadd
verdict: deferred #1493
answer: The chain of findings on the stand-in's trap reached its third finding at this round, so by CLAUDE.md *Review* the fix passes from this round take the must findings alone; #1493 holds this window, older than this work, with the round's paste-ready script lines and case.
```

## Confirmations

```iadd
confirms: round-2#2
```
What holds: `signalledByClose` (`apps/desktop/test/gh-stand-in.test.ts:107-112`) throws where `pid` is undefined and sends SIGTERM to `-pid` otherwise, and `endedByClose` and the two new cases that signal a call go through it. `git grep -n "process.kill(-" apps/desktop/test apps/desktop/src` at the target prints no `?? 0` form. Executed and read. The fix pass's answer says no case drives the throw, since no case of the file can make the stand-in's spawn fail, and that holds.

Round 2's finding 1 is named by finding 1's `regression:` line and by no `confirms:` line. Its own window, a call ended after its `rmdir` let the lock go while a later call holds it, is closed. The script arms `trap ended=1 TERM` before the count, the release runs as a subshell that ignores the signal and is run again where a signal ended it before its `rmdir` ran, and no trap stands once the call has let the lock go. The fix pass's new case "keeps a counted call's body and held process id, and the lock a later call holds …" opens that window with two `rmdir` stand-ins, and round 2's probe written again printed what `## Probes` gives. The close does not hold whole, because it hands on mutant 6 as equivalent, and finding 1 shows it is not.

What matched: the change does what issue #1444 asks. A call that no held answer holds reads the link `answer-<kind>` once, under the lock and before the count (`apps/desktop/test/chain-run.ts:271-272`), and a held call reads it again after its release (line 281). The fix diff leaves both as they were. Read.

What matched: what worked before still works across the fix diff, except where findings 1 and 2 say otherwise. A call no signal reaches lets the lock go once: the subshell's `rmdir` ends with 0, the loop ends, `ended` is empty, and the call answers. The probe's first call and its later calls answered with 0 (executed). `endedByClose` gives what it gave, now through `signalledByClose`. Executed and read.

What matched: the tests protect the fix diff, except where findings 1 and 2 say otherwise. The seams it touches are the script's traps and its release against the stand-in's cases, and `signalledByClose` against its callers. The fix pass's six mutants of `apps/desktop/test/chain-run.ts` are its claim for the first seam, and the round read each against the cases it names. Mutant 6 is the one whose verdict the round does not take, as finding 1 says. The round broke no seam beyond its probes.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is judged. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line, so no case is judged.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite: no broad run was taken by this round, so it stands `unverified` | the whole suite | the orchestrator, at its broad run after the rounds |
| The files other than `apps/desktop/test/gh-stand-in.test.ts` that read `apps/desktop/test/chain-run.ts`, against the fix diff and against the snippets of findings 1 and 2, which change the code a call ended at the lock exits with | the files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` prints | the orchestrator, at its broad run; the fix pass for the snippets |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_1444_r3.test.ts` in `apps/desktop` at `843ca9d31`. Case "count": a held `gh pr edit --body-file` counted as call 1, then a detached `gh pr view` with a `cat` first on `PATH` that waits where its argument is the count file, then SIGTERM to that call's group. Case "mkdir": a detached `gh pr view` with a `mkdir` first on `PATH` that makes the lock and waits, SIGTERM to its group, then a later `gh pr view` given 2 s | 2 cases ran. "count" printed, before the signal, `"bodies":["the first call's body\n"],"heldBy1":"a pid"`, and after it `"ended":{"code":143,"signal":null},"lock":false,"count":"1","calls":1,"bodies":[null],"heldBy1":null`. The first call then answered with 0. "mkdir" printed `"ended":{"code":null,"signal":"SIGTERM"},"lock":true,"calls":0` and `"later":"still waiting after 2 s"`. The probe file was removed after the run. |
| `node scripts/test-in-electron.mjs test/test_tmp_1444_r3_fix.test.ts test/gh-stand-in.test.ts` in `apps/desktop`, with `apps/desktop/test/chain-run.ts` edited to the script lines of the snippets of findings 1 and 2. Case "count" as above, with a `readlink` first on `PATH` that waits, since the shell then reads the count itself. Case "mkdir" as above, its `mkdir` waiting on a mark the probe writes after the signal | 15 of 15 passed: the 2 probe cases and the 13 cases of `gh-stand-in.test.ts`. "count" printed `"ended":{"code":143,"signal":null},"lock":false,"calls":1,"bodies":["the first call's body\n"],"heldBy1":"a pid"`, and the first call then answered with 0. "mkdir" printed `"ended":{"code":143,"signal":null},"lock":false,"calls":0` and the later call `{"code":0,"signal":null}`. Afterwards `git restore -- apps/desktop/test/chain-run.ts` was run, `git status --porcelain` printed no line, and the probe file was removed. |
| `node scripts/test-in-electron.mjs test/test_tmp_1444_r3_r2.test.ts` in `apps/desktop` at `843ca9d31`: round 2's probe of its finding 1 written again from its row, its cases "new" and "control", with the `rmdir` first on `PATH` that removes the lock and then waits on a mark the probe writes after the signal | 2 cases ran. "new" printed `"secondCode":0,"ended":{"code":143,"signal":null},"calls":2,"bodies":["the counted call's body\n",null],"heldBy1":"a pid","lock":false`: the counted call kept its body and process id, and the lock went with the later call's own release. "control" printed `"ended":{"code":143,"signal":null},"calls":1,"bodies":["the counted call's body\n"],"heldBy1":"a pid","lock":false`. The probe file was removed after the run. |
