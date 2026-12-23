# Inspection: 1797981581-the-runs-a-change-needs-are-told-from-their-words

`<base>` is `8e470d58a`. Each break ran in a clone at `76e97232c`, with the unit restored after it, and each clone's status stayed empty. `<launcher>` is `node scripts/test-in-electron.mjs` in the clone's `apps/desktop`. A path of `trail/` stands in this work item's directory.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The case that starts the launcher for `logic` files with a filter or a bail as two words was seen red against the old launcher | `trail/phases/phase-1.md` *Runs* | `suite-turn.mjs` and `test-in-electron.mjs` as `<base>` holds them, then `<launcher> test/suite-turn.test.ts --testNamePattern="alone, with a filter"` | holds: red, one connection to the held port where none is asked; the file passes at HEAD, 21 cases |
| The rows of the count were seen red against the old reading | `trail/phases/phase-1.md` *Runs* | the old loop in the place of vitest's reader in `launcher-words.mjs`, then `<launcher> test/suite-turn-slots.test.ts test/launcher-words.test.ts` | holds: red in the rows of the count; both files pass at HEAD, 11 cases |
| The other breaks of `launcher-words.mjs` are red: refused words read as no filter, `root`, `config` and `dir` each left out, the projects left out, `--all` with no filter refused | `trail/phases/phase-1.md` *Runs* | each break, then the same two files | holds: each red, at the rows of the words or of the count |
| The seams are red: the read of another place, the answer to a load that fails, the reading handed to `suiteTurn` | `trail/phases/phase-1.md` *Runs* | each break, then `<launcher>` with `test/suite-turn-slots.test.ts` for the first and `test/suite-turn.test.ts` for the others | holds: each red; without the answer to a failed load, the launcher in a tree with no vitest never starts |
| The two cases of the listing were seen red against the old listing | `trail/phases/phase-2.md` *Runs* | `tests-reading.mjs` as `<base>` holds it, then `<launcher> test/tests-reading.test.ts --testNamePattern="of #561"` | holds: both red, the second for naming `heavy-run.test.ts` among every file |
| The two cases of S8 were seen red against the old course | `trail/phases/phase-2.md` *Runs* | `gate-course.mjs` as `<base>` holds it, then `<launcher> test/gate-course.test.ts --testNamePattern="\(S8\)$"` | holds: both red, for a run of every file |
| The breaks of `version-alone.mjs` are red | `trail/phases/phase-2.md` *Runs* | an absent side, no parse, a version that is no string, equal versions, a list for an object, the count, the name and the value of a field, one at a time, then `<launcher> test/version-alone.test.ts` | holds: each red, at the row that names it |
| The breaks of `gate-course.mjs#harnessChanged` are red | `trail/phases/phase-2.md` *Runs* | a fixture, a file of another name, a name that ends in `package.json`, no comparison, HEAD for the last run's commit, a link followed, another path of the harness passed, no sentence, one at a time, then `<launcher> test/gate-course.test.ts --testNamePattern="\(S[89]\)$"` | holds: each red, at the row that names it |
| The empty list of triggers taken out is red | `trail/phases/phase-2.md` *Runs* | `, forceRerunTriggers: []` removed, then the two cases of the listing | holds: both red |
| The listing of `apps/desktop/package.json` names its declared readers and each built-app file, and not the suite | `trail/phases/phase-2.md` *Runs* | `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` | holds: 102 files, each file of the layer `app` among them; 103 with `.github/workflows/owlery-inspection.yml` beside it; none for the root's `package.json` |
| The listing of other paths is what it was (S7) | `trail/phases/phase-2.md` *Runs* | the listing of HEAD and of `<base>` for `apps/desktop/vitest.config.mts`, `apps/desktop/test/slowed-process.ts`, `docs/design.md`, `apps/desktop/src/renderer/press.ts` and `pnpm-lock.yaml`, compared | holds: the same lines for each |
| `--decide` loads the new module with Node alone | `trail/phases/phase-2.md` *Runs* | `node scripts/gate.mjs --decide --base HEAD` in a clone with nothing installed | holds: `suite`, exit 0 |
| A gate after a version moved alone runs the files that read it | `gaps.md` *Not verified*, the closed row | the lines of `trail/gate.md` at `76e97232c`, whose change since `b11232413` moves the version in the two files that hold it | holds: the typecheck and 103 test files, not every file |
| The fix of `round-1#2`: the header says what the listing hands vitest | `trail/rounds/round-1.md` finding 2 | the header of `tests-reading.mjs` read beside its call of `createVitest` and vitest's `filterTestsBySource`; `git grep -n -F -e "no such path" -e "no path whose change"` | holds: the path is handed on and the list of patterns is empty; the old statement stands in the round's record alone |
| The first judged clause for that fix: a test holds the changed behaviour | `trail/rounds/round-1.md` finding 2 | the diff of `ff422d76a` read; the break of the empty list above | holds: the fix changes a comment and no behaviour, and the behaviour it describes has a case that fails without it |
| The second judged clause for that fix: no format another program reads | `trail/rounds/round-1.md` finding 2 | the diff of `ff422d76a` read | holds: comment lines alone |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #581: a filter of case names, in either spelling, changes no slot, and the turn depends on the layers of the named files | `apps/desktop/scripts/launcher-words.mjs#readWords`, `apps/desktop/scripts/suite-turn.mjs#slotsAsked` | holds |
| #581: a case of the launcher holds it for `-t <name>` and `--testNamePattern=<name>` | `apps/desktop/test/suite-turn-slots.test.ts`, the rows S1 of #581; `apps/desktop/test/suite-turn.test.ts`, which starts the launcher with `-t` and with `--bail 1` | holds |
| #581, its comments: `--bail 1` beside `--bail=1`, and no text that warns of the spelling | the same rows; a search of `apps/desktop/role-bundle/`, `docs/` and `CLAUDE.md` for the two flags | holds |
| #561: the listing of `apps/desktop/package.json` prints the files that read it, and not the whole suite | `apps/desktop/scripts/tests-reading.mjs#testsReading` | holds |
| #561: a case of the script's test file holds it for a path that matches a default rerun trigger | `apps/desktop/test/tests-reading.test.ts`, the two cases named S6 of #561 | holds |
| #561, its comment: the `version` alone of a `package.json` is no change of the harness in `scripts/gate-course.mjs` | `scripts/gate-course.mjs#harnessChanged`, `scripts/version-alone.mjs` | holds |
| What the narrowing could miss: a file that reads the version and that no list names | each file of `apps/desktop/test`, `apps/desktop/scripts`, `scripts`, `apps/desktop/src` and `apps/desktop/build.mjs` whose text names `package.json` or the version's define, against the listing; `apps/desktop/test/reach-guard.ts` | holds: each reader found is listed, the build's define reaches built-app files, which are all listed, and the guard fails an undeclared read or start by path |
| The removals of `frame/design.md` *Removes* | `apps/desktop/scripts/test-in-electron.mjs`, `apps/desktop/scripts/suite-turn.mjs`, `apps/desktop/test/suite-turn-slots.test.ts`, and a search for the old rule's words, which is a sample | holds: none stands |
| The sentences the diff adds to `docs/testing.md`, `docs/testing.ko.md` and the scripts' comments | the code at HEAD | holds |
| `changelog.md` | HEAD and both issues; `launcherWords` and `slotsAsked` called with each form of words it names, `-u <file>` with and without `--all` among them | holds |

## Notes

No note.

```aicd
target: 76e97232c62ccdf40708afcea43fa08ab95a4574 against 8e470d58a89b1929fa7234313fc796dca15f6f9a
confirms: round-1#2
Verdict: cleared
```
