# Review round 4: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

```iadd
target: 9948d77a9, fixes 07f8da6f0..9948d77a9
```

This round verifies the one fix made after round 3. It read round 3's record first, then issue #1079 and issue #1136 with their comments, and `routing.md`, and the release's proofer brief. The fix range holds one commit, `9948d77a9`. It rewrites the bold first sentence of the rerun rule in `docs/roadmap.md:139` and `docs/roadmap.ko.md:139`, the two `to:` lines of `frame/design.md` `## Rule changes` that hold it (`:97`, `:107`), the header of `.github/scripts/rerun-unstarted.mjs:1-6`, and the last sentence of the fourth correction row of `frame/plan.md` (`:71`). `e3ce3bdff` after it adds only round 3's close block. The fix changes no code and no case.

The round carried these facts without running them again: G3 and G4 of `frame/design.md`, and round 2's reading of GitHub's record of runs 49578268084 and 49617068492, in which `slowdowns` passed and ran again. Round 1's first finding stands deferred to #1528, and its correction row (`frame/plan.md:69`) is not touched by this range.

Round 3's one finding was that the rule's first sentence still said no job outside those owed runs again where an attempt holds one. The round read the close against the finding, then searched the rest of the work's text for the same fact stated a third way, as the spawn prompt asked and as rounds 2 and 3 each found one. The enumeration was a read of every place the fact can stand and a sample search besides, so it is named as such (contract rules 12 and 19):

- the places that state what the command reruns, by `git grep -n -i -E 'no other job|reruns no|no job that|never rerun|other job|job that ran|jobs that need|that need|nothing that ran|needs a job|dependen' HEAD` over `.github`, `docs`, `apps/desktop/src`, `scripts`, and the work item's `changelog.md`, `gaps.md`, `frame/` and `trail/phases/`; a sample;
- `git grep -n -i 'rerun' HEAD` over `CLAUDE.md`, `.github/workflows/check.yml`, `scripts/suite-reads.mjs`, `apps/desktop/src/daemon/unplaced-checks.ts`, `apps/desktop/test/fixtures/rerun-unstarted/gh`, `docs/testing.md`, `docs/architecture.md`, `docs/product.md`, and the files of the other work item that names `rerun-unstarted` (`agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/`), each hit read;
- the headers of `.github/scripts/rerun-unstarted.mjs` and `.github/workflows/rerun-unstarted.yml` read whole, the work item's `changelog.md` and `gaps.md` read whole, and #1136's two comments of 2026-12-18 read whole.

None of them states that no job outside those owed runs again, other than the places the fix rewrote. The places that say "no job that ran" or "reruns no other job that ran" are `docs/roadmap.md:139` ("Outside that, it reruns no job that ran"), its Korean twin, `.github/workflows/rerun-unstarted.yml:12` and `frame/design.md:101`. Each follows a sentence that names the call's own reruns, and "outside that" or "no other" there reads against them, so none contradicts the first sentence as it now stands. `changelog.md` and `gaps.md` state the jobs owed and the jobs the call runs again beside them, and no exclusivity. `frame/plan.md:18`'s `chosen` row says that with one job owed nothing that ran runs again, which the fourth correction row (`frame/plan.md:71`) corrects, and the row now names both pairs of `to:` lines. `docs/testing.md:220-231` says that `rerun-unstarted.yml` reruns a job no runner took, which holds. #1136's second comment reads the first *Done when* clause as "reruns no job that passed, except one that needs a job the command reruns", and the rule's first sentence, the header and `frame/plan.md:70` now say the same. I found no third statement.

Chains, by `apps/desktop/role-bundle/agents/orchestrator.md` *The rounds are converging where each round leaves less to do than the round before it*: this round opens no finding, so no finding of it stands at a chain's third. Round 3's finding 1 named `round-2#1` on its `reopens:` line, a chain of two findings, and this round confirms its close.

## Findings

## Confirmations

