# Implementation Plan: #1062, R11 of `apps/desktop/test/suite-turn.test.ts` asserts which of two runs starts first

## Technical context

The tree as read at `c5433929`.

- `apps/desktop/test/suite-turn.test.ts` *the launcher's slots*: R11, the one case the work changes. What decides the order it reads is G1 of `frame/design.md`, and that the case's other reads are ordered is G4.
- `apps/desktop/scripts/suite-turn.mjs` and `apps/desktop/scripts/test-in-electron.mjs`: the launcher, read and not changed (G1).
- `apps/desktop/test/suite-turn-slots.test.ts`: R11 there holds the slot order at the level of the call (G4), and is not changed.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| R11 asserts the order the launcher fixes. Once the later run's vitest has started, the waiting run holds its `WHOLE` slots and the later run holds one, and the later run's sentences are the wait for the turn and its start. R11 asserts nothing about which vitest started first. | A launcher that let the later run take a slot before the waiting run held its slots, while the first run still holds its own, already fails R11's first claim, which stays. One that let it take a slot only after the first run ends, while the waiting run still binds, may pass R11's new read, since the waiting run can finish binding before the read. That order stays held where it is a single process's to fix, by R11 of `suite-turn-slots.test.ts` (G4). | chosen: `docs/testing.md` *The runs of a work item* promises that a run waiting for many slots takes them before a later run takes one. It promises no order of vitest starts, and the launcher keeps what it promises (G1). Each outcome of the read holds under both forced orders of the starts (G2). |
| The launcher guarantees the order R11 asserts: a run holds the turn until its vitest has started, and only then frees it. | Holding the turn until the system reports the child's spawn still leaves R11 red. G2's delay sits inside the child, after it was started, which is the point a launcher can see, and the order R11 reads is decided there. Holding the turn until vitest itself signals that it started needs a signal that no run of the suite gives today. It would also lengthen the wait of every later run on the machine by the time vitest takes to start, and change the rule of `docs/testing.md` *The runs of a work item* that a run holds the turn only while it takes its slots. No person or run of the suite relies on which vitest starts first. The slots bound the machine's load, and the reporter records each run's own wait for its slots. | rejected |
| Keep the launcher's turn as it is, freed before vitest starts. This is the structure the work keeps, weighed against the row above, which replaces it. | Where some reader relied on the order in which two runs' vitest start, the kept turn would leave that reader to chance. | chosen: the premise that keeps it is that the launcher promises the order of taking slots and nothing about the order of starts. That premise was checked by reading `docs/testing.md` *The runs of a work item* and the launcher (G1), and no reader of a start order was found there. |
| A wait or a retry: R11 waits for `b.started` before it reads `c.after`, a retry of the case, or the gate's rerun of the failed file. | The later run's stand-in tests `b.started` the moment it starts, before any read of R11's, so a wait in the case changes nothing it reads (G1). A retry or a rerun answers the symptom. It passes the case on a second draw of the same race and leaves R11 asserting an order nothing fixes. What produces the failure is that assertion, which stands in the repository (G1), so the work changes it rather than retrying it. | rejected |
| Remove R11 from `suite-turn.test.ts`, since R11 of `suite-turn-slots.test.ts` holds the slot order. | The slots file's R11 starts no launcher. It would leave no case in which a launcher run of one file, which fits beside the waiting run, finds the turn held across processes and says so: the row *The waiting run is not passed* of the design. | rejected |
| The launcher writes a mark before it frees the turn, and R11 reads that mark in place of `b.started`. | It adds a mark that only the case reads, a mechanism no person or run uses, to show a fact that the slot ports' holder lines already show. | rejected |
| R11's new name, and how R11 reads the holders of the slot ports | No other program and no later phase reads the case's name. The records that quote today's name quote a run that is past. Any read of the holders' lines that names who holds each slot serves the claim. | left to the build: no other person, program or later phase breaks on either way. |
| How phase 1 forces each order of the two stand-ins' start marks for its runs, such as an edit of the stand-in's text that it does not commit and takes back after the runs | The proofer and the inspector stand on the forced-order runs as the row *Either order of the starts passes* of the design states them. | left to the build: the proofer and the inspector read how the order was forced, and what each run gave, in `trail/phases/phase-1.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The suite's case of the launcher's turn stops asserting which of two runs starts vitest first, and asserts the order of taking slots that the launcher promises. *Scope* items 1, 2 and 3. | The suite: `pnpm --filter @owlery/desktop run test`. The phase runs its file through the launcher, `node scripts/test-in-electron.mjs test/suite-turn.test.ts` in `apps/desktop`, and once slowed with `OWLERY_TEST_SLOW=1`, under `docs/testing.md` *The runs of a work item*. *Done when* item 1, that what decides the order is named, is G1 and G2 of `frame/design.md`, which the pull request body carries. *Done when* item 2, the case asserts only an order the launcher guarantees: R11 run on the real launcher with Electron's stand-in, under both forced orders of the two start marks, passes both. The unchanged R11 is first shown red under the delay of b's start mark, with the hosted value `[ false, [ …(2) ] ]`, run as contract rule 22 states. *Done when* item 2, consecutive whole runs passing: the broad gate, which contract rule 2 gives to the orchestrator, and the pull request's hosted `check` runs, which the orchestrator reads and records on #1062. | ec43f5c7 |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1141 (pull request #1147, a draft, branch read at `164a5c46` on 2026-12-09) | It changes `apps/desktop/test/waits.ts`, whose `until` and `described` R11 calls. The call keeps its shape there (`until(find, what, options)`), and this work changes no line of `waits.ts`. No file is changed by both. | #1062 | R11 fails the hosted runs of the release's other pull requests (G3), and this diff of one case is likelier to clear first. #1147 then merges the base with no file in common. |

The other open issues of the release's milestone, read with `gh issue list --milestone "release: 0.6.0"` on 2026-12-09, change neither file the work changes. #1142 and #1045, which may come to read the suite's cases, have no branch on `origin` (`git ls-remote --heads origin`, 2026-12-09), and #1026's issue keeps R11 out of its work.

## Operational impact

None. The work changes one test case. It adds no dependency, variable or migration, and it does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-09 | What did the reading of the frame against #1062 propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. The frame is taken as written: one phase changes R11 alone, and the launcher stays. Of *What the daemon could do beyond the issue*, the one part is filed as #1152 | The frame at `c9fd4d48`, read against #1062's two *Done when* items: G1 and G2 name the order R11 asserted as one no code sets, the forced-order probe reproduced the hosted value, and the class read finds `c.after` the one member; phase 1 shows the change red and green with the order forced both ways | `CLAUDE.md` *Framing and research*, and the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0 |
| 2026-12-09 | Which prefix the pull request's title takes, and which issues it closes: `test:`, closing #1062 | The diff changes one case of the suite, R11 of `apps/desktop/test/suite-turn.test.ts`, which asserted which of two runs' vitest starts first, an order no code sets, and now asserts the order of taking slots the launcher promises; nothing a person runs changes, so `test:` is the prefix. Each *Done when* item of #1062 is met at HEAD: what decided the order is named from the case and the launcher (`frame/design.md` G1 and G2, and the forced-order probe), and the case asserts only an order the launcher guarantees, red before the change with the later run's start delayed and green after with the order forced both ways (`trail/phases/phase-1.md`); the consecutive whole runs are the broad gate and the pull request's hosted runs | the plugin's `skills/commit-pr-convention/SKILL.md` *Pull request bodies*, AgenticSeal 0.52.0, and #1062's *Done when* |
