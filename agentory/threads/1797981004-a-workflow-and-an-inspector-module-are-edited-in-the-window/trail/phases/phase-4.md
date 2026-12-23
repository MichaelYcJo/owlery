# Phase 4: 1797981004-a-workflow-and-an-inspector-module-are-edited-in-the-window

## What this phase found

**Departures from the frame.**

- *More files than Scope item 7 names.* A work item made with no branch is given its reading at its creation, and no read follows until its head moves. So `apps/desktop/src/daemon/daemon-creation.ts` reads the names too, or a new work item would say that its choice does not read. The name `owl-chain` and the two folders are now stated once, in `apps/desktop/src/shared/protocol-workflow-draft.ts`, which the daemon's loaders and the page both read.
- *The third row of `docs/design.md`* says more than the frame's text: how much of the head the titles take, and that the head scrolls in a low window. Both editions hold it. The two gaps below give the grounds.
- *A case of `apps/desktop/test/pane-tabs.test.ts`* now scrolls the right column to a changed file's row before it presses "Open file". The two new facts put that row under the column's fold in a window of 1440 by 900.

**Gaps of the frame filled**, for the orchestrator to write into the frame and the round to read:

- *How the names are read where the workflow reads and where it does not* (H6). They come from the one read of the workflow where the loaders read it, as row 9 of *Alternatives considered* asks. Where they refuse it, and where the head holds no routing or the daemon was given no role bundle, the choice and the workflow's file are read at the head. No routing means that the key of `config.json` alone chooses.
- *How many titles stand in sight* (S25). Every title is named, after what holds of them, in at most 3.5 lines that scroll. The half line shows that the names go on.
- *A low window.* The head of a file with a reading takes at most 65% of the file's place and scrolls. Without this the head took the whole place and left the text none.
- *What the head says where the choice does not read* (`workflow` null in H6): "Owlery cannot read which workflow this work item runs, so it cannot say whether a save changes it." The facts hold no row then, since the field gives no name.
- *A module that the work item's workflow does not name* (`inspector` null): the head says that the workflow names no inspector module that reads, and the facts hold the workflow's row alone.
- *A file named `owl-chain`.* The head says nothing of a save, since no work item runs such a file and the loaders' sentence says that it stops every stage (S7).
- *A file that takes no save*, as one whose line breaks are of two kinds. The daemon's read says that no save of it commits. S27's sentence would be false of a file the commit holds, so the head says what a commit of it changes, as for any file.
- *When the marked line is not brought in sight* (S28): where the person typed, or went down in the text, before the first answer came, and for an unsaved text the daemon kept, which is drawn at its top as before.

**Choices taken from rows of `frame/plan.md` *Alternatives considered* that leave them to the build:**

- Row 10: the head comments of `files-view.ts` and `workflow-edit.ts` under `apps/desktop/src/renderer/`, of `view/workflow-edit.ts` and of `apps/desktop/src/daemon/inspection-state.ts` say what the change adds.
- Row 11: what a save changes stands last in the head, under the menus. The two facts stand after "Models" and before "Questions".
- Row 12: `renderer.ts` is not changed.

**How the head holds at a small window**, measured in the built app on a workflow of five stages with a refusal of three lines and the message field of an unsaved text. In each pair the first number is with no other work item, the second with twelve that run the file:

| Window | Head | Text |
|---|---|---|
| 1440 by 900 | 341 px, 383 px | 382 px, 340 px |
| 1100 by 700 | 321 px, 321 px, scrolled | 169 px, 169 px |
| 900 by 600 | 223 px, 223 px, scrolled | 116 px, 116 px |

Before the bound of 65%, the text had 0 px in the two smaller windows. The file's place is 54 px wide at 1100 px and 0 px at 900 px, since the sidebar, the tree and the right column keep their widths. That holds for every file of the Files tab, and this phase leaves it.

**The run on the real path** is the case of S23, S25 and S28 in `apps/desktop/test/workflow-edit.test.ts`: the built app on a temporary repository with its own daemon and real git, where the key of `config.json` chooses `team` for two work items. "Open file" on the first's fact opens the file, the head names the second by its title as it is made, and the save commits that one path on the first's branch. The second's head and file stand as they stood.

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` prints 380 lines for the changed paths. The phase ran 77 test files: those with a changed case, those that import a changed module of the daemon by its name, and the built-app files that name the Files tab or a part of the right column. In the run of 49 files at 235a00337, 683 cases passed, 7 were skipped and the case of `pane-tabs.test.ts` above failed. In the run of 29 files at debdc4869, `pane-tabs.test.ts` among them, 188 passed, 1 was skipped and one case of `release-dialog.test.ts` failed, which reads no part this phase changes and passed when its file ran alone. The seven test files with a changed case or fixture that need git, a daemon, a pane or the app passed under `OWLERY_TEST_SLOW=1` at debdc4869. The rest is the broad run's row of `gaps.md`. The screenshot command's whole run passed at debdc4869.

In the blocks below `<scratch>` is the builder's scratch folder, and `OWLERY_BACKGROUND=1` was set. Each new case was seen red against a break of the unit it holds. What the head says of a save, `apps/desktop/src/renderer/view/workflow-edit.ts#savesSays` and `#saveCommits`:

```
agentic mutate apps/desktop/src/renderer/view/workflow-edit.ts --replace 'if (!commits) return' 'if (false) return' --replace 'if (workflow == null) return' 'if (workflow === undefined) return' --replace 'workItem.workflow === undefined || named.name === OWL_CHAIN' 'workItem.workflow === undefined' --replace 'other.repoId === workItem.repoId && ' '' --replace 'other.id !== workItem.id && ' '' --replace 'named.kind === "inspector" && runsFile(named, workItem) ?' 'named.kind === "inspector" ?' --replace 'edit?.readOnly !== null || edit.commits' 'edit?.commits === true' --replace '(named.kind === "workflow" ? workflow?.name : workflow?.inspector) === named.name' 'workflow?.name === named.name' --replace 'workflow.inspector === null ?' 'false ?' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-workflow-edit.test.ts --bail=1" --out <scratch>/mv
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (11.0s)
```

The facts, `apps/desktop/src/renderer/view/facts.ts#workflowFacts`:

```
agentic mutate apps/desktop/src/renderer/view/facts.ts --replace 'if (name == null) return [];' 'if (name === undefined) return [];' --replace 'name === OWL_CHAIN ? {}' 'false ? {}' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/view-facts.test.ts --bail=1" --out <scratch>/mf
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.0s)
```

The names at the head, `apps/desktop/src/daemon/inspection-state.ts#workflowNamedAt` and `#workflowAtHead`, with the seam to `routeAt`:

```
agentic mutate apps/desktop/src/daemon/inspection-state.ts --replace 'named === OWL_CHAIN ? OWL_CHAIN : moduleNamedIn(text)' 'moduleNamedIn(text)' --replace 'fileAt(worktree, head, workflowFileOf(name))' 'fileAt(worktree, "HEAD~1", workflowFileOf(name))' --replace 'return { skeleton: null, workflow: await workflowNamedAt(worktree, directory, head) };' 'return { skeleton: null, workflow: null };' --replace 'skeleton: null, workflow: await workflowNamedAt(item.worktree, directory, head) };' 'skeleton: null, workflow: null };' --replace '{ name: read.workflow, inspector: read.inspector }' 'null' --replace $'    ({ name } = await workflowChoiceAt(worktree, directory, head));\n  } catch (error) {\n    if (error instanceof WorkflowRefusal) return null;' $'    ({ name } = await workflowChoiceAt(worktree, directory, head));\n  } catch (error) {' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/inspection-state.test.ts -t H6 --bail=1" --out <scratch>/mi
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (14.0s)
```

The names of a new work item, `apps/desktop/src/daemon/daemon-creation.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-creation.ts --replace 'skeleton: null, workflow, took' 'skeleton: null, workflow: null, took' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-creation-panes.test.ts --bail=1" --out <scratch>/mc
red: the cases failed against the mutation (exit 1) (6.9s)
```

The page, `apps/desktop/src/renderer/workflow-edit.ts`: the draw at the daemon's lists, the lines kept in sight, the marked line brought in sight once and no more, the save that commits nothing, and a title shown as it is written:

```
agentic mutate apps/desktop/src/renderer/workflow-edit.ts --timeout 2400 --replace $'    drawSaves(current);\n  });' $'  });' --replace $'  keepingLines(current, () => {\n    current.saves.hidden' $'  [0].forEach(() => {\n    current.saves.hidden' --replace $'      revealMark(current);\n' '' --replace $'  current.reveal = false;\n  const line' $'  const line' --replace $'  current.commits = commits;\n' $'  current.commits = true;\n' --replace 'says.append(` ${said.others}`)' 'says.append(...codeNodes(` ${said.others}`))' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/mw
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (331.8s)
```

"Open file" on a fact, `apps/desktop/src/renderer/work-item-view.ts`:

```
agentic mutate apps/desktop/src/renderer/work-item-view.ts --timeout 2400 --replace 'openFileButton(file.says, () => openFile(workItem.id, file.path, null, null))' 'openFileButton(file.says, () => {})' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/mo
red: the cases failed against the mutation (exit 1) (90.8s)
```

The seams with the Files tab, `apps/desktop/src/renderer/files-view.ts`. The first mutant is red in the case of the menus a session disables, and the seam to what a save changes is held by the first mutant of the page above:

```
agentic mutate apps/desktop/src/renderer/files-view.ts --timeout 2400 --replace '  holdDraft(saveCommits(current.file?.read?.edit));' '' --replace 'file.keep === null ? file.line === null : undefined' 'undefined' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/mz
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (154.0s)
```

The bounds of the head, `apps/desktop/src/renderer/index.html`:

```
agentic mutate apps/desktop/src/renderer/index.html --timeout 2400 --replace 'max-height: 65%; overflow-y: auto;' '' --replace 'max-height: 3.5lh; ' '' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/mh
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (127.3s)
```

The seam from the reading of a branch to the work item a client is sent, `apps/desktop/src/daemon/daemon-work-items.ts#workItemOf`:

```
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --timeout 2400 --replace ' workflow: read.workflow,' '' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-creation-panes.test.ts --bail=1" --out <scratch>/mk
red: the cases failed against the mutation (exit 1) (7.6s)
```

The seam from the read of a branch's head to that reading, `apps/desktop/src/daemon/daemon-reads.ts`:

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --timeout 2400 --replace 'roles, skeleton, workflow, took, buildCommits' 'roles, skeleton, workflow: null, took, buildCommits' --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/workflow-edit.test.ts --bail=1" --out <scratch>/mr
red: the cases failed against the mutation (exit 1) (61.6s)
```
