# Implementation Plan: the suite's case limits and wait bounds, set from what a hang is (#1026)

## Technical context

The tree as read at `1d049cea`, and by the fold of 2026-12-09 at `485c8c7d`.

This work item is #1026's first part. It builds on:
- `apps/desktop/test/running-case.test.ts`, whose fixture text holds A21's start hook, its wait for the late start and that case's limit (`frame/design.md` G12, G15).
- `apps/desktop/test/fixture-projects.ts`, whose `runUnderProjects` is the fixture run's synchronous start and its timeout (G3, G15).
- `apps/desktop/test/running-case-projects.test.ts` and `apps/desktop/test/waits.test.ts`, the other fixture runs of `fixture-projects.ts` (G15).
- `apps/desktop/test/built-app.ts`, whose wait for a debugging target under `STATE_MS` and whose `STOP_MS` the late start's wait encloses (G2 (b)), and whose start the fixture's start hook encloses: two waits for a debugging target, each `STATE_MS`, and the wait of `APP_END_MS` with which the start ends its app where either runs out (G15).
- `apps/desktop/scripts/state-bound.mjs`, whose `STATE_MS` and `CASE_MS` this part reads and does not change.
- `docs/testing.md` and `docs/testing.ko.md` *Waits*, which `frame/design.md` `## Rule changes` amends.

