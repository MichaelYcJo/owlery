# Phase 1: 1796016629-a-test-file-run-alone-waits-for-the-machines-turn

## What this phase found

**The frame holds, except for the sort's account of vitest's filters.** `frame/design.md` *Grounding*, the row of `filterFiles`, and *Data & interfaces*, *The sort* item 2, say that a filter selects each test file whose path holds the filter. vitest 4.1.12 does more, read in `node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js`. `parseFilter` first takes a final `:<line>` off the filter. `filterFiles` then also selects a file whose path holds the filter's path from the root, so `./test/pty.test.ts` selects `test/pty.test.ts`. It also selects every file under an absolute path that prefixes the file's. Built to the frame's item 2 alone, `test/pty.test.ts:12` and `./test/pty.test.ts` would read light while vitest runs a `pty` file. That breaks the frame's own rule that the sort reads "never fewer" files than vitest runs. `scripts/suite-turn.mjs#selects` mirrors all three forms, and the rows W5 of the case "sorts a run by its words" hold each one. Judged against `frame/design.md` *Data & interfaces*, *The sort*, its last paragraph.

**Decisions settled in the build, each with its grounds:**

- `frame/questions.md` Q1, whose answerer is the work, is answered by its default. The launcher's own run reaches E6 through `OWLERY_TEST_TURN_PORT=not-a-port`. The code's arm is reached in-process through a `listen` option of `takeTurn` that the case gives and that fails with `EACCES`. The frame's signature of `takeTurn` gains that option. Judged against `frame/questions.md` Q1.
- The E6 sentence for a variable that names no port gives the port as written and `ERR_SOCKET_BAD_PORT`, Node's own code for a port that is no port number. The sentence of *The words* needs a code, and the frame names none for this arm.
- `turnPort` refuses `0`. A listen on port 0 takes a port the system chooses, so each run would hold a turn of its own. *Data & interfaces* says the variable must hold "a port number", and 0 names no fixed port.
- `SIGINT` is ignored only once vitest has started. *Scope* item 5 says "SIGINT stays as it is". The launcher at `62acecb4` ignored it from its first line, so a run that waits, with no vitest to end, could not be ended from the terminal. The case "leaves nothing where a waiting run is ended" ends a waiting run with `SIGINT` and with `SIGTERM`. Mutant l05, which ignores `SIGINT` from the start, fails that case. This departs from the frame's words and keeps their intent: the interrupt still reaches vitest, and the launcher waits for it.
- The turn is taken before the run's folder is made, so a run ended while it waits leaves no folder behind. The case "frees the turn where vitest cannot be started" reads that the folder is gone after a start that failed.
- A connection that is refused, or that closes with no line, makes the run listen again after 20 ms, not at once. A port the system calls held while nothing listens on it would otherwise spin in a loop with no pause. Such a wait, and a connection that stays open with no line, both count toward `lineWaitMs` from the first connection that gave no line. So a program that closes every connection reaches E7 too. *Data & interfaces*, *A waiter's loop*, says a waiter holds no timer but the wait for the line. The 20 ms pause is a second timer, taken only on that path.
- `TURN_HELD` is the object `{ OWLERY_TEST_TURN: "held" }`, spread into what every run's vitest starts with, a light run's too. A light run that a case starts never takes a turn, so the mark changes nothing there.
- The sort reads the test files of the launcher's own app folder, and resolves each filter against the folder the run was started in. `suiteTurn` in `scripts/suite-turn.mjs` joins the held mark, the layers, the sort, the port and `takeTurn` into one call for `main`.
- `<n>` of the start sentence is whole seconds, rounded.

**Seen red.** The case file was written after a first draft of `scripts/suite-turn.mjs`, not before it. Two forms of red stand in its place, both executed:

- `test/suite-turn.test.ts` and `test/suite-environment.test.ts` ran against the launcher of `dc55c6d3`, with the new module in place: `node scripts/test-in-electron.mjs test/suite-turn.test.ts test/suite-environment.test.ts`, exit 1. Twelve cases failed. They are the eleven launcher cases that claim a turn, a wait, a sentence or a forwarded signal, and the exact environment of `suite-environment.test.ts`. The cases "takes no turn for a light run", "leaves a tree with an unnamed layer to vitest", "takes no turn inside a run" and "frees the turn where vitest cannot be started" passed. Each asserts that something does not happen, which the old launcher also does not do. Contract rule 15 has those shown red by their guard alone, below.
- Each guard alone, by `agentic mutate`, one mutant a run, at `3f6ae262`, under `env OWLERY_TEST_TURN=held sh <lock> node scripts/test-in-electron.mjs test/suite-turn.test.ts --bail=1`. Each red's failing case and line were read. All are red but t14:

