# Implementation Plan: a kept directory is let go from the window (#2023)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Each act is one commit in the main checkout, on its branch, at the person's press, and is not pushed | The checkout stands on another branch than the one the person means: the dialog names the branch before the press | `chosen`: the settle reads that commit, so the directory goes in the same run, and the settle's commit and today's carry already land there |
| "Mark taken" is one press, with no words asked | A press by mistake marks a step nobody took: the commit is not pushed, so it can be taken back with git, and the settle is a second press | `chosen`: it is what the same press does in the work item's view |
| A step has no carry | A person who wants an issue copies the text by hand, as in the view | `chosen`: Owlery files no finding by itself, and a carry would be a second road for the same text |
| The ruling is an `answered` question whose grounds open `On question <id>: ` | An earlier build keeps the directory until it is updated: nothing is lost by it | `chosen`: the record keeps who answered, and a release does not list it as a decision made without asking |
| The plan's open phases go to one issue by one press, as `deferred #<N>` | Two phases given up for two reasons share an issue: the person can name each in its text | `chosen`: the settle gives one row for the plan, and the plan's reader takes the form |
| A record that does not read, and a branch's own work, have no press | A person has to edit a file or wait for a merge: the row says which | `chosen`: a press would remove what nobody could read, or the records of work still running |
| The carry's dialog and messages take these rows, beside the decision | A change of one kind breaks another: the cases of a decision's carry stay as they stand | `chosen`: the issue's draft, the lost answer of GitHub and the second press are solved there once |
| Take the check and the commit out of the decision's carry into a module both call | The carry changes its behaviour by the move: its cases hold it | `chosen` over a second copy, which would refuse other states than the first |
| The wording of the rows, sentences and labels of the new dialog | | `left to the build`: no program reads them, `docs/design.md` gets the form in the same phase, and the scenarios state what each has to say |
| Whether the dialog of an answer shares its parts with the carry's | | `left to the build`: a person meets the same dialog on either way |
| The order of the presses in a row and where a refusal is drawn | | `left to the build`: no other person, program or phase breaks on it, and the screenshots show it to the review |
| Which helper of `apps/desktop/src/daemon/record-in-checkout.ts` takes what | The later phases call it | `left to the build`: the builders of phases 2 and 3 read what phase 1 took in `trail/phases/phase-1.md` under `## What this phase found` |

## Phases

In each row, *the suites* are: `pnpm --filter @owlery/desktop run typecheck`; `node scripts/documents-check.mjs`; in `apps/desktop`, `node scripts/test-in-electron.mjs test/<file>` for each test file the phase changes and each that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints; `pnpm --filter @owlery/desktop run test:app` once at the phase's end; and `pnpm --filter @owlery/desktop run screenshots`, with the shots of the settle's dialog committed.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A person marks a step taken from the row that keeps its directory, and the settle then removes it; every row that no press ends says what does. *Scope* items 1, 4 and 5, H1, H2, H4 for a step, R1 | The suites. On the real path, for "The settle then removes the directory in the same run" with a step: the built-app case of S2, on a repository git made. For "A directory kept for a reason only the records can end says so": the case of S6 on the plan the daemon gives. No case has a stand-in | 7e1af9859 |
| 2 | H1, H2, H4 | A person answers an open question, a stage's question or an open row of the closing memo in the dialog, and the settle then removes the directory. *Scope* items 2 and 6, H4 for those three, R2, R4 | The suites. On the real path, for "the question is ruled": a built-app case that answers a stage's question and settles, on a repository git made. For the role bundle's sentence: the case of `apps/desktop/test/role-bundle-frame.test.ts` that reads the file in the tree; the act that applies it is the person's, after a part is given up | f3b35fb88 |
| 3 | H1, H4 | A person carries a question, an open row of the closing memo or the plan's open phases to an issue, and the settle then removes the directory. *Scope* item 3, H3, H4 for a carry, R3 | The suites. On the real path, for "goes to an issue": one carry by the daemon's code through the machine's own `gh`, to issue #2023, which exists, from a scratch repository whose `origin` names this repository. It reads the issue and writes nothing on GitHub; then the settle, and `git log`. The orchestrator takes it. Bound: 10 minutes. Stages: make the repository, carry, settle, read. Limits outside the repository: the network, `gh`'s sign-in and GitHub's limit of requests in an hour. A new issue is not opened: the cases hold that with a stand-in, and the call that opens one is unchanged | 472df3b94 |

Each phase is one crafter's spawn. Phase 1 can merge alone; the whole closes the issue, so one pull request takes the three.

## Overlap with the release

Read on 2026-12-27, from each item's frame or branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1744 with #2010 | `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/settle-removal.ts`, its new `apps/desktop/src/daemon/plan-parts.ts` and `apps/desktop/src/daemon/memo-openings.ts`, the rule on the settle in `docs/architecture.md`, *4. The closing memo* of the role bundle | #1744 | Two of this work's rows are its reasons. The build starts once it merged |
| #2048 | The rows of a returned decision and their presses: `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/decision-carry.ts` | Either | The later one gives the row of the other its press: `ends` with `take` on the returned decision's row |
| #2072 | `apps/desktop/src/renderer/settle.ts`, `apps/desktop/src/renderer/carry.ts`, the table of the daemon's handlers | Merged | It moves what holds the window: an answer of the daemon that comes while a button is held is drawn once the button is let go (`apps/desktop/src/renderer/answers.ts`). The new presses follow its rule from the start |
| #2013 | `apps/desktop/src/daemon/chain/stage-rulings.ts`, and a step by `owlery` that opens with a question's number | Either | Such a step rules on nothing, there and here. The later one keeps both sentences |
| #2037, #2026 with #2074 | `apps/desktop/src/daemon/decision-record-text.ts` | Either | Each adds a writer beside the others |
| #314 with #2028, #583 with #2065 | `apps/desktop/src/daemon/decision-carry-checkout.ts` and `apps/desktop/src/daemon/worktree-stands.ts`: how git starts and which hooks a commit runs | Either | The new commits go through the same function. Where one of them merges second, it finds that function in `apps/desktop/src/daemon/record-in-checkout.ts` |
| #2016, #1937 | `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/src/shared/protocol.ts` | Either | Lines beside each other |
| #2015 | Which findings a directory is kept for | Merged | The tree above holds it |

#2059 with #2079, #2063, #2097 with #2064 and #2076 with #1843 meet this work in no file it changes for more than a line of text.

## Operational impact

No migration, no setting and no dependency. A window and a daemon of two builds work together as S17 states. An earlier build of Owlery that settles a repository keeps the directory of a stage's question that a person answered here, until it is updated. The release's version is not moved by this work.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006 | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. "Settle the records…" named rows that keep a directory and gave no way to end most of them, so a person edited the files by hand at every release | the diff: `apps/desktop/src/`, its cases, the shots and the documents of the policy root it names | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
