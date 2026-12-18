# Closing memo: 1797602923-korean-input-failed-and-nothing-kept-its-message

## Not verified

| Item | Who must answer |
|---|---|
| closed The broad gate over every test file, with the typecheck and the documents' leg. `node apps/desktop/scripts/tests-reading.mjs` names every test file for the phase's changed paths, and the crafter runs no broad gate (contract rule 2). | Answered by this work item's `trail/gate.md`: the broad gate at `e8b9f4c6c`, the branch's last commit before its records, ran the typecheck and the 570 test files the change since `79a93c20c` reached, and passed, and the release's later broad gates ran over its merge and passed. The repository has no lint command. The settle of release 0.10.4. |
| closed The clone of the tag `v0.10.4` by the step of `.github/workflows/owlery-inspection.yml` that clones the check. It exited 128 while no such tag stood, and the clone of the branch `release/v0.10.4` exited 0 (`trail/phases/phase-1.md`). | A measurement no record asks for. No party can take it before the tag's push at the release's close, and the answer would decide only whether the step clones the tag where it falls back to the branch today. The tag and the fallback branch `release/v0.10.4` hold one tree at the release, and the build's clone of the branch exited 0. The settles of releases 0.10.2 and 0.10.3 closed #1351's and #1493's rows of the same kind so. The orchestrator still reads the clone of the tag after it pushes `v0.10.4`, as this work item's *Phases* row 1 promised, and comments on #1517. The settle of release 0.10.4. |
| closed The issue's two *Done when* items: which case of `apps/desktop/test/korean-input.test.ts` fails beside the suite's other runs, with its message, and the fix of what produces it. Phase 1's runs of the built-app layer failed no case of the file (`trail/phases/phase-1.md`). A later run of the built-app layer applies the promise first: once this work merges, every run of the launcher that fails on the machine keeps its record. | Re-homed to #1517, which stays open with `Part of #1517` (#1572) and holds both items. The settle read the release's kept failure records in the shared git folder's `owlery-run-failures`: of the 86 records, seven name `korean-input.test.ts` or `korean-pane.test.ts`, all at `bb3bfbbfb` of this work item's branch, each failing the cases of the file together, as the build's own breaks did; no record kept after this work item's merge names either file. The settle of release 0.10.4. |

## Not done

Nothing of the repair after the broad gate at `79a93c20c` was left undone. No finding names that repair, so no close block holds its account, and the account stands here, as the plugin's `skills/implement/fix-pass.md` *The narrow set, then the read of the range* asks of a pass that appends no close block. Below, `<scratch>` is the pass's scratch directory outside the repository, and each command ran in `apps/desktop` unless it says otherwise.

