# Design: the window draws the path of each work item

The tree as read at `dfcd9af6bb7378e28d501132e3c3f12f75e3445d`.

## Scope

A person sees at a glance where a work item stands, how it came there and what it waits for. Each step that ended is a small node with one keyword and a short note. A decision is a branch with its answer on it. A node opens the record behind it. This frame covers issues #724, #1005 and #1004. The daemon composes the path once, and the approval line, the pull request's body and a release's board all draw that one reading.

In:

1. **The path is one reading of the committed records.** A pure module, `apps/desktop/src/daemon/work-path.ts`, composes H1 from the texts of the records at the head commit and from the commits of the branch. `apps/desktop/src/daemon/work-path-reads.ts` makes the git reads and answers a client's request. `apps/desktop/src/daemon/gate-lines.ts` reads the lines the broad gate leaves in its record beside the blocks. The type stands in `apps/desktop/src/shared/protocol-path.ts`.
2. **The order comes from git, and a step whose place git does not give is set apart.** *The order of the steps* below states the rule.
3. **Each step has one keyword and one whole line**, from `apps/desktop/src/shared/path-words.ts` (H2). The window, the pull request's body and the board use no other words for a step, except that H4 words a question with no answer otherwise in a body.
4. **A long path has a short form**, from `apps/desktop/src/shared/path-short.ts` (H3).
5. **The strip under the approval line draws the path**, in a work item's view and in its preview. `apps/desktop/src/renderer/path-strip.ts` draws it and `apps/desktop/src/renderer/view/path.ts` decides what it holds. The four places of the line stay above it and say whose turn it is.
6. **A press on a node puts the inspection sheet in front at that step's own line, with its record open.** Where the sheet has no line for the step, as for a question, comments sent back or the record of a failed run, the record opens at the top of the sheet under the step's name. In the preview a node is no button.
7. **The pull request's body carries the path**, folded, as a section with its own markers (H4), from `apps/desktop/src/daemon/path-section.ts`.
8. **The path ends in what is happening now**, from `apps/desktop/src/shared/path-live.ts` (H5): the stage at work, the wait and what it waits for, fixes that no later review has read, the pull request, its checks and the merge.
9. **The daemon keeps how often GitHub ran a workflow again** at each head of a pull request it read (H6), from `apps/desktop/src/daemon/workflow-attempts.ts`.
10. **The crafter's place counts phases and no longer commits** where the work item's plan has phases (`## Rule changes`).
11. **A board draws a milestone's work items beside each other**, one lane each, on a screen of its own that the sidebar opens (H7). `apps/desktop/src/renderer/board.ts` draws it and `apps/desktop/src/renderer/view/board.ts` decides its lanes. Its last lane holds the release's own steps.
12. **The board draws each wait between two lanes as an arrow with words**, and says how many work items wait for one that stopped. `apps/desktop/src/renderer/view/board-arrows.ts` places the arrows.
13. **A ring of work items that wait for each other is named once the frame that closes it is committed** (H8), whoever committed it, and not first where a build would start. `apps/desktop/src/daemon/prerequisite-rings.ts` holds the judgment.

`apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/daemon/daemon-pull-request.ts` stand close to the 1,000 lines a file may hold (`frame/grounding.md` *Facts*). What this work adds for them stands in the modules above, and each phase that adds a line to one of them moves out what it needs so that `node scripts/file-sizes.mjs` passes. The new views of the screenshot run stand in `apps/desktop/test/screenshots-path.ts` and `apps/desktop/test/screenshots-board.ts`, and the entry `screenshots` of `Check inputs` in `agentory/config.json` names both.

Out:

- A renderer of diagrams of the owner's own, in another repository. The strip and the board are drawn with the window's own elements, and the body with Mermaid, which GitHub draws.
- Steps that have not begun. The path draws no step to come but the one the work item waits at.
- A motion that shows progress. The mark of the step at work turns as the mark of work does today, and nothing else moves.
- Decisions the orchestrator made without asking. The view lists them already, under "Decisions".

### The order of the steps

A false picture costs more than a missing one, so each step stands where git puts it.

