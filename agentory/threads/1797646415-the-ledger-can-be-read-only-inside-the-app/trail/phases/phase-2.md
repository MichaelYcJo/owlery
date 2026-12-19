# Phase 2: 1797646415-the-ledger-can-be-read-only-inside-the-app

## What this phase found

**The frame holds, as its correction row corrects it.** The frame was read at `86a6172f8`, with the correction row of `frame/plan.md` *Judgments of the run* on A12 read first. Each path of *Technical context* and of `frame/design.md` G7, G10 and G11 stood as stated, and phase 1's answer stood as `trail/phases/phase-1.md` *For phase 2* gives it. The pass-through handler of `ledgerExport` that phase 1 put in `apps/desktop/src/renderer/renderer.ts` is replaced by the wiring of the press.

**Choice from a `left to the build` row: a further place that states the repository's menu by its list.** G10 names `apps/desktop/test/view-menus.test.ts` and `apps/desktop/test/work-item-menu.test.ts`. A third place stands in `apps/desktop/test/view-menus.test.ts`: the case titled "gives every entry of a work item's menu, of a repository's menu and of a pane's tab's menu, …" holds the count of each menu's entries, and the repository's count moved from 9 to 10. Its run found it, and the build changed it. The search `git grep -n "Hide from sidebar\|Show archived work items\|repositoryMenu(" -- apps docs`, run after the change, finds no other place outside `apps/desktop/src/renderer/view/menus.ts`; `apps/desktop/src/renderer/menus.ts` opens the menu and states no list, and `apps/desktop/test/menu-dialogs.test.ts` presses single entries. This is a sample of the spellings the search reads. Reader: the round's proofer.

**Choice from a `left to the build` row: the words of the window's sentences.** The entry's description, "Put the cost of each stage and the findings of each round of this repository's work items on the clipboard, as one Markdown document. Nothing is sent anywhere else.", says what is put out and what is not, as `docs/design.md` *The voice of the window's words* asks of what will and will not be lost. The status line's sentences stand in `apps/desktop/src/renderer/view/ledger-export.ts`: "The ledger of <name> is on the clipboard as Markdown, with <n> work item(s).", the daemon's refusal followed by "The clipboard holds what it held before.", and, for a daemon that does not know the request, a sentence of the window's own that names "Restart Daemon…" in the form of `apps/desktop/src/renderer/view/connection.ts#UNKNOWN_REQUEST_SAYS`, followed by the same sentence. Reader: the round's proofer, against `docs/design.md` *The voice of the window's words*.

**Gap filled: what the status line says while the daemon reads.** The frame names the sentence of a copy and of a refusal (A10, A13), and none for the time between the press and the answer, which grows with the count of work items whose records are read. The press has the status line say "Reading the ledger of <name>." until the answer replaces it, as a press of a work item's "Archive" has it say what it reads (`apps/desktop/src/renderer/removal.ts#archive`). Grounds: `docs/design.md` *The voice of the window's words*, that the window says what will happen. Reader: the round's proofer.

**Gap filled: whose ledger the sentence names.** The sentence names the repository by the name the press read, which the press keeps with its request, so a second press on another repository before the first answer leaves each sentence its own repository. Grounds: A10 and A14, which give each request its own answer.

**Decision: where a refusal of the press is taken.** `apps/desktop/src/renderer/renderer.ts`'s handler of `error` hands a refusal to `apps/desktop/src/renderer/ledger-export.ts#takeLedgerExportRefusal` before the window's last place, the status line's plain sentence, so the refusal of a press carries the sentence that the clipboard was not written, and a refusal of any other request is taken where it was. The handler of `ledgerExport` lets go an answer to no press of this window. Grounds: `frame/design.md` A11 and A13, and *Scope* item 5, which gives `renderer.ts` the wiring alone. `renderer.ts` grew from 911 to 914 lines, past the guide of `scripts/file-sizes.mjs`, by that wiring. Reader: the round's proofer, as `docs/architecture.md` *Overall layout* states.

