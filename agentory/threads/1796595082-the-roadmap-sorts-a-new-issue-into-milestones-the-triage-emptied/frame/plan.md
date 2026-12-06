# Implementation Plan: the roadmap sorts a new issue into hardening or after launch, which the triage of 2026-12-05 emptied into milestones 7 to 10 (#922)

Planned by the session on 2026-12-07: the issue names the file, the two places in it and what each says after the change, so no framer and no `frame/design.md`. The work item's subject is the policy document itself, so the change is written there in place, both editions alike, and states no `## Rule changes`.

## Technical context

Read at `85dab025b` (the tip of `release/v0.5.0`) on 2026-12-07.

- `docs/roadmap.md` *Releases and the tracker*, the table of milestones named by goal (the one opening `| Milestone | Goal |`): it names `after launch: first findings and conveniences` and `hardening: boundaries and edge cases` as milestones an issue goes to, and names none of the four themed milestones.
- The same section, the list a new issue is sorted by (the paragraph opening **A new issue takes the first milestone below whose test it meets**): test 4 sends a defect or a gap a person met to `after launch: first findings and conveniences`, and test 5 a boundary or an edge case building found to `hardening: boundaries and edge cases`.
- `docs/roadmap.ko.md` holds the same table and list at the same lines. `node scripts/documents-check.mjs` refuses a twin whose count of lines opening with `#` or with `|` differs from the English edition's.
- The four milestones, as their GitHub descriptions state them (`gh api repos/MichaelYcJo/owlery/milestones/<n>`, read 2026-12-07), each set by the owner on 2026-12-05 in the triage #922 quotes:
  - `milestone 7: the window, its panes and the inspection sheet` (number 26): what a person sees and touches in the app: the work item's view, the inbox and lists, dialogs and Settings, the terminal panes and their tabs, and the inspection sheet with the records it shows.
  - `milestone 8: the chain and its records` (number 27): the stages of the chain (frame, build, review rounds, gate, inspection) and their prompts, the records they write and read, the settle, workflows and inspector modules, and the method's documents.
  - `milestone 9: the daemon, git and accounts` (number 28): the daemon's lifecycle, restarts, recovery and run folder; git, worktrees, branches and pull requests; accounts, sessions, CLI adapters and hooks.
  - `milestone 10: tests, measurements and cost` (number 29): the test suite, its flakes and its time, CI on the hosted runner, measurements of memory and time, and the ledger, limits and models.
- `hardening: boundaries and edge cases` (number 8) and `after launch: first findings and conveniences` (number 10) each hold no open issue on 2026-12-07 (8 and 6 closed issues). The triage moved their open issues, and those with no milestone, into the four milestones by theme, and pulled the blockers of the move to Owlery's daemon into milestones 4 and 5 (#922).
- Out of this work: the sentences of `docs/roadmap.md` that record where an issue stood at a past date (*Why this order* item 4, the rows of 0.0.3, 0.1.0, 0.2.0 and 0.2.2 in the releases' table). They are history, and stay as they are.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | In both editions of `docs/roadmap.md`: the table of milestones named by goal names milestones 7 to 10, each with its goal as the list above gives it, and no longer offers `after launch` and `hardening` as milestones an issue goes to; one sentence beside the table says what became of the two (their open issues moved by theme into milestones 7 to 10 on 2026-12-05, the blockers of the move to the daemon into milestones 4 and 5, no new issue goes to either, and each is closed once no open issue stands in it). Tests 4 and 5 of the sorting list become: an issue that blocks milestone 4 or 5 goes to that milestone, as the triage placed the blockers of the move to the daemon, and an issue that blocks neither goes to the themed milestone of its subject, from 7 to 10. The sentences of the section on issues #73, #279 and #280 name no milestone, since each states where an issue stands, a state outside the branch. The Korean edition says the same, with as many `#` and `|` lines | `node scripts/documents-check.mjs` from the repository's top: exit 0; `git grep -n -e 'after launch: first findings' -e 'hardening: boundaries' -- docs/roadmap.md docs/roadmap.ko.md` prints only the lines of history named under *Technical context* and the sentence that says what became of the two; the test files `node apps/desktop/scripts/tests-reading.mjs docs/roadmap.md docs/roadmap.ko.md` prints, run through the launcher | done |

After the pull request merges into `release/v0.5.0`, the orchestrator closes the milestones `hardening: boundaries and edge cases` and `after launch: first findings and conveniences` where each still holds no open issue (the issue's fourth *Done when* item).

## Overlap with the release

Read on 2026-12-07 after `git fetch --all --prune`. No other work item of the release changes `docs/roadmap.md` or `docs/roadmap.ko.md` on its branch (`git diff --stat origin/release/v0.5.0...<branch>` for #977 and #67 printed nothing). #977's `## Rule changes` change the bullet of *Releases and the tracker* on rerun jobs at the settle, a bullet this work does not touch, and the settle groups both under the section in merge order.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #977 | `docs/roadmap.md` *Releases and the tracker*, other paragraphs, at the settle | either | the paragraphs do not overlap, and #977 changes the document only through its `## Rule changes` |

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | Round 1's finding 4 and the plan's part of findings 1 and 2, folded by the session that planned the work: *Technical context* names the rows of 0.2.0 and 0.2.2 among the dated history its search prints; phase 1's *Delivers* names the sentences on #73, #279 and #280, which state where an issue stands, says the two old milestones are closed once no open issue stands in them in place of saying they are closed, and sends to milestone 4 or 5 only an issue that blocks one of them, as the milestones' descriptions and the issue's second *Done when* item state. Findings 1 to 3 in `docs/roadmap.md`, `docs/roadmap.ko.md` and `changelog.md` go to the crafter's fix pass | `trail/rounds/round-1.md` findings 1, 2 and 4; `gh issue view 922 --json body` | `skills/implement/orchestration.md` *A decision made after the frame is committed is folded*; contract rule 19 |
| 2026-12-07 | Which prefix the pull request's title takes, and which issues it closes: `docs:`, closing #922 | The work changes only the policy document `docs/roadmap.md` and its Korean edition: the table of milestones named by goal names milestones 7 to 10, a sentence says where the two old milestones' issues went and that each is closed once no open issue stands in it, and tests 4 and 5 place a new issue in milestone 4 or 5 where it blocks one, else in the themed milestone of its subject: #922's first three *Done when* items. The sentences of the section on issues #73, #279 and #280 no longer name the milestone each stood in, which the triage moved. Its fourth, closing the two milestones, is the orchestrator's act after the merge, with no commit | `skills/commit-pr-convention/SKILL.md`; `docs/roadmap.md` *Releases and the tracker* |
