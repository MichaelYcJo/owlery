# Review round 4: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: 3f5405f6c79c57f0912e5ab8847c9efc05b16cf4, fixes d265f39e8a0a9667043e8a36468cc1cb740d597b..3f5405f6c79c57f0912e5ab8847c9efc05b16cf4
```

The fixes stand in 76ba0bf8b. The commit after it closes round 3's findings in their record.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `apps/desktop/test/chain-command-stages.test.ts:547` takes the paragraph directly above the run block and matches it whole, as the case of `chain-gate.test.ts` does, so it holds what the expression before it held. With the sentence reworded in the app, the failure's first line opens with the whole sentence, with why the process was not ended. With the paragraph left out of the record it fails and names what stands there. Where no run block is found `says` is undefined, and the case fails with a `TypeError` of `toMatch` and does not pass. The changelog's sentence on the first line is now true of both cases.

```aicd
confirms: round-3#2
```
What holds: `docs/testing.md:94`, `docs/testing.ko.md:94` and the doc comment at `apps/desktop/test/remove-folder.ts:47` say that the removal throws where something written keeps the folder from going, and that a write the removal still took raises nothing. Both agree with `remove-folder.ts:61`, which passes on any error but `ENOTEMPTY`, and with round 3's probe. The two editions say one thing.

A correction to round 3's record: its evidence line on finding 2 names a `git grep` as run, and the round had not run it when it wrote the line. This round ran it at d265f39e8. It printed what the grounds list and one place more, `apps/desktop/test/repositories.ts:24`, a comment older than this work: "which throws, naming each file a process wrote into it during the removal". It leaves out that the helper throws only where such a write stops the removal. No party acts on that comment at a step, so it is no finding. Text that would hold: "which throws where something a process wrote during the removal keeps the folder from going, and names it".

```aicd
confirms: round-3#3
```
What holds: `changelog.md:28` says that no limit got longer and that no test that failed is run again, and `:30` says that the list is read again at an error the helper knows for that moment, and that any other error still fails the test. Both agree with `apps/desktop/test/worktrees-listed.ts:16`, and hold with more of git's words in the helper.

What matched: the frame's changed rows agree with the tree. H3 names the four ways a peak is null, the row on the pauses speaks of a run's first readings, and both rows of *Removes* and the row on phase 1 name #2183.

What matched: the fix touches one seam, the pane's gate handing the paragraph to the record (`apps/desktop/src/daemon/chain-command-stages.ts:688`), and its break fails the changed case.

`apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints the one line of round 3, `paired`: `chain-command-stages.test.ts:531` beside `chain-gate.test.ts:591`. Both still stand, since the pane's command and the daemon each hand the paragraph to the record themselves.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the chain command's subcommands of the stages and nothing else, and grew by three lines to 998, under the limit of 1000.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the broad gate of a work item's chain, as round 3 found, and the fix does not touch it.

Cases that drive another program:
- `apps/desktop/test/chain-command-stages.test.ts` "runs the broad gate's command with `TMPDIR`": the reads of the child and of the committed record stand on the gate's command having ended and the record having been committed, shown reached by the awaited `gate` at line 537
- none in `apps/desktop/test/remove-folder.ts`: a comment alone changed

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The two `worktrees-listed` files with git's third wording and its case, and the last item of *Not done* in `gaps.md`, which come from another branch after this target | `apps/desktop/test/worktrees-listed.ts:13` | the inspector |
| The whole suite, the built-app files and the typecheck over the two phases and the fixes | `gaps.md` *Not verified*, rows 4 to 6 | the orchestrator, from the first broad gate of this pull request |

## Probes

The runs stood in a clone outside the repository, in one turn of the launcher, each over `chain-command-stages.test.ts` with `-t "a child the command.s program left running names"`.

| Command | Result |
|---|---|
| The case unbroken | Passed |
| `gate-leftovers.ts` with "left" worded "kept" | Failed. The first line opens "Once its command had ended, the run below kept 1 process running: …, not ended: nothing shows that the run started it)." |
| `chain-command-stages.ts:688` handing no paragraph to the record | Failed. The first line names the record's heading, which stands above the run block then |
| The case looking for a block the record does not hold, so `says` is undefined | Failed: ".toMatch() expects to receive a string, but got undefined" |
| `git grep -n -E 'wrote into the folder\|wrote into it during\|폴더에 썼으면' d265f39e8 -- docs apps/desktop/test` | The two documents, `remove-folder.ts` and its test file, and `repositories.ts:24` |
| `node scripts/documents-check.mjs` | Passed: 8 documents, each with its Korean twin |
