# Phase 1: 1797573815-the-marker-is-still-written-as-iadd

## What this phase found

**The frame holds at HEAD.** The writers of G1, the readers' lists of G2, the plan and the setup of G5 and G6, the dialog of G7 and the list of work items of G8 stand in the tree as `frame/design.md` *Grounding* reads them at `d0c815568`. The plan holds no correction row. `apps/desktop/src/daemon/records-place.ts` holds 792 lines after this phase, under the guide of 800 that G11 names.

**Where the value of H2 stands, taken from the `left to the build` row of the value of H2.** `FIRST_AICD_ROOT_VERSION`, `"0.10.2"`, stands in `apps/desktop/src/daemon/records-place.ts` beside `checkTakesRoot(version, line)`. That function says whether the check of a version takes a root's first line: the IADD line at every version, spelt there as its own literal and apart from `MARKER`, and each line of `ROOT_MARKERS` from 0.10.2 on. The grounds: the reader of a root's first line, `opensWithMarker`, and the ordering of versions, `olderVersion`, stand in that file, and the other first releases each stand beside the reader of their own subject (`frame/design.md` *Scope* item 4). The field of H3 is `readsRoot`, as H3 names it. Phase 2 states the release by its number, which is what this value holds.

**How the plan decides the move.** A plan reads the pin of Owlery's workflow wherever it plans a root and the commit holds that workflow, and no longer only where the plan writes no other file. The plan then moves the workflow where the pin is older than the app's version and either the plan writes no file of the setup, as before, or the plan creates the root and `checkTakesRoot(pin, MARKER)` is false (H5). `readsRoot` is `checkTakesRoot(pin, line)`, where `line` is the committed first line of a kept root's `README.md`, or `MARKER` for a root the plan creates (H3). A plan that creates the root keeps the setup's subject. These follow H3 and H5 as written.

**How the dialog draws a setup that moves the workflow, taken from the `left to the build` row of how the plan and the dialog are built inside their files.** `recordsDialog` of `apps/desktop/src/renderer/view/records.ts` draws a plan with a move as the move of the check only where the plan writes no file but the workflow. A plan with a move that also writes a file of the setup goes through the setup's branch, which then adds the move's sentence, the work items the readers refuse or did not read, and the workflow's sentence that the commit writes it over the committed file (G7, S3). The move's sentence and the list of work items moved into two functions of the same file, `moveSays` and `unreadSays`, which both branches call. A plan of a daemon of an earlier build carries no move beside a file of the setup, so it is drawn as before.

**The words of H4's sentence, taken from the `left to the build` row of the dialog's words.** Where `readsRoot` is false, the dialog says, right after the sentence that names both releases and before the sentences of the list, the prefix and the AICD spellings:

```
The check of Owlery <from> does not take `# What AICD keeps in agentory/` as the first line of a records root, so until the move it reads `Policy root` and `Small change` of `agentory/config.json` as unset, and it still judges each work item's records under `agentory/`.
```

The grounds for its place: H4 puts it after the sentence that names the two releases and beside the sentences of the other keys. The screenshot run's view `check-move` waits for the move's text to end with the sentence of the AICD spellings (`apps/desktop/test/screenshots-views.ts`), and a sentence placed before it leaves that wait as it stands. Phase 2's `## Rule changes` operation on `docs/architecture.md` *Records are committed to the repository* states what this sentence says.

**Cases the frame did not name, changed because the line written changed.** `apps/desktop/test/chain-command.test.ts` asserted that the chain command's `migrate` writes the IADD line into the moved root's `README.md`. The chain command calls the move from the earlier form, so that case now reads the AICD line, as S2 states. The case of `apps/desktop/test/records-place.test.ts` that kept a committed root under the AICD line and read the IADD line in a new plan now keeps a root under the IADD line and reads the AICD line in a new plan, so a kept root under the line no longer written is still held. The case of `apps/desktop/test/records-place-workflow.test.ts` titled "offers no move where the plan writes a file of the setup" now names what it holds, a plan that keeps the root and writes its `config.json`, since a plan that creates the root now moves the workflow. Its assertions are unchanged. `scripts/suite-reads.mjs` names `apps/desktop/test/daemon-repositories-records-place.test.ts` among the readers of `pr-check`, since S1's case there runs this tree's check through `pr-check-cases.ts#runsTheCheck`.

