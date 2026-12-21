# Phase 1: 1797838317-a-suite-run-outside-a-gate-takes-a-folder-of-its-own

## What this phase found

**The frame holds at `f8dbdee3b`.** The coordinates of `frame/plan.md` *Technical context* and `frame/design.md` *Grounding* that phase 1 builds on stand as stated: the launcher's `mkdtempSync(join(tmpdir(), "owlery-suite-git-"))`, `PATH_READERS` of `scripts/suite-reads.mjs` naming the launcher's readers, `apps/desktop/test/launcher-tree.ts` copying each module through `ownPath`, `apps/desktop/test/left-child.ts`, and the three lines the design's search printed. Judged against `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**For phase 2.** The launcher reads any `TMPDIR` whose real path is neither `/tmp`'s real path nor, on macOS, the real path of the folder `getconf DARWIN_USER_TEMP_DIR` prints as handed (`apps/desktop/scripts/suite-folder.mjs#sharedTemporary`). So a runner's `<folder>/tmp` under `/private/tmp` reads as handed, and S9 needs no code of the launcher's. `apps/desktop/scripts/suite-folder.mjs` imports nothing of `apps/desktop/src/daemon/gate-folder.ts`, as the plan's row on the launcher and the gate's module chose, so phase 2's change of that file and its merge of #615 meet no line of phase 1. Phase 2's runs of the launcher take H1's folder too: from a shell whose `TMPDIR` is the person's shared folder, each run's own folder stands under `/private/tmp` as `owlery-suite-` and six characters.

**Choices the frame names nowhere, taken because no other party breaks on them** (`skills/implement/SKILL.md` *The frame is judged before it is built to*):

- The module gives `sharedTemporary(handed, platform, userTemp)`, `darwinUserTemp(run)` and `suiteFolder({ handed, shared, parent })`. `userTemp` and `run` stand in for `getconf`, so the cases of S6 are calls in a file of the layer `logic`, which may start no process (`docs/testing.md` *The layers*). `getconf` is asked only on macOS and only for a `TMPDIR` that is not `/tmp`.
- The launcher's sentence where the folder cannot be made reads `The launcher ran nothing and took no slot of the machine, since the run's folder was not made in <folder>: <the system's reason>.`, and a removal that fails writes `The launcher's folder of its run, <folder>, was not removed: <the system's reason>`. The cases in `apps/desktop/test/suite-folder.test.ts` and `apps/desktop/test/suite-folder-runs.test.ts` pin both (contract rule 14).
- The cases that start the launcher stand in a new file of the layer `process`, `apps/desktop/test/suite-folder-runs.test.ts`, and not in `apps/desktop/test/launcher-list.test.ts`, whose subject is the launcher's list of files. `docs/testing.md` *The layers* puts a case that only calls code and a case that starts a process in two files.
- The cases of S1 and S4 hand the launcher the person's shared folder as macOS names it, the folder `getconf DARWIN_USER_TEMP_DIR` prints, and `/tmp` on another platform. The case in a tree writes nothing into its temporary folder where that folder is the shared one, so a launcher that hands the shared folder on, as the code before this work did, leaves nothing there. The shared arm of the case of the launcher's ends in `apps/desktop/test/suite-environment.test.ts` hands `TMPDIR=/tmp`, and its stand-in for vitest writes no file into `/tmp` itself. A first run of these cases against the launcher at `f8dbdee3b` left a file in each of `/tmp` and the shared folder, and phase 1 removed them by their paths and then added both guards in `3a9d9af3b`.

**The places outside the policy root that state what the launcher hands vitest**, for the row of `frame/plan.md` *Alternatives considered* that leaves them to the build, read by the proofer. The search was `git grep -n -i "system's temporary folder" -- apps/desktop docs scripts`, run from the repository's top, beside the design's search. It is a sample: it finds no sentence that states the fact in other words (contract rule 12).

