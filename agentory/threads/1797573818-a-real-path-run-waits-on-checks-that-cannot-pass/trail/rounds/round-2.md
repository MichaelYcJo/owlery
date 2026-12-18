# Review round 2: 1797573818-a-real-path-run-waits-on-checks-that-cannot-pass

```iadd
target: 5638f0623, fixes 4be2725db..5638f0623
```

This is a verifying round. Its range holds the orchestrator's correction of H2 (c) at `27105fda1`, a merge of the release branch at `21cd9e996`, the fix pass at `e6f675b78` and the closing record at `5638f0623`. The merge brought in another work item's change to the `gh` stand-in of the built-app cases, a change to `.github/workflows/owlery-inspection.yml`, and the version move. Its resolution changed nothing, since `git show 21cd9e996` prints no combined diff. No file of this work item's diff reads what it brought in, so the merged tree contradicts no unit of this work item. The code reviewed is the fix diff and the `CLAUDE.md` sentence it adds.

Carried from round 1, not re-established: the seam of `ownPath` and `PATH_READERS` at `scripts/suite-reads.mjs`, which the fix diff does not touch, and the exit codes `gh pr checks --json` gives for failed checks, for pending checks and for a head with no check. Re-run: finding 2's executed lines on open pull requests of public repositories, and finding 4's `git grep`. Not re-run: finding 3's executed line. It measured how many reads of the command fit in 1 s, and the fix changed the cases and not the command. The new cases count calls that a call held out pins, so that measure no longer bears on them.

## Findings

### 1. The sentence the fix added to `CLAUDE.md` gives a run on the own pull request's checks an end, which the rest of the bullet then stops and closes

```iadd
severity: should
kind: handover mismatch
location: `CLAUDE.md:23`
evidence: read `CLAUDE.md:23`, `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/frame/design.md` *Data & interfaces* H2, `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/frame/plan.md` *Judgments of the run* the correction row and *Alternatives considered* A4, the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* step 2, the plugin's `skills/code-review/gate-to-pull-request.md` the paragraph that opens **The orchestrator runs `agentic pr-wait <N> --once`**; executed `git grep -n -F -e 'pr-wait' -e 'no such wait' -- CLAUDE.md docs agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/changelog.md agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/frame`
regression: round-1#4
```

Why it matters: the unit is the sentence the fix pass added to the bullet at `CLAUDE.md:23`: "The work item's own pull request is no such wait: once it opens, `agentic pr-wait` reads its checks as the plugin's gate gives it, a run that a phase gives to those checks among them, and the run's end does not end that wait." Its words "the run's end" come right after "a run that a phase gives to those checks". So the sentence gives such a run an end, and two readings follow.

In the first reading, a run given to the own pull request's checks is outside the bullet. No framer states a bound for it, no orchestrator sets an end, and its row of `gaps.md` stays open through the inspection and the pull request. That is what the plugin's order inside a ticket gives such a run, at step 2 of *Orchestrator: the order inside a ticket*.

In the second reading, the run has an end like any run on the real path, and only the wait goes on past it. The bullet's first sentence says that every run on the real path has a bound written before it starts. Its later sentences then apply: "At the run's end the run stops, and the row of `gaps.md` the orchestrator closes for it says that the run ended at its bound." An orchestrator that reads it so closes the row at a time it set itself, while `agentic pr-wait` still reads the checks that answer the row. The pull request is already open by then, and a commit of `gaps.md` after the inspection's verdict is outside the closing records the plugin lets follow it. A framer that reads it so writes a bound into a *Verified by* cell that gives the run to those checks.

Every session reads `CLAUDE.md`, so each of them meets both readings.

The fix beside the frame: H2 (c), as the correction row of `frame/plan.md` *Judgments of the run* states it, says that the own pull request is no such wait and that the run's end does not end that wait. In that sentence "the run" is the orchestrator's run, whose waits go through the command. The fix copied that sentence and added the clause "a run that a phase gives to those checks among them", which no frame statement holds. The second reading comes from that clause standing beside "the run's end". The close of round 1 finding 4 holds as far as it goes, since the bullet now keeps the own pull request on `agentic pr-wait`.

The `git grep` printed these statements of the fact. `CLAUDE.md:23` holds the sentence. `changelog.md:6` says that the own pull request stays on `agentic pr-wait`, which stays true under the fix. `frame/design.md:76` is H2, and `frame/plan.md:16` is A4. `frame/plan.md:53` is the correction row, and the orchestrator owes it the same words by a correction row of its own. The fix below reaches `CLAUDE.md:23` alone. The search is on the fact's words, so it is a sample: a statement in other words would escape it.