- The line is every commit the head reaches and the base branch does not, parents before children. Between two lines that a merge joined, and that git gives no order, the time of each commit decides.
- A step stands at the commit its record names. A phase stands at the latest commit its Status cell names that closes no problem, or at the latest it names where each of them closes one. A review stands at its `target:`, a run of the tests at its `run:` commit, at its failure's `head:` or at the commit its line names, an inspection at its `target:`, and comments sent back at their batch's `head:`.
- Fixes answer a review, a failed run of a check, or comments sent back, and are a step wherever a record closes one of these as fixed. They stand at the latest commit those closes name, and never before the step they answer.
- Where two steps name one commit, the order is a question of the frame's table, phase, fixes, review, tests, inspection, and last the comments sent back, which were sent on what that commit held.
- A changed plan stands after the fixes of the round its record names, and after that round where it has none. Where the record names no round by its number, the change has no known order.
- The route comes first, then the questions asked at the outset, then the plan, then the questions the plan left. A stage's question stands after the step it was asked at.
- A row of the frame's table of questions stands at the first commit of the line that added a row of its number, since a run adds rows late and rewords them. A merge that brings a row in does not add it. So a question of the frame's own commit follows the plan, and one that was added after the fourth review follows that review. A row that no commit of the line added is older than the line and stands in "Earlier part". A row with no number has no known place and stands under "Order unknown". A question of the table that stands on the line comes after the group "Earlier part" where that group stands after the plan.
- A step whose commit the line does not hold, and whose record the base holds with the same answer, belongs to an earlier part that merged. Those steps form one group, "Earlier part", after the plan. Where the branch holds reviews with a lower number than the group's last, as where it was cut before that part was done, the group stands after the last of them, with its fixes, and with the changed plan and the stage's questions that stand after them. The fixes stay behind the group where a newer review of the branch stands before them. Fixes the group holds without their review place it in the same way after that review. A group with neither a review nor such fixes stands after the plan, since no number says which reviews it came after. The group lists questions, phases, reviews, tests, inspections and comments sent back by kind and by number, with no joint between kinds, since a squash leaves no order between them. Fixes there stand in no step of their own where the step they answer stands there too, since that step says what was fixed.
- The base's record is read at each copy the clone holds of the base branch, and one that says the same is enough: the local branch of the base's name, the remote-tracking branch that local branch follows, and, where no local branch of the name stands, each remote-tracking branch of that name. A local base that nobody pulled then hides no part that merged. Owlery fetches nothing for it and moves no branch.
- Every other step whose commit the line does not hold, or whose record names no commit, stands in one group at the end, "Order unknown". A phase whose Status cell reads `done` is one of them: it was built, and its record does not say when. The group's whole line opens "Owlery does not know when these steps happened, since it found no commit of this branch for them."
- **The gate's record is read by its forms.** Each `run:` block is a run. Each line of the form `scripts/gate-record.mjs` writes is read too, and the sentence Owlery's chain writes of an earlier run (`apps/desktop/src/daemon/chain/says.ts`). A line, with the next line at the same commit where that one says the files ran again, is one run, which failed where the last of the two names a failed file. The last run told in lines above a block of the broad gate, at the block's commit, is that block's own and no step beside it, unless it failed for good and the block does not say that it fails as the base does: then the two are two steps (S41). The chain's sentence of an earlier run tells of the run below it, whatever that run's own line says, and gives it no count of files. The line of where a check ran, which Owlery writes above the block of each run that passed, tells of that run whether it names files git ignores that changed while a stage ran, and whether it names stages that were not read (`apps/desktop/src/daemon/gate-where.ts`). Where it names neither it tells nothing. For a run that fails only as the base does, `failedIn` counts the files its block names. Any other run that failed is a step, and any other that passed is none, since only the block says that the whole gate passed. A failed run that a failure's record tells of too is one step, the failure's.
- **Words beside a block that are in none of these forms are not read, and the path says that they are there.** It never says what they may mean. The line of the skipped files, in the forms of `scripts/gate-skipped.mjs`, is known and says nothing of a failure, so it is passed over. So are the two paragraphs Owlery's own chain writes above a block beside its sentence of an earlier run: the processes a run left running (`apps/desktop/src/daemon/gate-leftovers.ts`), and that the pass of an earlier failure rejected it (`apps/desktop/src/daemon/gate-stage.ts`), which the failure's own step says.
- A failed run that no record tells of, such as one that was stopped or that ended in a type error under a gate with no failure's record, is not in the path. The path claims no more than its records.
- A record that stands and does not read is no step, but for the plan, whose phases that read still give theirs. A gate's record that gives no step, an inspection with no verdict's block, and a file in `trail/rounds/`, `trail/comments/` or `trail/gate-failures/` whose name is not the one its form gives do not read. A gate's record with words in no form below its last block is named too, and its runs still stand. The strip says under it how many records Owlery could not read, and names each to the pointer and to a screen reader.

### What the window shows

The path opens with the route the work takes. The strip and the board's lanes leave that step out: the section's heading names the route already, beside "Approval line", and a lane shows how far the work came. The pull request's body draws it, since no heading there names it. The drawings below are the strip's.

The strip stands under the four places, in the same section, and wraps in the right column's width, which holds about three nodes in a row. Two merged or partly merged work items of this repository, drawn from their records on origin as read on 2026-12-31:

The short one is `1798317026-a-refused-read-tells-the-folder-went`, merged as #2089. It has one phase and two reviews, and its steps are few enough to stand whole.

```
Approval line   Whole Owl Chain
  Framer        Crafter       Proofer       Inspector
  Skipped       1 phase       2 rounds      Cleared

  ● Plan 1 phase ── ● Phase 1 ── ● Review 1  4 problems
  ↩ Fixes 4 fixed ── ● Review 2  no problem
  ● Tests passed on a rerun ── ◉ Inspection cleared ── ● Pull request merged
```

The long one is `1798318086-a-session-writes-no-ruling-in-owlerys-name`, whose first part merged as #2159 and whose second part runs. Its short form:

```
  Crafter       Proofer       Inspector
  4 phases      12 rounds     Withheld

  ● Plan 4 phases ── ▣ Earlier part merged ── ▣ Phases 3–4
  ▣ Reviews 6–8  8 problems ── ◉ Inspection withheld ── ▣ Review 9  1 problem
  ◉ Inspection withheld ── ● Review 10  2 problems ── ↩ Fixes 1 fixed
  ● Review 11  2 problems ── ↩ Fixes 2 fixed ── ● Review 12  1 problem

  [Show every step]
```

"Show every step" opens the same strip with every step, and "Earlier part" opens into its own list:

```
  ● Plan 4 phases
  ▣ Earlier part, merged
      Phase 1 · Phase 2
      Review 1  4 problems · Review 2  2 problems · Review 3  3 problems
      Review 4  no problem · Review 5  no problem
      Tests passed on a rerun · Tests passed
      Inspection cleared
  ● Phase 3 ── ● Phase 4 ── ● Review 6  6 problems ── ↩ Fixes 6 fixed
  ● Review 7  1 problem ── ↩ Fixes 1 fixed, came back ── ● Review 8  1 problem
  ● Tests passed ── ◉ Inspection withheld
  ● Review 9  1 problem ── ● Tests passed on a rerun ── ◉ Inspection withheld
  ● Review 10  2 problems ── ↩ Fixes 1 fixed
  ● Review 11  2 problems ── ↩ Fixes 2 fixed ── ● Review 12  1 problem

  [Show fewer steps]
```

The whole line of "Review 7", which the pointer, a screen reader and the keyboard's focus get: "Review round 7 found 1 problem, which must be fixed. It came from the fixes of round 6. It was fixed. It came back in round 8. The problem: “Owlery holds an answer's route after the answer was committed or taken back, so it writes that route over the person's later act and refuses the same route in the view as "already" chosen”." The whole line of review 8 says "It came back from round 7." The whole line of the tests after review 9: "The broad gate, the run of all the tests, passed. It failed at first in 3 test files, which passed when they ran again." The whole line of "Phase 3": "Phase 3, built: A commit Owlery makes for the person takes no change of routing.md or of the frame's questions.md that is not Owlery's own."

