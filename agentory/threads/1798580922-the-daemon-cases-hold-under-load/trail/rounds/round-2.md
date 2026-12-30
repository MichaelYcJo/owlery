# Review round 2: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: c86896d7e, fixes 989b150cb..c86896d7e
```

The range's own commits are 64d6d05f4, 007dfed1e and ab7040c25. Its last commit merges the base with no conflict and no resolution of its own, and what it brought is another work item's.

## Findings

### 1. A stage's prompt that quotes the listing's new error says only a script's path and a line number, and neither the file to change nor what to do

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/tests-reading.mjs:237`, `apps/desktop/scripts/import-closure.mjs:87`
evidence: executed `node apps/desktop/scripts/tests-reading.mjs docs/design.md`, with a computed `import()` added to `apps/desktop/test/remove-folder.ts`; read `apps/desktop/src/daemon/build-stages.ts:152`, `apps/desktop/src/daemon/chain/prompts.ts:787`
regression: round-1
```

Why it matters: `import-closure.mjs#specifiersOf` now throws a sentence that names the file and says how to mark the import. The command leaves that error to Node, which prints the script's address and line first, then the source line, and the sentence only after them. The daemon keeps the first line of a listing that failed (`build-stages.ts:152`), and the prompt of a phase or a fix pass quotes it (`prompts.ts:787`). So the prompt reads "failed: it exited with code 1: file:///…/import-closure.mjs:87. This prompt names no test file." Where the change also removed a path, the first line is "`<path>` names no file or folder of the repository", which is no error and sends the reader to the wrong file.

What it costs: the agent starts its stage with no list of test files and with a reason that points at a script nothing is wrong with. It reads the sentence only once it runs the command itself, which the same prompt asks for before it hands back. The gate is not touched: it quotes the error's own message and runs every file (`scripts/gate-course.mjs:508`).

How one comes to it: a phase adds a computed `import()` with no mark, or an `import.meta.glob`, to a module the suite, the bundle or a place of the maps reaches, and commits it. The next stage of the work item then gets this prompt. A module that does not parse gives the same kind of first line.

The frame's H1 says that the reading throws, and H2 that the command keeps its output and its exit code. The fix made the reading throw and gave the error its sentence, and left the command's own end as it was. The round tried the fix below in a clone: the sentence stood alone on the first line, exit code 1, and a listing with a path that names nothing printed what it did before. No case holds a failed listing's first line, so the fix owes one in `apps/desktop/test/tests-reading.test.ts`.

```diff
--- a/apps/desktop/scripts/tests-reading.mjs
+++ b/apps/desktop/scripts/tests-reading.mjs
@@ the command's own run
   const paths = process.argv.slice(2);
+  // A stage's prompt quotes the first line a listing that failed printed (`apps/desktop/src/daemon/build-stages.ts`), so the error stands on one line, before any other.
+  const files = await testsReading(paths, { desktop: DESKTOP, top: TOP }).catch((/** @type {unknown} */ error) => {
+    process.stderr.write(`${(error instanceof Error ? error.message : String(error)).split("\n").join(" ")}\n`);
+    process.exit(1);
+  });
   for (const path of paths) if (!existsSync(resolve(TOP, path))) process.stderr.write(`${path} names no file or folder of the repository: each given path is read from its top, ${TOP}.\n`);
-  const files = await testsReading(paths, { desktop: DESKTOP, top: TOP });
   for (const file of files) process.stdout.write(`${file}\n`);
```

