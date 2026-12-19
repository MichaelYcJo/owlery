# Review round 1: 1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten

```aicd
target: bcb0e714f against origin/release/v0.11.0
```

This is the first round, so it carries no fact from an earlier round. Each fact below was read or run at the target.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so no file is judged for its subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed two lines. Both pair the same two cases: the new case at `apps/desktop/test/gh-stand-in.test.ts:398` ("names the call in its count … at its count's rename") and the existing case at `apps/desktop/test/gh-stand-in.test.ts:450` ("… after its count and before its `rmdir` lets the lock go").
- The `paired bodies` line: the case at `:398` stands. It holds the call before its count's rename, while the case at `:450` holds it after the rename. Only the case at `:398` fails where the rename runs before the trap turns into `ended=1`: the phase record's mutant 6 failed it at `:416` with `[ false, 1, [ null ] ]`. With that mutant, the case at `:450` sends its signal after the trap already changed, so it passes.
- The `paired titles` line: the case at `:398` stands, on the same grounds. The titles share their words because both cases end with the same three effects, at two different steps.

## Findings

### 1. `heldBy` reads a call's held process id before the count names the call, and since the rename the gap is a process start long

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/test/chain-run.ts:367-371`, `apps/desktop/test/chain-run.ts:280-285`, `apps/desktop/test/daemon-open-pull-request.test.ts:187-189`, `apps/desktop/test/daemon-pull-request.test.ts:687-690`, `apps/desktop/test/gh-stand-in.test.ts:377-396`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held.test.ts --reporter=default` in a clone, once at the target and once with `apps/desktop/test/chain-run.ts` at `ed6fa1044` (`## Probes`); read `apps/desktop/test/chain-run.ts:280-285`, `apps/desktop/test/chain-run.ts:367-371`, `apps/desktop/test/chain-run.ts:201`, `apps/desktop/test/daemon-open-pull-request.test.ts:187-189`, `apps/desktop/test/daemon-pull-request.test.ts:687-690`, `apps/desktop/test/keep-awake-holds.ts:15-21`; executed `grep -rn "heldBy(" apps/desktop/test`
```

Why it matters: `GhStandIn#heldBy` (`apps/desktop/test/chain-run.ts:367-370`) reads `held-<asked()[call - 1] ?? call>`. Where the count does not list the call yet, `asked()[call - 1]` is undefined, and the helper reads `held-<call>` with no order after the write. The stand-in writes that file with a truncating `echo $$ > "$d/held-$n"` (`:280`) before its count's rename (`:285`). So `heldBy` reads, outside the lock, a file that can be empty or that names a call `calls()` does not list yet. That is the class *Scope* item 3 of `frame/design.md` defines: a file a stand-in writes so that it stands empty for a moment, read by a helper with nothing that orders the read after the whole write. G4 of the same file says the `held-<n>` files are read whole "by a reader that takes the count whole", and the fallback `?? call` is a read that does not take the count. The method recorded in `trail/phases/phase-1.md` read each target's reader in the file that writes it. Its list does not name `held-<n>` or `heldBy`, so this member was neither fixed nor named.

The change makes the gap wider. At the base, the count's write came right after the held file, through shell builtins alone. At the target, the count is published by `(trap "" TERM; exec mv …)`, which starts a subshell and then `/bin/mv`. The probe started 60 held calls. For each one, it polled `heldBy(1)` with the suite's `until` and read `calls()` at the poll that found an id. At the target, 16 of 60 polls found an id while `calls()` listed no call. In 8 of those 60, `calls()` still listed no call 2 ms later. One poll read the id as 0, from an empty file. With the base's stand-in, the same probe found 0, 0 and 0 of 60.

Two readers act on that read. `apps/desktop/test/daemon-open-pull-request.test.ts:187-189` waits for `heldBy(2) !== null`, makes one request to the daemon, and then expects `calls()` to have length 2. When the wait ends inside the gap, that expectation likely fails whenever the request returns before `/bin/mv` has run. `apps/desktop/test/daemon-pull-request.test.ts:687-690` takes `pid = heldBy(2)` right after the same kind of wait. An empty read there gives 0. `runs(0)` signals process group 0, the case's own, so `runs(0)` is true and `expect(runs(pid!)).toBe(false)` fails. The docstring at `apps/desktop/test/chain-run.ts:201` already says `heldBy` counts "as `calls` lists them", so the fix makes the helper do what its contract states. `waits` (`:371`) has the same fallback. Its file is made after the count's rename, so no read of it comes early, and the fix drops its fallback only so that the two helpers read alike. The `grep` lists each caller of `heldBy`. Each caller waits in a poll, so a helper that returns null until the count names the call only makes those polls wait for the count.

The fix changes the reader, not the writer. The `rejected` row of `frame/plan.md` *Alternatives considered* that refuses reader-side guards covers a reader that waits past an empty file. This fix makes `heldBy` read the count first, which is the order G4 states, and it also closes the gap that a renamed held file would leave open.

