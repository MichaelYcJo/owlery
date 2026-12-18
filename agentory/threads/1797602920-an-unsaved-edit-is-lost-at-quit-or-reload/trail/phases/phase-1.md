# Phase 1: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

## What this phase found

**The frame holds, with one gap filled below.** The frame was judged against the tree at `185fbb504` before the build. Each path of `frame/plan.md` *Technical context* stands, and the forms the frame names for a store of its own stand as it states them: `apps/desktop/src/daemon/line-comments.ts`, `apps/desktop/src/daemon/whole-file.ts#writeWholeFile`, `apps/desktop/src/daemon/repositories.ts#keptPath`, and the daemon's one table of handlers in `apps/desktop/src/daemon/daemon-handlers.ts`.

**Gap of the frame: the window's table of the daemon's answers.** `apps/desktop/src/renderer/renderer.ts` types its table as one handler for every kind of `ServerMessage`, so the three answers H2 adds fail the typecheck without an entry there. The frame gives `renderer.ts`'s entries to *Scope* item 3, which is phase 2's. This phase took entries that let each answer go, under a comment that says this window sends none of the requests. Phase 2's builder reads this and replaces them with the window's takes. The grounds are `docs/architecture.md` *Overall layout*, under which each kind of message reaches its handler through one table, and the typecheck the phase's *Verified by* cell runs.

**Choice from the `left to the build` row "What the daemon does at its start with a file of the store whose name is no work item's".** The store reads only the files named `<work item id>.json`, the id a whole number from 1. A file of any other name stays as it stands and is read as no work item's: the partial file of a write the daemon's end cut, a kept-aside file and a file a later build names otherwise among them. At its start the daemon lets go the edit of each `<work item id>.json` whose work item its store no longer lists, or lists archived, since a delete or an archive whose end was cut between its change of the store and its letting go leaves that file (U7). The row names no reader.

**Decisions settled while writing the code**, each judged against the document named:

- The hand-over is also refused where its `path`, `text` or `read` is no text, and where its path names no place inside the worktree. H2 lists the refusals of a work item the daemon does not keep or that is archived, of a text past the bound and of a failed write, and says nothing of a request of another shape. The path is read by `apps/desktop/src/daemon/diff-request.ts#pathNamed`, the read of a `readWorktreeFile`'s path, since H1 says the path is one a `readWorktreeFile` takes, so its refusal carries that read's sentence. Judged against `frame/design.md` H1 and H2.
- The store holds in memory the path of each edit a file keeps, and reads the text from the file when a client asks for it. Judged against `docs/architecture.md` *Memory design*: a feature holds nothing while nobody uses it.
- A store whose file of a work item cannot be read and cannot be moved aside keeps that work item's next edit in memory alone and never writes over or removes the file; a store whose folder cannot be read keeps every edit in memory alone. This follows `line-comments.ts`, which keeps its comments in memory alone where it cannot move its file. Judged against `docs/architecture.md` *State lives in three places*.
- The archive lets the edit go once the work item stands archived in the store, before its answer and the lists. An archive that fails before that keeps the edit. The delete lets it go in `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.dropWorkItems`, which a repository's removal calls too. Judged against `frame/design.md` U7.

**What phase 2 needs.** The lists carry `unsavedEdit` on every work item of `ready` and `inbox`, null where the daemon keeps none, and the look keeps none. The daemon sends every client the lists before the answer of a hand-over that changes the path and of a letting go that took an edit, and sends none for a hand-over that leaves the path as it was. The sentences of a refused hand-over that U12 shows are exported from `apps/desktop/src/daemon/daemon-unsaved-edits.ts`: `ARCHIVED_SAYS`, `NO_TEXT`, `NO_READ`, `tooLargeSays` and `notWrittenSays`. Each opens with "Owlery kept no copy of the unsaved edit".