**Decision: the built-app case stands in a file of its own.** `apps/desktop/test/ledger-copy.test.ts` starts the built app once for its two cases, on two repositories made with git and stored before the start, the first with one work item whose branch holds the committed records of a chain that cleared it after round 1's finding was fixed, and on a ledger that holds that work item's stages, written before the start (G11). The menus' shared start, `apps/desktop/test/menus-app.ts#startApp`, makes its work items through the form after the start and writes no ledger before it, so the case cannot stand there. The first case reads that the clipboard is empty, presses the entry on the repository the ledger names nothing of, and reads the daemon's refusal in the status line and the clipboard still empty (A8's refusal, A11, A13). The second presses the entry on the other repository and reads the document on the clipboard: its title, one section headed by the branch with the line of where its records were read, the finding of round 1, the word `converted`, and none of the repository's folder, the account's name, the session's id, the path the launch was given and the work item's title; and the status line's sentence (A1, A10, A11). Grounds: `frame/design.md` *Scope* item 5 and the phase's *Verified by* cell, and `docs/testing.md` *The layers*.

**Comments and documents that state the requests a client has for the ledger.** Phase 1's search found no comment that lists them. `docs/architecture.md` *State lives in three places*, the rule that opens "The daemon keeps the cost ledger in its run folder", says "A client asks for one work item's ledger over the protocol", which stays true beside the export and says of no request that it is the only one; the rule this phase adds states the export, and so does its Korean edition.

**The documents.** Each operation of `frame/design.md` `## Rule changes` is written: the rule added to `docs/architecture.md` *State lives in three places* and to `docs/architecture.ko.md` *상태는 세 곳에 둡니다*, after the rule on the inspection sheet, with its check line; and the sentence changed in `docs/roadmap.md` *Open decisions* and in `docs/roadmap.ko.md` *결정을 남겨 둔 것*. Each `to:` text stands verbatim in its file, and no `from:` text stands, as a read of the four files against the frame showed.

**Cases.** Each new unit was shown able to fail with `agentic mutate`, since none stood before the phase. Run at `<root>/apps/desktop`. `<scratch>` is the crafter's scratch directory of this phase.

The sentences of `apps/desktop/src/renderer/view/ledger-export.ts`, four breaks: the plural of one work item, the window's sentence for a request the daemon does not know, the sentence that the clipboard holds what it held, and the sentence while the daemon reads.

```
agentic mutate src/renderer/view/ledger-export.ts --timeout 0 --replace … (4 pairs) --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-ledger-export.test.ts --bail=1'" --out <scratch>/mutants-view
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.4s)
```

The entry of `apps/desktop/src/renderer/view/menus.ts#repositoryMenu`, three breaks: its label, a rule above it, and its press's action.

```
agentic mutate src/renderer/view/menus.ts --timeout 0 --replace … (3 pairs) --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-menus.test.ts --bail=1'" --out <scratch>/mutants-menus
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.8s)
```

The press of `apps/desktop/src/renderer/ledger-export.ts`, four breaks: the answer to a press let go, the refusal said without the window's sentence, the count of work items, and a document cut on the clipboard.

```
agentic mutate src/renderer/ledger-export.ts --timeout 0 --replace … (4 pairs) --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/ledger-copy.test.ts --bail=1'" --out <scratch>/mutants-press
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (141.0s)
```

The seams the press touches: `apps/desktop/src/renderer/menus.ts#pressMenu`'s case `ledger`, which was made to send nothing, and the two lines of `apps/desktop/src/renderer/renderer.ts`, the refusal's hand-over and the handler of the answer, each taken out.

```
agentic mutate src/renderer/menus.ts --timeout 0 --replace 'if (repository) copyLedger(repository.id, repository.name);' 'if (!repository) copyLedger(repository.id, repository.name);' --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/ledger-copy.test.ts --bail=1'" --out <scratch>/mutants-menus-seam
red: the cases failed against the mutation (exit 1) (42.8s)
```

```
agentic mutate src/renderer/renderer.ts --timeout 0 --replace 'if (takeLedgerExportRefusal(message)) return;' 'if (false) return;' --replace 'ledgerExport: takeLedgerExport,' 'ledgerExport() {},' --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/ledger-copy.test.ts --bail=1'" --out <scratch>/mutants-renderer
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (89.5s)
```

**Runs.** Each ran in `<root>/apps/desktop` but the listing, which ran at `<root>`. The code and the cases ran at `6e62de1f7`, whose source and cases `89a96d7f1` leaves as they are. The phase's set is the test files the listing printed for the paths the phase changed since `86a6172f8`: 71 files, of which the 62 of the layer `app` run under `test:app` and the other 9 under one command. The plan names no tree-wide test file, and `docs/testing.md` names none.

```
node apps/desktop/scripts/tests-reading.mjs <the 13 paths the phase changed outside agentory/>
(71 paths, exit 0)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 9 files of the layers logic and process>
 Test Files  9 passed (9)
      Tests  115 passed (115)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/ledger-copy.test.ts
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

```
OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/ledger-copy.test.ts
 Test Files  1 passed (1)
      Tests  2 passed (2)
```

```
pnpm run typecheck
(exit 0)
```

```
node scripts/documents-check.mjs   (at <root>)
The documents' leg passed: 8 documents, each with its Korean twin.
```

```
pnpm --filter @owlery/desktop run screenshots
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

The screenshot run wrote no file into the tree, and the phase commits no shot (`frame/plan.md` *Alternatives considered* row 9).

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  4 failed | 51 passed | 7 skipped (62)
      Tests  3 failed | 418 passed | 13 skipped (434)
```

Each of the four files failed at the same place: `apps/desktop/test/built-app.ts#BuiltApp.stop`, or the case's own stop, answered with a process still there when its wait ended, in `test/dialog-foot.test.ts`, `test/machine-dialog.test.ts`, `test/korean-input.test.ts` and `test/role-bundle-app.test.ts`. None of the four reads the ledger, the repository's menu or the status line's sentences of this phase. The four ran again at HEAD, and then at `86a6172f8`, the phase's start, with the source of `apps/desktop/src` and the two changed menu cases put back through a scratch index as `skills/agent-contract` rule 22 gives it, and HEAD put back after:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts test/machine-dialog.test.ts test/korean-input.test.ts test/role-bundle-app.test.ts
at HEAD:        Test Files  3 failed | 1 passed (4)   (dialog-foot, machine-dialog and role-bundle-app failed at the stop)
at 86a6172f8:   Test Files  3 failed | 1 passed (4)   (dialog-foot, machine-dialog and korean-input failed at the stop)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-app.test.ts
 Test Files  1 passed (1)
      Tests  6 passed (6)
```

So `test/dialog-foot.test.ts`, `test/machine-dialog.test.ts` and `test/korean-input.test.ts` are failing on base too, and `test/role-bundle-app.test.ts` failed in two runs beside other files of the layer and passed alone at HEAD and beside them at the base. Each failure is a process that outlived the stop's wait, while other sessions' runs of the suite held the machine. The status check before the first restore listed this phase's two records, which were not yet committed and stand outside the restored paths, and the check after the last restore listed the same two lines alone.

`agentory/config.json` holds no `Fast checks` key, so no such command ran.
