# Phase 1: 1795908406-the-window-offers-a-route-for-each-work-item

## What this phase found

**The frame holds, and the build departs from it at three places.** Each is judged against the document named with it.

1. **The case that runs `routing.py#parse` over the same texts as `routeRows` stands in `test/decision-record.test.ts`, not in `test/pr-check.test.ts`.** `frame/design.md` *User scenarios* row 2 names `pr-check.test.ts` for it. Grounds: the plugin's `skills/implement/SKILL.md` *A new test starts from its group* puts a case beside the cases of its function, and `decision-record.test.ts` already holds the group that runs the check's `routing.py` beside the daemon's reader (`a work item's directory`, its `checkFinds`). The file is of the layer `process`, lighter than `pr-check.test.ts`'s `pty`, which ran 52.3 s of its 60 s budget at `5b4c3679`. Both files are in the phase's *Verified by* cell.
2. **`routeRows` gives the branch beside the four rows, and `declaredBranch` reads through it.** `frame/design.md` *Scope* item 4 names the four rows. Grounds: `routing.py#parse` returns no declaration without a `Branch`, so a reader that agrees with it on "no declaration" reads the branch too, and `declaredBranch` then holds no second copy of the two strict vocabularies (*Removes*, the row of `REVIEW_ANSWERS` and `DESTINATION_ANSWERS`). The two constants stay in `decision-record.ts`, beside `INSPECTION_ANSWERS` and `MERGE_ANSWERS`, and only `routeRows` reads them.
3. **The daemon's one route reader at the start of this phase, the `Destination` of `daemon.ts#runPullRequest`, reads through `routeRows` already in phase 1.** *Scope* item 4 says every reader of the daemon reads a route through it, and this was the only one at `2db45d59`. `git grep -n '"Review"\|"Destination"\|"Inspection"\|"Merge"\|through the review chain\|straight to the PR\|stop before the pull request\|OPEN_PULL_REQUEST =' -- apps/desktop/src` printed it, the two constants and `declaredBranch` of `decision-record.ts`, and two lines of `chain.ts`: `OPEN_PULL_REQUEST`, which `pullRequestOwed` compares with the value it is given, and a row `routingText` writes. Neither of the two reads a row. For a routing that declares a work item the destination it gives is the one `routingAnswer` gave. A routing that is no declaration now gives null, and no chain runs on such a directory, since `workItemDirectories` finds it through `declaredBranch`. The *Verified by* cell names no file of this path, so `test/chain-pull-request.test.ts` ran under the unit suite's command, alone, as a `pty` file (below).

**`Merge` under `stop before the pull request` reads as unanswered in `routing.py` as well as in `routeRows`.** `frame/design.md` *Data & interfaces* *The destinations* says such a row reads as `the person`. `routing.py#parse` gives `None` for it, which every reader takes as `the person`, so the two readers agree on that text (the case "a merge under a destination that stops before the pull request").

**The `check:` line of `docs/iadd.md` *A work item's route* names `test/chain.test.ts` and `test/chain-command.test.ts`, whose route cases are phase 2's.** *Scope* item 1 asks the line to name the cases of *User scenarios* rows 1, 2, 4 and 5. At `5b4c3679` those two files hold no case of a route; phase 2 adds them (*Scope* items 5 and 6).

**The next phase needs two facts.**

- `docs/iadd.md` *What holds for every workflow* 7 states the merge rule at `9c5cd709`, and its `check:` line names no `test/pull-request.test.ts`, where phase 4's calls of `mergeOwed` stand (*User scenarios* row 9). Phase 4 adds the file to that line in both editions.
- `routeRows` returns `inspection` and `merge` already read as `the inspector` and `the person` where a row gives no answer, so `stepOwed` (phase 2) and `mergeOwed` (phase 4) take no default of their own.

**No keep file changed.** No line of `frame/keep-1.txt` or `frame/keep-4.txt` was added, changed or removed, and the phase wrote no line of a kept kind: the search of *The searches* with `keep-1.txt` printed nothing at `5b4c3679` (executed, below). Before the build the same search printed the four lines this phase rewrites, in `README.md`, `README.ko.md`, `docs/iadd.md` and `docs/iadd.ko.md`, as `<` lines, so it can fail.

