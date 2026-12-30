# Phase 1: 1798580922-the-daemon-cases-hold-under-load

## What this phase found

### The comparison of S1

One probe read, at the tree of `7f06f72cd`, the modules each test file reaches by vitest's `getTestDependencies` and by `importClosure`, and then the whole listing of each path `git ls-files` prints, as the script before this phase and as the script now gives it.

- **The modules each test file reaches.** 958 test files, 182,776 pairs of a file and a module by vitest and 182,355 by the new reading. The new reading names no pair vitest does not. It leaves out 421 pairs, all of one module, `apps/desktop/test/pty-guard.ts`, which vitest reaches through the alias of `node-pty` in `apps/desktop/vitest.config.mts`. The listing for that path is the same as before, since a setup file imports it.
- **The whole listing.** 2,197 paths, 1,977 of them with a listing before. 1,968 paths have the same listing. No path gained a test file. 229 paths lost at least one, each because a place of the maps or an entry of the app's bundle had reached the path by an import of types alone, which the reading before this phase followed there and vitest's never did.
  - 16 of the 229 lose 100 test files or more: `apps/desktop/src/daemon/adapters/adapter.ts`, `apps/desktop/src/daemon/daemon-parts.ts`, `apps/desktop/src/renderer/view/plan.ts`, and `protocol-adoption.ts`, `protocol-back-records.ts`, `protocol-carry.ts`, `protocol-conversations.ts`, `protocol-decisions.ts`, `protocol-diff.ts`, `protocol-files.ts`, `protocol-ledger.ts`, `protocol-machine.ts`, `protocol-open-pull-request.ts`, `protocol-publish-draft.ts`, `protocol-settle.ts` and `protocol-unsaved-edits.ts` of `apps/desktop/src/shared`. Each loses the 100 built-app files, and all but `plan.ts` the nine files that import `apps/desktop/test/cut-daemon-run.ts`. Each holds types alone.
  - The other 213 lose one to three of `heavy-run-killed.test.ts`, `settle.test.ts` and `tests-reading.test.ts` of `apps/desktop/test`.
- **The test files those paths lost read nothing a run loads from them.** For the 45 modules among the places of the maps, the entries of `apps/desktop/build.mjs` and the setup files, esbuild bundled each, and the inputs its metafile names are the modules `importClosure` gives, with no difference in either direction.

### Departures and choices

- **`frame/design.md` *Scope* item 1 says that what the listing prints for a path stays what it is.** For the 229 paths above it does not. S1's last clause and H1 have the listing follow no import of types alone, and the build follows them. Judged against `frame/design.md` S1 and H1.
- **The imports are read with TypeScript's parser, and not with the scanner `ts.preProcessFile` that read them before.** The scanner reads a quote or a backtick inside a regular expression as the start of a string and misses the imports that string then holds, so a test file could have been left out with no sign. A case of `apps/desktop/test/import-closure.test.ts` holds it. The parser takes about a third of a start's processor time. Judged against S1.
- **`importClosure`, `readersReached` and `builtAppReading` answer with a promise**, since esbuild drops the types of many modules at once only through its asynchronous call. Phase 2's cases await them.
- **A module esbuild cannot parse fails the listing**, a JavaScript module among them, as vitest's transform failed it for a module a test file reaches: over a folder of fixtures whose one test file imports a broken `.mjs`, the listing before and the listing now both end with an error. It now fails also for a broken module that only an entry of the bundle or a place of the maps reaches. The gate runs every file where the listing fails.
- **The layer of `import-closure.test.ts`, left to the build:** `process`, since esbuild's service is a process.
- **The listing ends esbuild's service before it returns**, since the broad gate calls it in its own process and would keep the service through its run.

### The two starts of S2

Each is one start for `apps/desktop/src/daemon/heavy-runs.ts` on a Mac of 10 cores, the first at `c16cef0a0` and the second at `5770db7b0`, and both print the same 401 lines.

| Start | Processor time | Time | Load average over 1 minute, before and after |
|---|---|---|---|
| Before | 27.9 s user, 10.1 s system | 30.4 s | 23.9, 26.7 |
| After | 7.4 s user, 1.5 s system | 6.4 s | 9.9, 10.6 |

A start now takes under a quarter of the processor time, and not the 2 s of the frame's probe: the parser, esbuild's own process and vitest's start are in it.

### Runs

`node scripts/test-in-electron.mjs` in `apps/desktop`, over the 11 files the listing names for the phase's paths, passed at `ea04c9368`: 11 files, 164 cases, `tests-reading.test.ts` 44.5 s in all. `5770db7b0` then added the case of the processes left, and `tests-reading.test.ts` passed at it as the baseline of the last block below.

The runs of the three blocks below started one after another inside one run of the launcher, which held one slot of the machine for them. `<scratch>` is a folder outside the repository.

The case of an import of types alone and the case of a regular expression with a quote in it, seen red with the reading as the commit before the phase holds it:

```
agentic red --from c16cef0a0 --timeout 300 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/import-closure.test.ts'" apps/desktop/scripts/import-closure.mjs
agentic red: red (exit 1 with the paths as c16cef0a0 holds them, exit 0 at HEAD 5770db7b0; 0 of 1 paths did not stand at c16cef0a0, and 0 files of HEAD's were taken out; 3.7s)
```

The units of `apps/desktop/scripts/import-closure.mjs`, broken in this order: the types kept, the scanner in place of the parser, no `import()`, no `require`, no re-export, and the walk ended after one step:

```
agentic mutate apps/desktop/scripts/import-closure.mjs --timeout 300 --out <scratch>/mutants-closure --replace 'const { code } = await transform(readFileSync(file, "utf8"), { loader: LOADERS[extname(file)], sourcefile: file });' 'const code = readFileSync(file, "utf8");' --replace 'visit(ts.createSourceFile("module.js", code, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS));' 'specifiers.push(...ts.preProcessFile(code, true, true).importedFiles.map((one) => one.fileName));' --replace '(node.expression.kind === ts.SyntaxKind.ImportKeyword || ' '(' --replace 'node.expression.text === "require"' 'false' --replace '|| ts.isExportDeclaration(node)' '' --replace '    step = met;' '    step = [];' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/import-closure.test.ts --bail 1'"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (18.6s)
```

The seams of `apps/desktop/scripts/tests-reading.mjs`, broken in this order: the closure of each test file, the readers of the maps, the closure of a setup file, the closure of an entry of the bundle, and the end of esbuild's service, which the new case of the processes left holds:

```
agentic mutate apps/desktop/scripts/tests-reading.mjs --timeout 300 --out <scratch>/mutants-reading --replace '(await importClosure(moduleId, cache)).some((file) => related.has(file))' 'related.has(moduleId)' --replace '...paths, ...(await readersReached(paths, { top, readers, within, cache }))].map(' '...paths].map(' --replace 'reached.push(...(await importClosure(file, cache)).map(fromTop));' 'reached.push(fromTop(file));' --replace 'bundled.push(...(await importClosure(join(desktop, entry), cache)).map(fromTop));' 'bundled.push(fromTop(join(desktop, entry)));' --replace '    await stop();' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/tests-reading.test.ts --bail 1'"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (199.0s)
```

Cases that drive another program: none in `apps/desktop/test/import-closure.test.ts`: `importClosure`, whose promise each case awaits; `apps/desktop/test/tests-reading.test.ts`: a process each case starts with `spawnSync` and reads once it has ended.
