# Review round 3: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: f03236a43d8bf9a0a91297b2a4686a8540764908, fixes 74ee54ac58f9645549b2e7f59891c57b82492ca5..f03236a43d8bf9a0a91297b2a4686a8540764908
```

A verifying round over the one fix of round 2, the sentence that 0dd6ad647 adds to both editions of `docs/testing.md`. The rest of the range is records, and it holds no merge. The round leaves nothing open.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the sentence stands at `docs/testing.md:181` and `docs/testing.ko.md:181` as round 2 gave it, and a change of one field no longer leads to a third of the built-app files. One field of each carrier was searched, over the 101 built-app files (probe 1):

| Carrier | Its name finds | Field changed | The field's name finds | With the view's ids and words, which the rule searches as well |
|---|---|---|---|---|
| `repositories.json` | 34 | `setupOwn` | 1, `setup-approval-window` | 2, with `menu-dialogs` |
| `ready` | 36 | `keepAwake` | 0 | 2, `keep-awake` and `machine-dialog` |
| `inbox` | 21 | `pinned` | 13 | 15, with `menu-dialogs` and `work-item-menu` |

The field's name alone does miss files whose cases draw the field: `menu-dialogs`, `keep-awake`, `machine-dialog` and `work-item-menu` above. The rule does not miss them. The paragraph has the search take the ids, the classes and the words of the changed view first, and the data's name "also", so each of the four is found by `settings-own`, `keep-awake`, `keeping the Mac awake` or `Pin`. No file that draws one of the three fields was found outside the searches of the last column.

What matched: the two editions say one thing. In both, the field's name takes the place of the file's or the message's name, in the same three examples, and the search of the view stays as it is.

What matched: the whole paragraph has one reading for a crafter. It searches the view, adds the data's name, or the changed fields' names where the data holds many things, keeps the files whose first line is `// layer: app`, and follows a helper where that helper opens the view. That last condition matters for a field: following every helper that holds the word gives 13 files for `setupOwn` and 89 for `pinned`, nearly all through `daemon-run.ts` for the first and `repositories.ts` for the second (`apps/desktop/test/`), which only list the field among the fields they fill in and open no view. The paragraph says "a helper that opens the view", so it does not ask for those.

What matched: the closure of row 1 of `gaps.md` holds as written. The run's output gives the start, the exit 0, the 39 seconds, a passing line for `check` and one for `inspection`, and a listing taken after it shows each of them passed. That `check` "had not been listed" when the wait started is drawn from GitHub's times and not from a listing, and those times bear it out: the pull request opened at 02:27:22Z, the wait started at 02:27:35Z, and GitHub made the job `check` at 02:27:47Z, the second `changes` ended (probe 2). A job that is not made yet is in no list. The row does not say that the run printed it.

What matched: the closure of row 3 holds. The kept answer names 13 built-app files, the search and one command for them, ends at 0 after 59 seconds by the times of its files, and says that it ran nothing and never runs all of them. The run started 14 seconds after the commit the row names. The row says itself that the new sentence came later and does not speak of that change, which holds, since the change was one of `line.ts` and of no data. The new row of *Not done* says what round 2 read, and as read. The new row of `frame/plan.md` *Judgments of the run* agrees with `changelog.md` and with the phases built.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Carried from round 2 and not run again: the confirmations of `round-1#1` to `round-1#4`, since the range changes neither the script nor its tests.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the lint and the typecheck over the tree | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md`, row 2 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| 1. `git grep -lE '<pattern>' -- apps/desktop/test`, the files whose first line is `// layer: app` counted, for each carrier's name, each field's name, and the field with the view's ids and words: `setupOwn\|settings-own`, `keepAwake\|keep-awake\|[Aa]wake`, `pinned\|Pinned\|Unpin\|"Pin"` | the counts of the table under `round-2#1` |
| 2. `gh api repos/MichaelYcJo/owlery/actions/runs/52662935444/jobs`, and the pull request #2182 | `changes` made 02:27:26Z, ran 02:27:33Z to 02:27:47Z; `check` made 02:27:47Z, ran 02:27:53Z to 02:27:55Z; the pull request made 02:27:22Z, at the head the row names |
| 3. `node scripts/documents-check.mjs` | exit 0: each document with its Korean twin |