```ts
    // A call's held process id is read only once the count names the call: the call writes `held-<n>` with a truncating write before its count's rename, so a read before then can find it empty, or find a call `calls` does not list yet (#1574).
    heldBy: (call) => {
      const number = asked()[call - 1];
      if (number === undefined) return null;
      const held = join(folder, `held-${String(number)}`);
      return existsSync(held) ? Number(readFileSync(held, "utf8").trim()) : null;
    },
    waits: (call) => {
      const number = asked()[call - 1];
      return number !== undefined && existsSync(join(folder, `waits-${String(number)}`));
    },
```

The case of row 1 at `apps/desktop/test/gh-stand-in.test.ts:377-396` can hold this fix as well, because it already holds a call at its count's rename. Give the held call a held answer before the hold. At the hold, assert that `gh.heldBy(2)` is null while `gh.calls()` lists only the first call. Once the rename has run, assert that `gh.heldBy(2)` is the call's process id, then release the call. Show the new assertion red by bringing back `?? call`.

```aicd
verdict: fixed 334b10ad5
answer: The finding holds against `frame/design.md` G4, which has the `held-<n>` files read only by a reader that takes the count whole, so the fix changes the reader as the round wrote it: `GhStandIn#heldBy` and `#waits` of `apps/desktop/test/chain-run.ts` take the call's number from `asked()` alone and give null and false where the count lists no call at that number, and the interface's comment of `heldBy` says so. The replaced `asked()[call - 1] ?? call` handled three kinds of input: a number the count lists, which the fix keeps and which the existing cases of `apps/desktop/test/gh-stand-in.test.ts` opening "answers a call that a held answer holds", "holds the next call of a kind" and "keeps the body and held process id of a call `calls` lists" hold for `heldBy`, with `apps/desktop/test/hand-push.test.ts:305` for `waits`; a number past the count whose file does not stand, which still gives null and false; and a number past the count whose file stands, which the fix drops, since it is the finding's defect, and which also covered a number that a read of the draft releases shifted onto another call's files. The case of row 1 at `apps/desktop/test/gh-stand-in.test.ts:377` now gives the second call a held answer and holds it at its count's rename with an `mv` first on its `PATH`, the first actor inside the window. There it reads that `held-2` stands and `heldBy(2)` is null, then the id once the rename ran. A new case opening "names a call's held process id and its wait by the call's number" reads both helpers where a read of the draft releases took the first number. Seen red at `1b056489f` through `agentic red --from 1b056489f --tests "env OWLERY_BACKGROUND=1 pnpm -C apps/desktop exec node scripts/test-in-electron.mjs test/gh-stand-in.test.ts" --timeout 580 apps/desktop/test/chain-run.ts`, which printed "agentic red: red (exit 1 with the paths as 1b056489f holds them, exit 0 at HEAD 334b10ad5 …)". The race case failed at line 401 with `expected [ true, 90402 ] to deeply equal [ true, null ]`, and the draft case failed at line 419. `agentic mutate test/chain-run.ts` put each fallback back: "2 mutants, 2 red, 0 SURVIVED, 0 with no verdict". The `heldBy` mutant failed at lines 401 and 419, and the `waits` mutant at line 419 with `[ …, null, true ]`. In `apps/desktop`, `pnpm run typecheck` exited 0. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-open-pull-request.test.ts test/daemon-pull-request.test.ts test/gh-stand-in.test.ts` gave "Test Files 3 passed (3); Tests 80 passed (80)", exit 0, and the slowed run of `test/gh-stand-in.test.ts` gave 19 passed. The round's `grep -rn "heldBy(" apps/desktop/test`, run again at `6e857cf7b`, prints each caller, and each still stands. Each waits in a poll on `heldBy`, or reads it after a wait for `calls()` (`apps/desktop/test/daemon-pull-request.test.ts:688` and `:915`), so null until the count names the call only makes the poll wait for the count. The `changelog.md` fragment states the change (`6e857cf7b`). The round's probe was not run again, since the race case holds the window open on each run.
location: `agentory/threads/1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten/changelog.md`
```

### 2. The row of *Judgments of the run* that changes *Scope* item 2 corrects nothing, so a reader of the frame still holds the build to two new cases alone

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten/frame/plan.md:52`
evidence: read `agentory/threads/1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten/frame/plan.md:52`, `agentory/threads/1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten/frame/design.md` *Scope* item 2; executed `grep -n "Which frame statement this corrects" agentory/threads/1797642895-the-gh-stand-ins-count-is-read-empty-while-rewritten/frame/plan.md`, which printed nothing
```

Why it matters: the row's `Judgment` cell opens with "Correction of *Scope* item 2:", not with `Which frame statement this corrects:`. The paragraph opening **A correction row is what the frame states.** of the plugin's `skills/implement/SKILL.md` *Document layout* says that a row which does not open with those words corrects nothing, even where it says a frame sentence no longer holds. Each reader of the frame then holds *Scope* item 2 as written, two new cases. The inspector is one such reader, and so is a framer spawned later. They would find the change to the existing last case of `apps/desktop/test/gh-stand-in.test.ts` (`:471-483`) outside the frame, and could withhold or refold for it. The change itself is sound: without it, no case fails where the rename's loop is taken out (phase mutant 3). The fix is the row's wording alone, written by the orchestrator, who keeps the correction rows.

```markdown
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` *Scope* item 2, the item opening "Two new cases of the stand-in's own cases". In its place: phase 1 adds two new cases of the stand-in's own cases, which hold rows 1 and 3 of *User scenarios & acceptance*, each holding the call at its step by a script first on `PATH` (G6), and the case of row 1 is shown red against the old write widened by the same hold (row 2). Phase 1 also changes the existing last case of `apps/desktop/test/gh-stand-in.test.ts` ("… `rmdir` ends with the code of a signal"): it also puts first on `PATH` a stand-in for `mv` that ends once with code 143, and reads that the count names the call. | Without it no case holds the rename's loop that runs `mv` again after a signal's code; the mutant that removed the loop stayed green until the case changed (`trail/phases/phase-1.md`). | The plugin's `skills/implement/SKILL.md` *A new test starts from its group* |
```