Eleven phases and ten reviews, with one inspection withheld after the eighth, give in the short form:

```
  ● Plan 11 phases ── ▣ Phases 1–11 ── ▣ Reviews 1–8  21 problems
  ◉ Inspection withheld ── ● Review 9  1 problem ── ↩ Fixes 1 fixed
  ● Review 10  no problem ── ● Tests passed ── ◉ Inspection cleared
```

A work item with a plan and no step after it shows "Plan" alone. One with no record, or on the direct route the person chose, shows no strip.

A question with its answer, and a wait, as the owner asked for them:

```
  ● Plan 3 phases ── ◆ Show the count? ─ Only on hover ─ ● Phase 1
  ◌ Waits for "Name the closed account"
```

The board, for the milestone the person picked:

```
Board   [release: 0.24.0 v]                      6 work items, 1 needs you

  Draw the path          ● Plan ── ▣ Phases 1–2 ── ● Review 1 ── ◌ Fixing
    │ after it merges
  ▼ Path in the body     ● Plan ── ◌ Waits for "Draw the path"
  Rename and commit      ● Plan ── ● Phase 1 ── ✕ Stopped      1 waits for it
  #2200 a chain that a session runs…      No work item yet
  Release 0.24.0         ◌ Settle ── Release pull request ── Tag
```

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| #1004: "The release's own steps: its settle, its pull request and its tag, as the last lane" | A milestone whose release was not opened with Owlery | No board stands at the base. The daemon holds a release's steps only in the releases it opened: `apps/desktop/src/shared/protocol-release.ts` says that a `Release` holds "its close, or null until the daemon first reads it", and only a press of "Open a release" makes a `Release` | The last lane names the milestone and says that Owlery opened no release for it, so it has none of its steps to show | #1004 has the lanes read from the daemon's state, and that state holds nothing here. A guess from names of branches and titles could show a step that did not happen | A read of GitHub for each pick of a milestone: the pull requests into the default branch, the tags and the settle's commit, with a rule that ties each to a milestone by its title. Q2 of `frame/questions.md` asks the owner | `open` |
| #1005: "with each rerun of a check" | A rerun of a check that no GitHub workflow runs, such as another service's | The list holds the newest run of each check alone: `apps/desktop/src/daemon/check-failures.ts` says of a failure "because the check passed, runs again or the head moved, stands no more" | The path shows the check's newest state, and no count | GitHub gives the count of attempts for its workflows alone | A record of each earlier answer in the daemon, which holds only what a read met | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; the base shows no rerun at all. GitHub counts attempts for its own workflows alone |
| #1005: "with each rerun of a check" | What each earlier attempt of a workflow ended in | The same as the row above | The node says how often the workflow ran, and not how each earlier run ended | GitHub's list of runs gives the newest attempt's result with the attempt's number. The results of the earlier ones take one more call for each | One call of GitHub for each earlier attempt | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing. The count says that a check failed and ran again, which is what a person asks; one more call for each attempt buys a word nobody acts on |
| #1005: "each fold as a return to the place it went back to" | A frame changed by hand, with no `Reframed` line and no fold decision | No step is drawn. `apps/desktop/src/daemon/chain/record-names.ts` reads a reframe from the line "Reframed <date> by <who>, after round <N>." alone | No step is drawn for it | A commit that touches the frame may correct a word or change the plan, and which it is, is a judgment of meaning | A judgment by an agent for each such commit | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing. A drawn return for a commit that corrects a word would say something false, and which it is takes a judgment of meaning |
| #1004: "read from the frames' *Overlap with the release*" | A row whose *Merges first* cell is written in words, such as "whichever is ready" | No arrow is drawn. The daemon reads no word of that table: `docs/architecture.md` *Code runs the order, the orchestrator judges*, "The daemon's code reads that block and no word of the table beside it" | No arrow is drawn, and the lane says how many orders its plan states in words | What such a row means is a judgment of meaning | The cell's form made strict in the framer's text and its template, and refused where it departs | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing. The lane says how many orders the plan states in words, so the person knows to read them |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The path holds what the records give | Given a work item whose head holds a routing, a plan of two phases, two reviews with fixes, a run of the tests and a cleared inspection, when the path is composed, then it holds one step for each, in the order of *The order of the steps*, and each link of a problem names the earlier review it goes back to | a case over the records of a world, and one over the committed records of `1798317026-a-refused-read-tells-the-folder-went` as a fixture, which fails where a step is missing or added |
| S2 No review yet | Given a plan with one phase built and no review, then the path holds the plan and that phase alone | a case of `logic` |
| S3 A part that merged | Given a head whose first two phases, five reviews and first inspection merged by a squash, then those steps stand in the group "Earlier part" and the later ones in git's order after it | a case of `process` over a world whose first part is squashed into the base |
| S4 A record written by hand | Given a plan whose Status cells hold a commit with no backticks, `done`, or nothing, then the first reads as built at its commit, the second stands under "Order unknown" and its whole line says that it was built, and the third is no step | a case of `logic` |
| S5 A rewritten branch | Given records that name commits the branch no longer holds and the base does not either, then those steps stand under "Order unknown" and no order is drawn for them | a case of `process` |
| S6 A gap in the numbers | Given reviews 1, 2 and 4, then the path holds those three and draws no third | a case of `logic` |
| S7 A record that does not read | Given a review's record with a line the reader refuses, then the path holds every other step and names that record as not read. The same holds for a gate's record that gives no run, for an inspection with no verdict's block, both also where the file is empty, and for a file of the three numbered folders with another name, such as `trail/rounds/review-2.md` | a case of `logic` for each |
| S8 Records a settle removed | Given a merged work item whose directory the base no longer holds, while its own branch does, then the path is read at the branch's head and holds every step. Given a branch that is gone too, then the strip says that Owlery has no records to read for this work item | a case of `process` |
| S9 The strip in a view | Given an open view, when the path answers, then the strip stands under the four places with a node for each step. Until it answers, the approval line stands as it does without a path | a built-app case |
| S10 A list that changes nothing | Given a strip on screen, when a list arrives that changes neither the head nor what the records say, then no request is sent and nothing is drawn again, so the keyboard stays on its node | a built-app case |
| S11 A long path | Given more than 12 steps, then the short form of H3 stands with "Show every step", and the note of a group names each question without an answer and each failed run of the tests in it. A press shows every step and the button reads "Show fewer steps". The choice holds while the view is open | a case of `logic` for H3, and a built-app case for the button |
| S12 A press on a node | Given a strip in a view, when the person presses "Review 7", then the inspection sheet comes in front, scrolled to that review's line, with its record open under it. A press on a question opens its record at the top of the sheet. A press on a group opens the group's steps in the strip | a built-app case |
| S13 The keyboard and a screen reader | Given the keyboard on the strip, then it is a list, each step is an item whose name is its whole line, Tab goes to each button in the drawn order, and Enter presses it. A joint and a mark are hidden from a screen reader, and an answer is part of its question's whole line | a built-app case on the roles and the names |
| S14 Colour is never alone | Given each kind and state of a step, then its keyword and note say what its colour and its mark say | a case of `logic` over H2, and the screenshots against `docs/design.md` |
| S15 The body of a pull request | Given Owlery opens a pull request, then its body holds the path's section after the others, closed until a reader opens it. Given Owlery writes the body again, then the section is replaced where it stands and the person's own text stays | a case of `process` over a body with text before and after, and the run on the real path of phase 3 |
| S16 A body that is too long | Given a body whose sections pass GitHub's limit, then the path's section is left out first, before any part of the inspection sheet's | a case of `logic` |
| S17 Text of a record in the body | Given a summary that holds quotes, brackets, a line break, a backtick, an HTML tag, or "fixes #12", then the drawing stays one drawing, and the body closes no issue by it | a case of `logic` over each character, reading the composed text |
| S18 A step at work | Given a chain or a pane's session at a stage, then the strip ends in that stage with the mark of work and, once it ends, in the step it left. A session that Owlery does not run shows its steps once their records are committed | a case of `logic` over H5 |
| S19 A wait | Given a build that waits for another work item, then the strip ends in "Waits for" and that work item's title, or its issue's number where the lists hold none or more than one. Given a question for the person, then it ends in "Needs you" and the question | a case of `logic` over H5 |
| S20 Fixes nobody read | Given fixes of a review, of a failed run or of comments sent back, and neither a review nor a cleared inspection after them, then the strip ends in "Fixes not read yet" | a case of `logic` |
| S21 After the inspection | Given an open pull request, then the strip ends in it and in its checks. Given a workflow that ran three times at the head, then its node says "ran 3 times", once no check the pull request lists runs, whether one failed or each passed, or the merge was found: while one runs, the node may be missing. Given a merge, then it ends in "Merged" | a case of `logic` over H5 and H6, and a case of `daemon` that reads the attempts through the stand-in for `gh` |
| S22 A rerun after the last read | Given a check that ran again and passed and a merge on GitHub before the next read, then the read that finds the merge asks once more for the runs of that head, and the count stands. Where that call fails, a count stored before stands if no check began since, the node says no count otherwise, and no later read asks | a case of `daemon`. The state in which no later read comes: a merged pull request is read no more |
| S23 A lapsed inspection | Given a cleared inspection that a later commit lapsed, then "Inspection cleared" stays where it ended and the strip ends in "Inspection lapsed" | a case of `logic` over H5 |
| S24 A daemon of an earlier build | Given a daemon that does not know the request, then the approval line stands as today with no strip and no error. A window of an earlier build ignores the fields of H6 and H8 | a case that answers nothing, as `apps/desktop/src/shared/protocol.ts` states for `readBackRecords` |
| S25 The crafter's place | Given a plan of three phases with one built, then the place says "1 of 3 phases". At work on the second it says "Phase 2 of 3". With all three built it says "3 phases". With no plan that names phases it says what it says at the base | a case of `logic` |
| S26 The board | Given a milestone the person picked, then each work item of it has one lane with its strip in the short form, archived ones among them, and each issue with no work item of Owlery's has a line that says so, or that it is closed on GitHub. A press on a node opens that work item's view at the step, and one on the pull request opens GitHub. An archived work item has no view: with phase 6 only its pull request opens, and with phase 7 a press on a step of its lane opens the text of that step's record | a built-app case, and the screenshot |
| S27 The board follows the work | Given an open board, when a work item's records or state change, then its lane alone is read and drawn again. When the person leaves the board, then the window lets go of every path the board held | a built-app case that counts the requests |
| S28 The release's lane | Given a release Owlery opened for that milestone, then the last lane shows its settle, its pull request and its tag, each ended, waiting with the daemon's own sentence, or not begun | a case of `logic` over the release's states |
| S29 A wait between two lanes | Given two open work items of the milestone and a plan that is built after the other, or whose *Merges first* cell names the other alone, then an arrow with the words "after it merges" or "merges first" goes from the one to the other. It goes once the first merged. The waiting lane says "Waits for" and the title, and the other "waited for by 1" | a case of `logic` over the placing, and the screenshot |
| S30 A work item that stopped | Given a work item whose chain stopped, or whose pull request was closed with no merge, and two others that wait for it, one through the other, then its lane is marked and says "2 wait for it" | a case of `logic` |
| S31 A ring | Given two plans whose builds Owlery's chain starts, the first built after the second, when the commit lands that makes the second built after the first, then at the daemon's next read of that branch both work items name the ring, and a notification tells the person. No build step is needed. Where the plan is changed so that the ring ends, the next read takes the name away. A work item whose routing gives the build to `the session` stands on no ring, since the person starts that build | a case of `daemon` with one frame committed by the chain and one by hand |
| S32 Two frames that land together | Given both frames of a ring committed while the daemon was closed, then the daemon's first read of each branch names the ring once | a case of `daemon` |
| S33 A folder that is gone | Given a work item whose worktree is gone, then its path is read in the repository's main checkout as its records are today, and where that refuses, the strip says why in one sentence | a case of `process` |
| S34 The memory of an open board | Given 30 lanes, then the daemon reads two work items at a time and keeps none of them once it answered | a case of `process` that counts the reads at once, and a measurement in `apps/desktop/measurements/` |
| S35 A local base nobody pulled | Given a work item whose first part merged by a squash on the remote, and a local branch of the base that does not hold that merge while the remote-tracking branch it follows does, then the first part's steps stand under "Earlier part". The same holds where the clone has no local branch of the base's name. Where no copy of the base in the clone holds the merge, as before a fetch, they stand under "Order unknown" until one does | a case of `process` for each of the three |
| S36 Tests that fail without this work too | Given a run of the tests that failed only in tests the base fails too, and an inspection that cleared after it, then the strip reads "Tests no new failure" and "Inspection cleared", the run takes the mark of a step that ended and none of a failure, and its whole line says that the run failed and only in those tests | a case of `logic` over H2, and phase 2's over the mark |
| S37 Every link of a problem | Given a review whose problems hold a `reopens:`, a `regression:` with and without a number, and a `recurs:` alone and beside one of the two, then the path holds each link with its problem, and the whole line says each in its own words. A `recurs:` that names the review another link of the same problem names is held and not said a second time. A link of a kind this build does not know is said as one it does not know, and never as a fix that broke something | a case of `logic`, and the fixture of `1798318086-a-session-writes-no-ruling-in-owlerys-name`, whose records hold each of the three |
| S38 A fix that did not hold | Given a fixed problem that a later review found again, then the fixes read "1 fixed, came back", or "4 fixed, 1 came back" where others held, and the whole line of that review and of its fixes names the later review. A problem that was turned down and came back is said by its review alone | a case of `logic` for each, and the fixture of S37 |
| S39 A failed run and its answer | Given the record of a failed run closed as fixed, then "Tests failed" is followed at the fix's commit by "Fixes" with the count of failing cases, and the run's whole line says that a fix answered it. Closed with no change, or still open, its whole line says so and no fixes follow | a case of `logic` for each of the three |
| S40 Comments sent back and answered | Given two comments sent back, one fixed and one turned down, then "Sent back" reads "2 comments, answered", its whole line counts both, and "Fixes" follows at the fix's commit. While one of them is open the note reads "2 comments" | a case of `logic` for each |
| S41 A failed run told in the gate's lines | Given lines of a run that failed in two files which then passed again, above a block at that commit, then one node reads "Tests passed on a rerun". Given lines of a run that failed twice at one commit, and a block at a later one, then "Tests failed" stands at the first and "Tests passed" at the second. Given both at one commit, then failed stands before passed. Given a record with the lines alone, as in the middle of a run, then "Tests failed" stands and the record is not named as unread. Given a block of a run that fails only as the base does, then its own lines give no second node | a case of `logic` for each, and one that hands the reader what `scripts/gate-record.mjs` and `scripts/gate-skipped.mjs` write, and what `apps/desktop/src/daemon/chain/says.ts` writes of an earlier run, so a change of a form fails it |
| S42 Words of the gate's record in no form | Given a sentence above a passed run's block that is in none of the forms, then the node reads "Tests passed, with notes" and its whole line says that the record holds words Owlery does not read | a case of `logic` |
| S43 A question asked late | Given a plan with one question, two reviews, and a commit after the second that adds a second row to the frame's table, then the first question stands after the plan and the second after review 2. Where a later commit rewords the first row, it stays where it was. Where the part of the work that held the first row merged, it stands in "Earlier part" | a case of `process` for each of the three |
| S44 Two lines one merge joins | Given a branch that merged a second line of its own commits, with reviews on both, then the reviews stand in the order of their commits' times, whichever line the merge names first | a case of `process` with dated commits |
| S45 A phase whose cell names a later fix | Given a Status cell that names the phase's commit and a commit that closes a problem of review 1, then the phase stands before review 1 | a case of `logic` |
| S46 Words that claim what the record says and no more | Given an answer that neither is nor opens with an option's name, then no option is said to be passed over. Given a Status cell that opens with "open" in any letters, then the question has no answer. Given a plan changed "after round 0", then no review is named. Given a verdict's reason that opens with a small letter, then the line is one sentence | a case of `logic` for each |

