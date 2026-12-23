# Review round 2: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

```aicd
target: fe2e7125c, fixes 578af338d..fe2e7125c
```

## Findings

### 1. A person's word sent while an archive copies the folder is answered `done`, shows as taken on the archived screen, and is gone after the restore

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-word.ts:317`, `apps/desktop/src/daemon/daemon-word.ts:401`
evidence: executed a case that holds the archive's `git rev-list --count` and presses a reversal, in `apps/desktop` of the round's clone, the first probe of `## Probes`
recurs: round-1#1
```

Why it matters: `personWrote` refuses where a store of the work item stands, and the daemon holds the store only once it is whole (`apps/desktop/src/daemon/daemon-archive.ts:325` and `:327`). Until then the archive copies the files that differ from the commit, then has git count and bundle the commits, and then copies the directory of records (`worktree-archive.ts#keepInStore`). A word that arrives in that time is still written into the folder that is about to go.

The probe held git at the count and pressed a reversal on a decision whose record was committed. The daemon answered `done`. The archive ended with `done`, and the archived screen listed the decision as `reversed`, since the copy of the records is made after the count. The restore then gave a record without the reversal. The record had no change when the archive listed the changed files, so the store's `files/` does not hold it, and a restore puts back `files/` and not the copy. No commit holds the word either, because `whyNoRun` lets nothing be committed while an archive is under way. An answer and a step marked taken go through the same method, and `answerBatch` through it too.

The archive that loses the word is older than this work, by reading and not by a run on the base. This work adds the contradiction: the screen now shows the reversal from the copy until the restore takes it away. The window is short for a small folder, and grows with the files and the commits the store keeps.

The fix refuses the word while an archive of the work item is under way, with the sentence a delete is refused with. `archiving` holds the work item before the archive reads its first plan, and the check and the write stand in one turn of the daemon's thread, so a word is either in the folder before the plan is read or refused. With it the probe read "An archive of work item 1 is ending its sessions. Try again.", nothing was written, and the cases of `test/daemon-archived-record.test.ts` stayed green. The fix owes a case, and the comments of `personWrote` and `answerBatch` and the four messages of `protocol.ts` owe the refusal.

In `apps/desktop/src/daemon/daemon-wiring-word.ts`, after `folderRemoved`:

```ts
    archivingSays: (workItemId) => (root.archiving.has(workItemId) ? parts.workItems.archivingSays(workItemId) : null),
```

In `apps/desktop/src/daemon/daemon-word.ts`, `WordUses` and the field of the class, set in the constructor as `folderRemoved` is:

```ts
  /** Why nothing is written into a work item an archive is under way for, or null where none is (`daemon-work-items.ts#WorkItemsSubject.archivingSays`). */
  archivingSays: (workItemId: number) => string | null;
```

In `personWrote`, after the check of `folderRemoved`, and in `answerBatch` after its second one, with `id` in place of `workItemId`:

```ts
      // The archive copies the folder before it removes it, so a word written meanwhile can be missing from what a restore puts back.
      const archiving = this.archivingSays(workItemId);
      if (archiving !== null) throw new Error(archiving);
```

The case, in the second `describe` of `apps/desktop/test/daemon-archived-record.test.ts`:

```ts
  it("is refused while the archive keeps the folder's work in the store, with nothing written (R8)", async () => {
    const s = await working((directory) => writeFileSync(join(directory, RECORD_FILE), withDecision("", decided("Leave the phone out."))));
    const file = join(s.worktree, DIRECTORY, RECORD_FILE);
    const before = readFileSync(file, "utf8");
    const held = heldGit(s.base, '[ "$1" = rev-list ] && [ "$2" = --count ]');
    const archived = archiveRemoving(s.c, s.id);
    await until(() => (held.waiting() ? true : undefined), "the archive to count the commits it bundles");
    expect(await answerTo(s.c, { type: "reverseDecision", workItemId: s.id, decisionId: 1, message: "Keep it." })).toMatchObject({ type: "error", message: `An archive of work item ${String(s.id)} is ending its sessions. Try again.` });
    expect(readFileSync(file, "utf8")).toBe(before);
    held.release();
    expect(await archived).toMatchObject({ type: "done" });
  });
