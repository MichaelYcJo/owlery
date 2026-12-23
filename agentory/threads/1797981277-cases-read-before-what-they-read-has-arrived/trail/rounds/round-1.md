# Review round 1: 1797981277-cases-read-before-what-they-read-has-arrived

```aicd
target: ef854f7a7 against origin/release/next
```

In the commands below, `<repo>` is the repository's owner and name on GitHub, `<clone>` the round's clone at the target and `<scratch>` the round's scratch directory.

## Findings

### 1. The work ends issue 1757 with its count of hosted runs kept nowhere, and counts a job that breaks the count as its first pass

```aicd
severity: must
kind: acted-on record
location: `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/frame/design.md:18`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/frame/plan.md:32`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/frame/grounding.md:50`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/changelog.md:12`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/gaps.md`
evidence: executed `gh issue view 1757 --json comments,state`; executed `gh api "repos/<repo>/actions/runs/<run>/attempts/<n>/jobs?per_page=100"` for each attempt of the runs 50811916012 and 51026821812; executed `gh api repos/<repo>/actions/jobs/<job>/logs` for each `unit` job those attempts ran; executed `git grep -n -E "1757|hosted" -- agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived`; read `docs/roadmap.md:151`
```

Why it matters: the third *Done when* item of the issue asks for a count of the file's runs in the hosted `unit` jobs, kept as `docs/roadmap.md` *Releases and the tracker* keeps one. That rule has the orchestrator keep the count on the issue from the merge on, and has a job that fails another case break the count, which starts again from the next job.

- **The count is on no issue.** The issue holds no comment. `frame/design.md` *Scope* says the pull request ends the issue "with that evidence and no change", `changelog.md` names no count, and no row of `gaps.md` hands it to anyone. An orchestrator that acts on *Scope* ends the issue, and the count ends with it. The row of `frame/plan.md` *Judgments of the run* that says the *Done when* items of the issue "hold at the commit read" is false for this item.
- **The count is overstated.** `frame/grounding.md` says that the file passed in the first attempt of the runs 50811916012 and 51026821812, and that the jobs that failed there failed in other files. Both sentences are true, and they leave out that the first of the two passes stands in a job that failed: job 156812336136, `unit (3)` of attempt 1 of run 50811916012, passed the file's 39 tests and failed a case of `daemon-resume.test.ts`. Under the roadmap's rule that job breaks the count. Two later jobs then pass, and they are the count at the target: job 156826482431, `unit (3)` of attempt 2 of run 50811916012, which the frame does not name, and job 157540767798, `unit (1)` of attempt 1 of run 51026821812. Attempts 2 and 3 of run 51026821812 carried that last job over and ran it no more, so they add nothing.

The first two *Done when* items hold, and this finding does not dispute them (*Confirmations*). The roadmap gives no length for a count. Its examples, and issues 654 and 832 of the same kind, took ten jobs in a row.

The search above is on the issue's number and the word `hosted`, so a statement in other words escapes it.

```markdown
<!-- frame/design.md, Scope, Out, in place of the bullet on 1757 -->
- **#1757.** What ended the child is named, and pull request #1776 removed it (`frame/grounding.md` *Facts*). The chain ended no child it should have left. So this work changes nothing for it. The issue stays open for its third *Done when* item, the count of hosted `unit` jobs, which the orchestrator keeps on the issue (`docs/roadmap.md` *Releases and the tracker*), and the pull request names the issue with no closing keyword.

<!-- frame/plan.md, Judgments of the run, the last sentence of the Grounds cell -->
Those of #1277 and the first two of #1757 hold at the commit read; the third of #1757, its count of hosted jobs, stays on the issue.

<!-- frame/grounding.md, in place of the bullet on the count -->
- **The count on the hosted runner stands at two jobs in a row.** executed: `gh api` on the jobs and the logs of each attempt. The file passed its 39 tests in job 156812336136 of run 50811916012, which failed a case of `daemon-resume.test.ts` and so breaks the count. It then passed in job 156826482431 of that run's second attempt and in job 157540767798 of run 51026821812, both jobs that passed whole.

<!-- changelog.md, the lead and the two bullets on the other issues -->
Two issues of the same kind need no change here:

- Issue #1277: (unchanged)
- Issue #1757: pull request #1776 removed what ended the child that the case read as ended. The chain's gate ended no child that it should have left. The issue stays open for its count of hosted jobs in a row.

<!-- gaps.md, Not done, a new bullet -->
- The count of hosted `unit` jobs that pass `apps/desktop/test/chain-command-stages.test.ts`, the third *Done when* item of #1757: the orchestrator keeps it on the issue, which stays open for it. It stood at two in a row on 2026-12-23, in jobs 156826482431 and 157540767798.
```

```aicd
verdict: fixed 0157d176a
answer: the five records say that issue 1757 stays open for its count of hosted jobs, that the pull request names it with no closing keyword, and that the count stands at two; the orchestrator posted the count on the issue
location: `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/frame/design.md`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/frame/plan.md`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/frame/grounding.md`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/changelog.md`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/gaps.md`
```

### 2. `docs/testing.md` *Waits* sends every wait through `waits.ts`, and the new case holds its thread in a wait that cannot go there

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:106`, `docs/testing.ko.md:106`, `apps/desktop/test/pty.test.ts:88`
evidence: read `docs/testing.md:106`, `apps/desktop/test/waits.ts:106`, `apps/desktop/test/pty.test.ts:86`, `apps/desktop/test/screenshots-folder.test.ts:208`; executed `git grep -n -E "Atomics\.wait|while \[ ! -[ef]" -- apps/desktop/test`
```