- Changed: the comment of `apps/desktop/test/run-app.ts` (*Scope* item 3); the opening comment of `apps/desktop/scripts/test-in-electron.mjs` and the comment above its making of the folder; the title of the case of the run's app folder in `apps/desktop/test/suite-environment.test.ts`, which said the folder stands "under the system's temporary folder", and which now runs both arms of H1 (S3); and the case of the run's app folder in `apps/desktop/test/suite-environment-reads.test.ts`, which asserted that `OWLERY_TEST_APP` stands under `os.tmpdir()`. Under H1's shared arm the app folder stands beside `tmp` and not under it, and that case failed in phase 1's first run of its files at `5d9f9e110`, the only failure of that run.
- Found holding: the cases of `apps/desktop/test/suite-turn.test.ts` that hand the launcher `TMPDIR` of a folder of their own and read the run's folder in it, which are H1's handed arm; and the sentences of `docs/testing.md` *Git in the tests* on the run's folder, which name no place for it. The search's other lines state other folders of the product, such as the folder a pasted image is written into, and none of the launcher's.

**The policy root.** Phase 1 wrote the two operations on `docs/testing.md` and the two on `docs/testing.ko.md` of `frame/design.md` `## Rule changes`, each `to` as the design states it. Each `add` stands as the last paragraph of its section's paragraph on the runs a role session's sandbox refuses, which names the scratch folder the new rule keeps. Judged against the row `docs/` of `skills/implement/SKILL.md` *Document layout*.

**The design's search** (`frame/plan.md` *Phases*, phase 1's *Verified by* cell) printed nothing at `3a9d9af3b`, run from the repository's top, and exited 1. The same search at `f8dbdee3b` printed three lines, so it can find what it looks for.

```
git grep -n -e 'owlery-suite-git-' -e "makes for the run in the system's temporary folder" -- . ':(exclude)agentory/threads/'
(no output, exit 1)
```

**Seen red.** The new and changed cases of the files that start the launcher were seen red against the launcher at `f8dbdee3b`, each of the six cases that reads the folder failing there:

```
agentic red --from f8dbdee3b --tests "node scripts/test-in-electron.mjs test/suite-folder-runs.test.ts test/suite-environment-reads.test.ts test/suite-environment.test.ts" --timeout 900 scripts/test-in-electron.mjs
agentic red: red (exit 1 with the paths as f8dbdee3b holds them, exit 0 at HEAD 3a9d9af3b; 0 of 1 paths did not stand at f8dbdee3b, and 0 files of HEAD's were taken out; 10.1s)
```

**Mutation claims.** The run of the module's units broke each of `apps/desktop/scripts/suite-folder.mjs#sharedTemporary`, `#darwinUserTemp` and `#suiteFolder` under the cases of `apps/desktop/test/suite-folder.test.ts`, in `apps/desktop`, with `TMPDIR` set to a folder of the crafter's scratch and `OWLERY_TEST_TURN=held`. The mark of a held turn keeps a run of `logic` files, which takes no slot, from waiting for a turn other worktrees' runs held: the first such batch timed out at its baseline after 300 s waiting for that turn. It also keeps each red mutant's run from writing a record of failures to the clone's shared git folder. The pairs are the batch's 19 `--replace` pairs in the crafter's scratch, `<scratch>/mutate-2.txt`, `<scratch>` being the crafter's scratch folder. Mutant 18, which took out `if (real === null) return false;`, survived. The case of a `TMPDIR` that is not the shared one in `apps/desktop/test/suite-folder.test.ts`, "is not read where `TMPDIR` names another folder", gained an assertion in `5d9f9e110`, and the same break run again was red on that case:

```
agentic mutate scripts/suite-folder.mjs --replace <19 pairs> --tests "node scripts/test-in-electron.mjs test/suite-folder.test.ts --bail 1" --out <scratch>/mutants-suite-folder-2
agentic mutate: 19 mutants, 18 red, 1 SURVIVED, 0 with no verdict (22.2s)
agentic mutate scripts/suite-folder.mjs --replace 'if (real === null) return false;' '' --tests "node scripts/test-in-electron.mjs test/suite-folder.test.ts --bail 1" --out <scratch>/mutants-suite-folder-3
red: the cases failed against the mutation (exit 1) (1.6s)
```

