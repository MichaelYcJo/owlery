# Phase 3: 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand

## What this phase found

### The class, and how much of its time the work moved

Phase 2's record opens with the class (`trail/phases/phase-2.md` *The class*). Its files of the layers `process` and `app`, which this phase reads, are `pr-check-gate.test.ts` and `chain-command-stages.test.ts` of `process`, and `line-comments-view.test.ts` and `built-app-navigation.test.ts` of `app`.

**What moved, and what stays.** The eleven files of the class took 366.0 s in all in their runs alone before phases 2 and 3: 230.5 s for the seven of phase 2 at `baf1cd1f`, and 135.5 s for the four of this phase at `0ece511d` (executed). The two phases moved about 3.2 s of that out of case bodies, under one percent:
- phase 2: 677 ms of three cases of `chain-gate.test.ts`, onto a world the file already built;
- phase 3: 2.5 s of the bodies of `pr-check-gate.test.ts`, onto a world whose `beforeAll` took 128 ms, so the file ran 36.0 s alone against 38.4 s.

Phase 1 moved each class file's builds of a world of its own into a world built once, about a tenth of a second for each on this machine (`trail/phases/phase-1.md` *The worlds phase 1 added*); no run alone before and after phase 1 measured those files, and the orchestrator's H1 and H4 compare the whole runs.

What stays is the cases' own facts, read case by case in phase 2's and this phase's tables:
- chains that each case runs under roles its body defines (`chain-judgments.test.ts`, `chain-handover.test.ts`);
- the start of a chain and its stages from round 1 (`chain-start.test.ts`);
- assertions that list the stages a setup runs, which a world would change (`chain-gate.test.ts`);
- a pull request stage's watch and its waits (`chain-pull-request.test.ts`), where a world shared by five cases cost more than it saved and was taken back (phase 2);
- the chain command's steps, each read in turn (`chain-command-stages.test.ts`);
- the check run over one history after another, each history built as its loop gives it (`pr-check-gate.test.ts`);
- a built app's comments, keys, quits and reloads (`line-comments-view.test.ts`, `built-app-navigation.test.ts`).

So the class's time is in what its cases check, not in setup they share, and the issue's first *Done when* item, the setup leaving the slowest cases, frees little time on this machine. Whether that meets the release's goal of a shorter suite is the owner's reading of H4 against H1; the crafter names it for the orchestrator.

### The frame, judged before the build

The frame holds, and phase 3 built to it, with these findings, each judged against `frame/design.md` *Scope* items 3 to 5 and `frame/plan.md`:

- **`pr-check-gate.test.ts`'s `clearedHistory()` with no option committed the same records on each copy of `featureWork`**, for each merge of its 22-merge loop, each history of its loop that gives no option, and three cases more. A world the file builds once, `clearedWork`, holds them, and a copy replaces each commit. The world is the file's own, by its function and not a stage of `stageWorld`, which the plan leaves to the build. The time it saved outweighed its build, so it stays, by phase 2's method.
- **`chain-command-stages.test.ts` builds `commandWorld` for each case that gives a gate command of its own**, nine places. Two give the same command, `echo the suite is red; exit 3`. A world for those two would save one build of about 100 ms (the file's `beforeAll` entries, 59 ms and 57 ms after, 100 ms and 102 ms in H1's second run), less than the spread of the file's runs alone, so the build left them. They call no `standing`, so phase 1's class did not hold them.
- **`daemon-word.test.ts`'s `storedWorlds` is no part of phase 3's class.** By *Scope* item 3, `daemon-word.test.ts` is of the class, and phase 2 read it with the layer `daemon`. Its seventeen worlds already stand in `beforeAll` hooks, so *Scope* item 4 finds no setup of it in a case body. What it does differently is build one world for each list of titles, which is *Scope* item 1's question of a case's own titles, and that item's class is the calls of `standing`, which `storedWorlds` makes none of. `gaps.md` `## Not done` names it and who takes it.
- **A5: no limit, bound or timeout moved.** `node apps/desktop/scripts/limits.mjs` from the top, run at H1's commit `f86ba68d` in a `git archive` of the paths it reads, and at `423d324d`, printed 653 places each. With the line numbers taken out, the two outputs differ in one place: the `clock` place of `heavy-run.test.ts`'s case "keeps one line for the run in the run folder's file ...", whose source text phase 1 changed from `standing(cleanups, ["Measured work"], { now: Date.now })` to `standing(cleanups, ["Built work"], { world: builtWork, now: Date.now })`. Its kind and its value, `now: Date.now`, are the same (executed). A5 states that the outputs differ in no source text, which this one place makes untrue; the crafter names it for the fold.
- **The runs alone after of `chain-command-stages.test.ts`, `line-comments-view.test.ts` and `built-app-navigation.test.ts` first ran under a 1-minute load of 12.85 to 14.56**, work outside this run, and took 63.8 s, 35.3 s and 45.0 s with no change of their code. They ran again at a load of 2.73 to 3.25; the tables below read the second runs, and the first stand in `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/phase-3/after-loaded/`.

