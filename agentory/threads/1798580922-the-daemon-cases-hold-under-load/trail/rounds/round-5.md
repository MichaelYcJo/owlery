# Review round 5: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: 0820bad8592524622bbc676c8e5347d0031dc4fb against origin/release/next
```

This round reads the work item's third pull request, phase 5 as far as it is built, for #2061. The base stood at dfcd9af6b. Item 4f and two sessions in files of #2037 come after that merge, so the open Status cell is no finding here. Round 4 left no finding to answer. `trail/phases/phase-5.md` was opened while the diff was still being read, and not after the answers of the first stage, so each answer below was taken again from the code.

## Findings

### 1. Six more cases read a session at work that a timer ends, so 4i does not hold for each case and `gaps.md` names one where seven stand

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-branch-name.test.ts:93`, `apps/desktop/test/daemon-machine-queue.test.ts:64`, `apps/desktop/test/daemon-machine-queue.test.ts:124`, `apps/desktop/test/daemon-machine.test.ts:263`, `apps/desktop/test/daemon-role-sessions-repository.test.ts:121`, `apps/desktop/test/daemon-panes-alive.test.ts:47`, `agentory/threads/1798580922-the-daemon-cases-hold-under-load/gaps.md:66`
evidence: executed `node scripts/test-in-electron.mjs` over copies of `test/daemon-branch-name.test.ts` with 1.5 s after the session's start and of `test/daemon-machine-queue.test.ts` with 2.5 s after it: each failed
```

Why it matters: `frame/design.md` *Scope* 4i says that each case that reads a session at work keeps it at work until it has read it, and the last item of *Not done* names one that does not. Six more do not.

- `daemon-branch-name.test.ts` "waits for a session that works in the work item" gives the session 600 ms for each event. It is the twin of the case mended in `daemon-word-panes.test.ts`. With the case 1.5 s late, the delay phase 5 measured its own cases with, it ran out its wait of 30 s for the lists that say a session is working.
- Four cases take `noting(1_000)`, whose session finishes 2 s after its start. `daemon-machine-queue.test.ts:124`, 2.5 s late, failed with "expected 'working' to be 'queued'". The other three were read and not run: `daemon-machine-queue.test.ts:64` needs the session to pass its limit of 400 ms before its first event at 1 s, and the two others queue sessions behind the first.
- `daemon-panes-alive.test.ts:47` finishes its session 3 s after its start and reads it at work through a new client. It was read and not run.

The change is a line or two in each file. No case that takes `noting(1_000)` waits for its session to finish: a limit, an archive, a stop or the daemon's close ends each. So the four take the value `daemon-machine.test.ts:94` has:

```ts
    const { roleAdapter, starts } = noting(600_000);
```

The two others are held as the mended ones are:

```ts
    // daemon-branch-name.test.ts: the session works until the case has read what waits for it.
    const session = heldWork();
    const { c, d, a } = await standing({ ...READS, roleAdapter: fakeAdapter({ work: session.work }) });
    // … after `expect(subjects(a.worktree)).toEqual([]);`
    session.ends();
```

```ts
    // daemon-panes-alive.test.ts: the session works until the second client has read it.
    const session = heldWork();
    // … `roleAdapter: fakeAdapter({ work: session.work })`, and after `expect(runsNothing(working)).toBe(false);`
    session.ends();