Why it matters: the case is right and the rule's text is short of it. The case's fact is that nothing was read before the kill. A wait of `waits.ts` gives the event loop a turn between its reads, and the terminal's output is then read in that turn. So the case has to hold its thread, and `until` in its place would take away what the case shows.

The rule names one wait that blocks in a loop of its own, a signal handler's, and gives the reason that holds here too, the turn of the event loop. It does not name a case whose fact is that the loop gets no turn. A later agent that applies "Every wait of a test file" to this line replaces the hold with `until` and breaks the case, or reports the line again. The phase record asks the round this question, so the text has already cost one reading.

The hold keeps the rest of the section. Its bound is `STATE_MS`, its own timeout ends it and the failure names that timeout, and its comment says why it blocks. The search above, read for a wait in the case's own thread, shows one more of the kind, `apps/desktop/test/screenshots-folder.test.ts:209`, which stood before this work. The search is on two spellings and so is a sample.

The fix is one sentence in each language after the sentence on the signal's handler. `frame/design.md` *Rule changes* says that the work changes no rule, so it takes the row too. Where the orchestrator defers the finding, the case stands as it is.

```markdown
<!-- docs/testing.md:106, after "... which the module's waits take between their reads." -->
A case whose fact is that its own thread gives the event loop no turn, such as output nobody has read at a kill, holds the thread in a wait of its own, bounded by `STATE_MS`, under a comment that says what a turn of the loop would take away.

<!-- docs/testing.ko.md:106, after "... 제 루프 안에서 스레드를 막고 기다립니다." -->
죽이는 순간까지 아무도 읽지 않은 출력처럼, 테스트의 스레드가 이벤트 루프에 차례를 주지 않는 것 자체가 사실인 테스트는 `STATE_MS`를 한도로 하는 제 기다림으로 스레드를 붙잡고, 루프가 차례를 받으면 무엇을 잃는지를 주석에 적습니다.
```

```aicd
verdict: fixed da215447f
answer: both editions of the rule on waits name the case that gives the event loop no turn, and `## Rule changes` of the frame carries one item for each edition
location: `docs/testing.md`, `docs/testing.ko.md`, `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/frame/design.md`
```

## Confirmations

What matched: whether the change does what the issues ask. Issue 1155: the case waits for the daemon's message that carries the line before its first archive request (`apps/desktop/test/daemon-work-items-archive-panes.test.ts:45`), and the daemon appends a line to the kept output before it sends it (`watchProcess` of `apps/desktop/src/daemon/daemon-panes.ts`). Issue 1277: `581a65dd1`, the merge of pull request 1599 of 2026-12-19, has both stand-in editors write aside and rename (`apps/desktop/test/diff-view.test.ts:89`, `apps/desktop/test/files-view.test.ts:103`), which is the second way its first *Done when* item allows, and it is later than both sightings. For its second item the round read each line `git grep -n -E "until\(.*existsSync|within\(.*existsSync" -- apps/desktop/test` printed and opened the writer of each file whose content is read after a wait on existence alone: each is renamed into place, or written in one synchronous call of the case's own process. Issue 1757, its first two items: at `a53717871`, the merge of pull request 1776 of 2026-12-21, the stand-in of `apps/desktop/test/left-child.ts` first waits until its child has read its script. Before it, the program ended at once and the chain could remove the folder that held the script. The body of pull request 1776 does not name this change; its diff does. The third item is finding 1.

What matched: whether what worked before still works. The diff changes no file under `apps/desktop/src`. The archive's case still reads the replay after the restore, and it turns red where an archive drops the kept output (*Probes*). The replay's case still asserts both lines and the session's state.

What matched: whether the tests protect the change, and whether a case still depends on time. The diff touches no seam of the product. In the replay's case the pane prints only after the first socket reads closed, and the second client connects only after `printed` stands, so neither order rests on a span. The bytes of `second` are in the terminal before `printed` stands, and the daemon reads them in the turns the second client's connection takes. In the new case of `pty.test.ts` the thread is held from the start to the kill, so no output can be read before it. A stall of the thread after the kill, longer than the 200 ms after which node-pty closes the terminal, lost nothing (*Probes*). A pane that never prints fails each case at its wait and not at the replay, by reading.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves anything to judge.

The assertion `[existsSync(printed), out]` in the new case (`apps/desktop/test/pty.test.ts:92`) cannot fail while the thread is held. It guards a later edit that gives the loop a turn, and is no finding.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck over the tree, none of which the round ran | `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/gaps.md` *Not verified* | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop`, with `session.output.setLimit(0); session.output.setLimit(1_000_000);` put before the kill in `endSessions` of `src/daemon/daemon-work-items.ts`: `node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts` | The archive's case failed at its read of the replay, line 78, with `expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`. The file's other cases passed. The edit was restored |
| `test/test_tmp_hold.test.ts`, run once in the same command: 12 processes started, held and killed as the new case does it, 6 of them with the thread stalled 500 ms more after the kill | Each of the 12 gave `unread\r\n` before its exit. The file was removed |
| `agentic mutate src/daemon/pty.ts --replace "this.proc.kill();" "(this.proc as any).destroy();" --tests "node scripts/test-in-electron.mjs test/pty.test.ts" --out <scratch>/mutants` | Only the new case failed, with `expected '' to contain 'unread'`. The file's other cases passed |