**Each new and changed case, seen red.** The cases that hold a unit this phase adds were seen red by `agentic mutate`, one batch for each file. `<root>` is the repository's top and `<scratch>` the phase's scratch folder. The batch over the dialog broke the root's sentence, its place, the branch a setup with a move takes, the setup's move, its workflow's sentence and its list, and the moved calls of `moveSays` and `unreadSays` and their arms, against `apps/desktop/test/view-records.test.ts`:

```
agentic mutate apps/desktop/src/renderer/view/records.ts --replace 'const root = move.readsRoot === false ?' 'const root = move.readsRoot !== true ?' --replace '${move.to}.${root}${list}' '${move.to}.${list}' --replace 'if (move !== null && !plan.files.some((file) => file.text !== null && file.path !== workflow)) {' 'if (move !== null) {' --replace 'move: move === null ? "" : moveSays(workflow ?? "", move, held),' 'move: "",' --replace 'move !== null && file.path === workflow ? overWritten(file.path) : ""' '""' --replace 'unread: move === null ? null : unreadSays(plan),' 'unread: null,' --replace 'move: moveSays(workflow ?? "", move, held),' 'move: "",' --replace 'unread: unreadSays(plan),' 'unread: null,' --replace 'if (named.length === 0) return' 'if (named.length !== 0) return' --replace 'const list = move.readsList === false &&' 'const list = move.readsList === true &&' --tests "node scripts/test-in-electron.mjs test/view-records.test.ts" --cwd apps/desktop --timeout 900 --out <scratch>/mutants-view
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (12.3s)
```

The batch over the plan broke each arm of `checkTakesRoot`, the value of H2, each arm of the move's condition, the line `readsRoot` reads, the setup's subject, and the condition under which the pin is read, which is the seam the change widened, against `apps/desktop/test/records-place-workflow.test.ts` and `apps/desktop/test/records-place-workflow-text.test.ts`. The case "tells whether the check of a version takes a root's first line", the cases of S3, S4 and S5, S6 and S11, and the case "offers no move where the plan keeps the root and writes its config.json" each went red under one of these mutants:

```
agentic mutate apps/desktop/src/daemon/records-place.ts --replace 'return line === EVERY_CHECK_TAKES || (ROOT_MARKERS.includes(line) && !olderVersion(version, FIRST_AICD_ROOT_VERSION));' 'return ROOT_MARKERS.includes(line) && !olderVersion(version, FIRST_AICD_ROOT_VERSION);' --replace 'return line === EVERY_CHECK_TAKES || (ROOT_MARKERS.includes(line) && !olderVersion(version, FIRST_AICD_ROOT_VERSION));' 'return line === EVERY_CHECK_TAKES || ROOT_MARKERS.includes(line);' --replace 'return line === EVERY_CHECK_TAKES || (ROOT_MARKERS.includes(line) && !olderVersion(version, FIRST_AICD_ROOT_VERSION));' 'return line === EVERY_CHECK_TAKES || !olderVersion(version, FIRST_AICD_ROOT_VERSION);' --replace 'export const FIRST_AICD_ROOT_VERSION = "0.10.2";' 'export const FIRST_AICD_ROOT_VERSION = "0.10.1";' --replace '(kept === null ? !checkTakesRoot(pinned, MARKER) : files.every((file) => file.text === null))' 'files.every((file) => file.text === null)' --replace '(kept === null ? !checkTakesRoot(pinned, MARKER) : files.every((file) => file.text === null))' '(kept === null ? true : files.every((file) => file.text === null))' --replace '(kept === null ? !checkTakesRoot(pinned, MARKER) : files.every((file) => file.text === null))' '(kept === null ? !checkTakesRoot(pinned, MARKER) : true)' --replace 'const line = (kept === null ? null : firstLine(readme)) ?? MARKER;' 'const line = MARKER;' --replace 'subject: move === null || kept === null ? SUBJECT' 'subject: move === null ? SUBJECT' --replace 'const pinned = root !== null && check === WORKFLOW ? pinnedVersion' 'const pinned = root !== null && check === WORKFLOW && files.every((file) => file.text === null) ? pinnedVersion' --tests "node scripts/test-in-electron.mjs test/records-place-workflow.test.ts test/records-place-workflow-text.test.ts" --cwd apps/desktop --timeout 1200 --out <scratch>/mutants-place
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (2286.5s)
```