```

With those, `gaps.md:66` is true once 4f's own session is held too.

```aicd
verdict: fixed 8e86be829
answer: Five of the six cases no longer have a timer end their session, with the record's text: four take `noting(600_000)`, and `daemon-panes-alive.test.ts` holds its own with `heldWork`. The sixth, `daemon-branch-name.test.ts`, stands in a file of #2037 and waits for that merge, as the orchestrator set it, and `gaps.md` *Not done* names it. The class is each case of the layers but `app` that reads at work what a timer ends. It was listed from each `delayMs`, `noting(`, `setTimeout` of a stand-in's adapter, `sleep` of a stand-in's command and `headlessLimitMs` under `apps/desktop/test`. `f2e2e7bb7` mends eight more cases of it: a settler's session, a pane that exits, a pane deaf to its hangup and a broad gate now end when the case says so; a session that a request stops works on a daemon without the short limit in three; and one no longer reads that no run was stopped before the close, which the first run's limit of 300 ms could make false. `d50498d73` names in `gaps.md` those that stay, with why. Left as they are: cases whose limit is the fact they hold, a session that outlasts the case's 60 s, and `daemon-machine.test.ts` "counts a headless session while it works", `daemon-release-number.test.ts` "begins one orchestrator's session" and `daemon-release-settle-judgment.test.ts` "runs one settler's session", which read what the daemon sent in its order. With the case made late, each of twelve copies at the round's commit failed and each at the fix passed. `daemon-machine-queue.test.ts` "starts a queued session when a place frees" was not shown to fail: its limit of 400 ms and its session's first event start together, so the limit comes first. A break of the daemon's close that stops no session turned `daemon-role-sessions-end.test.ts` red. A mutant that took out the one line `if (session.run) stops.push(session.run.stop());` of `daemon.ts` survived there and is equivalent for a session at work, since the entry of that session asks for the same stop (`daemon-role-sessions.ts#enter`), and one run's stop is asked of its adapter once. Cases that drive another program: `apps/desktop/test/daemon-machine-queue.test.ts` "starts a queued session when a place frees": the line typed into the pane stands on the pane being alive, shown reached by the wait for `started` in `atCap`; `apps/desktop/test/daemon-machine-queue.test.ts` "starts a session while one place under the cap is free": the first session's start stands on the pane being counted, shown reached by the wait for `machine` before it; `apps/desktop/test/daemon-panes-alive.test.ts` "sends in `ready` lists that a load reads as a daemon that runs something while a headless session works": the session's start stands on the pane's exit, shown reached by the wait for `exit`; `apps/desktop/test/daemon-word-panes.test.ts` "commits a word left for a working pane once the pane's process exits": the file that lets the pane exit stands on the word waiting for the pane, shown reached by `carried` before it, and the read of the commit on the exit, shown reached by the wait for `exit` and then for the commit; `apps/desktop/test/daemon-work-items-pane-stage.test.ts` "drops the stage a pane told before the daemon ended it": the removal stands on the pane ignoring its hangup, shown reached by the wait for its output `deaf`, and the case's end on the pane's exit, shown reached by the wait for `exit`; `apps/desktop/test/daemon.test.ts` "sends in `ready` lists that a load reads as a daemon that runs something while a chain runs": the read of the lists stands on the gate's command running, shown reached by the wait for the stage `gate` at work, and the last read on the chain's rest, shown reached by the wait for `rested`; none in `apps/desktop/test/daemon-machine.test.ts`, `apps/desktop/test/daemon-role-sessions-repository.test.ts`, `apps/desktop/test/daemon-release-settle-judgment.test.ts`, `apps/desktop/test/daemon-role-sessions-end.test.ts`, `apps/desktop/test/daemon-role-sessions.test.ts`, `apps/desktop/test/daemon-role-sessions-ledger.test.ts` and `apps/desktop/test/daemon-release-proposal.test.ts`: their changed cases drive sessions of a fake adapter in the case's own process
location: `apps/desktop/test/daemon-release-settle-judgment.test.ts`, `apps/desktop/test/daemon-word-panes.test.ts`, `apps/desktop/test/daemon-work-items-pane-stage.test.ts`, `apps/desktop/test/daemon.test.ts`, `apps/desktop/test/daemon-role-sessions-end.test.ts`, `apps/desktop/test/daemon-role-sessions.test.ts`, `apps/desktop/test/daemon-role-sessions-ledger.test.ts`, `apps/desktop/test/daemon-release-proposal.test.ts`
```

### 2. The helper's comment and 4g say that the daemon stages what it commits before the commit starts, and the save of a file does not

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-run.ts:510`, `agentory/threads/1798580922-the-daemon-cases-hold-under-load/frame/design.md:21`
evidence: executed `git status --porcelain` in a scratch repository while a `git commit -- a` was held after its branch moved: "MM a" where the path was not staged first, and nothing where it was
```

Why it matters: a writer of a case reads there that a read of the status needs no wait after a commit seen in the log. That holds for each commit that goes through `worktree-stands.ts#commitPaths`. `apps/desktop/src/daemon/hand-save.ts#commitOne`, the save of a file with a message, runs `git commit -- <path>` on a path it did not stage, and its own comment says that git writes the path into the worktree's index only once the commit stands. A case that waits for such a commit in the log and then reads the status fails on a slow machine as F10 first found. No case does so today, since those of `daemon-hand-save.test.ts` wait for the save's answer. The rule in `docs/testing.md` speaks of the lock alone and is right for both.

