# Grounding: the window draws the path of each work item

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *The inspection*, "An approval line per work item" | The line holds the four places whatever the route, and is drawn from records, the chain's state and the pane's stage. *Scope* item 5 keeps the places and adds the strip under them |
| `docs/architecture.md` *State lives in three places*, "The inspection sheet is composed from the committed records and the ledger each time it is opened, and nothing of it is stored" | The path is composed the same way at each ask, and H1 stands in no file |
| `docs/architecture.md` *Memory design*, "a feature costs nothing while nobody uses it" | The path is asked for by a view, a preview or a board that shows it, and let go with it (S27, S34) |
| `docs/architecture.md` *Overall layout*, "Each subject of the code stands in a module of its own" | The modules of *Scope* |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "The daemon's code reads that block and no word of the table beside it" | A policy outranks an issue, and #1004 asks for the table to be read. The rule's ground is that a build must not wait on a guess, so the frame changes the rule for the picture alone, reads only a cell in the form the template asks for, and lets no chain read it |
| `docs/design.md` *Principles* and *The voice of the window's words* | Words stand beside each mark, a state is two words at most, and a label is in sentence case (H2, S14) |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | Phases 2, 5, 6 and 7 commit shots, and the views of the run grow by three |
| `docs/testing.md` *The layers* | Each row of the acceptance table names the lightest layer that shows it |

## Facts

- The order by git gives the true order on five work items of this repository. A probe read the records at each branch's head on origin and placed each step by the commit its record names among the commits the head reaches and `origin/release/next` does not. For `1798318086` it gave phase 3, phase 4, review 6 with its fixes, review 7 with its fixes, review 8, tests, withheld, review 9, tests, withheld, review 10 with its fixes, review 11 with its fixes and review 12, and set apart phases 1 and 2, reviews 1 to 5, two runs of the tests and the cleared inspection of the part that merged. Each closed problem's commit stood on the line. `executed`, `node <scratch>/test_tmp_order4.mjs <branch> <work item>`, 2026-12-31.
- The first-parent line does not give that order. The same probe over `git log --first-parent` set reviews 7 to 11 apart as not held, since the branch had merged itself from another checkout. `executed`, the probe's first form.
- An order by number is false. The AgenticSeal plugin's own drawing of `1798318086` put phases 3 and 4 before review 1. `executed`, `agentic path`, 2026-12-30.
- A squash leaves no order between the reviews, the tests and the inspections of the part it merged. The commits those records name are not reachable from the head, as `git merge-base --is-ancestor` said of the cleared inspection's target of `1798318086`. `executed`.
- One path takes four processes of git, 119 to 170 ms for them and the composing on the owner's Mac, over 81 to 477 KB of records. `executed`, the probe. Thirty lanes read two at a time take about two and a half seconds by that number, and each lane is drawn as it answers.
- As built, a path takes the same four processes: the commits of the head and the base, the list of the records, their texts and the line. A step off the line adds one for the base's texts, and S35 one more, which lists the copies of the base, and a third where the local base follows a remote branch of another name, which reads that branch. A table of the frame with a question for a person adds one, which finds the commits of its rows. A base that holds the head itself adds one, which reads the line again from the commit the work was made from. The count grows with no phase and no review (`apps/desktop/src/daemon/work-path-reads.ts`).
- The local base of a clone stands behind the remote's in ordinary use: `release/next` of the owner's clone was 53 commits behind the branch it follows and held no record of `1798318086`, whose merged part the remote-tracking branch holds. One `git for-each-ref` with `%(upstream)` over `refs/heads/<base>` and `refs/remotes/*/<base>` names both copies, and one `git cat-file --batch` answers `missing` for a name that no ref or no file has, and goes on. `<base>@{upstream}` in that batch does not serve: over `refs/heads/<base>@{upstream}` git ended with 128 and answered no later line. `executed`, 2026-12-31.
- The reading as built ran over each branch of `origin` that held records of its own, by phase 1's record, and set two steps apart: a phase whose Status cell reads `done`, and a review whose commit its branch does not hold.
- The rules of S37 to S46 were held against the records of the 417 merged pull requests of this repository whose path round 1 composed, each at its head. `executed`, small scripts over `git show` in a copy of the repository, 2026-12-31:
  - Links: 329 `regression:`, 46 of them with no number, 86 `reopens:` and 218 `recurs:`. Each `reopens:` and each `recurs:` names a number. Of the 218, 171 name the review that another link of the same problem names, 7 another one, and 40 stand alone.
  - A problem that came back: 66 work items. In 17 reviews each fixed problem came back, and in 57 some did.
  - The gate's record: 416, of which 316 hold text beside their blocks, so a word for any text would stand on most of them and mean nothing. Each of the 228 lines of a failed run reads in the form of `scripts/gate-record.mjs`. By the rule of *The order of the steps* they give 113 runs that passed on a rerun, in 95 work items, and 44 failed runs, in 43. Four work items hold words in no form. In three of them the words tell of a failed run.
  - The 44 steps more take the paths of more than 12 steps from 164 to 168.
  - Questions: 266 rows a person answers, in 168 work items. By the row's number 19 of them, in 17 work items, were added after a phase was built, and 6 more only look so by their words, since a later commit reworded them. Seven were added by no commit of the line, one of them brought in by a merge. The commits of #1546, #1349, #1326 and #1805 agree: #1546 added its question in the commit that closed review 4. One `git log -p` over the file took 27 ms in the middle and 60 ms at the most.
  - No file of the three numbered folders has another name than its form gives, and no such work item holds a record of a failed run or of comments sent back. Those two are held by cases alone.
