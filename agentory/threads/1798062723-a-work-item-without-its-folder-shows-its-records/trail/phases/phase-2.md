# Phase 2: 1798062723-a-work-item-without-its-folder-shows-its-records

## What this phase found

**The sentence of W1,** a choice left to the build, is `word-taken.ts#folderGoneSays`: "Nothing was written into the work item, since its folder <path> is gone. Once its worktree stands there again on its branch, send again what was not written." It speaks of the work item and of what was not written, since a batch refused between two of its writes keeps the answers written before. Judged against W1 and the sentence of an archive under way in `apps/desktop/src/daemon/daemon-wiring-word.ts`.

**What a word meets where the folder goes or comes back.** Each line is held by a case of `apps/desktop/test/daemon-branch-record.test.ts`, and in each refusal nothing is written.

- The folder goes after the lists were read and before the press, or while git is asked where the worktree stands: W1's sentence, for one word and for a batch.
- A plain folder stands at the path: the refusal carries git's words that it is no repository, for one word, and says that the work item is still being framed, for a batch. Both are what these refusals said of such a folder before this work.
- A worktree on another branch stands there: the refusal says that the worktree is not on the work item's branch.
- The worktree stands there on its branch: the word is taken.

**Gaps of the frame filled.**

- A batch asks after the folder of each work item of its request that is not archived. An archived one whose folder was kept and is gone since holds no batch back, as it held none before.
- A work item deleted while git was asked is now refused as one the daemon does not hold, where the refusal carried git's words before. `daemon-word.ts#WordSubject.personWrote` reads the work item again before it asks after the folder. No case holds that order: it is read in the code.
- A work item with no branch keeps its own refusal for one word, which names the missing branch and not the folder.

**Taken beside the frame, as the orchestrator directed.** `daemon-reads.ts#ReadsSubject.tookOf` asks git nothing where the worktree's folder is gone, so the log line of phase 1's *What a round may meet* is no longer written there. The case of B4 holds that the log stays empty. The amendment at the end of `frame/design.md` holds what phase 1 found, and `gaps.md` names nothing as not done.

**Comments that stated an old fact, for the proofer.** The three words and the batch in `apps/desktop/src/shared/protocol.ts` name the folder that is gone among their refusals, and so do the comments of `personWrote` and `answerBatch`. The comment of `menus.ts#workItemMenu` names the two entries left out.

**The two lines `case-candidates.mjs --new` prints** pair the case of a batch whose folder goes while git is asked with the case of one word, and with the case of an archive that removes the folder in that moment. The three go through different checks: `personWrote`, the check of `answerBatch` for each work item, and the refusal of a removed folder. The mutants below that break the first two are red under different cases.

**Suites.** The files ran under `node scripts/test-in-electron.mjs` in `apps/desktop` at `6aafd8f1b`, in three groups: the files of the person's word, the park's and the batch's answers (113 cases), the archive, record and reads files (129), and the menus, the built app's dialogs and the files that read the tree (108). Each group passed. The commit after it changes one comment, and `daemon-branch-record.test.ts` with the files that read the tree ran again at it.

The cases were seen red against the code before the phase, by these commands run in `apps/desktop`. The case of the batch beside an archived work item, which was written after them, holds what was so before, and the third and fourth mutants below turn it red.

```
agentic red --from 5c0c2ecef --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts" src/daemon/daemon-word.ts src/daemon/word-taken.ts src/daemon/daemon-wiring-word.ts src/daemon/daemon-reads.ts
agentic red: red (exit 1 with the paths as 5c0c2ecef holds them, exit 0 at HEAD 3c93a0231; 0 of 4 paths did not stand at 5c0c2ecef, and 0 files of HEAD's were taken out; 15.0s)
```

```
agentic red --from 5c0c2ecef --tests "node scripts/test-in-electron.mjs test/view-menus.test.ts test/archive-dialogs.test.ts" src/renderer/view/menus.ts
agentic red: red (exit 1 with the paths as 5c0c2ecef holds them, exit 0 at HEAD 3c93a0231; 0 of 1 paths did not stand at 5c0c2ecef, and 0 files of HEAD's were taken out; 12.2s)
```

The refusals, with the cases that stand for the removed folder and the archive under way:

```
agentic mutate src/daemon/daemon-word.ts --replace 'const refused = this.folderTakesNoWord(held) ?? (why === null ? null : noCommitSays(why));' 'const refused = why === null ? null : noCommitSays(why);' --replace 'const refused = this.folderTakesNoWord(held) ?? (why === null ? null : noCommitSays(why));' 'const refused = why === null ? this.folderTakesNoWord(held) : noCommitSays(why);' --replace 'held.item.archivedAt === null && this.goneByHand(held)' 'this.goneByHand(held)' --replace 'held.item.archivedAt === null && this.goneByHand(held)' 'held.item.archivedAt === null' --replace 'held.item.archivedAt === null && this.goneByHand(held)' 'false' --replace '      const refused = this.folderTakesNoWord(held);
' '      const refused = null;
' --replace 'this.archivingSays(id) ?? (this.folderRemoved(id) ? FOLDER_REMOVED_SAYS : this.goneByHand(held) ? folderGoneSays(worktree) : null)' 'this.folderRemoved(id) ? FOLDER_REMOVED_SAYS : this.goneByHand(held) ? folderGoneSays(worktree) : this.archivingSays(id)' --replace 'this.folderRemoved(id) ? FOLDER_REMOVED_SAYS : this.goneByHand(held)' 'this.goneByHand(held)' --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts test/daemon-archived-record.test.ts --bail 1"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (77.0s)
```

The menu:

```
agentic mutate src/renderer/view/menus.ts --replace 'const removed = workItem.archivedAt !== null && ' 'const removed = ' --replace '(removed ? [] : [openEntries(folder' '(false ? [] : [openEntries(folder' --replace 'url: mark.url }, divides: removed }' 'url: mark.url }, divides: false }' --replace '(removed ? [] : [{ label: "Copy path"' '(false ? [] : [{ label: "Copy path"' --replace 'text: branch }, divides: removed }' 'text: branch }, divides: false }' --replace 'const restores = removed ?' 'const restores = !removed ?' --tests "node scripts/test-in-electron.mjs test/view-menus.test.ts --bail 1"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (6.9s)
```

The read that ran git in a missing folder:

```
agentic mutate src/daemon/daemon-reads.ts --replace 'if (!existsSync(item.worktree)) return null;' '' --tests "node scripts/test-in-electron.mjs test/daemon-branch-record.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (12.0s)
```
