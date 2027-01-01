# Review round 9: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 8ae224434c66721731a24404014d7399e589ae19, fixes 0a4c110c8..8ae224434
```

The round reads parts 1 and 2 after the merge of the base, and the one thing the branch added over it: the path reads the line a check leaves of the files git ignores. Nothing is open. The branch of part 3 holds rounds 6 to 8 of this work item, so this one takes the number after them.

## Findings

None.

## Confirmations

Round 5, the last on this branch, left no finding, so no close is confirmed here.

**The line against its writer.** What matched: 20,000 lines that `gate-where.ts#ignoredSays` and `#ranWhere` wrote over made-up reads, each put into a record by `inspection-records.ts#gateText` and read back. Each of the five forms was read as what it names, and none as words in no form. The paths held line breaks, quotes, backticks, a pipe, an HTML comment's opening, and the words of the paragraph itself.

**A line that is cut or goes on.** What matched: 600 of those lines, cut at many places. A cut line is words in no form, but for one case: a line that names both, cut exactly at the end of its first part, is the whole line of the changed files alone, and is read so. No text could tell those two apart. A line with words before or after it, or in other letters, is words in no form.

**Older and later words.** No merged record holds the line, and `f509047bf`, the one commit that brought it in, holds one wording. A later wording would turn today's records into "passed, with notes", and `gate-lines.test.ts` holds today's words as text, so that change fails a case first.

**A failed run.** What matched: the five forms planted above each block of the merged works' gate records, 824 runs of which 44 failed and 14 failed only as the base does. Every run kept its outcome, its count of files, whether it ran again and its notes. The two new marks stand only on a run with a block, and `work-path.ts` reads the outcome from the block and the failure lines alone.

**The whole line.** Each sentence is true of what the record says, and "while an agent worked" is what the reads compare. Two things a person may stumble over, neither false: "files that git ignores" gives no example, and "around all of the work" means before and after each stage. These would say both, and are offered, not asked for:

| Where | The text |
|---|---|
| Files changed | Files that git ignores, such as installed packages and build output, changed while an agent worked, so the run may have used one that no review saw. Its record says where. |
| Stages not read | Owlery did not check the files that git ignores, such as installed packages and build output, before and after every stage, so some may have changed unseen. |

**The ruling on the note.** It holds: the note stays "passed", and a rerun and words in no form keep theirs. H1, H2, the reading of the gate's record in the frame, `changelog.md` and both editions of `docs/architecture` say what the code does, and the two editions say one thing.

**The merge of the base.** What matched: the merge resolved no conflict by hand, and its tree is the one git makes of its two parents. Of what it brought in, `gate-where.ts` alone adds words to a record the path reads. `scripts/gate-record.mjs`, `gate-skipped.mjs`, `chain/says.ts`, `gate-leftovers.ts` and the readers of failures and decisions are unchanged. The words a failed command now carries, " in the work item's worktree, with the files there that git ignores", stand in the failure's own record, whose text the path does not quote. The decision the line leaves is of the kind `local` and gives no step.

**A sample of the merged works.** What matched: 84 of the 417, every fifth, composed with the code before and after. Every path, every node, every short form and every sentence is the same.

One limit: a chain run in a pane reads none of these files, so its record holds the line that names nothing, and the path says "passed" and no more. Its record does say that such files were loaded as they stood.

The eight lines of `case-candidates.mjs --new origin/release/next` are those of round 3, each judged there. One subject: the four files `file-sizes-notice.mjs --grew origin/release/next` names are those of round 3.

Cases that drive another program:

- `apps/desktop/test/chain-ignored-files.test.ts`, the three cases that read the path: each `readPath` stands on the gate's record committed, shown reached by `rests` and by `until`, and `c.asked` waits for the answer to its own request
- none in `apps/desktop/test/gate-lines.test.ts`, `apps/desktop/test/path-words.test.ts` and `apps/desktop/test/work-path.test.ts`: calls and texts in the case's own process

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| The merge of #2173, which conflicts with this branch in the list of the screenshots | `agentory/config.json`, `apps/desktop/test/screenshots.ts`, `screenshots-views.ts`, `screenshots.test.ts`, `screenshot-command.test.ts` | the round after that merge |

## Probes

| Command | Result |
|---|---|
| `node where.cjs` in the round's scratch: the writer's lines read back, the cuts, the lines planted in the merged records, the sample of 84 | as said above |
| `node scripts/test-in-electron.mjs test/gate-lines.test.ts test/path-words.test.ts test/work-path.test.ts test/chain-ignored-files.test.ts test/file-sizes.test.ts` | 156 passed |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, eight lines, judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, four files, judged above |
| `node scripts/documents-check.mjs` | exit 0 |
