# Phase 1: 1797646415-the-ledger-can-be-read-only-inside-the-app

## What this phase found

**The frame holds, with one gap and one departure.** The frame was read at `b1037f424` with no correction row in `frame/plan.md` *Judgments of the run*. Each path of *Technical context* and of `frame/design.md` *Grounding* G1 to G6 stood as stated.

**Gap: the window's table of handlers.** H2 adds the answer `ledgerExport` to the daemon's messages in `apps/desktop/src/shared/protocol.ts`. `apps/desktop/src/renderer/renderer.ts` types its table of handlers over every kind the daemon sends, so phase 1's typecheck fails without an entry there, and the frame gives the renderer's wiring to phase 2 alone (*Scope* item 5). The build added one entry that lets the answer go, with a comment that says no part of this build's window asks for the document. Phase 2's builder replaces that entry with the wiring of the press. Grounds: the typecheck of phase 1's *Verified by* cell, and *Scope* item 5, which keeps every other part of the renderer's wiring for phase 2. Readers: phase 2's builder and the round's proofer.

**Departure: what the close stops inside one work item's read.** A12 says the export starts no further git once the daemon closes. The export checks the close before each work item's section, and between the read of a work item's head and the read of its records. The read of the records itself, `apps/desktop/src/daemon/inspection-sheet-records.ts#backRecords`, runs its git calls one after another with no check between them, so a records read under way at the close runs to its end, and the close waits for it. The build kept `backRecords` as it stands, since the window's sheet and the pull request's body read through it too, and a stop inside it is a change of a reader the frame does not name. `apps/desktop/src/daemon/daemon-diffs.ts` waits for its reads the same way. Readers: the round's proofer, and the orchestrator, who decides whether the frame's A12 takes this bound.

**Choice from a `left to the build` row: how the export shares the body's writer.** The build split `apps/desktop/src/daemon/github.ts#backSection` by a call. `backBlocks` writes the blocks under the section's heading, and `backSection` puts the marker lines and the heading around them. `backBlocks` writes no head block where the back holds no head sentence, which no composition of `composeBack` gives, so the body's text is unchanged; the export uses it for a section whose records were not read. The file grew from 800 to 805 lines, past the guide of `scripts/file-sizes.mjs`. It still holds one subject, the calls of `gh` and the body Owlery writes into a pull request, and the round's proofer judges it as `docs/architecture.md` *Overall layout* states. `apps/desktop/src/renderer/renderer.ts` grew from 909 to 911 lines by the gap above.

**Choice from a `left to the build` row: the words of the sentences.** The document's paragraph, the line that names where a section's records were read, the four sentences of `apps/desktop/src/daemon/ledger-export.ts#NOT_READ` and the daemon's two refusals are the build's. The refusals name the cause in the voice of the window's other refusals, since phase 2 shows them in the status line. Reader: the round's proofer, against `docs/design.md` *The voice of the window's words*.

**Decision: a section whose records were not read holds no round's part.** `composeBack` gives a round's part for each round an entry names, with the sentence that no record of the round is committed. A5 asks for the sentence of why the records were not read, then the table and the sums. So such a section holds no head and no round's part, and the round's stages stand in the table at the same place the body stands them, between the stages before the rounds and those after them. Grounds: `frame/design.md` A5 and H1.

**Decision: an export reads no inspection.** `backRecords` is given no inspection, as `apps/desktop/src/daemon/pull-request-send.ts` gives it none for the body, since the body's section and the export write no commit that lapsed an inspection. The read starts no read of the workflow or the routing for it. Grounds: `frame/design.md` A2 and H1.

**Comments that list the requests a client has for the ledger.** The search `git grep -n -i "ledger" -- apps/desktop/src`, its lines that name a client, a request, the window or a word of exclusion read, found no comment that states the requests as a list or says that one request is the only one. The comment of the new request in `apps/desktop/src/shared/protocol.ts` and the close's docstring in `apps/desktop/src/daemon/daemon.ts` name the export. This is a sample of the spellings the search reads.

**For phase 2.** The daemon answers `exportLedger` with `ledgerExport`, whose `workItems` counts the sections. A refusal is an `error` whose sentence is written for the person: "Owlery keeps no repository under the id N, so it has no ledger to copy." and "The ledger holds no stage of this repository yet, so there is nothing to copy." A daemon of an earlier build answers with an `error` whose `unknown` is true (`apps/desktop/src/daemon/daemon-handlers.ts#dispatch`).

**Cases.** Each new unit was shown able to fail with `agentic mutate`, since the units did not stand before the phase. Run at `<root>/apps/desktop`.