## User flow

A person who watches several work items reads the path in a work item's view, opens a step's record from it, and picks a milestone on the board to see its lanes. The work changes that flow, so it owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/src/shared/protocol-path.ts` exports `WorkPath`: `head`, the commit read; `steps`, in the order of *The order of the steps*; `earlier` and `unplaced`, the two groups; `unread`, the paths of the records that did not read whole; `phases`, each phase of the plan whose *Phase* cell is a number, with `number`, `state` (`built`, `deferred` or `open`) and `says`; `unverified`, the newest fixes that neither a later review nor a cleared inspection read, as `{ answers, number }` of that `fixes` step, or null, which it also is where a later review or a cleared inspection has no known order and may have read them; `buildAfter`, the issues of the plan's `build-after:` block, empty for `none`, and null with no block or one that does not read; `order`, each *Merges first* order as `{ issue, first }`, `first` being `it` or `this`; and `orderInWords`, how many orders that table states otherwise. A cell that reads `either`, and an empty one, state no order and count nowhere. Two rows that order one issue both ways, as for two parts of the work, give no `order` and count as one in words. A `PathStep` holds `kind`, `record`, the path of its record from the work item's directory, and the fields of its kind: `route` (`label`); `question` (`asks`, `answer`, `fallback`, `others`, the options not taken); `plan` (`phases`, a count); `plan-changed` (`round`, null where the record names no review by its number); `phase` (`number`, `says`); `review` (`number`, `must`, `should`, `fixed`, `putOff`, `putOffTo`, each place a problem was put off to, `rejected`, `open`, `problems`, their titles, `returns`, one for each `reopens:`, `regression:` and `recurs:` line, as `{ problem, how, round, number }`, and `cameBack`, one for each `reopens:` line of a later review that names a problem of this one, as `{ problem, round }`). In `returns`, `problem` is the number of the problem in its own review, `round` and `number` name the earlier one, and `how` is `again` for a problem that came back though it was closed, `by-fix` for a new one that a change made after that review brought, or `same-place` for one that stands where the earlier one stood. `number` is null where the record names the round alone, which a `by-fix` may. In `cameBack`, `round` is the later review. The kinds that follow: `fixes` (`answers`, `review`, `tests` or `sent-back`; `number`, the review's, or the number in the name of the failure's or the batch's record; `fixed`, a count; `problems`, the titles of what was fixed, which are the failing cases for a failed run; `commits`, those the closes name; and `cameBack`, as a review has it, for the problems it fixed); `sent-back` (`from`, `person` or `pull request`, `count`, `checks`, how many of `count` are failed checks, and `fixed`, `putOff`, `putOffTo`, `rejected` and `open`, which count them as a review's do); `tests` (`outcome`, `passed` or `failed`; `check`, null for the broad gate and otherwise the check's name; `onBase`, true where the run failed only in tests that the base fails too; `rerun`, true where the run passed once what had failed at first ran again; `failedIn`, how many test files it failed in, at first for a `rerun`, and null where no record says; `answer`, `fixed`, `rejected` or `open` for a run that a failure's record tells of, and null otherwise; `notes`, true where words in no form stand above its block; `ignoredChanged` and `ignoredUnread`, true where the line of where the check ran names files git ignores that changed, and stages that were not read; and `commit`); and `inspection` (`outcome`, `cleared`, `withheld` or `undecided`, `says` and `commit`). `commit` of either is the commit the run or the inspection read, as its record names it, whole or shortened: one record holds every run, so a press finds the step's own line of the inspection sheet by it, and no word of a step says it. A phase's `says` is the first sentence of its *Delivers* cell, or null where that sentence opens with a citation of the frame, such as `*Scope*` or `S1`. An `order` is read only where the cell is `#<n>`, or several joined by `, ` or ` and `, or `this work`, whose issues are then the ones the row's first cell names. A client asks with `{ type: "readPath", requestId, workItemId }`, and the daemon answers `{ type: "path", requestId, path }`, `path` null where the head holds no directory of the work item, or refuses as it refuses `readBackRecords`. A client reads past a kind it does not know, and says of a `how` it does not know that it does not know it | phases 2 to 8, and a window of another build |
| H2 | `apps/desktop/src/shared/path-words.ts` gives a step its `keyword`, its `note` and its `whole` line. Keywords: "Route", the question's own summary, "Plan", "Plan changed", "Phase <n>", "Review <n>", "Fixes", "Sent back", "Tests" for the broad gate and "Check" for any other check of the work item's workflow, "Inspection". Notes: a question's answer, or "no answer yet", which H4 words otherwise in a body; "<n> phases"; "<n> problems" or "no problem"; "<n> fixed", with ", came back" where each of them came back and ", <k> came back" where some did, a problem that two reviews reopened counted once, and no note where a failure's record names no case; "<n> comments", "<n> checks" or both, with ", answered" where none is open; "failed", "no new failure" where `onBase` is true, "passed on a rerun" where `rerun` is, "passed, with notes" where `notes` alone is, and "passed"; "cleared", "withheld" or "undecided". No keyword or note holds a commit, an address or a word of the method such as *must*, *gate* or *frame*. The whole line says the problems' titles, how many must be fixed, what was put off and to which issue, the check's name, that a run failed only in tests that fail without this work too, in how many files a run failed, at first or for good, and a verdict's reason after a colon, cut at 200 characters with "…" after it, at the end of a word where one ends near, since a reason is a paragraph and the press opens the whole of it. It says a link by its kind: "came back from round 6", "came from the fixes of round 6", "came from a change made after round 6" where the record names no problem of that round, "is in the same place as a problem of round 6", said only where no other link of that problem names that round, and for a kind it does not know "goes back to round 6 in a way this version of Owlery does not know". It says "It came back in round 8" on the earlier review and on its fixes. Of a failed run it says that a fix answered it, that the answer made no change of the work, that nothing answered it yet, or, where `answer` is null and `onBase` is not true, that its record does not say what was done about it. Where `ignoredChanged` is true it says that files git ignores changed while an agent worked, that the run may have used one no review saw, and that its record says where, and where `ignoredUnread` is, that Owlery did not check those files before and after every stage that could change them. It gives installed packages and build output as examples of such files. The note says neither. Where `notes` is true it says that the record holds words about the run that Owlery does not read. The fixes say whether they answered a review, a failed run or comments. A plan changed after no numbered review says that its record names none. A title or a place that a record writes in backticks stands without them. It says "Review round <n>" for a review and names the broad gate for "Tests", since the places above the strip and the inspection sheet use those words | phases 2 to 8, and a person |
| H3 | `apps/desktop/src/shared/path-short.ts` gives the short form of a path of more than 12 steps, the route left out of the count. It keeps the plan, the last six steps, every inspection that did not clear and every "Plan changed". Of the steps between two kept ones, the phases become one node, "Phases <a>–<b>", and the reviews with the fixes, the tests and the comments sent back among them another, "Reviews <a>–<b>" with the sum of their problems; one of a kind keeps its own keyword. Where more than 14 nodes are left, the route again left out of the count, the oldest after the plan become one, "Earlier steps". Where "Earlier part" stands after older reviews, the nodes before it give way first, to one, and then the oldest after it, to another. A question between two kept steps joins the phases' node, or the reviews' where no phase stands there, and the node's whole line says it; where only questions stand there, each keeps a node of its own. The note of each group names, after its own words, the questions in it that have no answer, "1 question open", and the runs of the tests in it that failed not only as the base does, "1 run failed"; "Earlier steps", "Earlier part" and "Order unknown" are groups too. "Earlier part" and "Order unknown" each count as one node. The nodes hold the route, which the strip and the board leave out | phases 2, 3, 5, 6 |
| H4 | The section of a pull request's body: a line `<!-- owlery:path -->`, a `<details>` whose summary reads "The path of this work: " and the counts of phases, reviews and problems found with the last inspection's outcome, one `flowchart` in a fence `mermaid`, and a line `<!-- /owlery:path -->`. It draws the steps H1 holds, the route first among them, and no live end, whole up to 60 steps and in the short form past it. A return is a dotted edge back to the review or the plan it names, one for each pair of nodes, labelled with what the links between the two say: "came back", "from its fixes", "changed since" for a `by-fix` with no number, "same place" where no other link of that problem names that review, and no label for a kind the build does not know. An answer is its edge's label. A question nobody answered says `no answer` in its node, and `, default “…”` after it where the path holds a default, cut as an answer is. The note of a group says "1 question with no answer" where H3 has "1 question open". No text of the section holds `#` before a number, and each character with a meaning in Mermaid, Markdown or HTML is written as an entity. It stands last in a body Owlery opens, and both the daemon and the command `body` of a pane's chain write it | a person on GitHub, the daemon's next write of the body |
| H5 | `apps/desktop/src/shared/path-live.ts` takes a `WorkItem`, its `WorkPath` and the listed work items, and gives the nodes after the path's last step, each with a keyword, a note, a whole line, a state of `docs/design.md`'s marks and, where a press leads somewhere, where to. In this order, each only where it holds: "Fixes not read yet"; "Inspection lapsed"; the stage at work ("Planning", "Building", "Reviewing", "Fixing", "Testing", "Inspecting"); "Needs you" with the question; "Waits for" with the title of the work item or the number of the issue; "Usage limit"; "Stopped" with the reason; "Pull request" ("draft", "open", "closed"); "Checks" ("running", "passed", "failed") with one node before it for each workflow of which GitHub ran one run again, its name and "ran <n> times"; and "Merged" | phases 6 to 8 |
| H6 | `PullRequest` of `apps/desktop/src/shared/protocol-github.ts` gains `attempts`, optional: a list of `{ head, workflow, count }`, one for each workflow of which GitHub ran one run again at a head of this pull request, `count` being GitHub's `run_attempt`. The daemon stores it from the runs it reads (`apps/desktop/src/daemon/head-runs.ts`), and asks for them for the count's sake where a listed check failed and none runs. It keeps the highest count of each head and workflow, and drops the oldest heads past 20 entries. A stored count goes where a check of the head began since it was stored and GitHub gave no runs at that read, since it may be too low. An entry that does not read is dropped alone | phase 5, and a window or a daemon of another build |
| H7 | The board is the window's sixth screen, `board`, opened by the sidebar's item "Board" after "Questions". It lists the open milestones of the repositories the sidebar shows, and remembers the last one picked while the window is open. A milestone's work items are those whose issue is one of its issues, open or closed, and those that belong to the release Owlery opened for it (`apps/desktop/src/shared/release-members.ts`) | phase 7, and a person |
| H8 | `WorkItem` of `apps/desktop/src/shared/protocol-work-item.ts` gains `ring`, optional: the issues of the ring its plan stands on, from its own to the one that names it, absent on a work item on none. The daemon judges it each time it makes the lists, from what it read of the branches and holds of the work items by then, so a merge and an archive end a ring too, and the notification says "These work items wait for each other, and none starts while they do:" with their titles | phase 8's own window part, the notification, and a window of another build |

