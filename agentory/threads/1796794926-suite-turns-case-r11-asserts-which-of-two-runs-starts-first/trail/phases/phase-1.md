# Phase 1: 1796794926-suite-turns-case-r11-asserts-which-of-two-runs-starts-first

## What this phase found

**The frame held.** No `chosen` row and no handover was left unkept, and no statement of `frame/design.md` or `frame/plan.md` that states the present became untrue. The tree at `5ef072e9` matched G1, G4 and G6. `agentory/follow-up.md` holds no row this work is the prerequisite of.

**The choices taken from the two `left to the build` rows of `plan.md` *Alternatives considered*.**
- R11's new name is "holds the turn while it waits for many slots, so a later run of one file waits until it has taken them, and then holds one slot beside them (R11)". The name no longer claims an order between the two vitest starts. Judged against `docs/testing.md` *The runs of a work item*, which promises the order of taking slots.
- R11 reads the holders from the slot ports. It connects to each of the `CORES` ports after the turn's port with `lineOn`, takes the `pid` of the first line, and counts the ports whose `pid` is the second run's launcher and the later run's launcher. A port nobody listens on refuses the connection, and counts for neither. The case asserts `[WHOLE, 1, <the later run's two sentences>]`. The pid is the launcher's, as the case "holds one slot for a file of ..." (R9) already reads it.

**Why the read stands where it does.** R11 reads the slots after `c.started`. The second run takes its `WHOLE` slots before it frees the turn, and the later run binds the turn only after that, so once the later run's vitest has started, the second run's launcher holds `WHOLE` slots and the later run's one, whichever vitest started first. The first run ended before, since it was told to end with `a.go`, and `2 * WHOLE > CORES` kept the second run from binding while the first held its slots.

**How the order of the two start marks was forced** (executed; the forcing is not committed). The case's stand-in for Electron (`electronStandIn` in `apps/desktop/test/suite-turn.test.ts`) got one more line before its `: > "$mark.started"` line:

```
if [ "$MARK" = "${FORCE_SLOW-}" ]; then sleep 1; fi
```

`FORCE_SLOW=b` delays b's start mark by 1 s, so c's vitest marks its start first. `FORCE_SLOW=c` delays c's start mark by 1 s, so b's marks first. The variable is not named `OWLERY_...`, because each launcher run of the case is given the case's environment with every variable that opens with `OWLERY_` taken out (G5), and a variable of any other name reaches the launcher and the stand-in. The edit was made to the file by a script that asserts it matched once, run after the file was restored to the commit under test and before the run. After each set of runs the file was restored from HEAD, so no commit holds the line. The runs were on the real launcher (`apps/desktop/scripts/test-in-electron.mjs`, `scripts/suite-turn.mjs`) with the case's stand-in, on 12 cores, so `WHOLE` was 8 and `ROOM` held.

**R11 red before the change** (executed). The case at `5ef072e9` was restored by contract rule 22's form (scratch index, `restore --source=5ef072e9 --staged --worktree -- apps/desktop/test/suite-turn.test.ts`, then `restore --source=HEAD`; `git status --porcelain` printed nothing before and after), the forcing line was added, and the command was `FORCE_SLOW=b node scripts/test-in-electron.mjs test/suite-turn.test.ts -t R11` in `apps/desktop`. It exited 1 with `AssertionError: expected [ false, [ …(2) ] ] to deeply equal [ true, [ StringMatching{…}, …(1) ] ]`, the hosted value of G3. With `FORCE_SLOW=c` the same old case exited 0, because b then marks first, which is the order the old assertion expected.

**R11 green after the change** (executed, at `ec43f5c7`). `FORCE_SLOW=b` and `FORCE_SLOW=c` each ran three times, six runs, all exit 0 with R11 passing.

**Runs of the file** (executed, at `ec43f5c7`, in `apps/desktop`, each on 12 cores):
- `node scripts/test-in-electron.mjs test/suite-turn.test.ts`: 21 passed, R11 among them.
- `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/suite-turn.test.ts`: 21 passed, R11 among them.
- `pnpm run typecheck`: exit 0.
- `node apps/desktop/scripts/citations.mjs` from the top: exit 0, "Each citation of a unit names a file that declares it."

Only `test/suite-turn.test.ts` ran. No other file of the suite ran.

**Mutants of R11's new lines** (executed, `agentic mutate` over `apps/desktop/test/suite-turn.test.ts`, one change each, `--tests "node scripts/test-in-electron.mjs test/suite-turn.test.ts -t R11"`, committed beforehand). Six mutants, six red, none survived:
1. `[WHOLE, 1, ...]` to `[WHOLE - 1, 1, ...]`: red. This guards the second run's `WHOLE` held slots.
2. `[WHOLE, 1, ...]` to `[WHOLE, 0, ...]`: red. This guards the later run's one slot.
3. The second run's pid counted as the first run's: red, since the first run holds nothing by then.
4. The later run's pid counted as the second run's: red.
5. The later run's sentence "starts after ..." removed from the expected list: red, read by hand, the failing line is the added sentence `starts after 0 s of waiting for the machine.` in the received list.
6. The wait for `c.started` before the read removed: red, read by hand, `[ 4, 0, ... ]` against `[ 8, 1, ... ]`. The read then comes before the second run has bound its slots and the later run its one.

**Guards no mutant took out.** A mutant of the launcher was not run, so R11's first claim, that the later run does not start while the second run waits (`marked("c.started")` false and the sentences before `a.go`), has no mutant of its own in this phase, and the launcher's order stays held by the first claim and by R11 of `suite-turn-slots.test.ts` as the frame says (G4). The ports on which a run's slots are read hold the first line's `pid` only: a launcher that bound a slot port and said nothing would count for neither run, and R11 would then see fewer than `WHOLE`. No mutant took that out either. Mutant 6 turns on a race, and it was red in the one run `agentic mutate` made and in the one run made by hand, so its red is not shown to hold in every run.

**Removals.** The removal the frame names, R11's `AFTER: "b.started"` and its `c.after` read, is done. `AFTER` stays in the stand-in, because the case "ends vitest before the slots free, at a signal the launcher reads" still hands `a.ended` to b. No other removal.