The mutation claim of `apps/desktop/src/daemon/ledger-export.ts`, eleven breaks: the listed check of `ledgerSections`, the newest branch of the heading, the heading of a work item with no branch, the head and the round's parts of a section not read, the commit's seven characters, the count of the ledger's lines not read in a section, a section's findings given way, the count above the first section, the document's last line break and the count of sections.

```
agentic mutate src/daemon/ledger-export.ts --replace … (11 pairs) --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/ledger-export.test.ts --bail=1'" --out <scratch>/mutants-ledger-export-a
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (36.2s)
```

The seam of `apps/desktop/src/daemon/github.ts` the split touches was broken four ways: `#backBlocks`'s head left in where it holds none, `#backSection`'s `held` not passed on, `#backSection`'s closing marker left out, and `#backBlocks`'s lines not read left out. The cases of `test/ledger-export.test.ts` titled "opens with the title and one paragraph" and of `test/pull-request-sections.test.ts` titled "lets the back's findings give way" and "writes the head's sentences" fail on them.

```
agentic mutate src/daemon/github.ts --replace … (4 pairs) --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/ledger-export.test.ts test/pull-request-sections.test.ts --bail=1'" --out <scratch>/mutants-github
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (17.8s)
```

The mutation claim of `apps/desktop/src/daemon/daemon-ledger-export.ts`, four breaks: the send after the close, the section of a listed number's entry from before its creation, the sentence of a work item with no directory, and the directory from the repository's top.

```
agentic mutate src/daemon/daemon-ledger-export.ts --timeout 0 --replace … (6 pairs) --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-ledger-export.test.ts --bail=1'" --out <scratch>/mutants-daemon-export
agentic mutate: 6 mutants, 4 red, 2 SURVIVED, 0 with no verdict (54.4s)
```

The two that survived there were the two checks of the close, `LedgerExportSubject#document`'s before each section and `sectionRecords`'s before a records read. The close's cases noted git through the held stand-in, which leaves the path when the hold is let go, so they noted no call made after the close. The build changed the cases of `test/daemon-ledger-export.test.ts` titled "waits for the read of a work item's head under way" and "waits for the read of a work item's records under way" to note every call through `test/daemon-run.ts#watchedGit`, which stays on the path, and the two breaks are then red:

```
agentic mutate src/daemon/daemon-ledger-export.ts --timeout 0 --replace … (2 pairs) --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-ledger-export.test.ts --bail=1'" --out <scratch>/mutants-daemon-export-2
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (48.6s)
```

The seam of `apps/desktop/src/daemon/daemon.ts#Daemon.close`, the wait for the exports under way, was broken by taking it out of the close's wait. The case titled "waits for the read of a work item's head under way" fails on it.

```
agentic mutate src/daemon/daemon.ts --timeout 0 --replace 'merging, diffsRead, ledgersExported, commentsSent,' 'merging, diffsRead, commentsSent,' --tests "sh -c 'OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-ledger-export.test.ts --bail=1'" --out <scratch>/mutants-daemon-close
red: the cases failed against the mutation (exit 1) (15.0s)
```

`<scratch>` is the crafter's scratch directory of this phase. The table's entry in `apps/desktop/src/daemon/daemon-handlers.ts#handlerTable`, the part's field in `apps/desktop/src/daemon/daemon-parts.ts` and the subject's place in `apps/desktop/src/daemon/daemon-wiring-clients.ts` are each held by the typecheck, since the table's type names every kind a client sends.

**Runs.** Each ran at `763bc36b5`, in `<root>/apps/desktop` but the listing, which ran at `<root>`. The phase's set is the test files the listing printed for the paths the phase changed since `b1037f424`, both new files among them: 239 files, of which the 61 of the layer `app` run under `test:app` and the other 178 under one command. The plan names no tree-wide test file, and `docs/testing.md` names none.

```
node apps/desktop/scripts/tests-reading.mjs <the 13 paths of git diff --name-only b1037f424 HEAD>
(239 paths, exit 0)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 178 files of the layers logic, process, daemon and pty>
 Test Files  178 passed (178)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-ledger-export.test.ts
 Test Files  1 passed (1)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
 Test Files  54 passed | 7 skipped (61)
```

```
pnpm run typecheck
(exit 0)
```

The run on the real path of the issue's second, third and fourth *Done when* items, as far as this phase delivers them, is the case of `test/daemon-ledger-export.test.ts` titled "answers an `exportLedger` with one section for each work item the ledger names", in the 178 files above and in the slowed run: a daemon on a repository made with git, whose branches hold committed round records and whose run folder's ledger holds the entries, a converted and a charged cost among them, with no stand-in for git. The repository declares no `Fast checks` key in `agentory/config.json`, so no such run was taken.