```aicd
verdict: fixed 1b056489f
answer: The finding holds. `frame/plan.md` *Judgments of the run* now carries the round's paste-ready correction row in place of the row that opened "Correction of *Scope* item 2". The change is to the work item's records alone.
```

## Confirmations

What matched: the change does what the issue's first *Done when* item asks. The call writes its number to `count.new` and renames it over `count` in a subshell that ignores `SIGTERM`, which runs again while it ends with a code past 128, as the `rmdir` does (read, `apps/desktop/test/chain-run.ts:281-286`). `count()` now reads either the old file or the new one (read, `apps/desktop/test/chain-run.ts:324`).

What matched: the issue's second *Done when* item holds. The phase record shows the case of row 1 failing against mutant 1, which rebuilds the old write as a truncation held at `mv` before the number. The case failed at `apps/desktop/test/gh-stand-in.test.ts:392` on the calls listed (read, `trail/phases/phase-1.md`). The case is green at the target in the phase's 77-file run (read, the same record).

What matched: the rewrites of the other members keep what their cases read. The editor notes of `apps/desktop/test/diff-view.test.ts:89` and `apps/desktop/test/files-view.test.ts:103`, the started note of `apps/desktop/test/pull-request.test.ts:259`, the pane id of `apps/desktop/test/fixtures/basics-shell.sh:37-40` and both id files of `apps/desktop/test/worktree-snapshot.test.ts:54-60` each stand whole before their reader's wait for the file ends. Each reader then reads the same text it read at the base (read). The opener's copy-then-rename form loses a line if two openers run at once. Each such case reads the file once, as soon as it stands, so at the base too the case could not see an open that came later.

What matched: the tests protect the count's new step. The phase's mutants 1, 2, 3, 5 and 6 each failed a case. This round judges mutant 4, which drops `trap "" TERM` from the rename's subshell and survived, to be equivalent in what the count holds. Where a signal ends `mv` before it renames, the loop runs it again. Where a signal ends `mv` after it renames, the loop's next `mv` finds no `count.new` and exits 1, so the loop stops and the count already names the call. The lock is still held at that step, so no other call can write `count.new` in between. What differs is one `mv` error line on the output of a call that ends with 143. No reader acts on the output of a call its close ended. Keeping the subshell follows the issue's own words, "in a subshell that ignores `SIGTERM`, as the `rmdir` … does" (read, `apps/desktop/test/chain-run.ts:285`, issue #1574). A mutation score shows the step is tested, not that it is safe.

What matched: the diff touches no seam that the seams row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names. It moves no unit out of a split module. It removes or narrows no behaviour a case held: the changed last case of `apps/desktop/test/gh-stand-in.test.ts:471-483` keeps its `rmdir` assertion and adds the rename's (read). So the round owes no seam break.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes. It stays `unverified` until the orchestrator's broad run, and this round ran no case of the build's at the target. | the work item | the orchestrator |
| How often `apps/desktop/test/daemon-open-pull-request.test.ts:187-189` fails at the target. The probe measured the stand-in's gap, and the round did not run that case repeatedly. | `apps/desktop/test/daemon-open-pull-request.test.ts:187-189` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held.test.ts --reporter=default`, in a clone at `bcb0e714f`. The probe file, under the round's scratch directory, starts 60 held `gh pr view` calls of a new stand-in each, polls `heldBy(1)` with `until`, and reads `calls()` at that poll and again 2 ms later | `PROBE runs=60 ahead=16 aheadAfter2ms=8 zero=1`: 16 polls found an id while `calls()` listed no call, 8 still listed none 2 ms later, and one read the id as 0. The run passed and asserted nothing |
| The same command, with `apps/desktop/test/chain-run.ts` restored from `ed6fa1044` through a scratch index, as contract rule 22 gives it, and then put back at the target | `PROBE runs=60 ahead=0 aheadAfter2ms=0 zero=0` |