## Rule changes

| Rule | Document |
|---|---|
| Under the approval line's places a work item shows the path its committed records give, each ended step in git's order and drawn once, a step whose place git does not give set apart, and then what happens now | `docs/product.md`, *The inspection*, and `docs/product.ko.md`, the same section |
| The crafter's place says how many phases of the plan are built, and counts commits only where no phase of a plan reads built | `docs/product.md`, *The inspection*, and `docs/product.ko.md`, the same section; `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, the same section |
| The strip of the path has one form: a mark, a keyword and a short note for each step, a diamond for a question with its answer on the joint, a bent arrow for a return, a stacked mark for a group, and no colour without words | `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, the same section |
| Each theme gives the diamond, the bent arrow and the stacked mark a shape in its tokens | `docs/design.md`, *The themes* and *Tokens*, and `docs/design.ko.md`, the same sections |
| A step of the path is named by an everyday word and its number, and never by a commit or a word of the method | `docs/design.md`, *The voice of the window's words*, and `docs/design.ko.md`, the same section |
| The path is composed from the committed records at each ask, by one reading that the window, the pull request's body and the board share, and nothing of it is stored. Whether a part of the work merged is read at the local base branch and at the remote's as the clone last fetched it. The fixes of a review, of a failed run and of comments sent back are steps. A failed run is read from its own record or from the lines the broad gate leaves, words in no form are said to be there and not read, and a record that gives no step is named. A question of the frame's table stands where git first shows its row. The steps of a part that merged stand as one group after the plan, or after the last review on the branch whose number is lower than the group's last review | `docs/architecture.md`, *State lives in three places*, and `docs/architecture.ko.md`, the same section |
| A pull request's body carries the path of the work item, folded, as a section Owlery replaces in place and leaves out first where the body is too long | `docs/architecture.md`, *Records are committed to the repository*, and `docs/architecture.ko.md`, the same section |
| The daemon keeps how often a workflow ran at a head of a pull request, from the runs it reads, and asks for them for the count's sake at a read that finds the merge, and at one where a listed check failed and none runs | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, the same section |
| A board shows the work items of a milestone the person picks, one lane each, with the waits between them and the release's own steps last | `docs/product.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, and `docs/product.ko.md`, the same section; `docs/design.md`, *Components and their states*, and `docs/design.ko.md`, the same section |
| The board reads the *Merges first* cell of a plan's overlap table to draw an order between two merges, and no step of a chain waits on that reading | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, the same section |
| A ring of builds that wait for each other is named to the person once the daemon reads the plan that closes it | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, and `docs/architecture.ko.md`, the same section |
| The board reads two work items at a time and holds their paths only while it is in front | `docs/architecture.md`, *Memory design*, and `docs/architecture.ko.md`, the same section |
| The screenshot run holds a view of the strip short, one of it whole with a question and its answer on it, and one of the board | `docs/design.md`, *A pull request that changes the window carries its screenshots*, and `docs/design.ko.md`, the same section |
| The line the broad gate writes of each of its runs is read by the path of the work item too, in the form `scripts/gate-record.mjs` writes and in no other | `docs/testing.md`, *The runs of a work item*, and `docs/testing.ko.md`, the same section |