```md
In the bullet at `CLAUDE.md:23`, replace the sentence
"The work item's own pull request is no such wait: once it opens, `agentic pr-wait` reads its checks as the plugin's gate gives it, a run that a phase gives to those checks among them, and the run's end does not end that wait."
with
"The work item's own pull request is no such wait, and a run that a phase gives to its checks is no run this bullet bounds: no bound is stated or set for it, `agentic pr-wait` reads those checks once the pull request opens as the plugin's gate gives it, and the run's row of `gaps.md` stays open as the plugin's order inside a ticket gives it."
```

```iadd
verdict: fixed ab27e7373
answer: Replaced the sentence of `CLAUDE.md:23` up to "does not end that wait." with H2 (c)'s last sentence as the frame states it now, without its "(A4)" and with "this bullet" for "this rule". The changelog's line on the own pull request now adds that a run a phase gives to its checks takes no bound. `node apps/desktop/scripts/tests-reading.mjs CLAUDE.md` lists no test file, so none was run. Not done: the plan's correction row and the design are the orchestrator's.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `wait()` in `apps/desktop/test/checks-wait.test.ts` returns no `took` field, and no case reads a clock against the command's run time. The `git grep -n -e 'took'` of the file prints nothing (executed). The cases at `apps/desktop/test/checks-wait.test.ts:94` and `:166` hold their fact by `status` and by the exact list of calls. The close's red claim holds by reading: with the `SIGKILL` of `scripts/checks-wait.mjs:106` taken out, the stand-in's held call never closes, the spawn's 30 s timeout ends the command, and `status` is `null` (read, `apps/desktop/test/fixtures/checks-wait/gh`, which `exec`s the Node process the kill reaches).

```iadd
confirms: round-1#2
```
What holds: `concludedAt` at `scripts/checks-wait.mjs:177-180` reads a date before 2000, or no date, as "". `checks()` at `:172` is the one place the field enters, and `lineOf` at `:186` and the sort of `decide` at `:194` read it from there. On an open pull request of a public repository with checks still running, the command ended at exit 3 at its bound. Its lines for the two `pending` checks carried no `concluded` part, and every concluded check carried its time (executed). The helper at `apps/desktop/test/checks-wait.test.ts:37-45` gives a check with no conclusion gh's zero date. The close's red claim holds by reading: `Date.parse("0001-01-01T00:00:00Z")` is `-62135596800000` and not `NaN` (executed), so with the year test taken out, the lines `  pending check / check` at `:100` and `  pending check / app` at `:146` would carry the zero date. The `git grep -n -F 'completedAt'` of the command and the test file printed the statements the close names, and none states a value of the field but the two the fix changed (executed).

```iadd
confirms: round-1#3
```
What holds: both cases at `apps/desktop/test/checks-wait.test.ts:141-157` give the third `gh pr view` call `hang: true` and set the bound 3 s away. The stand-in gives the calls of one key their answers in turn and repeats the last one (`apps/desktop/test/fixtures/checks-wait/gh.mjs:25`). So the second read's first call is out when the bound comes, and `[VIEW, CHECKS, VIEW, VIEW]` holds at any speed at which one read completes within 3 s. No case counts the reads that fit in a time (read).

```iadd
confirms: round-1#4
```
What holds: the bullet at `CLAUDE.md:23` now keeps the work item's own pull request on `agentic pr-wait`, as A4 chose. The `git grep` of finding 4 printed `CLAUDE.md:23` and the rows of `docs/architecture.md` and `docs/architecture.ko.md` at lines 280, 296 and 406. These name the plugin's wait, as the close says (executed). The sentence the fix added carries the defect of finding 1 of this round.

```iadd
confirms: round-1#5
```
What holds: the case of a check that ran again is gone. The pass case at `apps/desktop/test/checks-wait.test.ts:125-131` now asserts the three calls `[VIEW, CHECKS, VIEW]`, so W7 is held at the one read that ends at 0 (read). The fix diff adds no case. It changes three cases and removes one, and each case it changes still holds a fact no other case of its group holds.

What matched: whether the change does what the issue asks, for the parts the fix diff touches. On the real path the command's lines no longer say that a running check concluded in the year 1 (executed, see `## Probes`). The issue's first *Done when* is still the orchestrator's run, and its row of `gaps.md` names the orchestrator.

