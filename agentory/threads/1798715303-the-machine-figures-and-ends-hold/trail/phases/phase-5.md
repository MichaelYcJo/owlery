# Phase 5: 1798715303-the-machine-figures-and-ends-hold

## What this phase found

**What a later reader stands on.**

- `apps/desktop/src/daemon/gate-limit.ts` holds the limit of both gates, `GATE_LIMIT_MS` among it. It reads the lines of H3 only when the limit would come due, and then waits for as long as the command still has. How long the command ran is read on a clock that cannot be set, and the lines on the machine's.
- The launcher takes `OWLERY_GATE_WAITS` out of its own environment before it starts any program, so neither vitest nor a launcher a case starts is handed it.
- The launcher adds a line every 2 s, where H3 asks for one every 10 s at least. What no line tells of yet counts as work, so a limit that comes due while a wait is under way can stop the command that much early: up to 2 s for the launcher, up to 10 s for a program that writes as seldom as H3 allows. With 2 s the case on the real path also holds under a limit of 10 s.

**The frame, judged.** It held. `frame/plan.md` *Operational impact* says that a gate's command has the variable "from phase 4 on". It has it from this phase on.

**Choices the frame left open** (`frame/plan.md` *Alternatives considered*, the row on names and limits). The file is `waits` in the run's folder. A line whose end is not after its beginning needs no check of its own: it covers nothing in the sum. The launcher writes one line also where its wait was none, for the milliseconds it took to find that out.

**The runs**, each exit 0, at `a225bb7a2`, three files in each:

- `gate-limit`, `suite-gate-wait`, `gate-folder`: 23 passed; `citations`, `reader-rows`, `file-sizes`: 28; `gate`, `daemon-gate`, `chain-gate`: 43; `chain-gate-failures`, `chain-command-gate-leftovers`, `chain-command-gate-waits`: 24; `suite-turn`, `suite-environment`, `installed-electron`: 32; `tests-reading`, `suite-ended-runs`, `chain-command-stages`: 69; `launcher-list`, `suite-folder-runs`, `suite-ends`: 31.
- `node scripts/documents-check.mjs`, and the typecheck of `apps/desktop`.
- `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, a pair of bodies of the same shape: `gate-limit.test.ts` "counts each moment once" beside cases of `path-section.test.ts`, `paths.test.ts` and `protocol.test.ts`. They call other units, so the case stands.

The real path of the phase is `chain-command-gate-waits.test.ts`: the chain command's gate runs the suite's own launcher, which waits behind a holder on a port of the case's own until it has waited longer than the limit of 10 s, and then runs and passes. Electron alone is a stand-in there.

With each stand-in of the three new cases that drive a program slowed by 2 s, the cases passed.

**Seen red.** The two cases of S12 were seen red against the sources of the commit before the phase, each with the gate stopped at its limit:

```
agentic red --timeout 2400 --from b0b2158e2 --tests "<scratch>/suite.sh -t #2224 test/chain-command-gate-waits.test.ts test/chain-gate.test.ts" apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/chain-command-stages.ts apps/desktop/src/daemon/gate.ts apps/desktop/scripts/test-in-electron.mjs
agentic red: red (exit 1 with the paths as b0b2158e2 holds them, exit 0 at HEAD a225bb7a2; 0 of 4 paths did not stand at b0b2158e2, and 0 files of HEAD's were taken out; 107.4s)
```

`<scratch>` is the builder's scratch directory, and `suite.sh` starts the suite's launcher with its arguments.

The units of `gate-limit.ts` over the cases on values. The pairs broke each filter, the order, each bound and the sum of `waitedMs`, the 60 minutes, and in `gateLimit` the time left out, the wait that follows, its length, its end and the stop. The one that survived keeps a line that is not ended yet, whose case named a line that covered nothing either way. The case was mended, and the break is red since:

```
agentic mutate apps/desktop/src/daemon/gate-limit.ts <15 pairs of --replace> --tests "<scratch>/suite.sh test/gate-limit.test.ts test/suite-gate-wait.test.ts --bail 1"
agentic mutate: 15 mutants, 14 red, 1 SURVIVED, 0 with no verdict (41.7s)
agentic mutate apps/desktop/src/daemon/gate-limit.ts --replace ".slice(0, -1)" ".slice(0)" --tests "<scratch>/suite.sh test/gate-limit.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (6.0s)
```

The units of `suite-gate-wait.mjs`:

```
agentic mutate apps/desktop/scripts/suite-gate-wait.mjs <7 pairs of --replace> --tests "<scratch>/suite.sh test/gate-limit.test.ts test/suite-gate-wait.test.ts --bail 1"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (18.4s)
```

The seams: in `daemon-gate.ts` the limit's end with the command and the read it is handed, held by `chain-gate.test.ts` "leaves out of its time limit the time the command says it waited"; in `chain-command-stages.ts` the limit's end, held by `chain-command-gate-leftovers.test.ts` "are not ended, and the record says that they were not read", whose command does not exit while the limit's timer stands; in `test-in-electron.mjs` the variable taken out and the wait told, held by `suite-turn.test.ts` "tells the gate it runs in how long it waited":

```
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --timeout 2400 <2 pairs of --replace> --tests "<scratch>/suite.sh test/chain-gate.test.ts -t S12 --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (122.4s)
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --timeout 2400 --replace "    limit.end();\n" "" --tests "<scratch>/suite.sh test/chain-command-gate-leftovers.test.ts -t #402 --bail 1"
red: the cases failed against the mutation (exit 1) (73.8s)
agentic mutate apps/desktop/scripts/test-in-electron.mjs --timeout 2400 <2 pairs of --replace> --tests "<scratch>/suite.sh test/suite-turn.test.ts -t S16 --bail 1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.8s)
```

The read the chain command hands its limit was broken by hand, undone from a copy, and `chain-command-gate-waits.test.ts` failed with the gate stopped at its limit.

**The search for the old fact**, that the limit counts from the command's start:

```
git grep -nE "GATE_LIMIT_MS|gate's time limit|reached its time limit|gate's command may run|command may run, from its start|time limit" -- docs apps/desktop/src apps/desktop/role-bundle
git grep -nE "60 minutes|an hour|60분|GATE_LIMIT_MS|시간 제한|time it waited|counts? (the|its) wait" -- docs apps/desktop/src apps/desktop/scripts apps/desktop/role-bundle scripts README.md
```

Each statement of a gate they print beside those of the frame's R3 speaks of a run that reached the limit, and stands. The others speak of a session, a read or a request.

Cases that drive another program:

- `apps/desktop/test/chain-command-gate-waits.test.ts` "leaves out the time the suite's launcher waited": the release of the slots stands on the launcher having waited longer than the gate's limit, shown reached by the wait on the lines it wrote; the reads of the gate's end and of the head stand on the command's end, shown reached by `await ran`.
- `apps/desktop/test/suite-turn.test.ts` "tells the gate it runs in how long it waited": the release of the slots stands on the launcher's wait, shown reached by the wait for its first sentence; the reads of the gate's file and of the variable stand on vitest's stand-in having started, shown reached by the wait for `a.started`, which the stand-in writes after both.
- `apps/desktop/test/chain-gate.test.ts` "leaves out of its time limit the time the command says it waited": the second start stands on the chain stopped, shown reached by the wait for `stopped`; the read of the stages stands on the chain at rest, shown reached by the wait for `rested`. The command goes past the limit by its own sleep, with no act of the case.
- none in `apps/desktop/test/gate-limit.test.ts`, `apps/desktop/test/suite-gate-wait.test.ts`: the case's own clock and no process; `apps/desktop/test/gate-folder.test.ts`: files the case writes; `apps/desktop/test/gate.test.ts`: a number moved out of one assertion.