## Statements of a rewritten fact

### R1 The crafter's place says the number of commits

*Scope* item 10 and the second row of `## Rule changes` change it.

```
git grep -n -E 'number of those commits|그 커밋의 수' -- docs
git grep -n 'buildReached' -- apps/desktop/src/renderer
git grep -n -E '[0-9] commit"' -- apps/desktop/test/approval-line.test.ts apps/desktop/test/view-approval-line.test.ts apps/desktop/test/daemon-reads-build-commits.test.ts apps/desktop/test/screenshots-views.ts
```

| Statement | The build |
|---|---|
| `docs/design.md` *Components and their states* "The note is the number of those commits, and "Built" where there is none to tell." | `rewritten` |
| `docs/design.ko.md` *부분과 그 상태* "메모는 그 커밋의 수이고, 말할 수가 없으면 "Built"입니다." | `rewritten` |
| `apps/desktop/src/renderer/view/approval-line.ts` "How far a role came by what the work item's records say" | `rewritten` |
| `apps/desktop/test/approval-line.test.ts`, `apps/desktop/test/view-approval-line.test.ts`, `apps/desktop/test/daemon-reads-build-commits.test.ts` and `apps/desktop/test/screenshots-views.ts`, each case and view that expects "1 commit" | `stands` where the case's work item has no plan that names phases, and `rewritten` otherwise |

