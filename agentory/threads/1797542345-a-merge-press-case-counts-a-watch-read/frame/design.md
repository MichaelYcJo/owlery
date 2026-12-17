# Design: a merge press's case counted a pull request watch's read among its gh calls under load (#1335)

## Grounding

The tree as read at `90c6132ee`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G2 names the producer, which stood in the suite's own helper. #1407 changed that helper in release 0.10.1, and G3 to G5 show that the failure no longer holds at the base. *Scope* item 1 changes what is left of the producer: a bound that holds by two numbers set apart. A rerun, a retry or a longer wait is a `rejected` row of `frame/plan.md` *Alternatives considered*. |
| `docs/testing.md` *A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come* | The rule's second half: a case whose fact turns on a timer of the daemon holds what the timer waits on. H1 holds the watch's timer past the case's span by its interval, and adds no wait. |
| `docs/testing.md` *A case waits on a state it can read* | No fixed wait is added. The probes' fixed waits stand in the framer's scratch only. |
| `docs/testing.md` *A phase that adds or changes a case of the layers `process`, `daemon`, `pty` and `app` runs its file slowed once before it hands back* | The phase changes no case. Its *Verified by* cell in `frame/plan.md` still names a slowed run of both press files, because the issue's second *Done when* item names the slowed run. |
| `docs/testing.md` *Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`, whose bound for a state, 30 s, every layer takes* | The case limit of every layer is twice that bound. H1 reads the case limit from the constant this rule's module exports, so the watch's interval follows it. |

**G1. The failing case and what it asserts** (read). In `apps/desktop/test/daemon-merge-pull-request.test.ts`, the case "refuses, with the daemon's sentence and no gh, a work item with no branch (scenario 8)" takes the count of the calls of the stand-in for `gh` right after the helper `pressing` returns. It presses "Merge" and asserts that no call follows that count. The stand-in, `ghStandIn` of `apps/desktop/test/chain-run.ts`, notes every call of the daemon, the watch's among them. The press's `gh pr view` and the watch's carry the same arguments: the press calls `viewPullRequest` and the watch calls `viewPullRequestUpdated`, and the first only wraps the second (`apps/desktop/src/daemon/github.ts`). So no filter of the noted calls can tell the press's read from the watch's.

**G2. What produced the failure the issue reports** (read). The issue was filed during release 0.9.0. At that time, `pressing` (`apps/desktop/test/merge-pull-request-cases.ts`) waited for the stand-in's first call and returned. The daemon reads each followed pull request when it starts listening. A window's hello during that first read leaves the pull request due, so the watch reads it a second time once the first turn ends (`apps/desktop/src/daemon/daemon-pull-request.ts`, the comment in `readPullRequest` that opens "The read asked GitHub"). Nothing waited for that second `gh pr view`, so it could be noted after the case took its count. #1407 found this producer, and its fix merged into release 0.10.1 as `dbb2d7616` (#1452). #1407's `frame/design.md`, read with `git show dbb2d7616:agentory/threads/1797483333-a-merge-pull-request-case-fails-in-one-broad-run-of-two/frame/design.md`, names it in its G3 to G5, and its *Scope* item 7 says that the same producer made #1335's failure. #1364, a duplicate of #1335, was closed as not planned on 2026-12-16.

**G3. The helper as it stands at the base** (read). `pressing` sends a `readLists` under the request id 900 after the client's `ready`, and returns only on its `done`. The daemon sends `done` once the watch's turn that the request made due has ended, or once `listsWaitMs` has passed (`apps/desktop/src/daemon/daemon-clients.ts`, `answerReadLists`). The helper starts the daemon with `prPollMs`, `prRestPollMs` and `listsWaitMs` each at the literal `60_000`. So from `pressing`'s return, no read of the watch is under way. The next timed read is due 60 s after the read that ended before the return.

**G4. The probes at the base** (executed). The probe file `test_tmp_1335_press.test.ts` ran in `<clone>/apps/desktop/test/`, `<clone>` being a `git clone --no-local` of the worktree at `90c6132ee` in the framer's scratch. Each run was `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/test_tmp_1335_press.test.ts` in `<clone>/apps/desktop`, three of them at once. Each of the probe's cases builds the no-branch world of G1, takes the count, presses, and then reads the calls noted over the next 3 s.

| Variant | What differs from G1's case | Runs with a call noted after the count |
|---|---|---|
| The helper as it stands | nothing | 0 of 12 |
| The helper's wait, with the stand-in slowed | a copy of `pressing` whose stand-in answers each `gh pr view` after 0.3 s and the comments read after 1 s, from the daemon's start | 0 of 12 |
| The helper's wait before #1407, as a control | the same slowed copy, returning at the stand-in's first call | 9 of 12, each a `pr view` |

The control shows that the probe sees the late read where the old wait stands. The first two rows show that the helper at the base leaves none.

**G5. Gates of release 0.10.1 after #1407 merged** (read: the `trail/gate.md` of each work item that merged after `dbb2d7616`, read at its merge commit on `main`: `94d672c1f`, `8ef368789`, `db1a07d5a`, `e30ff3022`, `0eadde94b`, `239d289fd`, `1e8e08d75` and `0bc2ffd56`). Nine runs of every test file stood on a base that holds `dbb2d7616`, and none failed in `daemon-merge-pull-request.test.ts`. Their 1-minute loads at the start were 1.73 to 12.69 on 12 cores. The two failures of the file that the same records hold, in #1457's gates, ran against bases before `dbb2d7616`, at loads of 30.44 and 25.07. No run after the fix met that load, so G4 is the evidence for the issue's load, and G5 only adds to it.

**G6. The other producers of a call noted after `pressing` returns** (read, and executed where marked). The list was made from the daemon's modules that call `gh`, listed by `grep -ln "githubCli\|watchCli\|GitHubCli"` over `apps/desktop/src/daemon` at `90c6132ee`. A member that a client's own request starts, such as a search or a release's close, is left out, because the press's cases send no such request.

- The watch's read of a followed pull request: G3 and G4.
- The look for a work item's pull request, a `gh pr list` (`apps/desktop/src/daemon/pull-request-find.ts`): it calls `gh` only for a branch that was pushed, and the world `stageWorld("cleared")` pushes none (`apps/desktop/test/chain-run.ts`, its comment that opens "No `gh` stands on this PATH"). Executed: a fourth variant of G4's probe pressed on a pull request that `gh pr view` answers closed, which makes the work item looked for. In 8 of 8 slowed runs, no call was noted in the 3 s after the press stored it closed.
- The reads of a failed check's output and the comments reads, which the watch's turn starts at its end and no turn waits for (`apps/desktop/src/daemon/daemon-pull-request.ts`, the doc comment of `scheduleWatch`): an output read starts only for a failed check the store holds, which the cases built on `failing` set on purpose. `ghStandIn`'s `calls` leaves out every comments read.
- The reads of the draft releases and of the runs at their tags (`apps/desktop/src/daemon/daemon-drafts.ts`): they run only where the daemon's option `draftReleases` is on, and `standing` does not turn it on. `calls` also leaves the drafts' read out.
- A delegated merge's reads (`owesMerge` in `apps/desktop/src/daemon/pull-request-watch.ts`): only the hotfix case that delegates its merge owes one, and it asserts those reads.

**G7. The watch's interval and the case limit are two numbers set apart** (read). The case limit of every layer is `CASE_MS` of `apps/desktop/scripts/state-bound.mjs`, twice `STATE_MS` (30 s), so 60 s (`apps/desktop/vitest.config.mts`, each project's `testTimeout`). `apps/desktop/test/waits.ts` re-exports it. `pressing` writes its 60 s as a literal and names no bond to the case limit. Its doc comment says "the watch reads again after a minute alone". The issue's first *Done when* item, "so the watch's turn cannot land in the count", holds today because a case that began before the watch's last read ends at its limit before that read's interval has passed. It holds only while the literal stands no shorter than `CASE_MS`. `docs/testing.md` *A limit or a bound of the suite stops a hang and names it* keeps the case limit while measured runs leave it room, and #1026 set it from runs, so a later measurement can raise it.

**G8. Who reads `pressing`** (executed: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/merge-pull-request-cases.ts` in `<clone>`). It printed `daemon-merge-pull-request.test.ts`, `daemon-merge-pull-request-pane.test.ts`, `citations.test.ts` and `file-sizes.test.ts`. Of the press files' cases, only the S5 case passes its own `prPollMs` and `prRestPollMs`, at an hour (read: `grep -n "pressing(\|failing("` over both files).