### H3, the files of `process` and `app`, case by case

Each `Before, ms` is the case's `ms` in the `OWLERY_CASE_TIMES` record of its file's run alone at `0ece511d`, and each `After, ms` in its run alone at `423d324d`, as `OWLERY_CASE_TIMES=<file> OWLERY_TEST_TIMES=<file> node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, with `OWLERY_BACKGROUND=1` for the two built-app files, and `sysctl -n vm.loadavg` read before each. The records stand in `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/phase-3/before/` and `after/` (executed).

#### `apps/desktop/test/pr-check-gate.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| gives one answer, in the check and in the ... | 17288 | 15655 | The commit of the records of a chain that cleared the branch, `commitInspection` with no option: `clearedHistory()` copies `clearedWork` in place of committing them on a copy of `featureWork`. | Its assertions read the check's and the daemon's answers at the head the case's merge or commit makes, which read the same commits `clearedWork` holds; the mutant of the world's records turned it red. |
| owes no round, in the check's rounds arm and ... | 433 | 406 | Nothing. | It commits its records with `inspection: false`, which is its fact, and no other case gives that alone. |
| reads the broad gate's newest run as the newest ... | 1114 | 1054 | The commit of the records of a chain that cleared the branch, `commitInspection` with no option: `clearedHistory()` copies `clearedWork` in place of committing them on a copy of `featureWork`. | Its assertions read the check's and the daemon's answers at the head the case's merge or commit makes, which read the same commits `clearedWork` holds; the mutant of the world's records turned it red. |
| lapses the inspection, in the check and in the ... | 473 | 472 | Nothing. | It commits its own records on a route that takes no inspection, as its fact needs. |
| lapses the inspection and owes a round, in the ... | 1238 | 1170 | The commit of the records of a chain that cleared the branch, `commitInspection` with no option: `clearedHistory()` copies `clearedWork` in place of committing them on a copy of `featureWork`. | Its assertions read the check's and the daemon's answers at the head the case's merge or commit makes, which read the same commits `clearedWork` holds; the mutant of the world's records turned it red. |
| keeps the inspection and owes no round at the ... | 361 | 315 | The commit of the records of a chain that cleared the branch, `commitInspection` with no option: `clearedHistory()` copies `clearedWork` in place of committing them on a copy of `featureWork`. | Its assertions read the check's and the daemon's answers at the head the case's merge or commit makes, which read the same commits `clearedWork` holds; the mutant of the world's records turned it red. |
| gives one answer, in the check's gate arm and ... | 6093 | 5982 | Nothing. | Each history commits the declaration of the gate's input its loop gives, so no two of its builds are the same, and the declaration is its fact. |
| reads the change with no pathspec and leaves the ... | 1503 | 1487 | Nothing. | As the case above: each history's declaration is its own. |
| names as the commit the inspection is owed on ... | 817 | 810 | Nothing. | It builds `declaredHistory(undefined)`, which it alone builds. |
| passes its gate arm and its inspection arm where ... | 678 | 696 | Nothing. | It builds `declaredHistory(["src/"])`, which it alone builds. |
| compares the trees of the cleared commit and HEAD ... | 330 | 338 | Nothing. | It builds on `rootedWork` a cleared commit that shares no commit with the base, its fact. |
| gives the daemon's answer for each history of a ... | 7178 | 6581 | The same, for its histories that give no option. | Its histories with no option copy `clearedWork`, and those that give `inspection` or `target` still commit their own records on `featureWork`, since the option is what each such history asserts. Its assertions read the check's and the daemon's answers, which read the same commits the world holds. |