For the comment:

```ts
 * commit that `git log` shows can still be under way, and a git of the case
 * that writes the index is then refused. A case that waited for a commit of
 * the daemon in the log waits for this before it runs such a git. A read of
 * the status needs no such wait where the commit is one of
 * `src/daemon/worktree-stands.ts#commitPaths`, which stages its paths before
 * the commit starts. After the save of a file (`src/daemon/hand-save.ts`),
 * which stages none, it does.
```

For the last sentence of 4g: "A read of git's status needs no such wait after a commit of `commitPaths`, which stages its paths first."

```aicd
verdict: fixed 5b415df91
answer: The comment and the last sentence of 4g take the record's text. A search of the work item's records, `docs/testing.md` and the test helpers for the same fact finds three more places. `frame/grounding.md` F10 and the row of `frame/plan.md` *Judgments of the run* speak of the commits that phase 5 ran held, which all went through `commitPaths`, and `trail/phases/phase-5.md` says what the phase found then, so each stands. Cases that drive another program: none in `apps/desktop/test/daemon-run.ts`: its comment alone changed
```

## Confirmations

What matched: does the change do what the issue asks. It holds what #2061 asks for in the cases beside the one the issue names, and that one, `daemon-route-commit-panes.test.ts:127`, waits for #2037 as `trail/phases/phase-5.md` says. No limit got longer, and none of the changed cases is run again.

What matched: each changed case against a broken daemon. The kill of a hook that ignores SIGTERM is held on both sides. The case fails where no SIGKILL is sent, where the first signal is SIGKILL, and where the kill comes with no grace, and the builder's break of a longer grace failed too. The lower bound on the time stands, and the upper one is now the longest timer between the two signals. A daemon that renames the branch, or commits the person's word, under a running chain fails its case with the held session as it did with the timer.

What matched: a session that never lets go. The fake adapter's `stop` clears the session and settles at once whatever its `work` does (`apps/desktop/src/daemon/adapters/fake.ts`), so none of them holds a daemon's close, and a case that fails before `ends` leaves nothing running. Two files hold sessions that only the daemon ends, `chain-start-stopped.test.ts` and `chain-start.test.ts`. With the daemon marking the session ended and never telling its adapter to stop, the cases pass, and so do the base's versions of them. So the held session hides nothing the timer showed. That the adapter is told is `daemon-role-sessions-end.test.ts`'s to hold, by its count of the stops.

What matched: the premise of 4g. With each commit held after its branch moved, the two cases of `daemon-unruled-questions.test.ts` pass with `commitsEnded` and fail without it, at `git add` and at `git rm`. The person's own commits and saves of the Changes tab take the same turn (`daemon.ts#Daemon.wordCommits`), so `commitsEnded` waits for them too. A search of the daemon's cases for a git that writes the index within 25 lines of a wait on the log or the head found these two places alone. A writer can follow the rule: it names the sign, the act that needs it and why, both editions say the same, and `check:` names the file that holds it.

What matched: 4h. The base's row could be judged during a try with no judgment after it. The row now has the first try refused and the next a minute away. The pass also tries again at once where the branch's head is another than at the failure, so the round read the head late, by 1.5 s, and by 3 s with a signing program that takes 2 s to refuse. The three rows passed both times.

What matched: #2198 and #2199. No case is mended around either. `daemon-word-own-routing.test.ts` and `daemon-route-commit.test.ts`, which met them, are as the base holds them, and neither `commitsEnded` nor a held session stands in a case that reads a rename beside a commit or a refused change of the route.

What matched: the changelog's four items, its count of nine files, `gaps.md` row 7, F10 as it now ends, and the third row of `## Rule changes`, but for what the findings and the nits say.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

One subject: `apps/desktop/test/held-work.ts` holds the work of a fake session that a case ends, and `apps/desktop/test/signals-sent.ts` the signals and timers of a git's end.

