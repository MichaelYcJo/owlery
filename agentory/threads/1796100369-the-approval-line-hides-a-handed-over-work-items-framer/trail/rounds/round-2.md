# Review round 2: 1796100369-the-approval-line-hides-a-handed-over-work-items-framer

```iadd
target: eb6e8c79, fixes c84db5f6..eb6e8c79
```

This round verifies the fix of round 1's one finding. The fix range is `c84db5f6..eb6e8c79`, the commits after round 1's record. Those commits change four images under the work item's `screenshots/`, `gaps.md`, a row of `frame/plan.md` *Judgments of the run* and round 1's close block. They change no code, no test and no policy document. The round carried from round 1 where the two runs of the Night watch shots stand, phase 1's scratch, and the precedent of #552's shots. It re-derived its verdict on the shots and the memo.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the pull request now carries the shots of the view `batch` in Register and Desk, and `gaps.md` no longer claims that no other theme draws the line differently.
- Read: the four files `6b2716b4` adds, each opened whole and 1440 by 900.
  - `register-dark-batch.png` and `register-light-batch.png` draw the approval line as a ruled block of four boxes: Framer with an empty box and "Not started", Crafter with a ticked box and "2 commits", Proofer "Not started", and Inspector "Not started" with the inspection's place.
  - `desk-dark-batch.png` and `desk-light-batch.png` draw the same four places in a row joined by short rules. The framer's place comes first, with the mark of a place not started.
  - That is the form `docs/design.md:52` gives each theme, and S9's order and notes. No place reads as a button.
  - The black stage in the two light shots is the view's own, as it was in Night watch light.
- Read: `d49fc716` replaces `gaps.md` `## Not done` with round 1's text.
  - It removes the sentence "No other theme draws the approval line's places differently from Night watch for this change", and nothing else in the work item's records restates it.
  - Executed: `git cat-file -e` on each of the memo's six blob links. Each resolves: the Night watch pair at `fef9c245`, and the Register and Desk four at `6b2716b4`.
- The `fixed` commit `d49fc716` changes `gaps.md`, a place the finding's `location:` names, and HEAD descends from it.

What matched: the two other sentences `eb6e8c79` changes, which a later step acts on.
- The orchestrator's row of `frame/plan.md` *Judgments of the run* now says the light shot of `batch` and its four Register and Desk shots came from the test code taking `batch` alone, which the real run reaches only past `tabs`. That holds. The run takes Night watch's views first and stops at `tabs` on #560, so it never reaches a second theme. The shots are the files `6b2716b4` adds.
- The closed `tabs` row of `gaps.md` `## Not verified` says the same and cites `6b2716b4`. A reader that acts on either sentence takes no wrong step.

What matched: the fix leaves nothing in the tree. Executed: `git status --short` printed only this record, and `apps/desktop/test` holds no `test_tmp_*` file. The fix range changes no path a test reads, so no narrow run is owed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the whole suite and the typecheck at the head the inspection reads | `gaps.md` `## Not verified`, its first row | the orchestrator, by `skills/verify/orchestration.md` *The broad gate* |

## Probes

| Command | Result |
|---|---|
| `git cat-file -e <commit>:<path>` for each blob link of `gaps.md` `## Not done` | all six resolve |
| `git diff --stat c84db5f6 eb6e8c79` | four new PNG files, `gaps.md`, `frame/plan.md` and `trail/rounds/round-1.md`; no code or test |
