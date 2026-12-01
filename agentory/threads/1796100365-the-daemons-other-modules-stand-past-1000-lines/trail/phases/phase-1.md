# Phase 1: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `a0041204`, `apps/desktop/src/daemon/decision-record.ts` stood at 1,034 lines and `apps/desktop/test/decision-record.test.ts` at 1,265, as `frame/design.md` *Grounding* gives them. The module holds no module-level `let` or `var`, imports nothing from `daemon.ts`, and every unit takes what it reads in its signature, so each unit moved whole.

**The cut, taken from the `left to the build` row on which unit goes to which module.** The module splits into three files, one subject each:

- `apps/desktop/src/daemon/decision-record-text.ts`, 440 lines: the text of `decisions.md`. It holds the record's types, the reader and every write of a block, with the lines those writes use (`LINES_WITH_ENDS`, `LINE_END`, `oneLine`, `body`, `rewritten`) and `RECORD_KINDS`.
- `apps/desktop/src/daemon/routing-declaration.ts`, 499 lines: the text of `routing.md`. It holds the route's answers, `routeRows` and the units it reads with, the `Models` row, and every write of the routing.
- `apps/desktop/src/daemon/decision-record.ts`, 163 lines, at the old path: the work item's directory and the record on disk. It keeps `RECORD_FILE`, `ROUTING_FILE`, `textOf`, `workItemDirectories`, `workItemDirectory`, `head`, `changedRecord` and `writeRecord`, and exports again, by name, each name that moved.

The grounds are the module's own imports. The routing's writes call `rewritten`, `oneLine`, `LINES_WITH_ENDS` and `LINE_END`, and `rewritten` defaults its kinds to the record's `KINDS`, so those units stay with the record's text and the routing imports them. A file at the old path that held the record's text would then re-export the routing's names while the routing imported from it, which is an import cycle. With the disk subject at the old path, the import graph is `decision-record.ts` to the two text modules, and `routing-declaration.ts` to `decision-record-text.ts`, and neither text module imports the old path. `frame/design.md` *User scenarios* S5 names a cycle as the failure the typecheck does not catch. Judged against `frame/plan.md` *Alternatives considered*, the row on units moving whole, and `frame/design.md` *Scope* item 1.

**Names, from the `left to the build` row on the names and folders of new files.** The routing's module is `routing-declaration.ts` and not `routing-text.ts`, because `chain.ts#routingText` is a function that writes a routing's text, and a file of that name holding none of it misleads a reader. `ROUTING_FILE`'s comment calls the file "a work item's routing declaration". The test files are named for the source their cases read, in the flat folder `test`, as the plan's row states the convention.

**The re-exports, from the `left to the build` row on their form.** `decision-record.ts` re-exports by name, with `type` before each type, because `isolatedModules` holds in `apps/desktop/tsconfig.json`. A whole-module re-export would also export the four units `decision-record-text.ts` now exports for the routing, and the old path would then export more names than at the base.

**The test split, from the `left to the build` row on which cases stay at the original test path.** The cases of the subject that stays at the source's old path stay in `apps/desktop/test/decision-record.test.ts`: the group *a work item's directory* and the group *on disk* inside *the writer of a work item's record*, 203 lines. `apps/desktop/test/decision-record-text.test.ts`, 642 lines, holds *the reader of a work item's record*, *the batch of a work item's record* with its group *the questions a step writes into the batch*, the rest of *the writer of a work item's record*, and *the person's words no commit holds*. `apps/desktop/test/routing-declaration.test.ts`, 352 lines, holds *a work item's route*, *a work item's choice of models*, and the group *the route a person chooses in the batch*, whose cases read the routing's write through `chain.ts#rerouted`. Two groups now open in two files, each with the same title and no options: *the writer of a work item's record* and *the batch of a work item's record*. The texts the three files share, the folder of the pull request check's library, the `iadd` block helper, the record's head and its blocks, moved into `apps/desktop/test/record-texts.ts`, a helper module that is no test file, by the plan's row on shared helpers.