**Red, executed in `apps/desktop` with `ELECTRON_OVERRIDE_DIST_PATH` set to the main checkout's Electron 45.3.3, the unit suite's command.**

- `test/decision-record.test.ts -t "a work item's route"` against the tree at `2db45d59` with the new cases: 14 failed of 14. The 13 calls failed on `routeRows` that did not exist, and the comparison with `routing.py` failed on `"inspection": "the inspector"` where `none` was expected (the review alone) and on `"merge": "the person"` where `Owlery` was expected.
- `test/pr-check.test.ts -t "route takes no inspection|title of no inspection"` against the old `chain_check.py`: the case of a route with no inspection failed at `"title": "Not cleared: no inspection at the head commit"` where `"Not cleared: the work item's route takes no inspection"` was expected. The two cases that keep the old title passed there, as cases that assert a title is not changed do, and were shown red by removing their guards (below).

**Mutation, each `agentic mutate` run executed, each red at the case that names its guard.**

- `chain_check.py`, each mutant alone against the three new cases: `all(judged.uncleared)` to `any(...)` failed the case of two work items; `uncleared.append(True)` failed the two cases that keep the old title; `uncleared.append(False)` failed the case of the route's title; `if judged.problems and False:` failed all three.
- `routing.py`, each alone against the comparison case: an `Inspection` answer outside the two kept as written, a `Merge` read under `stop before the pull request`, a `Merge` answer outside the two kept, `NO_INSPECTION = "nothing"` and `BY_OWLERY = "owlery"`: 5 red.
- `decision-record.ts`, each alone against the whole file: `inspection: "the inspector"` failed "the review alone"; `Merge` read under every destination failed "a merge under a destination that stops before the pull request"; the `Review`, `Destination` and `Branch` guards each removed failed the cases of an unknown review, of an unknown destination and of no branch, in both groups; `"owlery"` for `"Owlery"` failed "a merge into the release branch". The three guard mutants first ran with arguments a shell loop split at `||`, which wrote no mutant of the guard. Those three red results measured nothing, and the three were run again with literal arguments (`mutate-dr-3b.txt` to `mutate-dr-5b.txt` under the scratch directory), each red as listed.
- `daemon.ts` adds no behaviour, as item 3 above says, and owes no run.

**The phase's set, executed at `5b4c3679`.**

- From the repository's top: `node scripts/documents-check.mjs` printed "The documents' leg passed: 8 documents, each with its Korean twin." (exit 0). The search of *The searches* with `keep-1.txt` printed nothing (exit 0).
- `node scripts/test-in-electron.mjs test/pr-check.test.ts`, alone: 30 passed, 52.3 s. The three new cases took 477 ms, 808 ms and 475 ms.
- `node scripts/test-in-electron.mjs test/decision-record.test.ts test/records-migration.test.ts test/inspection-sheet-records.test.ts`: 99 passed. The two files beside the one the cell names call `declaredBranch`, which now reads through `routeRows`.
- `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts`, alone: 17 passed. It runs `daemon.ts#runPullRequest`, item 3 above.
- `node scripts/test-in-electron.mjs test/chain.test.ts`, alone: 102 passed. It holds cases of `declaredBranch`.
- The typecheck of the four TypeScript files the phase changed, `node_modules/.bin/tsc -p <scratch>/tsconfig.json`, a configuration that extends `apps/desktop/tsconfig.json` and names `src/daemon/decision-record.ts`, `src/daemon/daemon.ts`, `test/decision-record.test.ts` and `test/pr-check.test.ts`: exit 0, over 57 files of the app with their imports. Renaming `RouteRows` in `decision-record.ts` made it fail with `TS2552` (`agentic mutate`, red).
- `python3 -m py_compile` of `routing.py` and `chain_check.py`: exit 0.

**`frame/questions.md` Q1 to Q3 take their defaults, as the spawn of phase 1 said.** The documents state Q2's (a release branch's name, without a remote's name, begins `release/`, and it is not the default branch) and Q3's (every check GitHub lists on the head). The `Status` cells are not the crafter's to write.