```

```aicd
verdict: fixed 289a0625c2319bcdc27c83eee40b14783cd502cb
answer: The round's fix is taken with another sentence and another order: the archive that runs is asked before the store that stands, since the store is whole before the folder is gone, and "Restore the work item first." would then ask for a restore that cannot run yet. The rule: from an archive's turn to its end no word is written, and the press is refused with "Nothing was written: the work item is being archived. Send it again once the archive has ended, and where it removed the folder, once you restored the work item.". It covers an archive that keeps the folder too, which would lose no word: it refuses no longer than its sessions take to end, 3 s at most (`END_WAIT_MS`), and telling the two apart would need a second state. The unit is the write of a person's word against an archive, and its paths are these, each case in `test/daemon-archived-record.test.ts` unless another file is named. The archive waits for its turn: the word is written and the archive is then refused as changed, by "is taken while the archive waits for its turn". It copies, or it removes with its store whole: a reversal, an answer and a step are refused, and taken after the restore, by the two rows of "is refused while the archive". It begins while git is asked for the press, then fails with nothing removed and the word is taken, or fails with part removed and the restore is asked for, by the two rows of "is refused where the archive begins while git is asked". It removed the folder, before the press or while git is asked: the cases of round 1. The daemon's end cut the copy, and the word is taken after the start; it cut the removal, and the restore is asked for: "is taken after a start that finds a copy the daemon's end cut". The archive keeps the folder: "takes no word of the person's while an archive that keeps the folder" in `test/daemon-work-items-archive-panes.test.ts`, which also takes the word after. A batch at its start: the two rows of "is refused for a batch that names the work item"; a batch at its check or between its writes: the two rows of "is refused for a batch whose second work item's archive begins", the second of which leaves the answer written before it standing. Each window is held open by a `git` that waits. `agentic red --from 87caf2959` and `agentic mutate` with 8 breaks were run: the first is red on 9 cases, each on its own refusal, and green at HEAD. The 8 breaks, the check out at a batch's start, in its loop and at the write, the two checks in the other order, the archive never marked as ended, the cut store not removed, the stamp not compared, and no refusal at all for an archive that keeps the folder, are each red. The second needed a repair of the cases first: the batch's check at its start survived until its case was also held in the removal, where it alone gives the right sentence. The four messages of `protocol.ts` and the changelog say the refusal, and the account of the range read stands in the hand-back.
location: `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-wiring-word.ts`, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/test/daemon-archived-record.test.ts`, `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/daemon-word.ts:317` asks after git answered and before git's reason is given, and no turn of the thread passes between it and the write. A removed work item gets the sentence that asks for the restore in the four states of its path, for a reversal, an answer and a step. A work item that is not archived, and one whose archive kept the folder, still take the word: the round pressed a reversal on each, and both were answered `done`. A batch that names a removed work item is refused before anything is written, and the request's other work item is then answered without it, since a request's batch leaves archived work items out (`apps/desktop/src/shared/batch.ts:55`). What the close does not reach is finding 1: an archive that has not yet made its store.

```aicd
confirms: round-1#2
```
What holds: the case of A1, A2 and A5 in `apps/desktop/test/daemon-archived-issue.test.ts` now holds a store whose manifest names the issue and whose commit git dropped, and the break that survived round 1 is noticed there.

```aicd
confirms: round-1#3
```
What holds: every hunk of the range was read against the code it describes, and each is true. The round ran a search of its own over `apps/desktop/src` and `docs/architecture.md`, for each sentence that has a record, a decision or a question in or of a worktree, and read what it printed. What still names the worktree alone is a read that takes no removed work item, or a directory that is found there.

```aicd
confirms: round-1#4
```
What holds: the head of `apps/desktop/src/daemon/record-at-commit.ts` names a commit's id or `refs/heads/<name>`, and its one caller that reads a branch gives that (`apps/desktop/src/daemon/branch-issue.ts:35`).

What matched: the merge `784c153d0` has no resolution of its own, and shares no source file with this work. What it brought, the fields a build does not know in the lists of repositories and accounts, touches no unit or record of this work.

What matched: each item of `## Rule changes` names a `from:` that stands once in its section at the base. Applied to the base's two documents, the items give the two documents of the target byte for byte.

## Nits

| What differs | Location |
|---|---|
| "An answer to a batch of questions is refused whole where one of its work items is archived this way." reads as if the rest of the batch could not be answered until the restore. It is refused only where the answer names the archived work item. What holds: "An answer to a batch of questions is refused whole where it names a work item archived this way, and the other questions can then be answered without it." | `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/pr.md:5` |
| R8 says that nothing of a refused batch is written. That holds where the work item was removed before the batch is checked or while it is. Where an archive removes a folder between the first write of a batch and a later one, the answers written before it stand, as the comment of `answerBatch` says. | `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/frame/design.md:36` |
| *Scope* item 5 names the comments in `apps/desktop/src/daemon/` and the messages in `protocol.ts`. The work also rewrote the comment of `Recorded` in `apps/desktop/src/shared/protocol-chain.ts` and those of the late reversals and `recorded` in `protocol-work-item.ts`. | `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/frame/design.md:14` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the built-app files, the repository-wide lint and the typecheck, the typecheck of finding 1's fix among them | the tree at the target | the orchestrator, by the broad run |
| Whether the base already lost a word sent while an archive copies the folder: read, and not run there | `apps/desktop/src/daemon/worktree-archive.ts` `keepInStore` | nobody needs to: the fix is the same either way |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-archived-record.test.ts -t probe`, a reversal pressed while the archive's `git rev-list --count` is held, then the archive and a restore | `done`, the word in the folder; the archive `done`; the screen `reversed`; after the restore the record holds no reversal |
| the same, with `git worktree remove` held | refused with `FOLDER_REMOVED_SAYS`, nothing written |
| the case finding 1 gives, at the target and then with finding 1's fix | red at the target, where the press is answered `done`; green with the fix, with every other case of the file |
| the same, a reversal on a work item that is not archived and on one whose archive kept the folder | `done` for both |
| `agentic mutate src/daemon/daemon-word.ts`, 2 pairs, over `test/daemon-archived-record.test.ts`: the batch refused only where every answer names a removed work item; the check asked before git and git's reason given before the second one | both red |
| `agentic mutate src/daemon/daemon-archive.ts`, the manifest's issue before the read's, over `test/daemon-archived-issue.test.ts` | red at the fourth start: `[null, [7, 8, 9], false]` |
| a script that applies each item of `## Rule changes` to the base's documents | both equal to the target's |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | no file past the guide grew |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/documents-check.mjs` | passed, 8 documents, each with its Korean twin |