| Mutant | Break | Failing case, and its line |
|---|---|---|
| t01 | `turnPort` takes any digits | "is the constant where no variable names one …": `12.5` is not null |
| t02 | `turnPort` takes `0` | the same case: `0` is not null |
| t03 | no `:<line>` taken off a filter | "sorts a run by its words": the rows differ |
| t04 | no absolute prefix | the same case |
| t05 | no filter path from the root | the same case |
| t06 | the path is not lowercased | the same case: `[false, false]` for the capitalised tree |
| t07 | an option with no `=` is skipped | the same case |
| t08 | a project that is no layer reads light | the same case |
| t09 | named projects are ignored | the same case |
| t10 | no start sentence | "names the holder its line names …": one line where two are due |
| t11 | the holder is named again at each connection | the same case: three lines where one is due |
| t12 | every listen error is read as a holder | "starts without the turn where the port cannot be bound" |
| t13 | a line that is no holder's is read as one | "starts without the turn where another program holds the port": timed out |
| t14 | the close arm never reads the time | SURVIVED. The line-wait timer of the next connection stops the run first in every run seen. `gaps.md` names it |
| t15 | release does not close the open connections | "takes the turn a run of its own process lets go": timed out |
| t16 | no held mark read | "takes no turn inside a run": one connection, one sentence |
| t17 | a tree with an unnamed layer reads heavy | "leaves a tree with an unnamed layer to vitest": one connection |
| t18 | no sort | "takes no turn for a light run": one connection |
| t19 | a variable that names no port is not caught | "starts without the turn where the port cannot be bound": no sentence |
| t20 | no line in time makes the run ask again | "starts without the turn where another program holds the port": timed out at 60 s |
| l01 | no mark of a held turn given to vitest | "gives vitest the mark of a held turn": `''` |
| l02 | `SIGTERM` and `SIGHUP` not sent on | "ends vitest before the turn frees …": timed out |
| l03 | the signal sent on, and the launcher exits at once | the same case: exit 0 where 7 is due |
| l04 | no handler for a vitest that cannot start | "frees the turn where vitest cannot be started": the run's folder is left |
| l05 | `SIGINT` ignored from the start | "leaves nothing where a waiting run is ended": timed out at 60 s |
| l06 | the launcher asks a pane's turn socket | "asks no daemon …": one ask |
| l07 | the launcher blocks while vitest runs | "holds a free turn and says nothing": no line read, timed out at 60 s |

Mutants l03, l05 and l07 act only where `MARK` is set, a variable only the cases' launchers hold. So the launcher that runs the cases is not the one each breaks. The first batch run of the same mutants found t06 surviving, since no test file's path holds a capital. Commit `3f6ae262` adds the capitalised tree to the sort's case.

**The *Verified by* runs**, at `42b5f04f` in `apps/desktop`, executed. That commit changes only comments and takes the `export` off `unboundSays`, which no case imports, so the mutants of `3f6ae262` stand on the same lines. The runs: `node scripts/test-in-electron.mjs test/suite-turn.test.ts test/suite-environment.test.ts test/stand-ins.test.ts test/layers.test.ts` exits 0, 41 cases in 4 files. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pty.test.ts` exits 0 and prints vitest's report, 15 cases. By the sort it is a heavy run, so it listened on the constant port (read: the run printed nothing that shows the port). It said nothing, as a run that finds the port free does. Each file of the set belongs to the suite that command runs, so no other suite's command was owed. `tsc --noEmit` with the options of `apps/desktop/tsconfig.json` and `--checkJs`, over `test/suite-turn.test.ts`, `test/suite-environment.test.ts`, `scripts/suite-turn.mjs` and `scripts/test-in-electron.mjs`, exits 0. The project-wide typecheck stays the broad gate's.

**For phase 2.** The pin of the bundle's rule 2 is phase 2's. No sentence of this phase states that rule. A run in a role session that cannot bind the port says the E6 sentence and starts, so `frame/questions.md` Q2 decides nothing phase 2 builds.