The structural assumptions each stand in a row of `frame/design.md` *Grounding*: that Vitest does not end a hook or a case blocked in a synchronous start, so the fixture run's own timeout ends it (G3), and that the late start runs on and its stop runs to its end after Vitest has ended the case whose body began them (G12, where each failure noted "late start: started" after its case's limit of 200 ms; and `built-app.ts`, where `start` and the stop's wait for the app's processes run through `outsideTheCase`).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Cut #1026 into three parts, each a work item and a pull request: this work item sets the bounds of a fixture run by what they enclose and merges first, part 2 builds the record and the lister, and part 3 derives the figures, reads the class and fixes the speed assertions (`frame/design.md` *#1026's later parts*) | #1026 stays open across three pull requests and three review chains, and part 1 closes none of its *Done when* items | chosen: `CLAUDE.md` *Work items across sessions and machines*, the paragraph opening **A unit of work stays small enough**, merges first a part that can merge first. A21 failed four hosted attempts and one broad gate (G1, G12), and its bounds derive from bounds the tree states, with no measured run. The frame at `cbdbca1d` fixed it only in its second phase, after a recorder, six measured runs and a derivation. This row departs from the second row of *Judgments of the run*, which kept one pull request because a part of its own would have merged before #1020; #1020 has merged (G8) |
| Keep one pull request of three phases, as the frame at `cbdbca1d` planned | A21 keeps failing runs of the release until the last phase merges, and the hosted runs that would add to the measured runs wait for the whole work | rejected: the row above |
| Part 1 also carries the record and the lister | Part 1 then waits for #1030's merge, whose `check.yml` jobs the record's hosted keeping changes, and grows past the fix of the case that blocks merges | rejected: the record stands beside #1030's (G13) and is part 2, built once #1030 has merged |
| Set each bound of a fixture run past the bounds it encloses: the wait for the late start past the start's and the stop's bounds, its case past the wait, the start hook past the start, the fixture run's timeout past its fixture's limits in turn, and each caller's hook past that timeout | A hang inside a fixture run costs its file minutes before the inner bound names it, where it cost 30 s | chosen: what produces A21's failure is a wait shorter than the bounds of the steps it waits on (G2 (b), G12), and it stands in the repository; each number is derived from bounds the tree states, with a margin of 10 s past each sum that no run measured (`frame/design.md` *Scope*), so it stands on no run and on no machine |
| Raise the wait for the late start to a longer number, such as 60 s | A number that looked right again: the start's wait of 30 s and the stop's 45 s together pass it on a run as slow as G12's | rejected: a longer limit answers a symptom (`CLAUDE.md` *Framing and research*), and the derivation of the chosen row sets the longer bound from what it encloses |
| Rerun A21 where it fails | What produces the failure stays, and each rerun costs the `app` job's minutes | rejected: a rerun answers a symptom |
| Wait only for "late start: started", and leave the late app to the file's stop hook | The late app outlives the case that waits for it, and the outer case asserts the stop as part of "lets a start the body began go on to its end" | rejected: the outer case's fact holds the stop |
| Run fewer built-app files at once, so the late stop meets less load | The stop can still take up to `APP_END_MS` on a loaded runner, past a wait of 30 s, and the count is #1030's (G13) | rejected: the bound stands past the stop's own bound at any load |
| Keep `runUnderProjects`' synchronous start, under its own timeout | A run blocked in it is ended only by that timeout, so the timeout stands past the fixture's limits | chosen: the premise holds, since Vitest's limit does not end the blocked hook (G3) and the timeout then ends the run and names it (A14); the three callers read the run's output whole once it has ended |
| Start the fixture's vitest asynchronously, so Vitest's hook limit ends the hook | The hook limit still stands past the fixture's limits, and a child that outlives its hook needs a stop of its own in each caller | rejected: it changes the three callers and keeps the same derivation |
| Take R11 (#1062) into this work | R11 asserts an order the scheduler decides and holds no limit (G14) | rejected: #1062 is its issue |
| How each caller gives `runUnderProjects` its timeout, and where each derived number is computed | None: A13 states what each stands past, and the proofer reads each comment against it | left to the build: no other person, program or later phase reads the argument or the place |
| The text with which a fixture run names its timeout | None: A14 states what it names | left to the build: no other person, program or later phase reads the text, only the case of A14 |

## Phases

This work item is #1026's first part and one pull request. #1026's later parts are work items and pull requests of their own (`frame/design.md` *#1026's later parts*).

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The late start's wait, its case, the start hook and every fixture run of `fixture-projects.ts` stand past the bounds of what they wait on, so a slow late start and stop on the hosted runner no longer fails A21, and a fixture run its own timeout ends says so. *Scope* items 1 to 4 | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the phase's paths, each as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, among them `running-case.test.ts`, `running-case-projects.test.ts` and `waits.test.ts`; `running-case.test.ts` with `OWLERY_BACKGROUND=1`, and once with `OWLERY_TEST_SLOW=1`, as `docs/testing.md` *The runs of a work item* states, which slows the outer file and not A21's fixture, since `runUnderProjects` gives the fixture run `OWLERY_TEST_SLOW` only where its caller names it; one run of A21's fixture with the caller naming `OWLERY_TEST_SLOW=1`, which slows the fixture's apps, as a one-off probe whose edit is restored after it; `pnpm run typecheck` in `apps/desktop`. On the real path: A12 and A13 by the runs of the three files above, the slowed fixture's run among A12's; A14 by its case, seen red with the naming removed. A12 on the hosted runner needs GitHub's macOS runner, which the build's machine lacks, so the orchestrator reads the `app` job of the pull request's `check` | `426a69e2` |

The rule `frame/design.md` `## Rule changes` adds is first written into `docs/testing.md` by the settle after the release that carries this work. Before the merge, the review round that reads `## Rule changes` holds it; the later act is that settle, and the session that settles the release takes it.

## Overlap with the release

Read on 2026-12-09: the pull requests with `gh pr list --state all`, the files of #1066, #1077 and #1078 with `gh pr view <n> --json files`, and #1030's branch at `76e8d503`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1030, the times record, the counts at once and the dealt shards (pull request #1066) | No file: #1066 changes none of `running-case.test.ts`, `fixture-projects.ts`, `running-case-projects.test.ts`, `waits.test.ts` and `docs/testing.md` *Waits*. It raises the built-app files at once on the owner's Mac to 6 (G13), which adds to the load the late stop meets there | either | The bounds this work sets stand past the stop's own bound at any count, so neither work reads the other's change |
| #1026's parts 2 and 3 | Part 3 reads the bounds this work sets as members of the kind `enclosing`, and quotes *Waits* as this work's operations leave it | this work | Part 3 stands on part 2's record and its measured runs, and this work stands on neither |

#1077 and #1078 change none of this work's files. #1020 and #1043 merged as #1049 and #1076 before this fold (G8), and this branch holds both.

## Operational impact

- No new variable, dependency or migration.
- A hang inside a fixture run of `fixture-projects.ts` takes longer to end, up to the bounds it encloses, and the run then names what ended it.
- This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-08 | What did the reading of the frame against #1026 propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject | The frame at `cbdbca1d`, read against the issue's three *Done when* items: the classification of phase 2 holds the first, the fifth operation of `## Rule changes` the second, and A8 holds the third's instances, the cases #1025's attempts failed, on both machines | the plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, AgenticSeal 0.52.0 |
| 2026-12-08 | Is phase 1 cut into a pull request of its own that merges first, as `frame/plan.md` *Alternatives considered* weighs? No: the work stays one pull request | A pull request of phase 1 alone would merge before #1020, against the order the owner set on 2026-12-08, "1020 나누고 다 끝난후에 1026을 하면되지않을까?"; the build starts once both of #1020's work items have merged | the plugin's `skills/implement/orchestration.md` *Under agentic*, the paragraph opening **An issue's parts may be routed as separate work items**, AgenticSeal 0.52.0 |
| 2026-12-09 | Does #1026 stay one pull request, as the row above decided? No: the framer's fold at `723e01d9` cuts it in three, and this work item is part 1, the fixture runs' enclosing limits with A21 among them, which waits on nothing and merges first; parts 2 and 3 are filed as #1141 and #1142 in the release, which takes #1026 whole, and #1026's body is narrowed to part 1. The row above stood on #1020 not having merged, and it merged at `174d592f` | `frame/plan.md` *Alternatives considered*, its first row, at `723e01d9`; A21 failed in runs 48175900508 and 48193551548 (twice), and held #1076's merge twice | `CLAUDE.md` *Work items across sessions and machines*, the paragraph opening **A unit of work stays small enough**; `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-09 | What does the one fold after the last phase take? G15's statement that a run its timeout ended reads `exit null` (the phase's probe read `exit 143` with `error.code` `ETIMEDOUT`); G15's list of fixture runs, which misses `layers.test.ts:192`, a vitest started by `spawnSync` under a fixed `timeout: 60_000` that part 1 leaves and part 3 (#1142) reads; the margin `MARGIN_MS` of 10 s the build chose past each sum, which the frame named no figure for; and the slowed run of the *Verified by* cell, which slows the outer file and not A21's fixture unless the caller passes `OWLERY_TEST_SLOW` | `trail/phases/phase-1.md`, its gaps filled and its departures, at `e23e0e95` | the plugin's `skills/implement/orchestration.md`, the paragraph opening **A decision made after the frame is committed is folded, in place**, AgenticSeal 0.52.0 |
| 2026-12-09 | Where does round 1's finding go? `round-1#1` (`must`), A21's start hook limit shorter than the start it waits on where the target or the inspector times out: its sentence of *Scope* item 2 (`frame/design.md:72`) to the framer's fold first, then the code at `running-case.test.ts:36-37` and `changelog.md:5` to the fix pass | Its `kind:` and `location:` lines in `trail/rounds/round-1.md` at `0f3e67d4` | the plugin's `skills/code-review/orchestration.md` *A round's findings go where their `kind:` line sends them, before the fix pass*, AgenticSeal 0.52.0 |
| 2026-12-09 | Which prefix the pull request's title takes, and which issues it closes: `test:`, closing #1026, which part 1 meets as #1026's body was narrowed on 2026-12-09, with #1141 and #1142 holding parts 2 and 3 | The diff changes test files alone: each fixture run of `fixture-projects.ts` stands longer than the limits it encloses, A21's late start, its wait, its case and its start hook among them, and a fixture run its own timeout ended names that timeout; nothing a person runs changes, so `test:` is the prefix, as #1043's and #1030's pull requests took for changes to the suite. #1026's body, narrowed on 2026-12-09, holds part 1 alone, and part 1's *Done when* items are met at HEAD | the plugin's `skills/commit-pr-convention/SKILL.md` *Pull request bodies*, AgenticSeal 0.52.0, and #1026's body as narrowed on 2026-12-09 |