**Each new case was shown able to fail by `agentic mutate`, since each holds a unit this phase adds.** The store's breaks, run under `test/unsaved-edits.test.ts`, were an edit with a field this build does not read, an empty path, a file name that is no work item's, a letting go that leaves the file, a read that gives nothing, a write over a file that was not moved aside, a kept-aside file not moved, a refused file not kept aside, a folder that cannot be read taken as the store's, and a text held in memory beside its file.

```
agentic mutate src/daemon/unsaved-edits.ts --replace ... (10 pairs) --tests "node scripts/test-in-electron.mjs test/unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-store
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (103.5s)
```

The subject's breaks, run under `test/daemon-unsaved-edits.test.ts`, were the lists sent at every hand-over and at none, the lists sent at every letting go and at none, no refusal of an archived work item, the bound taken as reached at its value, no letting go at the start of an archived work item's edit and of an unlisted one's, no refusal of a read that is no text, a path not read, and a read that gives no edit.

```
agentic mutate src/daemon/daemon-unsaved-edits.ts --replace ... (11 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-subject
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (409.4s)
```

**Each seam the change wires in was broken under `test/daemon-unsaved-edits.test.ts`, and each break was red.** The seams were the lists' path and the delete's letting go at `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.workItemOf` and `#WorkItemsSubject.dropWorkItems`, the archive's letting go at `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.archiveWorkItem`, the three arrows of `apps/desktop/src/daemon/daemon-wiring-work-items.ts#wireWorkItems` that reach the subject, and the three entries of `apps/desktop/src/daemon/daemon-handlers.ts#handlerTable`. The entries of `apps/desktop/src/renderer/renderer.ts` let each answer go and hold no behaviour to break.

```
agentic mutate src/daemon/daemon-work-items.ts --replace "unsavedEdit: this.unsavedEdits.pathOf(item.id)," "unsavedEdit: null," --replace "    this.unsavedEdits.letGo(ids);" "" --tests "node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-work-items
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (106.8s)
```

```
agentic mutate src/daemon/daemon-archive.ts --replace "        this.letGoUnsavedEdit(id);" "" --tests "node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-archive
red: the cases failed against the mutation (exit 1) (203.8s)
```

```
agentic mutate src/daemon/daemon-wiring-work-items.ts --replace ... (3 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-wiring
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (249.0s)
```

```
agentic mutate src/daemon/daemon-handlers.ts --replace ... (3 pairs) --tests "node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts --bail 1" --out <scratch>/mutants-handlers
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (127.1s)
```

`<scratch>` is the crafter's scratch folder of this phase.

**The changed cases of `apps/desktop/test/daemon-creation-panes.test.ts` and `apps/desktop/test/daemon-inbox.test.ts` were seen red** against the code that carries the new field, in the run of the files that read the change at `596df41aa`, before their expectations named the field:

```
node scripts/test-in-electron.mjs <the 136 files of the listing that are no built-app file>
      Tests  3 failed | 1545 passed (1548)
```

**The suite commands of the phase**, each in `apps/desktop`: `node scripts/test-in-electron.mjs test/unsaved-edits.test.ts test/daemon-unsaved-edits.test.ts` through the two files' own runs; `node scripts/test-in-electron.mjs` over the 136 files that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths and that are no built-app file, with `test/daemon-creation-panes.test.ts` and `test/daemon-inbox.test.ts` run again after their repair; `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts`; `OWLERY_BACKGROUND=1 pnpm run test:app` for the 60 built-app files the listing printed, since the phase changed what the built app is built from; and `pnpm run typecheck`. The last lines of the runs at `cf7aba16a` that the hand-back reports:

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts
      Tests  5 passed (5)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  397 passed | 13 skipped (410)
```

The skipped cases of the built-app batch are those of `test/role-session.test.ts`, `test/screenshots.test.ts`, `test/pane-session.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/korean-input.test.ts` and `test/korean-file-edit.test.ts`, each skipped by its own condition, as `test/role-session.test.ts` skips without the variables that ask for a role session of the person's own agent. The repository declares no `Fast checks` key, so no such run was taken.
