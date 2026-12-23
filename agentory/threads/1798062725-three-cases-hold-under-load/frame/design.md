# Design: three cases that fail under load, and two of the same kind

The tree as read at `6c3210540d08bb7f678ff9e4259fb552345288da`.

## Scope

In:

1. **The kept plan's case counts what the window asks for each version (#1707, S1).** In `apps/desktop/test/release-dialog.test.ts`, the case that keeps the plan of the version typed counts the `planRelease` messages the window sends for that version and for the open release's own, in place of the calls of `gh` that list the milestones. After the two reads each count is one: the plan of the version typed is kept, and the setup's plan, which the dialog asks as it opens, is asked once at that opening. A message is counted as it is sent, so the counts do not depend on when an answer comes, and the case does not wait for the setup's. Its comment says what the counts hold. (Amended 2026-12-24 by the orchestrator: round 1's finding 1 showed that the daemon refuses the plan of the version typed before it calls `gh`, so the old count held the setup's call alone, and no plan the dialog dropped could change it. The inspection at `04ad71796` showed that the old count held the setup's plan to one ask, which the count of the version typed alone had lost.)
2. **The failed gate's case keeps the first work item's gate from ending until it has read the second one's hold (#1772, S2).** In `apps/desktop/test/daemon-bring-up.test.ts`, the broad gate's command of the case A8 waits until the case lets it go, and then fails. The command also ends where the case ended without letting it go, so no process stays after a failed case.
3. **The case of a release's hold that begins during a merge's last read asserts only what holds in whichever order the second work item is read (the last comment of #1707, S3).** In `apps/desktop/test/watch-merge.test.ts`, the case A10 of #1739 no longer asserts that the second work item's head was compared with the base. A case of its own in that file holds the fact that assertion stood for (S4): it holds one pull request's comparison in the stand-in for `gh`, has the release's hold begin, and lets the comparison go.
4. **The case that sets the pull request check beside the daemon reads four heads, and compares the names by a call (#1808, S5, S6).** In `apps/desktop/test/inspection-state.test.ts`, the case becomes two. One asks the check's list of closing records and the daemon's about each name, in one start of `python3` and one call. The other runs the check and the daemon's reading end to end at four heads. (Amended 2026-12-24 by the orchestrator: the build found that at three heads an inspection arm of the daemon that lets every path through went unseen, because `PR.md` stands in the gate's input and lapses the gate's arm too. The added head commits a `pr.md` at the repository's top, which lapses the inspection alone.)
5. **The cleanup of the snapshot's hanging filter takes a process that ended for ended (S7).** In `apps/desktop/test/worktree-snapshot.test.ts`, the cleanup sends its signal with no read before it, and a signal that finds no process is no failure.

Out:

1. **Any change of the daemon, the window or the pull request check.** Each failure is the case's: the product did what its rules say in every reproduced run (`frame/grounding.md` F1, F3, F5).
2. **A longer wait or a longer case limit.** The bound of 30 s and the case limit of 60 s stay.
3. **The other cleanups that ask whether a process runs and then end it.** In the snapshot's cleanup the first signal makes the second process end by itself, which is what opens the gap (F9). The others end processes that do not depend on each other. None of them has an observed failure that this work read.
4. **The time of the suite's other long cases.** #1163 holds it.
5. **#1470, #1614 and #1644.** Their causes are not read here, and none is one of the cases above.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The setup's plan is slow | Given an open release whose row offers "Hand over", so the dialog's opening asks the setup's plan. When the call that lists the milestones for that plan comes late. Then, after the two refreshes, the window has asked the plan of the version typed once and the setup's plan once. Where a read of the milestone makes the dialog drop the plan of the version typed, or a draw asks the setup's plan again, a count is above one and the case fails. | The case in `apps/desktop/test/release-dialog.test.ts`, with the probe of `frame/grounding.md` F1, red before the change and green after it, and shown able to fail by `agentic mutate`: the dialog's comparison of the releases in `apps/desktop/src/renderer/release-dialog.ts` keeps what the daemon read of the milestone, and its guard of the setup's ask is taken out |
| S2 The second work item's read is slow | Given two work items of one base, the first bringing its branch up. When GitHub answers the second one's comparison only after the time the first one's gate takes to fail. Then the second pull request still reads as held behind the first before that gate ends. After the case lets the gate go, the first chain stops with `gate failed`, nothing of it is pushed, and the base is merged into the second. | The case A8 in `apps/desktop/test/daemon-bring-up.test.ts`, with the probe of F3 |
| S3 The second work item is read after the hold began | Given the release's hold begins while GitHub answers the first merge's last read. When the second work item's pull request is read only after that. Then no merge is asked, and both pull requests carry the release's hold, as they do where the second was read before. | The case A10 in `apps/desktop/test/watch-merge.test.ts`, with the probe of F5 |
| S4 The hold begins during a merge's reads of GitHub | Given a delegated pull request whose comparison with its base GitHub has not answered. When the release's hold begins, and GitHub then answers that the head lacks two commits. Then the pull request carries the release's sentence and not the base's tip's, and no merge is asked. | A case in `apps/desktop/test/watch-merge.test.ts`, shown able to fail by `agentic mutate`: the second judgment of the merge in `apps/desktop/src/daemon/daemon-pull-request.ts` takes the hold as the first judgment read it |
| S5 The names | Given the records' directory `agentory/threads/1-x`. When the check and the daemon are each asked whether a path is a closing record. Then both take `trail/gate.md`, `inspection.md`, `trail/refusals.md`, `pr.md` and `pr.ko.md` in it, and both refuse `trail/pr.md`, `PR.md`, `pr.md.txt`, `pr.ko.md.txt`, `trail/pr.ko.md`, `pr.ko/x.md` and `pr.ko.txt` in it, `agentory/threads/2-y/pr.md` and `pr.md`. | A case in `apps/desktop/test/inspection-state.test.ts` that calls `closing_records` of the check's script and the daemon's own function, shown able to fail by `agentic mutate` on the daemon's list and on the check's |
| S6 The inspection end to end | Given a branch cleared by a chain, whose `config.json` names the records root as the broad gate's input. When commits after the verdict write and edit `pr.md`, write `pr.ko.md` and `trail/refusals.md`, and add a note below the blocks of `inspection.md` and `trail/gate.md`; then one removes `pr.md`; then one writes a `pr.md` at the repository's top; then one writes `PR.md` in the work item's directory. Then the check and the daemon both read cleared at the head before the removal and at the head after it, and both read lapsed at each of the last two heads, each naming the file that commit wrote by its path. | A case in `apps/desktop/test/inspection-state.test.ts` |
| S7 A process that ended by itself | Given the snapshot's hanging filter and the process it started. When the cleanup ends the started process and the filter ends by itself before its own signal. Then the cleanup throws nothing, and it still sends the signal to whichever of the two is there. | The cases of `apps/desktop/test/worktree-snapshot.test.ts`, whose cleanup this is |

## User flow

The work changes no flow a user follows: it changes cases of the suite alone.

## What the daemon could do beyond the issue

- **Tell a case that waited for a state that had already gone from one that ran slow.** Issue #1040 holds the daemon's reading of case times across runs. What this work adds for it: the A8 failure looked like a slow machine for three days, and the last value its wait read already showed the first chain stopped.
- **Count the runs a case failed in, across branches.** #1707's case failed on branches that change nothing it reads, and each was noted by hand. Issue #485 holds the ledger of a case's failures.

Neither is cheap inside this scope, so the work takes neither.

## Data & interfaces

The work has no handover: it is one phase, and no other program or person reads what it adds.

## Rule changes

- nothing
  why: the work changes cases of the suite to the form `docs/testing.md` already asks for, and no rule of the policy root.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The assertion that the second work item's head was compared with the base, in the case A10 of #1739 | `apps/desktop/test/watch-merge.test.ts` | S4's case holds that the release's hold which began during a merge's reads goes before the base's tip |
| The end-to-end reads of the check and of the daemon at one head for each of nine names that only look like a closing record's | `apps/desktop/test/inspection-state.test.ts` | S5's case holds that both lists refuse each name, and S6's that a refused name lapses the inspection in both, with its path. That the check's run lapses at such names stays held by `apps/desktop/test/pr-check-records.test.ts` and `apps/desktop/test/pr-check-gate.test.ts` |
| The end-to-end reads after each of seven commits of a closing record | `apps/desktop/test/inspection-state.test.ts` | S6's two cleared heads hold the same seven changes: the first holds `pr.md` and the other records, and the second the removal of `pr.md` |
| The read of whether a process runs before the cleanup's signal | `apps/desktop/test/worktree-snapshot.test.ts` | The signal's own answer says it |

Framed 2026-12-24 by framer, before the build.