**G9. No document of the policy root states what `pressing` does** (executed: `git grep -n "pressing\|merge-pull-request-cases" -- docs apps/desktop/src scripts apps/desktop/scripts` at `90c6132ee`). It printed only names of the renderer's own variables in `apps/desktop/src/renderer/`, which are not this helper.

**G10. The bound on a file's size** (executed: `wc -l` at `90c6132ee`). `merge-pull-request-cases.ts` stands at 60 lines, under the guide of 800 lines that `scripts/file-sizes.mjs` sets.

## Scope

1. **`pressing` holds the watch's timed reads past the case's limit by construction**, as H1 states, in `apps/desktop/test/merge-pull-request-cases.ts`. Its three literals of 60 s go, and its doc comment states the bond to the case limit in place of "after a minute alone". This meets the issue's first *Done when* item by its second arm (A1), and keeps meeting it where the case limit changes (A3).
2. **No case changes.** The case of G1 and every other case of both press files keep their steps and assertions (A2). The issue's second *Done when* item holds at the base (G4, G5), and the phase's slowed run of both files holds it again after the change.
3. **Out of scope: counting only the press's calls.** The press's read and the watch's read carry the same arguments (G1), so the first arm of the issue's first *Done when* item has no filter to stand on. The plan's *Alternatives considered* holds the row.
4. **Out of scope: the daemon.** No file under `apps/desktop/src` changes. The second read at a hello is the daemon's stated behaviour, and #1443 holds its cost.
5. **Out of scope: the stand-in `ghStandIn`.** #1444 changes the order in which it takes an answer. That order does not move a call of the watch (#1444's frame, *Scope* item 9), and this work does not touch the stand-in.
6. **Out of scope: the other helpers that hold a daemon's timer past a case's span with a literal 60 s.** `watching` in `apps/desktop/test/watch-merge.test.ts`, the cases of `apps/desktop/test/chain-pull-request.test.ts` that start from `prPollMs: 60_000`, and the advice of `apps/desktop/test/daemon-run.ts` to hold `commitPollMs` at 60 s rest on the coincidence G7 names, as `pressing` did. #1489 holds them, with the lines `git grep -n -E "(prPollMs|prRestPollMs|commitPollMs): 60_000" -- apps/desktop/test` prints.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. The count holds only the press's calls | Given `pressing` has returned, when G1's case presses "Merge" on a work item with no branch, then the stand-in notes no call after the count the case took, on a slowed run as on a plain one. | G1's case in the phase's plain and slowed runs of `daemon-merge-pull-request.test.ts`; G4 at the base. |
| A2. Every case that starts from `pressing` holds as before | Given H1, when each case of `daemon-merge-pull-request.test.ts` and `daemon-merge-pull-request-pane.test.ts` runs, then it passes with its assertions as they stand. This includes the S5 case, which passes its own intervals, and the case that reads that the watch does not read again at once. | Both files, plain and with `OWLERY_TEST_SLOW=1`. |
| A3. A change of the case limit carries to the watch's interval | Given `CASE_MS` of `apps/desktop/scripts/state-bound.mjs` changes, when a press file's case runs, then `pressing`'s daemon waits that new limit between two timed reads, with no edit of `pressing`. | Read by the proofer in `pressing`: the three options take their value from `CASE_MS`, and no number of 60 s stands there. |
| A4. The release's later gates do not fail on the file | Given this work merged, when a later work item of the release runs its broad gate under the machine's load, then `daemon-merge-pull-request.test.ts` does not fail where nothing it reads changed. | The orchestrator reads the gate lines of the release's later work items, as for #1407. |

