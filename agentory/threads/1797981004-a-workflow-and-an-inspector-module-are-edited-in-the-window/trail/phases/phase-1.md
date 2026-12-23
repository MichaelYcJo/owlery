# Phase 1: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

## What this phase found

**The loaders read a draft in the place of the committed file, on one condition the frame does not state.** A probe called `apps/desktop/src/daemon/workflow-repository.ts#repositoryWorkflowOf` with what a commit holds and the draft laid over the file's entry, and compared its answer with the reading of a commit of the same text. The answers were the same but for a draft that names a definition of the workflow's folder that the committed file does not name. `heldWithFolder` of that file reads the text only of the documents the committed file names, so that draft was refused for a definition the commit holds. The draft is therefore handed to the read of the commit, `heldWithFolder`, which reads the documents the draft names. `workflow-draft.test.ts` holds a case of it for a workflow and one for a module.

**Files the phase changed that *Scope* items 1 to 3 do not name**, each so that one place gives the sentence:

- `workflow-repository.ts` and `inspector-repository.ts` take the draft, for the reason above.
- `apps/desktop/src/daemon/workflow-choice.ts` gains `workflowHeldAt` and `refuseOwlChainHeld`, cut from `workItemWorkflow`, so a stage's reading and a draft's take what the commit holds, and the refusal of a file of the name `owl-chain`, from one function. `workflow-draft.ts` calls the loaders through it and through `sharedRead`.
- `apps/desktop/src/daemon/adoption.ts` exports `sharedRead`, cut from `readOf`, which H3's `reads` is made by.
- `apps/desktop/src/daemon/daemon.ts` waits for the readings under way at its close, as `docs/architecture.md` *Overall layout* asks of each git the daemon starts.
- `apps/desktop/src/renderer/renderer.ts` gains the entry `workflowDraft() {}`. Its table is typed by every kind of message the daemon sends, so the typecheck refuses a message with no entry. Phase 2 puts its page's handler in the place of the empty one.

**Gaps of the frame filled**, for the orchestrator to write into the frame and the round to read:

- *A draft of another name while the head's commit holds a file of the name `owl-chain`.* S7 gives the draft of that file alone, and S6 has a module's draft read alone. The reading gives the sentence of the `owl-chain` file for every draft of either kind, because S1 asks for the sentence a stage's start would stop with, and no stage starts on such a commit.
- *A refusal H1 does not list.* `workflow-choice.ts#inspectorChoiceAt` refuses a workflow file that holds no JSON object by the file's name and no key. It carries `file` and a null `key`, as H1 gives a file that holds no JSON.
- *A request that carries no text.* H3 names no answer for it. The daemon answers with an `error`, as it does for the hand-over of an unsaved edit.

**Choices taken from rows of `frame/plan.md` *Alternatives considered* that leave them to the build:**

- Row 11: the subject is built in `apps/desktop/src/daemon/daemon-wiring-changes.ts`, whose group holds the Files tab's other subjects.
- Row 10: the head comment of `daemon-wiring-changes.ts` and the comments of `readWorktreeFile`, `heldWithFolder`, `heldAt` and `moduleHeldAt` say what the change adds. The cases of `apps/desktop/test/file-reads.test.ts` that pin a read whole hold `draft`. The cases of `apps/desktop/test/inspector-repository.test.ts` and `apps/desktop/test/workflow-choice.test.ts` that compare a refusal with one they build name its `file` and `key`, since vitest compares an error's own fields beside its message. No sentence of a refusal changed.

**What phase 2 needs:**