What matched: whether what worked before still works. The fix diff changes one field of the mapped check at `scripts/checks-wait.mjs:172` and adds `concludedAt`. Every other line of the command is as round 1 read it (read, `git show e6f675b78`).

What matched: the seams the fix diff touches. These are the command's reading of gh's `completedAt` and the cases' stand-in for it. The first was run against the real gh (executed, see `## Probes`). The second is the helper the close changed, and the red claim stands by reading, as the confirmation of round 1 finding 2 says. The fix diff touches no other seam.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` named no file (executed). No file grew past the guide.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed no line (executed). No case of the change is a `gated`, `unreached`, `unasserted` or `paired` candidate to judge.

What matched: the frame's script-read parts. `## Rule changes` and `## Removes` of `frame/design.md` say `nothing`, and the *Phases* cell of `frame/plan.md` still names the orchestrator's run and its 5-minute bound. The correction of H2 changes none of them, and the build departs from none (read).

What matched: no record of the range names a path of this machine, a user or a host, and none names another product or another owner's repository (read, `git diff 4be2725db 5638f0623 -- agentory CLAUDE.md`).

Round 1's nit on H1's check lines at exit 4 still stands in `frame/design.md` at the target. It is the orchestrator's to correct by a correction row before the broad run.

The suite is handed over `unverified`. The row of `gaps.md` `## Not verified` names the orchestrator's broad gate, so the label is honest.

## Nits

| What differs | Location |
|---|---|
| The correction row says that H2 (c) was "rewritten in place" and that "(c) now says that pull request is no such wait", and it does not state whole what holds. H2 is none of the parts of the frame that a script or a person's output reads, which are the parts the plugin's form has the orchestrator rewrite in place beside a row. The rewritten H2 (c) and the row agree, so no reader acting on them does anything differently. | `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/frame/plan.md` *Judgments of the run* |
| H1 says that a concluded check's line gives the time it concluded, and that where several checks failed, the one that concluded first is named first. gh gives a concluded status context, as distinct from a check run, the zero date for `completedAt`, as seen on a `pass`. So the command prints no time for such a check, and names a failed one after every failed check that has a time. gh gives no time, so the command can do nothing else. The orchestrator acts on the exit code and the first line's name, which stays a failed check. | `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/frame/design.md` *Data & interfaces* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the orchestrator's run under the bullet sets the run's end from the 5-minute bound, ends at exit 1 on #1367 and at exit 3 on #329, and closes the row as H2 (e) states: the issue's first *Done when* | `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/gaps.md` *Not verified* | the orchestrator |
| The broad gate over the whole suite | `agentory/threads/1797573818-a-real-path-run-waits-on-checks-that-cannot-pass/gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `gh search prs --checks pending --state open --limit 15`, then `gh pr checks <N> --repo <owner>/<name> --json bucket,completedAt` for each | four of the fifteen pull requests listed a check in `pending`, and every such check carried `"completedAt":"0001-01-01T00:00:00Z"` |
| `node scripts/checks-wait.mjs <N> <head> --until <25 s later> --repo <owner>/<name>` from `<root>`, on three of those pull requests | two ended at exit 0, one at exit 3 with `the bound came, a check was still running`; no line carried `concluded 0001-01-01T00:00:00Z`; the two `pending` lines and the three `pass` lines of status contexts carried no `concluded` part |
| `gh pr checks <N> --repo <owner>/<name> --json name,workflow,bucket,state,completedAt,startedAt`, on one of the pull requests that ended at exit 0 | two status contexts in `pass` with state `SUCCESS` carried the zero date for `completedAt` and `startedAt`; the check run beside them carried its time |
| `node -e 'console.log(Date.parse("0001-01-01T00:00:00Z"))'` | `-62135596800000` |
| `git grep -n -F 'completedAt' -- scripts/checks-wait.mjs apps/desktop/test/checks-wait.test.ts` | lines 148, 156, 172, 186 and 194 of the command; lines 31, 36, 37, 39, 42 and 50 of the test file |
| `git grep -n -F -e 'pr-wait' -e 'no such wait' -- CLAUDE.md docs <the work item's changelog.md and frame>` | `CLAUDE.md:23`; `changelog.md:6`; `frame/design.md` lines 20, 22, 42 and 76; `frame/plan.md` lines 15, 16, 40 and 53; `frame/questions.md:7`; `docs/architecture.md` and `docs/architecture.ko.md` lines 280, 296 and 406 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0, no file named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0, no line printed |