The seams the launcher's change touches were broken in `apps/desktop/scripts/test-in-electron.mjs#main` under the cases of `apps/desktop/test/suite-folder-runs.test.ts` and `apps/desktop/test/suite-environment.test.ts`: the variables the folder hands vitest taken out of vitest's environment, the removal once vitest has ended taken out, the judgment of the shared folder replaced by `false`, and the exit after a folder that was not made taken out. The case "is, where the launcher was handed the person's shared folder" failed on the first three, and the case "writes one sentence that says so and why" on the fourth. The removal before vitest starts was broken under `apps/desktop/test/suite-turn.test.ts`, whose case "leaves nothing where a waiting run is ended" failed. The two places `scripts/suite-reads.mjs` gains were each taken out under `apps/desktop/test/installed-electron.test.ts` and `apps/desktop/test/suite-folder-runs.test.ts`, which failed at `ownPath`'s refusal. Each run had `TMPDIR` set to a folder of the crafter's scratch, so the launcher that ran the cases took the handed arm:

```
agentic mutate scripts/test-in-electron.mjs --replace <4 pairs> --tests "node scripts/test-in-electron.mjs test/suite-folder-runs.test.ts test/suite-environment.test.ts --bail 1" --timeout 900 --out <scratch>/mutants-launcher
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (29.6s)
agentic mutate scripts/test-in-electron.mjs --replace "      run.remove();\n      process.off(signal, leave);" "      void run;\n      process.off(signal, leave);" --tests "node scripts/test-in-electron.mjs test/suite-turn.test.ts --bail 1 -t waiting" --timeout 900 --out <scratch>/mutants-leave
red: the cases failed against the mutation (exit 1) (858.3s)
agentic mutate ../../scripts/suite-reads.mjs --replace <2 pairs> --tests "node scripts/test-in-electron.mjs test/installed-electron.test.ts test/suite-folder-runs.test.ts --bail 1" --timeout 900 --out <scratch>/mutants-reads
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (42.1s)
```

**The suite's runs, in `apps/desktop`.** Each ran from a shell whose `TMPDIR` was the person's shared folder, so each run's own folder stood under `/private/tmp`: these are the runs on the real path of *Done when* 2, through the changed launcher with Electron and vitest and no stand-in. The set is the 14 files `node apps/desktop/scripts/tests-reading.mjs` printed for the launcher, its new module, the changed test files and `docs/testing.ko.md`, with `apps/desktop/test/repository-gate.test.ts` and `apps/desktop/test/tests-reading.test.ts`, which read `PATH_READERS`, `apps/desktop/test/run-app.test.ts` and `apps/desktop/test/built-app.test.ts`, which read `apps/desktop/test/run-app.ts`, and `apps/desktop/test/hooks.test.ts`, which S7 names. `gaps.md` holds the rest of the listing for the broad run.

```
pnpm run typecheck
(exit 0, at 3a9d9af3b)
node scripts/test-in-electron.mjs test/case-candidates-new.test.ts test/case-candidates.test.ts test/citations.test.ts test/file-sizes.test.ts test/installed-electron.test.ts test/launcher-list.test.ts test/launcher-words.test.ts test/stand-ins.test.ts test/suite-environment-reads.test.ts test/suite-environment.test.ts test/suite-folder-runs.test.ts test/suite-folder.test.ts test/suite-turn.test.ts test/test-failures.test.ts test/repository-gate.test.ts test/tests-reading.test.ts test/run-app.test.ts test/built-app.test.ts test/hooks.test.ts
 Test Files  19 passed (19)    (exit 0, at 3a9d9af3b)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-gh.test.ts
 Test Files  1 passed (1)    (exit 0, at 5d9f9e110, whose code `3a9d9af3b` keeps)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/suite-folder-runs.test.ts test/suite-environment.test.ts
 Test Files  2 passed (2)    (exit 0, at 3a9d9af3b)
TMPDIR=<scratch>/handed node scripts/test-in-electron.mjs test/suite-environment-reads.test.ts
 Tests  7 passed (7)    (exit 0, at 5d9f9e110 with the case's change uncommitted, which 578010538 committed)
```

The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