**What failed** (read, from `trail/gate.md` and the gate's output the orchestrator handed over). Both of the gate's runs at `79a93c20c` failed `apps/desktop/test/installed-electron.test.ts` and `apps/desktop/test/suite-turn.test.ts`. Each copies the launcher into a tree of its own, with its modules listed by hand as `test-in-electron.mjs`, `suite-turn.mjs`, `layers.mjs` and `installed-electron.mjs`. Phase 1 made the launcher import `kept-failures.mjs`, which neither list held. So each copied launcher failed at that import with `ERR_MODULE_NOT_FOUND`, in place of the sentence or the start its case waits for. These are the gate's `new` failures of this work. The gate's other two failed files, `daemon-files-starts.test.ts` and `draft-releases-view.test.ts`, were not handed to this pass.

**The class** (executed, and the list is a sample). Each test file that copies the launcher or the reporter into a tree of its own was searched with `git grep -nE '"cp"|cp -R|\bcpSync\(|copyFileSync\(|symlinkSync\(.*scripts' -- apps/desktop/test scripts`, run at the repository's top. It printed the two files above, and four copies of other things: `scripts/agenticseal-changes.mjs`, fixtures, `default_app.asar` and `/usr/bin/true`. `git grep` of `test-failures.mjs` in `apps/desktop/test` shows that the reporter is named by its path where it stands, and copied nowhere. A copy made in a way neither search spells, such as a helper outside `apps/desktop/test` and `scripts`, would not be found by these searches.

**The fix** (`038f49bf5`). Both trees now copy through `apps/desktop/test/launcher-tree.ts#copyLauncher`. It starts from the launcher, reads the import and export lines of each module it copies, and copies each module of the same folder they name, at any depth. So no list is kept by hand. `scripts/suite-reads.mjs` `PATH_READERS` names both test files among the readers of `apps/desktop/scripts/kept-failures.mjs`, beside the launcher's other modules, since each copy reaches the module through `ownPath`. A module the launcher comes to import later makes `ownPath` throw with the line to add, where before the copied launcher failed at its import.

**Seen red** against the code before the fix:

```
agentic red --from 79a93c20c --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/installed-electron.test.ts test/suite-turn.test.ts" test/installed-electron.test.ts test/suite-turn.test.ts ../../scripts/suite-reads.mjs
agentic red: red (exit 1 with the paths as 79a93c20c holds them, exit 0 at HEAD 038f49bf5; 0 of 3 paths did not stand at 79a93c20c, and 0 files of HEAD's were taken out; 69.9s)
```

Its failing line was the gate's: `Error [ERR_MODULE_NOT_FOUND]: Cannot find module '<tmp>/owlery-installed-electron-…/apps/desktop/scripts/kept-failures.mjs'`.

**Mutation of the helper.** The two breaks were the modules a copied module imports not followed, and every import read as the launcher. Each failed four cases of `installed-electron.test.ts` "the launcher before it loads Electron", and `suite-turn.test.ts`'s case "leaves a tree with an unnamed layer to vitest".

```
agentic mutate test/launcher-tree.ts --replace '    waiting.push(...importedBeside(readFileSync(source, "utf8")));' '' --replace '.map((match) => match[1] ?? "")' '.map(() => "test-in-electron.mjs")' --timeout 0 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/installed-electron.test.ts test/suite-turn.test.ts" --out <scratch>/mutants-tree
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (379.6s)
```

**The narrow set** (executed at `038f49bf5`).
- `pnpm run typecheck`: exit 0.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/installed-electron.test.ts test/suite-turn.test.ts`, twice. Both runs passed 2 files and 25 cases. The first waited 239.8 s for the machine's slots, and the second 496.0 s.
- These are every test file the pass changed and every file that copies such a tree. The files that read `scripts/suite-reads.mjs` and the helper are the broad gate's, in the row of `## Not verified` above.
- `agentory/config.json` holds no `Fast checks` key, so no command ran for it.

**The read of the range**, at `038f49bf5`:

```
agentic range agentory/threads/1797602923-korean-input-failed-and-nothing-kept-its-message --from 79a93c20c --out <scratch>/range.txt
agentic range: 79a93c20cb98b32dcd3a9ec7ac4cd72bf8443cb5..038f49bf53ef23bd69b3001a55aa5cae76875ae9
```

The read reached the file's last line, 314. It held the hunks of the four changed files, with `gaps.md` and `changelog.md` whole. No statement it printed is contradicted by HEAD. The fix changes nothing the release ships, so `changelog.md` stays as it reads. The sample of other places that state the hand-written list was `git grep -n '"layers.mjs", "installed-electron.mjs"\|copies the launcher\|launcherTree' -- . ':!agentory/threads'`, at the repository's top. It printed `installed-electron.test.ts`'s own `launcherTree`, which now calls the helper, the helper's header, and the comment of `scripts/suite-reads.mjs` that "A case copies the launcher with the modules it imports", which still holds. The records under `agentory/threads/` stand outside that sample. `trail/phases/phase-1.md` states what phase 1 found at `3b2ae77e4`, and no sentence of it names the copied trees.