#### `apps/desktop/test/chain-command-stages.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| runs a chain to an inspection in the order ... | 1294 | 1312 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints the inspection on a commit of the work ... | 1118 | 1146 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints as `agent` the bundle's stage agent of the ... | 566 | 562 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints the stage agent of the judgment's pair at ... | 227 | 239 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| ends refused, with the sentence that names the workflow ... | 622 | 644 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| hands a stage on the nearest end of the ... | 491 | 502 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| names in a stage's prompt the worktree it is ... | 176 | 191 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| writes the pull request body's inspection section and the ... | 926 | 958 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| hands a pane's fix pass the prompt that names ... | 405 | 417 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints at `owed` for a fix pass each open ... | 1542 | 1557 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| records a fix pass's closes from the answer's file, ... | 3395 | 3218 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints `inspection` after a fix pass small by count, ... | 1368 | 1422 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| stops at the ceiling of rounds where a round ... | 1676 | 1814 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| refuses a fix pass the ceiling stops, with its ... | 1317 | 1314 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| stops at the daemon's ceiling of rounds where the ... | 3346 | 3381 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| refuses what the daemon's chain refuses, each with its ... | 645 | 699 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| refuses a broad gate that fails, with the gate's ... | 491 | 550 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| gives the broad gate's command `OWLERY_GATE_NOTES`, a file that ... | 575 | 584 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| asks the daemon for a turn on the machine ... | 883 | 899 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| tells the daemon on the turn socket the stage ... | 2070 | 2150 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| tells no stage where `OWLERY_PANE_ID` holds no whole number, ... | 1063 | 1121 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints what it prints with no daemon where the ... | 372 | 339 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| names the signal that ended a broad gate's command ... | 1140 | 1124 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| runs a broad gate that failed while the machine ... | 1479 | 1400 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| follows the inspection alone that `OWLERY_ROUTE` names: `owed` prints ... | 772 | 761 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| runs a work item whose workflow names the skeleton ... | 1939 | 2030 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| hands the judgment of a route left to the ... | 652 | 650 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| hands the judgment of the route of a work ... | 151 | 153 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| hands the judgment of a route left to the ... | 237 | 241 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| writes, with the judgment `route` commits for a work ... | 378 | 381 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| gives the judgment of the route of a work ... | 270 | 276 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| gives the judgment of the route the record of ... | 143 | 144 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| commits a judgment of direct on a built branch ... | 626 | 617 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| records a judgment of the whole Owl Chain made ... | 351 | 346 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints the step `frame` where the routing names a ... | 462 | 465 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |
| prints the step `unplanned` where the routing names a ... | 456 | 475 | Nothing. | Its fact is the chain command's steps from `start`, each one's printed answer read in turn, so the steps before its fact are its fact; it copies `greetWork` or `smallGreetWork`, or builds `commandWorld` with the gate command it alone gives, which the command reads from `config.json` at each step. |

#### `apps/desktop/test/line-comments-view.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| comments on a line and on a span by ... | 12617 | 12531 | Nothing. | The one app of the file stands in its `beforeAll`, as `docs/testing.md` *The layers* keeps it, and the case's setup is the comments, keys and commits its fact is about. |
| shows the same pending comments in the same order ... | 1763 | 1727 | Nothing. | The one app of the file stands in its `beforeAll`, as `docs/testing.md` *The layers* keeps it, and the case's setup is the comments, keys and commits its fact is about. |
| draws no card, and sets no span of the ... | 8619 | 8589 | Nothing. | The one app of the file stands in its `beforeAll`, as `docs/testing.md` *The layers* keeps it, and the case's setup is the comments, keys and commits its fact is about. |
| keeps the gutter's one stop of Tab on the ... | 10095 | 10194 | Nothing. | The one app of the file stands in its `beforeAll`, as `docs/testing.md` *The layers* keeps it, and the case's setup is the comments, keys and commits its fact is about. |