```iadd
confirms: round-3#1
```
What holds: `docs/roadmap.md:139` now opens "no other job is, except one GitHub runs again with them: each job that needs a job the rerun runs, and, in an attempt that holds two or more such jobs, each other job of the attempt that failed or was cancelled", and `docs/roadmap.ko.md:139` the same in Korean, both word for word as round 3's paste-ready text. The `to:` lines at `frame/design.md:97` and `:107` equal those sentences (a read of each `to:` line against its file, `## Probes`: all ten stand, with the bold marks left out where the line has none). The header of `.github/scripts/rerun-unstarted.mjs:1-6` states the same fact, and the workflow header at `.github/workflows/rerun-unstarted.yml:7-13` already named the jobs that need them. The last sentence of the row at `frame/plan.md:71` names the two `to:` lines that hold the rule's first sentence beside the ones that name the call for two or more jobs. The fix replaced no mechanism, so it owes no list of what replaced code handled, and no `recurs:` line applies to a round with no finding. The class of the finding, a statement of what the command reruns, was enumerated above, and no statement of it was left.

What matched: the change does what #1079 and #1136 ask, as far as the fix range touches it (read). The rule the issue's work ships now says what #1136's second comment says.

What matched: what worked before still works (read). The range changes a comment in `.github/scripts/rerun-unstarted.mjs` and documents, and no executable line; `git diff 07f8da6f0 9948d77a9 -- .github apps scripts` holds only the header comment (executed).

What matched: the fix diff touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* that names them, so it owes no break. It adds no case, so no `seen red` claim is read.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file, so no file of the change grew past the guide. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line, so no case of the change is a candidate to remove or merge.

The suite's label is honest: the build and the earlier closes claim narrow runs of one file only, and this round ran no suite. This round leaves nothing open. What comes due is the orchestrator's runs on the real path, then its broad run, then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub answers to the call for a run's failed jobs while the run already runs, carried from rounds 2 and 3. The fix range does not change it. `alreadyRunning` matches `already running` with `HTTP 403`, and only the one job's call was read on GitHub (G3). | `.github/scripts/rerun-unstarted.mjs:84`, `:194` | the orchestrator |
| Whether the Korean sentence "그런 job이 둘 이상인 시도에서는" at `docs/roadmap.ko.md:139` reads as the jobs owed and not as the jobs that wait on a rerun job. The sentence before it ends on the waiting jobs, so the nearest antecedent differs from the English "such jobs"; the later sentences of the bullet name the jobs owed ("한 시도에서 다시 실행할 job이 ... 둘 이상이면") and settle it. It is wording, and no reader acts differently. | `docs/roadmap.ko.md:139` | the orchestrator, if it wants the sentence tightened in the settle |

## Probes

| Command | Result |
|---|---|
| `node scripts/documents-check.mjs` from `<root>` | exit 0; "The documents' leg passed: 8 documents, each with its Korean twin." |
| a `python3` read of each `to:` line of `frame/design.md` `## Rule changes` against the file its `file:` line names, from `<root>` | each of the ten `to:` lines stands in its file |
| `git grep -n -i -E 'no other job\|reruns no\|no job that\|never rerun\|other job\|job that ran\|jobs that need\|that need\|nothing that ran\|needs a job\|dependen' HEAD -- .github docs apps/desktop/src scripts <the work item's changelog.md, gaps.md, frame, trail/phases>` from `<root>` | the places listed above; no statement of the fact outside the ones the fix rewrote; a sample |
| `git grep -n -i rerun HEAD -- CLAUDE.md .github/workflows/check.yml scripts/suite-reads.mjs apps/desktop/src/daemon/unplaced-checks.ts docs/testing.md docs/architecture.md docs/product.md <the files of the other work item that names rerun-unstarted>` from `<root>` | each hit read; none states the rule |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` from `<root>` | exit 0; no file grew past the guide |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` from `<root>` | exit 0; no line printed |