- The daemon makes the readings beside each other, so two answers can arrive in another order than their requests. S11 is held by the request's id and not by the order.
- `refusal.file` is an absolute path of the role bundle where a bundle's file is refused, as under `owl-chain` named as the module. H4 places it at the draft's `inspector`, since it is not the draft's path.
- A work item with no branch yet is read at its worktree's `HEAD`, by `apps/desktop/src/daemon/daemon-reads.ts#recordsHead`, and `head` names that commit.
- `renderer.ts` holds 946 lines at 366075d56, with the empty entry, under the limit of 1000 of `scripts/file-sizes.mjs`.

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` printed 366 of the 687 test files for the changed paths, every built-app file among them, since the change reaches the window's code by types and by the empty entry. The phase ran the 62 files of the layers `logic`, `process`, `daemon` and `pty` that import a changed module by name, with `citations.test.ts` and `file-sizes.test.ts` among them, where `protocol.ts` counted as no changed module, since nearly every daemon case imports it for its types. The five files whose cases it adds or changes in the layers `process` and `daemon` also ran under `OWLERY_TEST_SLOW=1`. The other files are a row of `gaps.md`.

**The run on the real path** is the first case of `apps/desktop/test/daemon-workflow-drafts.test.ts`: a running daemon on a temporary repository with real git answers a request over its socket, and `Daemon#startRoleSession` of the same daemon is then refused with the same sentence at a commit that holds the same text. The fake adapter starts nothing in it.

The refusal's fields on a file that cannot be read or holds no JSON, seen red against the code before the change:

```
agentic red --from 485d04b88 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/inspector-repository.test.ts test/workflow-choice.test.ts test/workflow.test.ts" apps/desktop/src/daemon/workflow.ts
agentic red: red (exit 1 with the paths as 485d04b88 holds them, exit 0 at HEAD 366075d56; 0 of 1 paths did not stand at 485d04b88, and 0 files of HEAD's were taken out; 6.4s)
```

The cases of `inspector-repository.test.ts` and `workflow-choice.test.ts` that name a refusal's `file` and `key`, seen red with the key dropped where the keyed sentence is composed:

```
agentic mutate apps/desktop/src/daemon/workflow.ts --replace "{ file: at.file, key });" "{ file: at.file, key: null });" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/inspector-repository.test.ts test/workflow-choice.test.ts"
red: the cases failed against the mutation (exit 1) (5.4s)
```

In the blocks below `<scratch>` is the builder's scratch folder. The refusal's fields in `workflow.ts#refuse`, `workflow.ts#jsonIn` and `jsonOf`, each broken:

```
agentic mutate apps/desktop/src/daemon/workflow.ts --replace "{ file: at.file, key });" "{ file: at.file, key: null });" --replace "holds no JSON: \${message(error)}.\`, { file: at.file, key: null });" "holds no JSON: \${message(error)}.\`);" --replace "cannot be read: \${message(error)}.\`, { file: at.file, key: null });" "cannot be read: \${message(error)}.\`);" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts test/workflow.test.ts --bail=1" --out <scratch>/m5
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (8.8s)
```

The seam of the draft and the read of a commit, `workflow-repository.ts#heldAt` and `workflow-repository.ts#heldWithFolder`:

```
agentic mutate apps/desktop/src/daemon/workflow-repository.ts --replace "named: stagePathsNamed, draft }" "named: stagePathsNamed, draft: null }" --replace "name === OWL_CHAIN && draft === null ?" "name === OWL_CHAIN ?" --replace "const fileText = held.get(own.file)?.text ?? null;" "const fileText = fileEntry === undefined ? null : await text(fileEntry);" --replace "bytes: Buffer.byteLength(own.draft)" "bytes: 0" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts --bail=1" --out <scratch>/m1
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (11.1s)
```

The same seam for a module, `inspector-repository.ts#moduleHeldAt`:

```
agentic mutate apps/desktop/src/daemon/inspector-repository.ts --replace "named: modulePathsNamed, draft }" "named: modulePathsNamed, draft: null }" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts --bail=1" --out <scratch>/m2
red: the cases failed against the mutation (exit 1) (4.3s)
```

The seam of a stage's reading and a draft's, `workflow-choice.ts#workflowHeldAt`, with the fields of the refusal of `inspectorChoiceAt`:

```
agentic mutate apps/desktop/src/daemon/workflow-choice.ts --replace "[inspectorFileOf(OWL_CHAIN)], draft)" "[inspectorFileOf(OWL_CHAIN)])" --replace "  refuseOwlChainHeld(held);\n" "" --replace ", { file, key: null });" ");" --replace "return module === null ? held :" "return module !== null ? held :" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts test/workflow-choice.test.ts --bail=1" --out <scratch>/m4
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (9.5s)
```

The new unit `apps/desktop/src/daemon/workflow-draft.ts`:

```
agentic mutate apps/desktop/src/daemon/workflow-draft.ts --replace "if (WORKFLOW_NAME.test(name)) return" "return" --replace " || !path.endsWith(\".json\")" "" --replace "!path.startsWith(\`\${folder}/\`)" "!path.includes(\`\${folder}/\`)" --replace "  refuseOwlChainHeld(held);\n" "" --replace "file: error.file, key: error.key" "file: null, key: null" --replace "moduleHeldAt(worktree, commit, name, draft)" "moduleHeldAt(worktree, commit, name)" --replace "workflowHeldAt(worktree, commit, name, draft)" "workflowHeldAt(worktree, commit, name)" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts --bail=1" --out <scratch>/m3
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (15.3s)
```

The survivor, the folder looked for anywhere in the path, gives the same answer for every path: the name cut from such a path holds a `/`, which the grammar refuses. The break of that line that changes an answer is the folder's name with no `/` after it, for which the first case of `workflow-draft.test.ts` gained two paths:

```
agentic mutate apps/desktop/src/daemon/workflow-draft.ts --replace "!path.startsWith(\`\${folder}/\`)" "!path.startsWith(folder)" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-draft.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (4.7s)
```

The new subject `apps/desktop/src/daemon/daemon-workflow-drafts.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-workflow-drafts.ts --replace "    if (this.options.bundleDir === undefined) return unread(NO_BUNDLE);\n" "" --replace "    standing(held.item.worktree);\n" "" --replace "if (named === null) throw new Error(notDraftSays(path));" "if (named === null) throw new Error(\"no\");" --replace "    if (typeof text !== \"string\") throw new Error(NO_DRAFT);\n" "" --replace "    if (this.uses.isClosed()) return;\n" "" --replace "if (!this.uses.isClosed()) this.uses.send(socket, answer);" "this.uses.send(socket, answer);" --replace "      return unread(wordsOf(error));" "      throw error;" --replace "return unread(notReadSays(head, wordsOf(error)));" "throw error;" --replace "const path = pathNamed(message.path);" "const path = message.path;" --replace "return Promise.all([...this.reading]).then(() => undefined);" "return Promise.resolve();" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-workflow-drafts.test.ts --bail=1" --out <scratch>/m7
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (40.4s)
```

The seams of that subject and the daemon: the close in `daemon.ts`, the entry of `daemon-handlers.ts#handlerTable`, and the construction in `daemon-wiring-changes.ts#wireChanges`:

```
agentic mutate apps/desktop/src/daemon/daemon.ts --replace "diffsRead, draftsRead, ledgersExported" "diffsRead, ledgersExported" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-workflow-drafts.test.ts --bail=1" --out <scratch>/m8
red: the cases failed against the mutation (exit 1) (7.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-handlers.ts --replace "workflowDrafts.readWorkflowDraft(socket, message)" "undefined" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-workflow-drafts.test.ts --bail=1 -t answers" --out <scratch>/m9
red: the cases failed against the mutation (exit 1) (72.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-wiring-changes.ts --replace "new WorkflowDraftsSubject(options," "new WorkflowDraftsSubject({}," --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-workflow-drafts.test.ts --bail=1" --out <scratch>/m10
red: the cases failed against the mutation (exit 1) (11.7s)
```

H2's field on the read of a file, `apps/desktop/src/daemon/file-reads.ts#readWorktreeFile`:

```
agentic mutate apps/desktop/src/daemon/file-reads.ts --replace "draft: body.text === null ? null : draftNamed(path)" "draft: draftNamed(path)" --replace "draft: body.text === null ? null : draftNamed(path)" "draft: null" --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/file-reads.test.ts --bail=1" --out <scratch>/m6
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.8s)
```
