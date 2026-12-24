# Review round 3: 1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition

```aicd
target: fcc76a8bd, fixes 5bc9fcf00..132b29462
```

## Findings

This round found no defect.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `CLAUDE.md:38` sends a `should` that is put off to an issue where the roadmap has it "filed or added to an issue that already holds it", and closes it `deferred #<issue>`. So the close names the issue on each course `docs/roadmap.md:140` gives. The clause does not say that the issue is open, so it also covers a closed issue that is reopened. S8 of `frame/design.md` says the same, and every other finding that is put off is still closed to the report. Round 2's search, run again, prints the same three lines, and the two of the roadmap agree with the clause.

What matched: whether the change does what the issue asks. The fix files no new issue for a finding that meets no condition, so the item of #1965 on a review's findings holds, and the fix touches no text of the other items.

What matched: whether what worked before still works. The fix diff changes one clause of `CLAUDE.md:38` and one row of the frame. The close to the report, a `must`, a first reopen and a regression read as they did.

What matched: whether the tests protect the change. The fix diff is prose alone and touches no seam, so it owes no break and no case.

The two commands the repository asks of a round name nothing to judge at this commit.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether an orchestrator files by the conditions and reports the rest in a real run | `gaps.md` `## Not verified`, row 1 | the orchestrator of the first framed work item after the merge |
| The broad gate at the work item's last commit, labelled `unverified` | `gaps.md` `## Not verified`, row 2 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; it printed that no file grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, with no line printed |
