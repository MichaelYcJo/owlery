# Implementation Plan: terminal-basics reads no keyboard after Cancel on the hosted runner

## Technical context

The tree as read at `d53f585e`.

- `apps/desktop/test/terminal-basics.test.ts`, the case of `frame/design.md` *Grounding* fact 4, which phase 1 changes.
- `apps/desktop/test/terminal-pane.ts`, which starts the app for that file and holds `holdCloseUntilSent`, the way *Scope* item 5's cases hold a `close` event back (facts 2 and 6).
- `apps/desktop/test/built-app.ts`, whose `click` and failure notes the trail names an element as (facts 5 and 7). Phase 1 reads it and need not change it.
- `apps/desktop/src/renderer/tabs.ts`, the three dialogs of fact 3, which phase 2 changes under cause A (fact 1).
- `.github/workflows/check.yml`, which runs the hosted `app` job for a draft pull request (fact 8).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Name the cause with a trail in the page that the case installs before the press, and print it in the failure's message of the read (H1) | Where every hosted job passes the case, the trail prints nothing and names no cause; the row on twenty jobs bounds that wait | chosen: the failed read is an `expect` on what `evaluate` returned, which no note of the harness reaches (fact 5), and only a hosted run shows the failure (fact 9), so the failure itself has to carry what the page held |
| Print the trail on every run, a pass included | Every hosted log carries it, and a passing job shows nothing of the failure | rejected |
| Count the page's frames during the wait with `requestAnimationFrame` | A request for a frame brings the frame on which the page delivers the `close` event (fact 2), so the count can make the failure it observes go away | rejected |
| Put the trail into `evaluate` of `apps/desktop/test/built-app.ts`, for every failed read | The harness does not know which read is a read of the keyboard, so every failed `evaluate` would carry focus events; `built-app.ts` answers for the debugging session, another subject | rejected |
| The trail in `apps/desktop/test/terminal-pane.ts`, beside the other reads of these files | That file answers for the app the terminal files start and the acts they take; a record of focus moves in the page is a subject of its own, which *Scope* item 5's cases in other files read as well | rejected |
| The trail stays in the tree after the fix | A module that no case reads would stay; *Scope* items 2 and 5 read it | chosen: failures on the runner alone recur among the built-app files (fact 9 lists five other files), and a failed read that names where the keyboard was is what #636's note of a page that loaded anew is for a navigation |
| Remove the trail once the cause is named | The next hosted failure of a read of the keyboard starts again from `expected false to be true` | rejected |
| Read the runner through a draft pull request into the release branch, which the orchestrator opens after phase 1's commit is pushed, and whose `app` job it runs again (H2); the draft becomes the work item's pull request at the inspection | Each push to the branch starts `check.yml` and cancels the run in progress (fact 8), so a push while a job runs loses that job; the row on the count lets a cancelled job count neither way | chosen: `check.yml` starts from a pull request's events alone and a draft starts it (fact 8), a push to a branch with no pull request starts none (`CLAUDE.md`), and contract rule 6 withholds a push and a pull request from every agent |
| The crafter opens the draft pull request, as `routing.md` *Why this way* allows | Contract rule 6 withholds a pull request from every agent, so the build stops at the act | rejected |
| A trigger of `workflow_dispatch`, or a job that repeats the file, added to `check.yml` for this work | A change to the workflow for one work item, removed before the merge; a job that repeats one file measures the file alone, which is not the `app` job the issue's *Done when* counts | rejected |
| Read the reruns of the release's other pull requests | Their heads hold no trail, so a failure there names nothing more than run 47246215086 did | rejected |
| Hold a fix to both lines of the issue's *Done when*: the cause named from a failed hosted job's trail, and ten hosted `app` jobs in a row that pass the case at the fix's head | The work takes up to thirty whole hosted `app` jobs before its inspection, the twenty of the bound and the ten of the count | chosen: at the rates of fact 9, ten jobs pass by chance with a probability between about 0.09 and 0.28, so a count alone holds a fix that changed nothing too often; a named cause alone does not show that the fix holds on the runner |
| Hold a fix to the ten jobs alone | A fix that misses the cause passes ten jobs about one time in ten to one time in four (fact 9), and the release's green check stays a matter of chance | rejected |
| Hold a fix to the named cause alone | A fix that misses the cause it names merges with no run on the runner after it | rejected |
| Count the ten as follows: each hosted `app` job at one head counts where the case passed in it, whatever other files did; a job that failed the case starts the count again; a cancelled or skipped job counts neither way; a later commit that changes a path outside `agentory/` starts the count again, and one that changes only `agentory/` keeps it, since `check.yml`'s `changes` job runs no `app` job for it | A counted job that failed another file shows red on the pull request, so the record of the count names the case's result in each job and not the job's | chosen: the count is of this case on the runner, and the other files of fact 9 fail for their own causes |
| Bound the reruns for the cause at twenty jobs at phase 1's head; where none fails the case, phase 2 builds the fix of cause A, its record says that no hosted run showed the cause, and the work stands on the ten jobs alone | Where the rate on the runner has fallen below fact 9's, the cause stays unnamed, and the fix stands on a cause read from the code | chosen: at 8 failures in 67, twenty jobs pass by chance with a probability of about 0.08; an unbounded wait holds every pull request of the release from a green check |
| A wait with `app.until` in place of the one read after "Cancel" | Under cause A the keyboard comes back a frame after the close (facts 1 and 2), and keys a person types at once after "Cancel" go to the page and not to the pane; a wait passes and hides that | rejected |
| Under cause A, give the keyboard back at the close itself, for each dialog of fact 3's class, and let a `close` event delivered after the dialog opened again move no keyboard (*Scope* item 4) | Where the cause is not A, the keyboard comes back sooner and the case still fails on the runner; the row on another cause and S7 catch that | chosen: the keyboard then waits for no frame, which lags on the runner (fact 2) and can on a person's loaded machine |
| Fix the close dialog of panes alone | The two other dialogs of the class give the keyboard back the same way (fact 3), and a person meets the same late keyboard there (contract rule 12) | rejected |
| Where the trail shows a cause other than A, the orchestrator sends phase 2's record to the framer as a fold, and *Scope* item 4 is reframed before the fix is built | A fold costs a framer's spawn between phase 1 and the fix | chosen: another cause puts the fix in another path of the renderer or in the harness, which the frame cannot state before the trail shows it |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 and 2; H1. A row of `gaps.md` *Not verified* for S3, naming the orchestrator, which H2 closes | In `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/terminal-basics.test.ts`; each file that `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the phase's paths, alone under the same command; `pnpm run typecheck`. S1 shown red on the owner's Mac with the dialog's `close` event held back, and its message read for each field of H1. S2 by the file passing with the trail. S3's run on the real path needs GitHub's hosted macOS runner, which the build's machine lacks: the orchestrator takes it through H2 | 13dd46ea |
| 2 | H1, H2 | *Scope* items 3, 4 and 5. The record names the cause from H2's failed job, with its run, attempt and job, which is the first line of the issue's *Done when*. A row of `gaps.md` *Not verified* for S7, naming the orchestrator | In `apps/desktop`: `OWLERY_BACKGROUND=1 pnpm run test:app`, since the phase changes what the built app is built from; each file that `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the phase's paths, under the command of its suite; `pnpm run typecheck`. S4, S5 and S6 each shown red before the fix and green after it, on the built app. S7, the second line of the issue's *Done when*, needs GitHub's hosted macOS runner: the orchestrator takes it at the phase's head, counted as *Alternatives considered* states | not built: the fold of *Judgments of the run* of 2026-12-04 drops it |