Cases that drive another program:
- `apps/desktop/test/daemon-unruled-questions.test.ts` "are not counted among those the branch holds": the case's `git add` and commit at line 294 stand on the steps' commit having ended, shown reached by the wait at line 293
- `apps/desktop/test/daemon-unruled-questions.test.ts` "stays ended once the branch lost the records' directory": the `git rm` at line 340 stands on the marks' commit having ended, shown reached by the wait at line 339
- `apps/desktop/test/worktree-stands.test.ts` "ends a commit whose pre-commit hook never ends", "ends a commit whose pre-commit hook ignores SIGTERM" and "ends a commit whose pipe a process in a session": the reads of the signals stand on the commit having ended, shown reached by the awaited commit before each
- `apps/desktop/test/worktree-stands.test.ts` "ends the commit under way where the caller's signal fires": the abort at line 226 stands on the hook having started, shown reached by the wait at line 224
- `apps/desktop/test/daemon-word.test.ts` "ends at its close a commit under way": the close at line 521 stands on the signing program having started, shown reached by the wait before line 519
- `apps/desktop/test/finding-step-merge.test.ts` "goes out over a head whose record holds two findings": the ask at line 28 stands on the refused try having ended, shown reached by the wait at line 27
- none in `chain-pane.test.ts`, `chain-start.test.ts`, `chain-start-stopped.test.ts`, `daemon-accounts-panes.test.ts`, `daemon-machine.test.ts`, `daemon-made-accounts.test.ts`, `daemon-word-panes.test.ts` and `daemon.test.ts`: each changed line holds a session of the fake adapter, which runs in the case's own process; `held-work.ts`, `signals-sent.ts`, `daemon-run.ts` and `built-app.ts` hold no case

## Nits

| What differs | Location |
|---|---|
| "read which signals were sent, not how long the end took": one case of `daemon-word.test.ts`, "ends a commit whose signing program never ends at the daemon's limit", still gives the second try 8 s, at line 500, and says that it measures time on purpose. Text that holds: "The tests that a commit is ended with or without the kill read which signals were sent, and no longer fail where the end took long." | `changelog.md:40` |
| 4g changed and 4i came after the frame was committed, and *Judgments of the run* has no row for either, as it has for the changes phases 3 and 4 made. The grounds stand in F10 and in `trail/phases/phase-5.md` | `frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Item 4f and the two sessions in files of #2037 | `apps/desktop/test/daemon-route-commit-panes.test.ts:47` | the round over the commit that brings them |
| The whole suite and the typecheck over phase 5 | `gaps.md` *Not verified*, row 7 | the orchestrator, from the first broad gate of this pull request |

## Probes

All but the last three rows stood in a clone outside the repository, in one turn of the launcher.

| Command | Result |
|---|---|
| `worktree-stands.test.ts`, its four cases of an ended commit, with no SIGKILL sent | 2 failed, "ignores SIGTERM" and "whose pipe": the signals read SIGTERM alone |
| The same with SIGKILL as the first signal | 4 failed |
| The same with the kill at once after SIGTERM | 2 failed: "ignores SIGTERM" ended in 2024 ms where 3998 is the least, and "never ends" read a SIGKILL |
| `daemon-word.test.ts` "refuses a rename of the branch while", with the refusal under a running chain taken out | Failed: no refusal came |
| `daemon-word.test.ts` "while the work item's chain is running", with the commit no longer held by the chain | Failed: the lists never named the chain |
| `chain-start-stopped.test.ts`, its two cases of a stopped session, with the adapter not told to stop, as this work and as the base holds the file | Passed both times |
| `chain-start.test.ts` "starts a chain stored running again", with a close that stops no session, as this work and as the base holds the file | Passed both times |
| `finding-step-merge.test.ts` "goes out over a head", with the first read of each branch 1.5 s late | 3 passed |
| The same with that read 3 s late and a signing program that takes 2 s to refuse | 3 passed |
| `daemon-branch-name.test.ts` "waits for a session that works", 1.5 s late after the session's start | Failed at its wait of 30 s |
| `daemon-machine-queue.test.ts` "starts a session while one place", 2.5 s late after the first session's start | Failed: "expected 'working' to be 'queued'" |
| `daemon-unruled-questions.test.ts`, the two changed cases, with each commit held 2 s after its branch moved | 2 passed |
| The same with `commitsEnded` waiting for nothing | 2 failed: "Command failed: git add more.txt" and "Command failed: git rm -r --quiet agentory/threads/1-item" |
| Git alone, with a commit held after its branch moved | The log shows the commit and `index.lock` stands. The status is empty where the path was staged first, and "MM a" where it was not. `git add` and `git rm` are refused |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No file and no line |
| `node scripts/documents-check.mjs` | Passed: 8 documents, each with its Korean twin |
