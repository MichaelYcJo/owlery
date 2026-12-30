# Implementation Plan: the window draws the path of each work item

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One reading of the committed records in the daemon, asked for by whoever draws it | Three readings disagree, and the body says what the window does not | chosen: the line, the board and the body draw H1, so a fix of the reading reaches all three |
| Each step placed by the commit its record names, among every commit of the branch the base does not hold | An order by number or by the first-parent line is false for a branch with a second part or a merge of itself | chosen: a probe over five work items gave the true order, and a step git does not place is set apart in so many words |
| The path as a strip under the four places, which stay | Without the places a person reads the last node to learn whose turn it is | chosen: the places keep what they do, and Q1 of `frame/questions.md` asks the owner |
| The strip in the window's own elements, and Mermaid in the body alone | A drawing library in the window costs memory and gives a screen reader no list | chosen: a wrapping list of buttons needs none |
| Everyday keywords, and the method's word in the whole line | "Gate" and "frame" say nothing at first look to a person who has not read the method | chosen: H2 is the one place of the words |
| A short form with a fixed rule | A path of thirty nodes hides where the work stands | chosen: H3 keeps the latest steps, each inspection that did not clear and each change of the plan, since those are what a person asks about |
| The count of a workflow's attempts from GitHub | An event kept at each read misses a run that failed and started again between two reads | chosen: the number stands in an answer the daemon reads already. What makes a check run again stands outside this work, which shows it and changes none of it |
| One more call for the runs at the read that finds the merge | A merge made on GitHub right after a rerun leaves the count untold for good | chosen: one call in a pull request's life |
| The *Merges first* cell read where it holds the form, for the picture alone | #1004 asks for those arrows, and the policy keeps a build from waiting on a word of that table | chosen: the rule changes for the board, and no chain reads `order` |
| The ring judged at each read of a branch whose plan changed | A frame committed by hand or in a pane closes a ring that no step of the daemon's chain meets | chosen: one read of a plan that names prerequisites |
| The board as a screen of its own | Lanes in the inbox have no width, and the inbox answers another question | chosen |
| How the four files near the line limit are cut | None: `node scripts/file-sizes.mjs` holds the limit, and no reader stands on where a moved unit goes | left to the build: no other person, program or phase breaks on where a unit goes, since the check holds the limit and the types carry the imports |
| The value of each new token, and the distances in the strip and the board | The shapes read alike at 16 px | left to the build: phases 3 to 8 and the proofer stand on them, and read them in the phase record of the phase that sets them under `## What this phase found`, and the documents hold them after it |
| Each further place, outside `docs/`, that states a fact of `## Statements of a rewritten fact` | A comment says five screens | left to the build: the proofer stands on it and reads the search in the last phase's record under `## What this phase found` |
| How a moving record is held off while a path is read | Two texts of two commits in one path | left to the build: H1 names the one head every record is read at, and no reader sees how |

## Phases