```aicd
verdict: fixed fffb3161f
answer: The record's fix is taken as it stands: the command prints the error's message alone, on one line, before any other output, and exits with 1. The line of a path that names nothing now follows the reading, so a listing that fails does not print it, and one that succeeds prints what it did. `scripts/gate-course.mjs` calls `testsReading` itself and quotes the error it throws, and neither changed. The new case starts the command on this repository, with the text of `scripts/gate.mjs` replaced in that process alone and a path that names nothing beside it, and reads the lines that are not empty, the first of which the daemon quotes. It holds a computed `import()` and a module that does not parse. It failed with the error left to Node, with esbuild's error alone left to Node, with the message left on its several lines, and with the line of the path printed first; no break survived. Cases that drive another program: none in `apps/desktop/test/tests-reading.test.ts`: a process the new case starts with `spawnSync` and reads once it has ended.
location: `apps/desktop/scripts/tests-reading.mjs:236`, `apps/desktop/test/tests-reading.test.ts:336`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `WALK_READERS` joins `apps/desktop/test` to `reader-rows.test.ts` (`scripts/suite-reads.mjs:238`), and the listing for `usage-hold.test.ts` names it. Both editions of `docs/testing.md`, the head comment of the maps and *Scope* item 2 of `frame/design.md` say so. With the row taken out, the case of S7 of #532 fails at the assertion the fix added.

What matched: the change still does what #1009 asks. The listing still reads each module once and asks vitest for no transform.

What matched: what worked before still works at the merged tree. For each of the 963 test files the modules vitest reaches and those the listing reaches are the same but for `pty-guard.ts`, as in round 1, and the suite's modules hold no import that resolves to no file, so the paths asked for add nothing to a tree whose imports resolve. The new error stops no ordinary tree today: the walk reads the modules that a test file, a setup file, an entry of the bundle and a place of the maps reach, never a package's file, and none of them holds a computed `import()` without the mark. One that a work item adds fails its own `tests-reading.test.ts` in its first broad gate, which runs every file, so it does not reach the other work items unseen.

What matched: a removed path is reached. With `scripts/version-alone.mjs` removed the listing prints its nine files again. With `checks-wait.test.ts` removed it prints the 26 files of a change of the maps, `repository-gate.test.ts` and `reader-rows.test.ts` among them. With `shot-links.ts` of `apps/desktop/src/daemon` renamed and its importers left, the old path prints the same 530 files as before the rename. A path that never stood and that nothing imports prints the three files that read its folder as text or whole.

What matched: the tests protect the fix. The round broke six of its places, and each break failed a case that names it: the files of the maps' change left out of the readers, the places of `WALK_READERS` left out of the rows a removed path is held against, the folders no longer said to stand, the paths asked for left out, the mark ignored, and the row of `reader-rows.test.ts` taken out.

`x.ts` that becomes `x/index.ts` costs nothing where the change's paths are given together, as the gate and the daemon give them: the new path is what each importer resolves to. With `shot-links.ts` moved so, the old path alone printed 3 files and the two paths together all 530. What is left is a change that removes `x.ts` where `x/index.ts` or `x.js` already stood beside it, and no such pair stands in the tree.

Two marks Vite reads are refused all the same: a mark after the specifier, `import(p /* @vite-ignore */)`, and one on a conditional whose one branch is computed, since esbuild prints that as two calls and gives the mark to the first. The error says where the mark goes, so they are no finding.

Cases that drive another program: none in `apps/desktop/test/import-closure.test.ts`, whose cases await `importClosure`; `apps/desktop/test/reader-rows.test.ts`, whose cases parse texts; `apps/desktop/test/tests-reading.test.ts`, whose new case starts a process of its own with `spawnSync` and reads it once it has ended; `apps/desktop/test/hook-times.ts`, `apps/desktop/test/running-case.ts` and `apps/desktop/test/own-repository.ts`, helpers whose changed line is a comment or a mark in one.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of `tests-reading.test.ts` and of its longest case in a loaded whole run, #1009's first *Done when* item | `gaps.md` *Not verified*, row 2 | the orchestrator, from the first broad gate |
| The whole suite over the two phases | `gaps.md` *Not verified*, rows 1 and 3 | the orchestrator, from the first broad gate |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_compare.mjs all`, the comparison of round 1 at this target | 963 test files; vitest alone reaches `pty-guard.ts`, and the listing's reading reaches nothing vitest does not |
| `node test_tmp_places.mjs`: each place of the suite's closures that names no file, the places five kinds of missing import give, and 17 forms of a computed `import()` | No place of the suite names no file. A missing `./m/n` gives ten paths, all under its own name. 13 forms pass or are read, and four are refused: a constant with no mark, a mark outside the call, a mark after the specifier and a marked conditional |
| `node apps/desktop/scripts/tests-reading.mjs` for `scripts/version-alone.mjs`, `checks-wait.test.ts` and `shot-links.ts`, before and after each is removed, renamed or moved into a folder | As the confirmations give them |
| `node apps/desktop/scripts/tests-reading.mjs docs/design.md`, with a computed `import()` in `remove-folder.ts` | Exit code 1. First line: the address of `import-closure.mjs` and `:87`. The error's sentence stands on the fifth line |
| The same with finding 1's fix, and a path that names nothing beside it | Exit code 1, and the sentence is the one line printed |
| One turn of `node scripts/test-in-electron.mjs` over a probe file that starts vitest once for each of the six breaks, over `tests-reading.test.ts` with `-t "a change removed"` or `-t "S7 of #532"`, or over `import-closure.test.ts` | Both files passed unbroken, and each break failed: the case of a removed path twice, the case of the paths a specifier could name twice, the case of what is not followed, and S7 of #532 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/file-sizes-notice.mjs --grew origin/release/next` | No line from the first, and from the second that no file grew past the guide |
