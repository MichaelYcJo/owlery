# Phase 4: 1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions

## What this phase found

The phase was built on the frame as `61885190` leaves it, read with its four correction rows in `frame/plan.md` *Judgments of the run*. H3 gave a decision in phase 3, CodeMirror 6, so the phase adds the section of H7 and takes both rows out of *Open decisions*, as *Scope* items 8 and 9 state. The commands below were run at the repository's top.

### Where the frame holds, and where it does not

The frame holds for *Scope* items 8 and 9, H7 and the correction rows. The build found no statement of the frame that HEAD contradicts.

- **`docs/roadmap.md` *Why this order* also placed #350 in milestone 4, and the phase rewrote it with its twin.** The correction row on #350 opens with "each sentence of the policy documents that places #350 in milestone 4", and then lists sentences of *Milestones* and `docs/iadd.md`. The paragraph opening "The milestone `workflows: a person's own, and shared` comes after milestone 3" ended with "so it is built in milestone 4 (#350)", and no item of that list names it. It now says that the editor stands in that milestone, where the owner moved it on 2026-12-12, and waits for milestone 4's file view (#180). The phase read the row's first sentence as the statement and the list as its instances. Found by `git grep -n -e '#350' -- docs`, which prints each sentence of the policy root that names the issue. The round reads the result.

### Choices taken from `left to the build` rows, and gaps filled

- **Gap: where the workflow editor's line of what is built and its line of what is in use go once row 4 drops them.** The correction row on #350 says that row 4 no longer counts the workflow editor among what milestone 4 builds or among what is in use when it is done, and that each sentence names the milestone where #350 stands. It does not say whether the two lines leave the table or move. The phase moved both into the row "Workflows: a person's own, and shared": its cell of what is built names the editor with the date of the owner's move, and its cell of what is in use ends with the sentence row 4 held. Dropped, the lines would leave no milestone that builds #350 or names it in use, though the issue stands in that milestone. The round reads the result. Judged against `docs/roadmap.md` *Milestones*, whose rows state what each milestone builds and when it is done.
- **Gap: the README's index of the documents.** `README.md` and `README.ko.md` describe `docs/architecture.md` by the subjects of its sections in their order, and the frame names neither file. The phase added "the editor component" and "편집기 부품" between the screen framework and what to measure before building, which is where the new section stands. A reader who looks for the decision in the index would otherwise not find it. The round reads the result.
- **Row 4 of *Milestones* gains no sentence of what is in use when it is done for the file view or the light editor.** *Scope* item 9 names only the cell of what the milestone builds, and #180 and #1083 state their own *Done when*. Judged against `frame/design.md` *Scope* item 9.
- **The words of the section of H7, of the rewritten cells and of the Korean twins**, from the `left to the build` row that names them. The section states the decision, its date and commit, the method, the numbers that decided it, the second copy of CodeMirror's core, and Q1's default: the typed run owed with the command of H5, and a failure of CodeMirror 6 alone opening the decision again. The numbers are those of `apps/desktop/measurements/editor-component.md` *What the tables show* and *The decision*. The round reads them against acceptance row A9.
- **Each further place outside `docs/` that states the open decision**, from the `left to the build` row that names it. The search below, run at `61885190` before any edit, printed the rows of *Scope* items 8 and 9, the bullet of `apps/desktop/measurements/diff-view.md` *Not measured*, which the phase rewrote, and `docs/product.md` *File explorer and editor* and *What we deliberately don't do* in both editions, which say the app has a light editor and hold as they stand. No other place outside `docs/` printed. The head of `apps/desktop/src/renderer/diff-editor.ts`, which a search for CodeMirror prints, says that a choice of another component replaces that module, and states no open decision, so it holds as it stands.

```
git grep -n -i -e 'light editor' -e 'Editor component' -e monaco -e '가벼운 편집기' -e '편집기 부품' -- ':(exclude)agentory/threads/' ':(exclude)pnpm-lock.yaml'
```

### The run of the phase

The phase changes prose alone: the policy documents, both READMEs and one bullet of a measurement's document. What parses them is the documents' leg, which the *Verified by* cell names. It was run at `0beaeb146`, with `git status --porcelain` printing nothing before it.

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

It exited 0. The first search of G12, run at the same commit, exited 1 and printed no line, so neither *Open decisions* table of either edition holds a decided row. No keep file stands, as the *Verified by* cell says.

```
git grep -n -e '^| Editor component |' -e '^| 편집기 부품 |' -e '^| The light editor |' -e '^| 가벼운 편집기 |' -- docs
```

The phase adds no case and changes no test file, so no case is shown red and no `agentic mutate` runs. `node apps/desktop/scripts/tests-reading.mjs` over the changed paths named `apps/desktop/test/citations.test.ts`, `apps/desktop/test/pr-check-hotfix.test.ts`, `apps/desktop/test/pr-check-post.test.ts`, `apps/desktop/test/tests-reading.test.ts` and `apps/desktop/test/worktree-ports.test.ts`. This is the plan's last phase, so those files are the broad run's (`skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, the row *Phase boundary*), and the phase ran none of them.