### R2 The daemon reads no word of the overlap table

The tenth row of `## Rule changes` changes it.

```
git grep -n 'no word of the table' -- docs apps/desktop
git grep -n '곁에 있는 표의 낱말' -- docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "The daemon's code reads that block and no word of the table beside it" | `rewritten` |
| `docs/architecture.ko.md`, the same section, "데몬의 코드는 그 블록만 읽고, 곁에 있는 표의 낱말은 읽지 않습니다." | `rewritten` |

### R3 The window has five screens

H7 changes it.

```
git grep -n -i -E 'five screens|four screens|other four' -- docs apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/renderer.ts` "which of its five screens is in" | `rewritten` |
| `apps/desktop/src/renderer/renderer.ts` "Shows one of the five screens beside the sidebar, hides the other four" | `rewritten` |
| `apps/desktop/src/renderer/sidebar.ts` "the four screens it opens" | `rewritten` |
| `docs/testing.md` *The layers* "after the other four layers" | `stands`, since it speaks of the suite's layers |

### R4 The parts of a pull request's body

H4 changes it.

```
git grep -n -E 'inspection section|검수 구역' -- docs
git grep -n 'const MARKERS: readonly' -- apps/desktop/src/daemon/github.ts
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Records are committed to the repository* "Below the inspection section the daemon writes the inspection sheet between two marker lines of its own" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* "`body` composes the pull request body's sections: the inspection section, the inspection sheet, and the screenshots' links" | `rewritten` |
| `docs/architecture.ko.md` *기록은 저장소에 커밋합니다*, the rule that opens "검사는 잡이 쓰는 커밋 상태로", its words on the sections of the body | `rewritten` |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, the rule that opens "칸에서는 세션이 단계를 돌리고", "`body`는 PR 본문의 구역들을 씁니다." | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* and its Korean edition, the rule that opens "After a cleared inspection the daemon pushes the commit it read" | `stands`, since it says when the inspection section is replaced and lists no section |
| `docs/aicd.md` *The inspection and its check* and its Korean edition, the rule that opens "A repository names the check that runs its `Broad gate` command" | `stands`, since it says what the inspection section names |
| `apps/desktop/src/daemon/github.ts` "Every marker line Owlery writes into a body", the list it stands over | `rewritten` |