The work is one item. Its diff is a test module, reads in one case, a change to one renderer file and its cases, and four rule changes, which one review loop reads.

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #699 and #487 | `apps/desktop/test/terminal-basics.test.ts`: #699's branch adds and changes cases of the Settings dialog (read with `git diff origin/release/v0.4.0...origin/feat/699-487-a-stages-model-stops-the-work-item-at-a-question` on 2026-12-04), and this work changes the case of fact 4 | #653 | Every pull request of the release waits on a green `app` job, which this case denies at the rates of fact 9; the two changes stand in different cases, so the later item merges the base with no conflict of meaning |
| #545 | No file. Its pull request #803 failed this case in each of the three attempts of run 47246215086 | #653 | #545's pull request merges on a green `app` job, which this work's fix makes no longer a matter of chance; #545 changes nothing this work reads |
| #349 and #768 | `## Rule changes` on `docs/design.md` *Components and their states* and its `.ko.md` edition: their frames change other rows of that section (read with `git grep` on their branches on 2026-12-04), and this work changes the row of the close dialog of panes | #653 | The operations name different rows, so the settle writes each in merge order with no conflict; this work is the smaller diff and unblocks the others' green checks |

The frames of #347, #418, #348, #756, #508, #700's three other items, #352, #351 and #801 were read with `git grep` on their branches on 2026-12-04, and none changes a file, a section or a check this work changes or reads.

## Operational impact

No migration, environment variable or dependency. The orchestrator opens a draft pull request into the release branch before the inspection (H2), and it becomes the work item's pull request there: its body is the one `agentic pr-body` composes, written before it is marked ready. Each push to its branch starts `check.yml`, and the runs of H2 and S7 take up to about thirty hosted `app` jobs of a public repository.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-04 | What does the orchestrator's reading of the frame decide? It takes the frame as written: two phases, the cause named from a hosted run and ten hosted passes in a row, both required; the orchestrator opens the draft pull request into `release/v0.4.0` after phase 1 and runs the hosted jobs of H2 (Q1's default), as the routing's Automation yes lets it; and #653 merges before #545, whose pull request #803 failed this case in each of its three attempts. | the framer's count of 8 failures in 67 hosted `app` jobs, which leaves 0.09 to 0.28 for ten passes in a row with no fix; #803's three failed attempts | `routing.md`; #653's *Done when*; the plugin's `skills/implement/orchestration.md`, AgenticSeal 0.50.2 |
| 2026-12-04 | Does phase 2 build the fix of cause A, as the row of *Alternatives considered* on twenty jobs gives for no failure? No. The work item delivers phase 1 alone, the trail that names where the keyboard went in a failed read, and closes no issue: #653 stays open, and its first *Done when* line waits for a hosted job that fails the case with the trail in its log. | Twenty hosted `app` jobs at `a39a319c` passed the case and none failed (`gaps.md`, the closed S3 row). Phase 1 ran cause A on the owner's Mac and found the keyboard back one millisecond after Cancel, before the `close` event (`trail/phases/phase-1.md`), so a fix of cause A stands on a cause the one machine that ran it contradicts, and ten passes would show nothing a pass of twenty did not. #545's pull request #803, which failed the case three times in three, passed it on a rerun at its unchanged head, so the failure came in an episode of the runner and not from a change. With the trail merged, the next hosted failure of the case anywhere in the repository prints the cause. | this frame's *Alternatives considered* rows on the bound and the count; `docs/roadmap.md` *Releases and the tracker*, on a case that fails on the hosted runner; the hosted jobs above |
| 2026-12-04 | Which prefix the pull request's title takes, and which issues it closes: `test:`, closing none and naming #653, which stays open for the cause. | The change is a test module and the reads of one case that print where the keyboard went when the read fails; no code of the app changes. | the commit convention's prefix table; the fold of this table's row above |