Five parts merge on their own, in this order: phases 1 and 2, phase 3, phases 4 and 5, phase 6, and phases 7 and 8. Phase 3 stands on phase 1 alone and may merge before phase 2. Issue #724 is done with phase 3, the first three items of #1005 with phase 5 and its fourth with phase 6, and #1004 with phase 8. A person has the first picture once phases 1 and 2 merge.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon reads the path of a work item from its committed records, in the order the work took. *Scope* items 1 to 4; H1, H2, H3; S1 to S8, S14, S24 for the request, S33; the sixth row of `## Rule changes`, in both editions | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each new file and each file `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints; `pnpm run typecheck`; from the top, `node scripts/file-sizes.mjs` and `node scripts/documents-check.mjs`. On the real path: a case that composes the path from this repository's own records of the two work items `frame/design.md` *What the window shows* draws, kept as fixtures with the commits of their branches in order, and compares it with the steps drawn there | db5795de8 |
| 2 | H1, H2, H3 | A person sees the path under the approval line, long ones in a short form, and opens a step's record from it. *Scope* items 5 and 6; S9 to S13, S24 for the window; the first, third, fourth and fifth row of `## Rule changes`, and the thirteenth for the strip, in both editions | The commands of phase 1, with the built-app file of the strip and `test/approval-line.test.ts`, `test/inspection-sheet.test.ts` and `test/screenshots.test.ts` where the search prints them; `pnpm run screenshots`, whose view of the strip whole is committed. On the real path: the built-app case, which starts the app and its daemon over a repository whose records it committed, and presses a node | |
| 3 | H1, H2, H3 | A pull request's body carries the path as a drawing GitHub shows. *Scope* item 7; H4; S15 to S17; the seventh row of `## Rule changes`, in both editions; R4 | The commands of phase 1. On the real path, the orchestrator's, since it writes on GitHub: the section composed for `1798318086` and for a path of 60 steps goes into the body of a draft probe pull request of a branch with no change of code, a person's look or a screenshot shows both drawn, and the probe is closed. Bound: 20 minutes, 5 to compose and open, 10 to read both drawings and write the body again, 5 to close. It stands within GitHub's rate of 5,000 calls an hour for a login and its limit of 65,536 characters of a body, and it waits for no check | |
| 4 | nothing | The daemon knows how often GitHub ran a check again. *Scope* item 9; H6; S21 for the count, S22; the eighth row of `## Rule changes`, in both editions | The commands of phase 1, with `test/daemon-stay-calls.test.ts`. On the real path: the changed read, run once through the person's `gh` against a head of this repository whose check ran more than once, which prints its count. It only reads. Bound: 5 minutes, one stage, within GitHub's rate of calls | |
| 5 | H1, H2, H3, H6 | The path ends in what happens now: who has it, what it waits for, and the pull request with its checks and its merge. *Scope* items 8 and 10; H5; S18 to S21, S23, S25; the second row of `## Rule changes`, the first row's words on what happens now, and the thirteenth for the question, in both editions; R1 | The commands of phase 2, with a new view of the screenshot run that shows a question, its answer and a wait. On the real path: the built-app case, in which a chain of the daemon's goes through a stage with the stand-in for the agent; and the orchestrator's, since it spawns an agent: the daemon's chain on one small work item of a scratch repository, read at the end of two stages. Bound: 30 minutes, a frame and a build of up to 12 minutes each and 6 for the two looks. It stands within the account's usage limit | |
| 6 | H1, H2, H3, H5 | A person picks a milestone and sees its work items beside each other, with the release's own steps last. *Scope* item 11; H7; S26 to S28, S34; the ninth and the twelfth row of `## Rule changes`, and the thirteenth for the board, in both editions; R3 | The commands of phase 2, with the board's view of the screenshot run and the measurement of S34. On the real path: the built-app case over a stand-in for GitHub's milestones, and the orchestrator's, since it reads the owner's repository: the board opened on one milestone of this repository in a run of the app as `docs/architecture.md` *Measure before building* has an agent start it. Bound: 10 minutes, one start and one look, within GitHub's rate of calls | |
| 7 | H1, H5, H7 | The board shows who waits for whom, and how many wait for a work item that stopped. *Scope* item 12; S29, S30; the tenth row of `## Rule changes`, in both editions; R2 | The commands of phase 2, with the board's view, which holds an arrow of each kind. On the real path: the built-app case over two plans the case committed | |
| 8 | H7 | Two work items that wait for each other are named as soon as the second plan is committed. *Scope* item 13; H8; S31, S32; the eleventh row of `## Rule changes`, in both editions | The commands of phase 1, with `test/daemon-prerequisites.test.ts`, `test/prerequisite-hold.test.ts` and the built-app file of the board. On the real path: the case of `daemon` that commits both plans with git and reads the notification's message from a connected client | |

## Overlap with the release

Each branch was read on origin on 2026-12-31. Every work item of release 0.23.0 merges before this one, since nothing of 0.24.0 merges before v0.23.0, and each phase is built on the base that holds it.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2187 | `apps/desktop/src/renderer/sheet.ts`, whose press phase 2 calls; `docs/design.md` *Components and their states*, both editions | #2187 | It keeps the sheet that stands while its answers are asked anew, and a node's press scrolls that sheet. Its frame stands on its branch and its reviews ended |
| #2173 | `apps/desktop/src/renderer/index.html`; `docs/design.md` and `docs/architecture.md`, both editions | #2173 | A smaller change of the same style sheet, of release 0.23.0 |
| #2037 | `docs/architecture.md` and `docs/product.md` *The inspection*, both editions, and `apps/desktop/src/daemon/pull-request-send.ts` | #2037 | Its later part changes how a body's send finds the route, and phase 3 adds a section to that send |
| #314 | how the daemon starts git, in `apps/desktop/src/daemon/github.ts` and `docs/architecture.md` | #314 | The path's reads take the starters it leaves, so no second change of them is owed |
| #1469 | the framer's text and the template of the plan in `apps/desktop/role-bundle/`, whose *Merges first* cell H1 reads | #1469 | It may change the cell's words, and H1 reads the form that stands then |
| #2194 | `apps/desktop/src/daemon/daemon-release-close.ts`, whose state the release's lane reads | either | This work changes no line of the close |
| #2180, in the later part of #2128 | the watch of a pull request, `apps/desktop/src/daemon/pull-request-watch.ts`, whose read phase 4 has keep the attempts | #2180 | A small change of release 0.23.0 |
| #2200 | how a pane's chain reads the route, which H5 shows | either | H5 reads the stage the command says and no route |

#2061 changes files of the suite alone, and #2198 gives a rename the worktree's turn, which this work neither changes nor reads, so neither meets it.

## Operational impact

No migration and no dependency is added. The stored pull request of `repositories.json` gains one optional list (H6), which an earlier build drops at its next write, and a work item in the lists gains one optional field (H8). A client of an earlier build reads past both. The daemon makes one more call of GitHub in the life of a pull request whose merge it finds. The version does not move here: the release's settle moves it.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-31 | Which of *Cases left out* are decided, and what waits: the four rows of #1005 and of the overlap's words are deferred with nothing owed; the row on a release Owlery did not open, and where the path stands, wait for the owner (Q1 and Q2), who was asked that day. Phase 1 needs neither answer, so it is built now; phases 2 and 6 take the default where no answer came by then | `frame/questions.md`; `frame/design.md` *Cases left out* | `CLAUDE.md`, the bullet on every work item that can start |