- `git rev-list --date-order` keeps parents before children too. Of the 417 paths two change under it, #1818 and #1819, and both then agree with the dates of their commits. `executed` by round 1, `read` here.
- The daemon answers for the text of any file of a work item's directory at the head (`readRecordFile` of `apps/desktop/src/shared/protocol.ts`), so a step with no line on the sheet can open its record with no new request.
- `apps/desktop/src/daemon/record-at-commit.ts` reads every file under the records at a commit with one process and their bytes with another, so the reads need no new way into git.
- The chain's reader refuses a plan written by hand. `apps/desktop/src/daemon/plan-record.ts` takes a Status cell as a commit between backticks alone, and `apps/desktop/src/daemon/plan-parts.ts` reads the hand-written forms too and refuses none. The path stands on the second.
- `apps/desktop/src/daemon/chain/standing.ts` throws on a record it refuses, since a chain must not go on over it. A picture must show the rest, so the path does not stand on it.
- `apps/desktop/src/daemon/inspection-sheet-records.ts` gives the sheet its stages grouped by review. It holds the newest run of the tests and the newest inspection's stage alone, no fold, no question, no count of phases and no order between a phase and a review. It is no source for the path as it stands.
- What the pictures lack today: the approval line counts commits and reviews, and says no phase of how many, no problem, no return and no wait; the sheet lists what was done and not in what order; the pull request's body holds the sheet's text; and no surface shows two work items' waits together.
- A failure of a check goes from the daemon's store once the check runs again (`apps/desktop/src/daemon/check-failures.ts`), so nothing at the base tells a person that a check ran more than once.
- GitHub gives the count of attempts in the answer the daemon already reads. `apps/desktop/src/daemon/head-runs.ts` asks for the workflow runs of a head, and each run in that answer holds `run_attempt`. Of the last 100 runs of this repository that a pull request started, 5 had run more than once, up to 5 times. `executed`, `gh api 'repos/<owner>/<repo>/actions/runs?per_page=100&event=pull_request'`, 2026-12-31.
- The daemon asks for those runs once no listed check runs or failed (`apps/desktop/src/daemon/run-checks.ts`), so the count is read once a rerun passed. A merge on GitHub before that read is the state S22 answers with one more call. `apps/desktop/test/daemon-stay-calls.test.ts` holds how many calls a read makes.
- The ring's sentence is said at the step of the build alone: `apps/desktop/src/daemon/prerequisite-hold.ts` composes it, and `apps/desktop/src/daemon/daemon-prerequisites.ts` asks for it for a chain that rests there or comes there. A chain that waits for a person's answers after its frame does not come there, so its ring stays unnamed.
- A release's pull request opens only once the branch reads settled (`apps/desktop/src/daemon/release-close.ts`), so a close that holds a pull request says that the settle ended. The lane reads that.
- The real *Merges first* cells of this repository's plans hold one number, "either", "this work" and sentences side by side. `executed`, a print of the third column of each table under *Overlap with the release* at the commit read.
- The limit of a file is 1,000 lines (`scripts/file-sizes.mjs`). At the commit read `apps/desktop/src/renderer/renderer.ts` has 981, `apps/desktop/src/daemon/github.ts` 963, `apps/desktop/src/daemon/daemon-pull-request.ts` 996 and `apps/desktop/test/screenshots-views.ts` 969. `executed`, `wc -l`.
- The numbers 12, 6 and 14 of H3 come from the width of the right column, `--facts-width` of 488 px in `docs/design.md` *The layout's measures*, where about three nodes stand in a row, so the short form keeps to about five rows. They come from no run, and no limit outside the repository bounds them.
- GitHub's limit of a body is 65,536 characters, which `apps/desktop/src/daemon/github.ts` holds. How long a Mermaid drawing GitHub still draws is `unverified`. The 60 steps of H4 stand far under what the longest of this repository's work items would write, and the run on the real path of phase 3 answers for a long one.
- `docs/` holds no `README.md`, so no index names its documents. The documents of `## Rule changes` were picked from the tree.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Order the steps by their numbers, phases before reviews | A second part's phases stand before the first part's reviews | It draws a false order, as the plugin's own drawing does |
| Order by the time of each commit | A rebase and a cherry-pick give a commit a later or an equal time | Git's own order says which step a later one stands on, and a clock does not |
| Draw an earlier part's steps in a guessed order | The three inspections of the part of #314 that merged stood among eleven reviews, and no record says where | A group that says it has no order is true |
| Stand the path on the chain's standing | A record by hand makes the whole path go | The picture is then missing where a person needs it most |
| Widen the records the inspection sheet is sent | Each opening of the sheet reads what the path alone needs, and the sheet's groups by review fix a second order | The sheet lists work done and its cost, the path the way it took. They share the readers of the records |
| Store the path in the daemon and send it with each list | Every list carries every work item's path, and memory grows with the work items left open | *Memory design* forbids it |
| Replace the four places by the path | A person no longer sees whose turn it is without reading the last node, and the preview loses the role that failed | The places answer who has it now, and the path how it came there. Q1 offers it to the owner |
| A tab of its own for the path | One more press before the picture is seen | The owner's scope of 2026-12-07 improves the display that stands. Q1 offers it |
| One lane for each role, with time from left to right | Twelve reviews go from side to side past the column's width | The strip wraps, and a bent arrow says the return |
| Take the commits the remote's base holds off the line too | A part merged with its commits kept loses the order git still gives it | The line needs no second base: only the texts say whether a part merged |
| Read the remote's base alone, in place of the local one | A base that lives in the clone alone, or a local merge not pushed, is not seen | Each copy is read, and one that says the same is enough |
| Fetch the base before a path is read | A look at a strip asks the network, and a slow remote holds the picture | The clone's last fetch is read, and S35 says what stands before it |
| Place a phase marked `done` between the phases around it | A phase built after its neighbour stands before it | A guess at the order is what the group exists to avoid |
| "failed", "failed as before" or "passed" for a run that failed only as the base does | The first alarms, the second reads as this work's own earlier failure, and the third is false | "no new failure" is none of these |
| Order every step by the time of its commit alone | A rebase or a wrong clock puts a child before its parent | Git's order stands, and time is asked only where git gives none |
| Say a `recurs:` as one of the two other links, or leave it out | The first says that a fix broke something, which the record does not say. The second cuts an edge #724 names | A kind of its own |
| Say every `recurs:` in words | 171 of 218 repeat the review the same line names already | H1 holds each, and the words say what is new |
| Fixes of a failed run or of comments left out | The strip ends in a failure or a request that looks unanswered | The records close them, and the issue names the fix passes |
| "Tests failed" and "Tests passed" for a run whose failed files passed again | A person reads two runs, and a path grows by 113 nodes that say what one word says | One node, "passed on a rerun" |
| Say of each run with text beside its block that the record holds more | It would stand on 316 of 416 records, most of them with a passed run's line alone | The known forms are read, and the rest is said |
| Look for the word "failed" in the text | A sentence that says that nothing failed reads as a failure | A form is read whole, or not at all |
| Have the gate write a block for each failed run | The records that stand keep their lines, and the block's grammar is shared with the pull request's check | The line is a form already |
| "The record does not say when it was asked" on every question of the table | Git does say it, and the node still stands before phase 1 at first look | Each stands where its row was added |
| Find a question by its words | A reworded row stands late, as 6 of the 266 would | The number of the row stays |
| Place a question older than the line right after the plan | It would claim that the question came before the phases of the part that merged | "Earlier part" claims no order |
| "came back" on the earlier review's note as well | Two nodes side by side say one thing | The review's whole line says it |
| Names of the method as keywords: "Gate", "Frame", "Round" | A person who has not read the method does not know them at first look | The whole line names the method's word where a person needs it |
| Mermaid in the window too | The window loads a renderer of some megabytes for a strip of boxes, and its drawing is no list to a screen reader | The strip is the window's own elements |
| Keep each failed run of a check as an event | A run that fails and starts again between two reads is not seen, so the count is wrong with no sign of it | GitHub's own count is exact |
| Read every row of the overlap table by an agent | Each frame costs a judgment more, for an arrow | A cell in the form is read, and the rest is counted in words |
| Name a ring only where the daemon's own frame stage ends | A frame committed by hand or in a pane closes the ring in silence | The read of the branch covers each of them |
| The board as a group of the inbox | The inbox lists by who must act, and a lane needs the whole width | A screen of its own, as the questions have |
| A unit for the board in `apps/desktop/src/renderer/renderer.ts` | The file passes its limit | Modules of its own |