### R5 The gate's own line is read by the next gate alone

The fourteenth row of `## Rule changes` changes it.

```
git grep -n -E 'The next gate reads of a line|as `scripts/gate-record.mjs` writes it|scripts/gate-record.mjs`가 쓰는 대로' -- scripts docs
```

| Statement | The build |
|---|---|
| `scripts/gate-record.mjs` "The next gate reads of a line its `<head>` and each path in backticks", the words of its head on who reads a line | `rewritten` |
| `docs/testing.md` *The runs of a work item* "The line reads `The gate at <head> ran <what> <range>: <result>. <load>`, as `scripts/gate-record.mjs` writes it" | `rewritten` |
| `docs/testing.ko.md`, the same section, "줄은 `scripts/gate-record.mjs`가 쓰는 대로" | `rewritten` |

## Removes

- nothing
  why: the approval line's four places, the inspection sheet and the daemon's hold of a build each keep what they do. The path draws what the sheet lists, in order, and the sheet stays the place a step's record is read. The rules of `docs/` ask nothing in return for a form that is added.

## What the daemon could do beyond the issue

| Part | What it gives | Cost | In this work |
|---|---|---|---|
| Name a ring when a plan is committed by hand or in a pane, and not only by the daemon's chain | A ring is found when it is made, whoever made it | One read of a plan at each change of a branch's head | Taken, S31 |
| Put each step's time and cost on its node | A person sees which step took the day | Small: the ledger holds both, for the steps the daemon ran alone | Left |
| Copy the path as text | The owner pastes the short drawing in place of a report | Small: H2 and H3 give the text | Left |
| Tell the person when a step they marked has ended | No look at the window is needed for one step | A setting for each work item and one more notification | Left |
| Draw several milestones on one board | A wait across releases is seen | More lanes to read, and a second way to pick | Left |

Framed 2026-12-31 by framer, before the build.