#### `apps/desktop/test/built-app-navigation.test.ts`

| Case | Before, ms | After, ms | What left the case | Grounds |
|---|---|---|---|---|
| reloads a page that is slow, again and again, ... | 25725 | 25759 | Nothing. | The app stands in the file's `beforeAll`; the case's time is the reloads and waits that are its fact. |
| fails the call that meets a navigation no case ... | 324 | 320 | Nothing. | The app stands in the file's `beforeAll`; the case's time is the reloads and waits that are its fact. |
| says in a failed wait and in a failed ... | 423 | 423 | Nothing. | The app stands in the file's `beforeAll`; the case's time is the reloads and waits that are its fact. |
| says nothing of a new page in a failed ... | 425 | 438 | Nothing. | The app stands in the file's `beforeAll`; the case's time is the reloads and waits that are its fact. |

#### The class's files alone, before and after

| File | Before, s | After, s | Bodies before, s | Bodies after, s | Hooks before, s | Hooks after, s | Load |
|---|---|---|---|---|---|---|---|
| `pr-check-gate.test.ts` | 38.4 | 36.0 | 37.5 | 35.0 | 0.7 | 0.8 | 3.65, 2.76 |
| `chain-command-stages.test.ts` | 34.4 | 34.9 | 33.6 | 34.1 | 0.5 | 0.5 | 3.06, 3.25 |
| `line-comments-view.test.ts` | 34.4 | 34.3 | 33.1 | 33.0 | 1.2 | 1.1 | 2.83, 2.84 |
| `built-app-navigation.test.ts` | 28.3 | 28.3 | 26.9 | 26.9 | 1.3 | 1.3 | 3.26, 2.73 |

No file of the class stands past its layer's budget alone, before or after: 60 s for `process`, 100 s for `app`.

### Each `beforeAll`, measured (A4)

In the runs alone after, in milliseconds (executed): `pr-check-gate.test.ts`: 34 and 61 for hooks of the file's setup, and `clearedWork`, the world this phase adds, 128. `chain-command-stages.test.ts`: `greetWork` 59, `smallGreetWork` 57. `line-comments-view.test.ts`: 803, the file's app and its world. `built-app-navigation.test.ts`: 1,035, the file's app. Each stands under the hook limit the tree gives on this machine; the hosted runner's figures are the orchestrator's, as A4 states.

### The mutant, and what the move keeps

`agentic mutate test/pr-check-gate.test.ts` at `423d324d`, with the run's output kept, replaced the world's `gate: commitInspection(built.repo, { workItem: "1-x", branch: "feature", base: built.baseCommit })` with `gate: built.baseCommit`, a world with no cleared records: the five cases that copy `clearedWork` went red, and the seven that do not stayed green (executed). Each moved case's body and assertions stand as they were; `clearedHistory()` gives the same `gate` and `item` it gave, from the copy (read).

### The phase's runs

Each run below is the crafter's, in `apps/desktop`, and each passed (executed).

- **The listing.** From the top, `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/pr-check-gate.test.ts`, the one path the phase changed, printed `citations.test.ts`, `file-sizes.test.ts` and `pr-check-gate.test.ts`; at `423d324d` they ran as `node scripts/test-in-electron.mjs <files>`: `36 passed`. No path the built app is built from changed, so `test:app` is not owed.
- **One case alone.** `node scripts/test-in-electron.mjs test/pr-check-gate.test.ts '--testNamePattern=keeps the inspection and owes no round at the test merge'` at `423d324d`: `1 passed`.
- **Slowed.** `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/pr-check-gate.test.ts` at `423d324d`: `12 passed`. No built-app file changed, so no run of `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1` is owed.
- **The typecheck.** `pnpm run typecheck` before the commit, at `423d324d`.
- **A5.** `limits.mjs` at `f86ba68d` and at `423d324d`, above.
- **The class alone, before and after**, the runs the tables read; every exit 0.
- **Not run:** the broad gate, which contract rule 2 gives the orchestrator; `gaps.md` `## Not verified` names it.