**The plan's row on the original test path does not hold in this cut.** That row says the cases of the subject that stays at the old source path keep the most `check:` lines true. The disk subject stays, and most `check:` lines that name `decision-record.test.ts` state rules of the record's blocks, states and batch, or of the route, whose cases now stand in the two new test files. Each line still names a file that stands and holds cases (H4). `gaps.md` *Not done* names the lines. Who reads the result: the orchestrator, for the proposal on pointing `check:` lines at the new files that `frame/design.md` *Scope* leaves to a later work.

**H1, by a type probe.** A probe copied the base module beside the new ones as `src/daemon/test_tmp_base_decision_record.ts` and typechecked a file `src/daemon/test_tmp_h1.ts` that asserts, with an identity check of types, that the base and the head export the same set of value names, that each value of the 34 has the same type, and that each type of the 14 is the same type. `npx tsc --noEmit` exited 0. With the line `  groundsSaid,` taken out of the head's re-exports it exited 2, at the key-set assertion, at the probe's two lines on `groundsSaid`, and at the import of `groundsSaid` in `src/daemon/chain.ts`. Comparing the base's `RouteRows` with the head's `RouteRows` without `branch` exited 2. The two probe files were removed after the runs.

**H2, the lines the diff does not move.** The comparison over the phase's commit:

```
git diff --no-color --no-renames -U0 a0041204 b8463823 -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed    # added and not removed
LC_ALL=C comm -13 added removed    # removed and not added
```

It read 2,070 added lines and 1,999 removed lines. The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A new head comment of each file the phase writes or splits | 50 |
| An import line | 24 |
| A name of a re-export list, with the list's `export {` and `} from` lines | 24 |
| `export` added to a unit another new file reads: the four units of `decision-record-text.ts` that `routing-declaration.ts` imports, and the 18 texts of `test/record-texts.ts` | 22 |
| A blank line: the seven files hold three more than the two old files held | 3 |
| A layer line, `// layer: process`, opening each new test file as the file its cases came from opens | 2 |
| A group's opening line repeated in the file that takes some of its cases, and that group's closing `});` | 4 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The two old files' head comments | 27 |
| The same 22 units without `export` | 22 |
| The two old files' import lines, with the members of the test file's one import list that stand in no new list | 9 |

No line of a unit's body or signature is among either set.

**S1, the same cases.** At `a0041204`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/decision-record.test.ts --reporter=json --outputFile=base.json` in `apps/desktop` exited 0. At `b8463823`, C1's run below wrote its JSON report with the three test files among its files. Each report's cases were printed as their status and full name, the groups and the title joined by ` > `, and sorted:

```
node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const n=process.argv.slice(2);const l=[];for(const s of r.testResults){if(n.length&&!n.some(x=>s.name.endsWith("/"+x)))continue;for(const t of s.assertionResults)l.push(t.status+"\t"+[...t.ancestorTitles,t.title].join(" > "))}l.sort();console.log(l.join("\n"))' <report> decision-record.test.ts decision-record-text.test.ts routing-declaration.test.ts
```

Both listings hold the same 234 lines, every case `passed`, and `diff` of the two exited 0.

**S3, the size.** At `b8463823`, `wc -l` over the files the diff names gives 440, 163, 499, 642, 203, 71 and 352 lines. No file stands past 800.

**The census of a move.** No name and no path changed: the old path stands and exports every name. In the files this phase splits or creates, `git grep -n -E 'from "(\.\./src/daemon|\.)/(decision-record|decision-record-text|routing-declaration)"'` shows each import naming the module that defines the unit, and `decision-record.test.ts` importing from the old path only the four units that stand there. Each `decision-record.ts#<unit>` citation in a file outside this phase stays, as `gaps.md` *Not done* states.

**The runs, at `b8463823`.** No case was written new and no `agentic mutate` run is owed, since each unit only moved (`skills/verify/SKILL.md`, the row on names or places only).

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the seven paths the phase changed printed 40 test files, 9 of the layer `app`. The 31 others with `test/layers.test.ts` ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <32 files>` in `apps/desktop`: 32 files and 1,579 cases passed, exit 0. They hold the real path the *Verified by* cell names: the cases that write the record on real files and find a work item's directory in real git repositories, and the cases that run `pr-check/lib/routing.py` with `python3`.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which builds `dist/` and starts the built app: 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The skipped cases include the six of `test/role-session.test.ts` and the one of `test/pane-session.test.ts`, which run only where a variable of their own run selects them, and no file this phase changed holds a condition that skips a case.
