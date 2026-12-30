# Phase 2: 1798580922-the-daemon-cases-hold-under-load

## What this phase found

### F15 and the saving

- **The maps load at run time in every layer.** One file of each layer ran with the load in place and passed: `load-rule.test.ts` (`logic`), `test-runner.test.ts` (`process`), `pr-check-body.test.ts` (`daemon`), `daemon-notices-pane.test.ts` (`pty`) and `records-dialog.test.ts` (`app`) of `apps/desktop/test`. The last one's global setup calls `ownPath` itself, through `apps/desktop/test/run-app.ts`, before any test file starts.
- **What the listing names.** The suite held 958 test files at `b29236626`, and the listing named all of them for either path.

| Path | At `b29236626` | At `3d4326394` | Of them, by the import's going alone |
|---|---|---|---|
| `scripts/suite-reads.mjs` | 958 | 26 | 8 |
| `scripts/file-sizes.mjs` | 958 | 27 | 10 |

The third column is the listing with the import gone and neither `reader-rows.test.ts` nor the new row there. No built-app file is among the 26 or the 27.

### Departures and choices

- **A module that computes the place or the reader stands among the readers of `scripts/suite-reads.mjs` in `PATH_READERS`, and `reader-rows.test.ts` fails where one does not.** `frame/plan.md` *Alternatives considered* accepted that a row dropped after a work item's first gate is found late where the call computes its path, and said that S5 holds every other reader. Two things spoke against it. The orchestrator's spawn has the phase let no dropped row through. And S5's literal call with `__filename` leaves more readers out than that row says: 19 modules compute a place, one of them, `launcher-tree.ts`, for two test files. With their names in the row, a change of the maps runs them and their own calls throw. That adds 17 test files to the listing of the maps, nine of the layer `logic` and eight of `process`, and S3's "whose own imports, or whose started scripts' imports, reach the module" no longer covers them. Judged against the rule in `docs/testing.md` *The runs of a work item* that `ownPath` throws for a reader neither map names.
- **A function that hands its parameter on as the reader of a place it writes is read through.** `apps/desktop/test/pr-check-cases.ts#runsTheCheck` takes the test file's `__filename` and reaches `pr-check` for it, so S5's literal reading alone would have missed each test file that calls it. `reader-rows.test.ts` reads those calls, and `import.meta.filename` as it reads `__filename`.
- **`reader-rows.test.ts` does not read the calls of a module that imports the maps**, `repository-gate.test.ts` and `tests-reading.test.ts`. The first calls the helpers on purpose for a place and a reader no row names. A change of the maps runs both by that import.
- **How the maps are loaded, left to the build:** a top-level `await import()` of a computed path in `apps/desktop/test/own-repository.ts`, with its type taken from the module by an import of types alone, which H1 has the listing drop. The load comes before `reach-guard.ts` wraps `node:fs`, since that file imports this one. The sentences the two helpers throw are the same, and `repository-gate.test.ts` and `reach-guard.test.ts` are unchanged.
- **The new row of `## Rule changes` in `frame/design.md` is rewritten** with the rule of the first item above.
- **Two cases of `tests-reading.test.ts` read each module's imports once for all their paths.** The case of S3 adds a start of the listing to that file, whose time #1009 is about. In the run of 30 files below, before this change, the file took 68.9 s, past the 60 s a file of its layer is given, and the case of the readers alone took 22.4 s of it. After it that case took 2.9 s at a load average of 36.

### For the next phase

- A test file or a helper that comes to compute the place or the reader it gives `ownPath` or `ownFile`, one a merge of the base brings among them, needs its name in the row of `scripts/suite-reads.mjs` in `PATH_READERS`. `reader-rows.test.ts` names the module and the row.

### Runs

`node scripts/test-in-electron.mjs` in `apps/desktop`, at `3d4326394`, over the 26 files the listing names for the maps with `reach-guard.test.ts`, `reach-guard-judgment.test.ts`, `import-closure.test.ts` and `records-dialog.test.ts`, a built-app file: 30 files, 391 cases, all passed. At `8b51aa637`, `tests-reading.test.ts` passed again, and so did a run of `reader-rows`, `load-rule`, `citations`, `file-sizes`, `reach-guard`, `daemon-notices-pane` and `records-dialog`, a file of the layers `pty` and `app` among them: 7 files, 38 cases. Every test file loads `own-repository.ts`, so the readers of that path are the whole suite, which the broad gate runs.

`<scratch>` below is a folder outside the repository. The runs of the blocks below started one after another inside runs of the launcher that held one slot of the machine for them.

The case of S3 and the refusals, seen red in this order: the import back in place of the load; the refusal of a place no map names; of a reader neither map names; of a document the list does not name; of a reader `SUITE_READERS` does not name; and `WALK_READERS` left out:

```
agentic mutate apps/desktop/test/own-repository.ts --timeout 300 --out <scratch>/mutants-own --replace '(await import(/* @vite-ignore */ MAPS))' '(await import("../../../scripts/suite-reads.mjs"))' --replace 'if (held.length === 0) throw' 'if (false) throw' --replace 'if (!held.includes(by)) throw' 'if (false) throw' --replace 'if (!SUITE_READS.includes(path)) throw' 'if (false) throw' --replace 'if (!((SUITE_READERS as Record<string, readonly string[]>)[path] ?? []).includes(by)) throw' 'if (false) throw' --replace '[PATH_READERS, WALK_READERS].flatMap' '[PATH_READERS].flatMap' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/tests-reading.test.ts test/repository-gate.test.ts --bail 1 -t \"S3 of #2061|by its path under\"'"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (118.1s)
```

The rows of `scripts/suite-reads.mjs`, seen red in this order, each by the file named: the row of a literal call taken out (`reader-rows.test.ts`); the row of a call through `runsTheCheck` (`reader-rows.test.ts`); the row of a module that computes its place (`reader-rows.test.ts`); the row of a call whose document is computed (`load-rule.test.ts`, by its own call); a place that is gone, and a reader that is gone (`repository-gate.test.ts`):

```
agentic mutate scripts/suite-reads.mjs --timeout 300 --out <scratch>/mutants-maps --replace '  "scripts/file-sizes-notice.mjs": ["apps/desktop/test/file-sizes-notice.test.ts"],
' '' --replace '    "apps/desktop/test/pr-check-gate.test.ts",
' '' --replace '    "apps/desktop/test/launcher-tree.ts",
' '' --replace '"docs/testing.md": ["apps/desktop/test/load-rule.test.ts"]' '"docs/testing.md": ["apps/desktop/test/themes.test.ts"]' --replace '  "scripts/checks-wait.mjs": [' '  "scripts/gone.mjs": ["apps/desktop/test/checks-wait.test.ts"],
  "scripts/checks-wait.mjs": [' --replace '"scripts/checks-wait.mjs": ["apps/desktop/test/checks-wait.test.ts"]' '"scripts/checks-wait.mjs": ["apps/desktop/test/checks-wait.test.ts", "apps/desktop/test/gone.test.ts"]' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/reader-rows.test.ts test/load-rule.test.ts test/repository-gate.test.ts -t \"S5 of #2061|bars every agent|names in the three maps\"'"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (59.2s)
```

A case that comes to read a document no row names, seen red by its own call and by `reader-rows.test.ts`:

```
agentic mutate apps/desktop/test/usage-hold.test.ts --timeout 300 --out <scratch>/mutants-case --replace 'ownFile("docs/architecture.md", __filename)' 'ownFile("docs/roadmap.md", __filename)' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/usage-hold.test.ts test/reader-rows.test.ts'"
red: the cases failed against the mutation (exit 1) (9.7s)
```

The reading of `apps/desktop/test/reader-rows.test.ts`, broken in this order: `import.meta.filename`, the import of the maps' types alone, the import of the maps, the function that hands its reader on, a helper used as a value, a reader that is not the module's own path, and the row of a module that computes:

```
agentic mutate apps/desktop/test/reader-rows.test.ts --timeout 300 --out <scratch>/mutants-rows --replace '["__filename", "import.meta.filename"]' '["__filename"]' --replace 'one.importClause?.isTypeOnly !== true && ' '' --replace '      .filter(([, source]) => !importsMaps(source))' '' --replace '      if (place === undefined || through === undefined) continue;' '      if (place === undefined || through === undefined || place !== "") continue;' --replace 'if (call === undefined) return [{ file, reach: null }];' 'if (call === undefined) return [];' --replace 'isOwnFilename(call.arguments[at], source)' 'call.arguments[at] !== undefined' --replace 'names("ownPath", MAPS, file) ? []' 'true ? []' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/reader-rows.test.ts'"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (36.8s)
```

The two cases of `tests-reading.test.ts` that now read each module's imports once, seen red with the closure of a place of the maps, and then of an entry of the bundle, left out:

```
agentic mutate apps/desktop/scripts/tests-reading.mjs --timeout 300 --out <scratch>/mutants-listing --replace 'new Set((await importClosure(resolve(top, place), cache)).map(fromTop))' 'new Set([place])' --replace 'bundled.push(...(await importClosure(join(desktop, entry), cache)).map(fromTop));' 'bundled.push(fromTop(join(desktop, entry)));' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/tests-reading.test.ts --bail 1 -t \"S1, S2, S4 and S5|no entry.s imports reach\"'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (17.8s)
```

Cases that drive another program: none in `apps/desktop/test/reader-rows.test.ts`: the parser, over texts it reads; `apps/desktop/test/tests-reading.test.ts`: a process each case starts with `spawnSync` and reads once it has ended; `apps/desktop/test/own-repository.ts`: a helper that sends no act and holds no wait.
