# Implementation Plan: the screenshot run ends with every shot (#1209)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A view of a kept answer reads its first answer and asks again only after a new one (*Scope* item 1) | More than a minute passes between a new answer and the request right after it. The view then fails and names what the dialog said. | chosen: the view stops depending on when an earlier appearance asked (`frame/grounding.md` F1 to F4), and an appearance that meets a kept answer asks once and not twice. |
| Each theme a case of its own, with the views of `LAST_VIEWS` and the run's assertions in cases after them (*Scope* item 2) | A theme's views leave something the next theme draws. The run's own order has that already. | chosen over keeping the one case: the premise that kept it was one limit set from one theme's run, and that no longer holds (`frame/grounding.md` F6). |
| A limit of the suite's case limit plus 5,000 ms a shot (H1) | A shot comes to take more than 2.5 s in a measured run, and the limit's room falls under half. | chosen: the slowest measured rate is 2.4 s, so each measured run is at most half the limit (`frame/grounding.md` F6). A hang is caught by the 30 s bound of the view's own wait, so a generous limit costs nothing where a view hangs. |
| Later cases are skipped once one has failed (S5) | A failure in the first theme leaves the later themes without shots. | chosen: a later shot could be wrong without saying so. |
| No fixed pause, and each view waits for what it shows (*Scope* items 3 and 4) | A view with an arrival no probe met is captured too early. The pause had the same gap for every answer later than 300 ms (issue #1363). | chosen over keeping the pause: it is 31% of the time, and it hides the views whose wait is incomplete (`frame/grounding.md` F7). |
| The refresh button after a change of git (*Scope* item 5) | A refresh also reads pull requests, which changes the sentence of a view that shows an unpushed commit. | chosen, with the way to the front of `merge-lapsed` left as it is for that reason. |
| Phase 1 before phase 2 | Phase 1's run of three themes takes about ten minutes. | chosen: phase 2 brings the appearances back to about a minute apart, where the old views fail (`frame/grounding.md` F10). Phase 1 meets both *Done when* lines alone, so it can merge alone where phase 2 is held up. |
| How `apps/desktop/test/screenshots-kept.ts` and `apps/desktop/test/screenshots-rest.ts` are called, and how the cases share what they wrote | | left to the build: only the run's own files call them. |
| The titles of the cases beyond H2, and the words of a failed view of a kept answer beyond S2 | | left to the build: a person reads them, and no program matches them. |
| What makes the strip at the terminal's edge arrive late in `pull-request-hotfix`, and the exact state each view of *Scope* item 4 waits for | | left to the build: the proofer reads each view's state, and what the strip was, in `trail/phases/phase-2.md` under `## What this phase found`. |
| Each further view the probe of phase 2 finds captured too early | | left to the build: the proofer reads the list in `trail/phases/phase-2.md` under `## What this phase found`. |
| Each further comment of the run's files that states the one case, its limit or the pause | | left to the build: the proofer reads the places changed in the phase record of the phase that changed them, `trail/phases/phase-1.md` or `trail/phases/phase-2.md`, under `## What this phase found`. |

## Phases

Each crafter runs the commands below in `apps/desktop`, unless a cell says otherwise.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The screenshot run draws all three themes in one run, and the views of the shared workflows' dialog no longer fail when two of their appearances come a minute apart. *Scope* items 1, 2, 6 for its module, and 7 for the rules on a kept answer and on each theme's case; H1, H2 and H3; S1 to S7 and S10. | `pnpm run typecheck`. `node scripts/test-in-electron.mjs` with the files `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints at the repository's top, with `test/screenshot-command.test.ts` and `test/limits.test.ts` among them. `node scripts/documents-check.mjs` at the top. The new cases shown red by `agentic mutate` on the module that decides the second request. Real path, for both *Done when* lines: `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots`, in the background, ends with 0 and 582 files at 97 views. The slowed run: `OWLERY_TEST_SLOW=1 pnpm run screenshots`. The two runs of S6. No shot is committed, since nothing the window draws changes. | b93f22d25 |
| 2 | H1, H3 | A shot costs less time (0.80 s on a calm machine at `e436d3f13`, against 0.97 s in the framer's run beside other work), and shows its view whole, because each view waits for what it shows and nothing waits for a fixed time. *Scope* items 3, 4, 5, 6 for its module, and 7 for the rule on a view at rest; S8 and S9. | `pnpm run typecheck`, the listed files and `node scripts/documents-check.mjs`, as in phase 1. The probe of S8 in the crafter's scratch directory, at full speed and with `OWLERY_TEST_SLOW=1`, one theme each: the phase record names each pair that differs and in what. Real path: `OWLERY_SCREENSHOT_THEMES=all pnpm run screenshots` and `OWLERY_TEST_SLOW=1 pnpm run screenshots`, each ending with 0. After the phase the orchestrator takes the measured run of `frame/questions.md` Q1. | dd352bd5f |

Neither phase needs an agent's session or another platform. Each screenshot run takes the scene's folder, so a phase's runs come one after another.

## Overlap with the release

Read on 2026-12-23, the branches on the remote or in the worktrees beside this one.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #139 | Its frame adds a part to the dialog that settles a repository's records, whose view stands in `apps/desktop/test/screenshots-settle.ts`, and changes `docs/design.md` in other sections. Its new view waits by the rule phase 2 states. | #139 | It ships in the release before. This work merges the base, and phase 2's probe then covers its views. |
| #1155 | `docs/testing.md` *Waits*, both editions, in another paragraph. This work adds one at the section's end. | #1155 | It ships in the release before, and its rounds had begun. The two texts stand beside each other. |
| #581, with #561 | `docs/testing.md` *The runs of a work item*, which this work does not change. It has the launcher give a run with `-t` the slots of the files it names, which makes H2's one theme cheap. | either | They share no file. Until it merges, a run with `-t` waits for the whole count of slots. |
| #350 | It adds the view `workflow-edit` in `apps/desktop/test/screenshots-edit.ts`, a view's name in `apps/desktop/test/screenshots.ts`, and paragraphs to the same section of `docs/design.md`. | #1209 | Its shots come from this run, its own plan says the same, and H1 takes one more view with no change of a limit. Where it merges first, phase 2's probe covers its view. |
| #141 | It gives the scene a guessed cost in `apps/desktop/test/screenshots-scene.ts` and adds to the same section of `docs/design.md`. | #1209 | Its plan names the same order and does not wait for it. |
| #1479 | It lists the suite's fixed waits whose reason may name an arrival. The pause phase 2 removes is one. | #1209 | Phase 2 takes that one off its list. |

Phase 2 also meets issue #1363 (`merge-lapsed` and `merge-hotfix`) and issue #1540 (the refresh button in `merge-hotfix`), both open and in no release. Both are small, and phase 2 rewrites the lines they name. The orchestrator reads each one's *Done when* against phase 2's diff before the pull request says that it closes them.

## Operational impact

A person who runs `pnpm run screenshots` uses the same command and variables and finds the same files. The run's report lists one case for each theme. A run of three themes now ends, after about ten minutes with phase 1 and an estimated six and a half with phase 2. No dependency, variable or migration is added, and this work carries no move of the version.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-23 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. Its *Scope* covers each *Done when* item of #1209 that the tree does not meet. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-23 | Is the window's lost press, which phase 1's run met, repaired here? No: issue #1645 takes it, and the view waits for the dialog's answers. | #1645 is open, names this dialog among its three, and lacked the cause, which phase 1's probe found. The window's repair changes what a person's press does and stands outside this work's scope. | `CLAUDE.md` *Framing and research*, the rule on what produces a symptom; `frame/design.md` *Scope* |
| 2026-12-23 | Which facts of phase 2's build does the frame take in? The strip of `pull-request-hotfix` is the terminal's scrollbar, which the wait for a page at rest covers in every view, and seven more views press the refresh | Phase 2's crafter, `trail/phases/phase-2.md`. *Scope* items 3 to 5 are corrected in place | *Scope* of `frame/design.md` |
| 2026-12-23 | Does the work finish #1363 and #1540? #1363 yes: both views wait for the seal and the column, and the run fails where they do not come. #1540 its first item alone: `pull-request-comments-view`, `daemon-restart` (two) and `notification-click` still click the button directly, and the issue stays open for them | A search of `apps/desktop/test` for a direct click of the refresh button | the *Done when* of each issue |
| 2026-12-23 | Does each view that shows a terminal wait for what its pane printed? Yes, the thirteen of round 1's finding 1, with `tabs-more` and `pull-request-hotfix`. A list the daemon sends on its own is probed too, by holding it as round 1 held the answers | Round 1, finding 1: with answers and output 1.2 s late, the run passed shots of an empty terminal, which the probe of phase 2 could not show | S8 and *Scope* item 4 of `frame/design.md` |
| 2026-12-23 | Which prefix the pull request's title takes: `test:`. | The change touches the screenshot run, its rule in the design document and no file the app ships | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-23 | Does a shot show the scrollbars the system draws? No. The page cannot read when they fade, a fixed pause is ruled out, and two runs of one view would differ by them | Round 1's fix pass, which found them in shots that had none 3 s later | the rule on a view at rest in *Rule changes* of `frame/design.md` |
| 2026-12-23 | Does a shot cost a third less, as F10 of `frame/grounding.md` expected? No: a theme takes 154 s and not 117 s, and the 188 s it is read against came from a run beside other work. The waits this work added for whole views take a part of what the pause gave back. No text a person reads claims a third, and the work stands on its first aim, that every shot is written and whole | The run of `frame/questions.md` Q1 at `e436d3f13` | F6, F7, F8 and F10 of `frame/grounding.md` |
