# Phase 2: 1798075784-a-branchs-rename-is-told-as-it-ended

## What this phase found

The frame holds. What follows was judged against `frame/design.md` *User scenarios & acceptance* and *Data & interfaces*, and the first round reads it.

**H3 takes one commit away that a rename made before.** A `routing.md` that HEAD does not hold owes nothing by H3. Until now a rename committed such a file too, as its first commit on the branch. It now gets the new name in the worktree and stays uncommitted, as a word's commit leaves such a routing. The rename's case of `apps/desktop/test/daemon-word.test.ts`, which the last row of *Removes* keeps, renamed over such a file, so it now commits the directory first. `changelog.md` says so to a person.

**A rename whose `routing.md` could not be written owes nothing, and the view says nothing.** The worktree's routing and HEAD's then both name the old branch. By H3's words alone the name would be owed, since HEAD's file names another branch than the work item's. The build finds the directory by the branch the worktree's routing names (`decision-record.ts#workItemDirectory`), so it finds none there and claims nothing. Once somebody writes the row, the name is owed and committed. A case of `apps/desktop/test/daemon-branch-name.test.ts` holds both. That the window does not say that the row was not written is in `gaps.md` `## Not done`.

**A gap filled: a rename while a commit of a word is under way.** `tryWord` dropped a try where another of the work item was running, which was right for a word, since a word is written in the order of those commits. A rename writes the routing in no such order, so a running try may have read it before. The rename's try is now queued behind the running one. Without that the name would wait for the next turn of the pass, and a chain started right after the rename would begin before the commit.

**What ends a wait early.** A failed try keeps the texts of both files it was made for, the record where a word is owed and the routing where the name is. So where both are owed, an edit of either ends the wait.

**The text of the document.** The two items for *Records are committed to the repository* went in, in each edition, with three additions: the commit holds `routing.md` alone where no word is owed beside the name, an edit of `routing.md` ends the wait too, and the view speaks of the name only where no word waits beside it. The `check:` line of that rule names `apps/desktop/test/daemon-branch-name.test.ts`. `## Rule changes` holds no item for this section now, so it takes them from the diff of `docs/`.

**Choices of rows left to the build.** The view says "The branch's new name in routing.md was not committed: <why>. Owlery tries again." after a failure, and "The branch's new name in routing.md is in no commit yet: <why>. Owlery commits it once that has ended." while a session holds it. The log keeps its sentence, `the renamed branch's routing was not committed: <why>`, once for each reason in a row. The cases of a running daemon stand in `apps/desktop/test/daemon-branch-name.test.ts`, and that of the built window in `apps/desktop/test/work-item-menu.test.ts`. `RENAMED_ROUTING_SUBJECT` moved to `word-commit.ts` with the commit. The comments rewritten because they named what *Removes* lists, or spoke of a word alone, are those of `daemon-word.ts`, `daemon-work-items.ts`, `daemon-reads.ts`, `word-commit.ts`, `word-tries.ts`, `work-item-setting.ts`, `chain/record-names.ts`, `protocol.ts`, `protocol-work-item.ts`, `shared.ts`, `index.html` and `view/decisions.ts`.

**Each new case was seen red.** With the reading of the name taken out, seven of the nine cases of the new file fail. The other two fail against the guard of `tryWord` and against a reading that asks git each time, which are among the ten pairs.

```
agentic mutate apps/desktop/src/daemon/daemon-word.ts --cwd apps/desktop --replace 'return this.names.get(workItemId)?.owed === true;' 'return false;' --tests "node scripts/test-in-electron.mjs test/daemon-branch-name.test.ts"
red: the cases failed against the mutation (exit 1) (226.5s)
agentic mutate apps/desktop/src/daemon/daemon-word.ts --cwd apps/desktop --replace <the 10 pairs> --tests "node scripts/test-in-electron.mjs test/daemon-branch-name.test.ts --bail=1"
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (275.7s)
agentic mutate apps/desktop/src/daemon/daemon-work-items.ts --cwd apps/desktop --replace 'if (routed) this.word.tryWord(held);' '' --tests "node scripts/test-in-electron.mjs test/daemon-branch-name.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (49.4s)
agentic mutate apps/desktop/src/daemon/word-commit.ts --cwd apps/desktop --replace <the 5 pairs> --tests "node scripts/test-in-electron.mjs test/word-commit.test.ts --bail=1"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (26.4s)
agentic mutate apps/desktop/src/renderer/view/decisions.ts --cwd apps/desktop --replace <the 2 pairs> --tests "node scripts/test-in-electron.mjs test/view-decisions.test.ts --bail=1"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.8s)
agentic mutate apps/desktop/src/renderer/view/decisions.ts --cwd apps/desktop --replace 'if (owed.of === "branch") {' 'if (false) {' --tests "node scripts/test-in-electron.mjs test/work-item-menu.test.ts --bail=1"
red: the cases failed against the mutation (exit 1) (88.6s)
```
