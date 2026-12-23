# Phase 1: 1797981581-the-runs-a-change-needs-are-told-from-their-words

## What this phase found

The phase departs from no statement of the frame and fills no gap of it.

### Choices taken from the rows `left to the build`

- **When vitest's reader is loaded for words that hold `--all`**: always, and a load that fails leaves the words unread, so the run asks every slot. In a tree with no vitest, `--all <word>` therefore asks as a whole run and no longer as the files `<word>` selects. S4 asks only that such a run ends or waits and fails at no import. The load took 0.15 s here. For words without `--all` a failed load still ends the launcher, as before.
- **The names and arguments of `apps/desktop/scripts/launcher-words.mjs`**: `readWords(words)` gives the filters, the projects and whether the words name another place. `launcherWords(words)` gives the words for vitest with that reading, or null for an empty list. `slotsAsked` and `suiteTurn` of `apps/desktop/scripts/suite-turn.mjs` take the reading.
- **Further comments that stated an old reading**: the comment in `apps/desktop/test/installed-electron.test.ts` that said `--all` keeps the launcher from loading the reader, and the header of `apps/desktop/scripts/test-in-electron.mjs`, which now names the new module. A search for `parseCLI`, `vitest's reader`, `launcherWords` and `the word after it` over `apps/desktop/scripts`, `apps/desktop/test`, `scripts` and `docs` gave no other. It is a sample, since a comment can state the old reading in other words.

### Decisions

- **Words that name another place keep their `--project`.** `--dir=test --project=app <file>` asks the count of the built-app layer, not of every layer. S3 says "every file of the layers it runs", and S5 keeps how `--project` selects.
- **Refused words name no project**, so they ask the count of every layer.

### Runs

The narrow runs were `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and in `apps/desktop` `node scripts/test-in-electron.mjs` over the files `tests-reading.mjs` prints for the changed paths but `scripts/suite-reads.mjs`, with the files that name that module: `tests-reading`, `gate-course`, `reach-guard`, `records-place-config` and `repository-gate`. For `scripts/suite-reads.mjs` itself the listing prints nearly every file of the suite, which is the broad run's.

The runs on the real path, at `babbb2273`, in `apps/desktop`: a process of the phase's own held the turn's port `OWLERY_TEST_TURN_PORT` named, and gave each connection a holder's line. Each run started vitest, passed and printed no line of a wait. As the control, the same file with `--dir=test` printed `waits for the machine: held in <holder> holds the turn`, and was ended by its process id.

```
OWLERY_TEST_TURN_PORT=33474 node scripts/test-in-electron.mjs test/suite-turn-slots.test.ts --bail 1
      Tests  8 passed (8)
OWLERY_TEST_TURN_PORT=33474 node scripts/test-in-electron.mjs test/suite-turn-slots.test.ts -t "the port of the turn"
      Tests  1 passed | 7 skipped (8)
```

The case that starts the launcher, "takes no slot for a run of `logic` files alone, with a filter or a bail written as two words too", was seen red against the old launcher, at the words `<file> --bail 1`, for a connection to the held port:

```
agentic red --from f85271a25 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/suite-turn.test.ts --testNamePattern=alone,.with.a.filter" apps/desktop/scripts/suite-turn.mjs apps/desktop/scripts/test-in-electron.mjs
agentic red: red (exit 1 with the paths as f85271a25 holds them, exit 0 at HEAD babbb2273; 0 of 2 paths did not stand at f85271a25, and 0 files of HEAD's were taken out; 6.5s)
```

The rows of the count were seen red against the old reading: the mutant puts the loop that stood in `slotsAsked` in the place of vitest's reader. The rows for `-t <name>` read 8 where 0 and 1 are asked, before the file and after it:

```
agentic mutate apps/desktop/scripts/launcher-words.mjs --replace <the load of the reader> <the old loop> --tests "node scripts/test-in-electron.mjs test/suite-turn-slots.test.ts --bail 1" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (2.4s)
```

The breaks of the module: the old loop; refused words read as words with no filter; `root`, `config` and `dir` each left out; the projects left out; a run with `--all` and no filter refused.

```
agentic mutate apps/desktop/scripts/launcher-words.mjs --replace <7 pairs, in the order above> --tests "node scripts/test-in-electron.mjs test/suite-turn-slots.test.ts test/launcher-words.test.ts --bail 1" --cwd apps/desktop --out <out>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (8.4s)
```

The seams: `suite-turn.mjs#slotsAsked` without its read of another place, `launcher-words.mjs#launcherWords` without its answer to a load that fails, and the call of `suiteTurn` in `test-in-electron.mjs#main` given an unread reading. Each break was red.

```
agentic mutate apps/desktop/scripts/suite-turn.mjs --replace "read.elsewhere ? [] : " "" --tests "node scripts/test-in-electron.mjs test/suite-turn-slots.test.ts --bail 1" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (2.2s)
agentic mutate apps/desktop/scripts/launcher-words.mjs --replace ".catch(() => UNREAD)" "" --tests "node scripts/test-in-electron.mjs test/suite-turn.test.ts --bail 1" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (52.3s)
agentic mutate apps/desktop/scripts/test-in-electron.mjs --replace "words, read," "words, read: { filters: null, projects: [], elsewhere: false }," --tests "node scripts/test-in-electron.mjs test/suite-turn.test.ts --bail 1" --cwd apps/desktop --out <out>
red: the cases failed against the mutation (exit 1) (22.3s)
```