## User flow

The work changes no flow a user follows: it changes one helper of the test suite.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/test/merge-pull-request-cases.ts`, `pressing`: it starts the daemon with `prPollMs`, `prRestPollMs` and `listsWaitMs` each set to `CASE_MS` of `apps/desktop/scripts/state-bound.mjs`, unless the case's `more` gives another. Its `readLists` under the request id 900, its return on `done` alone and its throw on any other answer stay as they stand at `90c6132ee`. From its return, no read of the watch is under way, and the watch's next timed read falls after the case's limit, since the read that set it ended after the case began. A case that runs to its limit fails there whatever it counted. | The cases of `daemon-merge-pull-request.test.ts` and `daemon-merge-pull-request-pane.test.ts`, and the cases that #1463 and #1435 may add there. |

## What the daemon could do beyond the issue

- **Beyond the scope.** The daemon reads each followed pull request twice where a window says hello during its first read (G2). Each start of the app may so cost two calls of `gh` for every open pull request. #1443 holds this, open on 2026-12-18.
- **Beyond the scope.** The daemon sees the gate lines of every work item on the machine. It could keep, for each test file, the runs that failed and then passed with no change the file reads, across work items, and say when a file named by an open issue has not failed since a given merge. G5 was read by hand from eight records. That would have shown that #1335's failure stopped after #1452. #485 holds the ledger, open in `backlog: later` on 2026-12-18.
- No part is inside the scope and cheap: each changes the daemon, and the issue asks for neither.

## Rule changes

- nothing
  why: `docs/testing.md` *A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come* already asks a case to hold what a timer of the daemon waits on, and no document of the policy root states what `pressing` does (G9).

## Removes

- nothing
  why: The work removes no case, no rule and no reader. It replaces three literals of `pressing` with the case limit's constant, and every case keeps its assertions (A2).

Framed 2026-12-18 by framer, before the build.
