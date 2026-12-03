# Inspection: 1796278922-the-roadmap-closes-milestones-3-and-4-each-on-its-own-walk

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at `78271988` and only records follow it | `trail/gate.md`, `gaps.md` row 1 | `git log --ignore-submodules=none --no-merges --name-only 78271988..HEAD ^e71a17ad`; `git merge-base --is-ancestor 78271988 HEAD` | holds (read): ancestor, and the only later commit `58840fd0` touches `gaps.md` and `trail/gate.md` under the work item's directory. The gate itself was not re-run (rule 2) |
| The pull request body is the records' own text | pr body file | `agentic pr-body <item> --body <file> --base e71a17ad --check` | holds (executed): exit 0 |
| Both editions of `docs/roadmap.md` state the walks of milestones 3 and 4 run together after milestone 4, in `owner: by hand`, with the owner's words and date, and that milestone 3 closes on its agent work | `changelog.md`, issue *Done when* 1 | `git diff e71a17ad...HEAD -- docs/` | holds (executed): `docs/roadmap.md` and `docs/roadmap.ko.md` each change one bullet, naming 2026-12-03, #57 and #550, the quote as `routing.md` gives it, and the closing on agent work |
| #57 and #550 stand in `owner: by hand` | `docs/roadmap.md:118` | `gh issue view 57` and `550` `--json milestone` | holds (executed): both `owner: by hand`, open |
| The descriptions of GitHub milestones 3 and 4 say the same | `gaps.md` *Not done*, issue *Done when* 2 | `gh api repos/MichaelYcJo/owlery/milestones/3 --jq .description`, and `/4` | holds (executed): each says the milestone closes on its agent work and that the walk of both runs together once milestone 4 is built, in `owner: by hand`, 2026-12-03, #722 (milestone 3 also names #57 and #550) |
| No sentence of the roadmap still has a person's pass through the built app close each milestone | `changelog.md` | `git grep -n -i -E "walk\|closes the milestone\|pass through" -- docs/roadmap.md docs/roadmap.ko.md` | holds (executed): remaining "walk" hits are dated statements of shipped releases' rows, which `gaps.md` says stay as they were |
| The owner's quote appears verbatim | `routing.md` *Why this way* | `git grep -c -F` on the quote's first clause in both editions | holds (executed): one hit in each edition |
| The `Closes #722` line | `pr.md` | read against the issue's two *Done when* items | holds (read): both items are met, the tree's for the first and the GitHub descriptions' for the second |
| No `## Removes` row and no removal in the changelog | no frame, `changelog.md` | read | holds (read): none stated |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | no frame; `routing.md` fixes the scope as the issue's *Done when* | the issue body, the diff | none |
| the build | two one-bullet edits to `docs/roadmap.md` and `docs/roadmap.ko.md`, and two GitHub descriptions | the issue, the changelog, the GitHub descriptions as read | none |
| the last round | none: `routing.md` says straight to the PR | `routing.md` grounds read against the diff (a documentation pass) | none |
| the changelog | both editions state the walks run together and milestone 3 closes on agent work; the milestone descriptions say the same | the diff and the descriptions | none |
| the orchestrator's part of the pull request body | `Closes #722` | the issue's two items, both met | none |

```iadd
target: 58840fd0d4c0daddbb6f9f407ee5a8deeac4cbcb against e71a17ad58da212a9c210397774f05681cb1e71d
Verdict: cleared
```