The line Owlery writes, put back to the IADD line, turned red the cases that read the AICD line in a new plan (S1), in the move from the earlier form (S2) and in the chain command's `migrate`:

```
agentic mutate apps/desktop/src/shared/protocol-repository.ts --replace 'export const MARKER = "# What AICD keeps in agentory/";' 'export const MARKER = "# What IADD keeps in agentory/";' --tests "node scripts/test-in-electron.mjs test/records-place.test.ts test/records-migration.test.ts test/chain-command.test.ts" --cwd apps/desktop --timeout 0 --out <scratch>/mutants-marker
red: the cases failed against the mutation (exit 1) (100.3s)
```

S8's case, which holds this repository's own `agentory/README.md` to the IADD line, was seen red with that file's first line moved to the AICD line:

```
agentic mutate agentory/README.md --replace '# What IADD keeps in agentory/' '# What AICD keeps in agentory/' --tests "node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts" --cwd apps/desktop --timeout 0 --out <scratch>/mutants-readme
red: the cases failed against the mutation (exit 1) (2.0s)
```

The daemon's case of S1 and S3, and the built app's cases of the dialog, were seen red against the code before the change, the three source files written as `a0fd5a66f` holds them. Under that code the daemon's plan carried no move, the built app's setup wrote the IADD line, the move's text held no sentence of the root's line, and the window never showed the plan of a setup that moves the workflow:

```
agentic red --from a0fd5a66f --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-dialog.test.ts test/daemon-repositories-records-place.test.ts'" --timeout 0 apps/desktop/src/daemon/records-place.ts apps/desktop/src/shared/protocol-repository.ts apps/desktop/src/renderer/view/records.ts
agentic red: red (exit 1 with the paths as a0fd5a66f holds them, exit 0 at HEAD ca3f312ea; 0 of 3 paths did not stand at a0fd5a66f, and 0 files of HEAD's were taken out; 72.9s)
```

**The runs of the *Verified by* cell, in `apps/desktop` unless named.** `node apps/desktop/scripts/tests-reading.mjs` over the commit's twelve paths, run from the top, printed 566 files, every test file of the suite, since `apps/desktop/src/shared/protocol-repository.ts` is reached from every layer. Its 506 files of the layers `logic`, `process`, `daemon` and `pty` ran as `xargs node scripts/test-in-electron.mjs < <scratch>/unit-files.txt`, and its 60 built-app files as `OWLERY_BACKGROUND=1 pnpm run test:app`. The first run failed in one file, `test/daemon-work-items-archive-panes.test.ts`, whose case of a pane's output read no text the pane printed before the archive. That file ran again alone at HEAD and passed, so it failed in one run of two, and this phase did not chase it:

```
xargs node scripts/test-in-electron.mjs < <scratch>/unit-files.txt
 Test Files  1 failed | 503 passed | 2 skipped (506)
node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts
 Test Files  1 passed (1)
```

The files of the layers `process` and `daemon` whose cases this phase added or changed each ran once slowed, as `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`, and each exited 0: `records-place-workflow.test.ts`, `records-place.test.ts`, `records-migration.test.ts`, `chain-command.test.ts` and `daemon-repositories-records-place.test.ts`. `pnpm run typecheck` exited 0. No `Fast checks` key stands in `agentory/config.json`, so no such run was made.

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  53 passed | 7 skipped (60)
```

The screenshot run, `pnpm --filter @owlery/desktop run screenshots` from the top with `OWLERY_SCREENSHOT_DIR` naming a scratch folder, exited 0. Of its views, `check-move` changed: the scene's root opens with `MARKER`, now the AICD line, under a workflow pinned at 0.0.4, so the dialog says H4's sentence after both versions. The phase commits that view's two shots under `screenshots/`. The view `records` of the same dialog draws a repository that holds every part, which this phase does not change, and no view of the run draws the setup that moves the workflow, as `gaps.md` *Not done* says.

```
pnpm --filter @owlery/desktop run screenshots
 Test Files  1 passed (1)
```
