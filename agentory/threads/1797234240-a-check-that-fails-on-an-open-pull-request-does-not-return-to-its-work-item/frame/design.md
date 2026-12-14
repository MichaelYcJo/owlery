# Design: a check that fails on an open pull request does not return to its work item (#70)

## Grounding

The tree as read at `916ed61d580e2b38f4a02c9227264302b30a0354`.

These terms are used with one meaning each in the files of this frame.

- **The watch** is the daemon's timed read of a work item's pull request through the person's `gh`, as `docs/architecture.md` *Code runs the order, the orchestrator judges* names it in the paragraph that opens **After a cleared inspection the daemon pushes the commit**.
- **A followed pull request** is an open pull request that the daemon stores with a work item, and that the watch reads.
- **A pushed branch** is a work item's local branch that has an upstream, or that has a remote-tracking branch of its own name under one of the worktree's remotes.
- **A failed-check event** is the entry of H1: one check that failed at a followed pull request's head.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *What changes because Owlery is not a plugin*, the row "Waiting for CI results" | The daemon waits for the checks, reports through the window and a notification, and keeps no agent running while it waits. *Scope* items 1 to 4 add no session, no chain and no process but `gh` (row P7). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **After a cleared inspection the daemon pushes the commit** | It states which pull requests the watch reads, with a client connected or not, how a pull request a pane's session opened is looked for, which calls of `gh` the daemon makes, and what the line says of the checks. Each of these changes, so `## Rule changes` rewrites the sentences that state them. |
| `docs/architecture.md` *Memory design*, the rule that opens **Owlery spends as little memory as it can** | A feature costs nothing while nobody uses it. The text of a failure is kept in the run folder and sent to a window that asks for it, and the lists every window takes carry no such text (`frame/plan.md` *Alternatives considered*, row A4). |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A file under `apps/desktop/src` and `apps/desktop/test` stands around 800 lines, and none passes 1,000. *Scope* items 2, 3, 4, 6 and 7 place each new subject in a module of its own, and G10 names the files near the limit. |
| `docs/architecture.md` *Measure before building*, the rule that opens **A start of the app that an agent makes on a person's machine sets `OWLERY_BACKGROUND=1`** | The run on the real path that `frame/plan.md` phase 3 names starts the app so. In that start the page keeps its notifications in place of the system's, so the run reads them there. |
| `docs/design.md` *Components and their states*, and *A pull request that changes the window carries its screenshots* | Phase 3 draws a failed check's output in a view, so `## Rule changes` states its form there, and the screenshot run gains a view of it (*Scope* item 7). |
| `docs/testing.md` *The runs of a work item* | The phases' *Verified by* cells name the commands that section gives. A phase that changes `apps/desktop/src/shared/` or `apps/desktop/src/renderer/` runs the screenshots, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. |

| # | Fact | Label | Source |
|---|---|---|---|
| G1 | What produces the symptom the issue reports, a failed check that stays a fact on a screen. The watch reads a stored open pull request, and looks for an open pull request only of a work item that owes Owlery a merge, with `gh pr list --head <branch>`, so a pull request a person opened outside Owlery on a work item that owes no merge is never stored. While no client is connected, the watch reads only the work items that owe a merge. A read keeps the name, the state and the address of at most 50 checks, and nothing of what a check printed. The line names the first failed check, and its notification says the state's heading and no check. The producer stands in the repository and is what the issue asks to change, so the frame changes it as the issue asks. | read | `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/src/renderer/view/line.ts`, `apps/desktop/src/renderer/view/notifications.ts`, `apps/desktop/src/shared/line-state.ts` |
| G2 | The daemon asks to exit once no session is alive, no headless session works, no chain runs and no client is connected, after its idle wait. The watch holds the daemon in no way. A pull request is stored with its work item in the store, which a later daemon reads at its start, and the watch arranges a turn once the daemon listens. | read | `apps/desktop/src/daemon/daemon.ts` (the option `idleExitMs`), `apps/desktop/test/daemon.test.ts` *idle exit*, `apps/desktop/src/daemon/repositories.ts` |
| G3 | A stored pull request's optional fields (`base`, `draft`, `held`, `mergeState`) are read as none where absent, and the store's reader of a pull request copies the fields it knows and drops the rest, so a daemon of an earlier build drops a field it does not know at its load. | read | `apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/src/daemon/github.ts` |
| G4 | A push of a branch by a commit's id, as the daemon pushes, and a push of `HEAD` each write the remote-tracking branch of the pushed name, so a pushed branch is told from git alone, with no call of `gh`. | executed | in a scratch clone with a bare remote, `git push origin <commit>:refs/heads/feat/x` and `git push origin HEAD` on `feat/y`, then `git for-each-ref --format='%(refname)' refs/remotes/`, which printed `refs/remotes/origin/feat/x` and `refs/remotes/origin/feat/y`; git 2.50.1, 2026-12-14 |
| G5 | A work item can stand on a branch Owlery did not make, picked from a remote and tracking it, so the run on the real path makes its work item on the branch of an open pull request. | read | `apps/desktop/src/daemon/worktrees.ts`, `apps/desktop/src/daemon/repositories.ts` (`ownsBranch`) |
| G6 | The checks `gh pr view` lists in `statusCheckRollup` are those of the head commit it gives as `headRefOid`. For #1231 the names of the check runs in the rollup and those GitHub's REST API lists at that commit were the same nine, and the commit held no commit status. The structure of the watch's read is kept on this premise (`frame/plan.md`, row A3). | executed | `gh pr view 1231 --json headRefOid,statusCheckRollup`, `gh api repos/{owner}/{repo}/commits/<headRefOid>/check-runs` and `gh api repos/{owner}/{repo}/commits/<headRefOid>/status`, 2026-12-14 |
| G7 | What `gh` gives of a check that failed in GitHub's Actions. On the head of the run 49000210609 of the workflow `check` (2026-12-12, on #1083's branch), the check runs `app` and `check` failed. Their output's title, summary and text were empty, and their one annotation at the level `failure` read "Process completed with exit code 1.". `gh run view --job <id> --log-failed` for `app` printed 100,353 bytes, ending with the suite's summary and the failing command, each line led by the job's and the step's names and a time, with the terminal's colour codes in it. A check run's REST answer names the app that ran it, `github-actions` here, and its id is the job's id. | executed | `gh run list --status failure`, `gh api repos/{owner}/{repo}/commits/<head>/check-runs`, `gh api repos/{owner}/{repo}/check-runs/<id>/annotations` and `gh run view --job 150714994079 --log-failed`, 2026-12-14 |
| G8 | The limits outside the repository that bound the reads of *User scenarios & acceptance* row P8. The person's login holds 5,000 requests an hour on GitHub's REST API and 5,000 points an hour on its GraphQL API, shared with every other use of that login, the run's own sessions among them. A `gh pr view` of the watch's fields, and a `gh pr list` of 300 pull requests, each moved the GraphQL count by one point or by none. Other sessions of the same login spent from the count meanwhile, so the reading is at most one point a call. A list of a commit's check runs and a list of a check run's annotations each took one REST request, and `gh run view --job --log-failed` took three. | executed | `gh api rate_limit --jq '.resources.core, .resources.graphql'` before and after each call, 2026-12-14 |
| G9 | GitHub's secondary limits: no more than 100 requests at once across its REST and GraphQL APIs, no more than 900 points a minute on the REST API and 2,000 on the GraphQL API, and no more than 90 seconds of CPU time in 60 seconds. A turn of the watch reads its due pull requests at once, so it passes the first limit only with more than 100 followed pull requests due in one turn. | read | GitHub's documentation, *Rate limits for the REST API*, `https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api`, read 2026-12-14 |
| G10 | `apps/desktop/src/daemon/daemon.ts` holds 998 lines, `apps/desktop/test/screenshots-views.ts` 978, `apps/desktop/src/renderer/renderer.ts` 840 and `apps/desktop/src/daemon/github.ts` 802, against the guide of 800 and the limit of 1,000 that `apps/desktop/test/file-sizes.test.ts` holds each file to. `apps/desktop/src/daemon/daemon-pull-request.ts` holds 543, `apps/desktop/src/daemon/pull-request-watch.ts` 179, `apps/desktop/src/renderer/view/facts.ts` 436, `apps/desktop/src/renderer/view/notifications.ts` 152, `apps/desktop/src/shared/protocol.ts` 334, `apps/desktop/src/daemon/daemon-handlers.ts` 188 and `apps/desktop/test/screenshots-scene.ts` 511. The root's table of handlers is built in one line of `daemon.ts` from the subjects it names, and a view of the screenshot run can stand in a file of its own, as `apps/desktop/test/screenshots-edit.ts` does. | executed, and read | `wc -l` on those files at the commit above; `scripts/file-sizes.mjs`; `apps/desktop/src/daemon/daemon-handlers.ts`; `apps/desktop/test/screenshots-edit.ts` |
| G11 | A daemon a test starts gets a stand-in for `gh` that answers no call and exits 97, unless the case names one, and the stand-in of the chain's cases throws where `gh` is called with a call outside its list. A call of `gh` that the work made for every work item with a branch would start in every daemon case whose work item has one; the pushed branch of *Scope* item 2 keeps those cases from it. | read | `apps/desktop/test/daemon-run.ts`, `apps/desktop/test/chain-run.ts` |
| G12 | The places outside the policy documents that state the watch's choice by a client, which *Scope* items 1 and 8 change: the comment of `watchedNow` in `apps/desktop/src/daemon/pull-request-watch.ts`, the comments of the watch's schedule and of its caller of `watchedNow` in `apps/desktop/src/daemon/daemon-pull-request.ts`, the opening comment of `apps/desktop/test/fixtures/sample-gh/gh`, and the cases of `apps/desktop/test/pull-request-watch.test.ts` and `apps/desktop/test/daemon-pull-request.test.ts` that `## Removes` names. In the policy documents they are the sentences `## Rule changes` rewrites. The search is a sample of the fact's words. | executed | `git grep -n -E "while a (client\|window) is connected\|walk away" 916ed61d -- docs apps/desktop/src apps/desktop/test` |
| G13 | The vendor search of *User scenarios & acceptance* row P9 printed nothing at the commit above, and the same pattern prints two lines of `apps/desktop/src/shared/protocol-skeletons.ts`, so the pattern can find a line. | executed | `git grep -n -i -E "actions\|workflow\|job\|runner" 916ed61d -- apps/desktop/src/shared/protocol-github.ts`, and the same pattern over `apps/desktop/src/shared/protocol-skeletons.ts` |
| G14 | The daemon already keeps what a gate's command printed, its last 262,144 characters, in its run folder, so a later daemon answers the same, and sends it to a window that asks with `readGateOutput`, answered by `gateOutput` with `text` and `cut`. A daemon of an earlier build answers a message it does not know with an `error` whose `unknown` is true. | read | `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/gate.ts`, `apps/desktop/src/daemon/daemon-gate.ts` |
| G15 | The question release 0.0.2 carried to this issue, whether the watch's reads meet `gh`'s limit in a person's day, is answered by count from G8 and row P8, with no week of measurement. The watch spends at most 120 GraphQL points an hour on a followed pull request whose checks run, 12 on one at rest and 12 on a repository it looks in. The hourly limit is reached only with about 41 pull requests whose checks run through a whole hour at once and nothing else spending. A day of ten followed pull requests, each with an hour of checks, spends about 2,040 points over eight hours. | executed, by count from G8 | G8; row P8 |
| G16 | The spawn prompt hands release 0.6.1's lesson that `agentic pr-wait` read the checks of another commit than a release pull request's head, and that GitHub's REST check runs at the head's commit were the fix. The reads of a failure's output therefore name the head commit's whole id that the same `gh pr view` gave (H3). | read, the spawn's claim | the orchestrator's spawn prompt, 2026-12-14 |

The numbers this frame states and what bounds them, beside G8 and G9. The watch's intervals of 30 seconds and 5 minutes are the tree's (`apps/desktop/src/daemon/github.ts`), set before this work and not from runs, and this work states them as the interval the issue asks for. The bound of 1,000 open pull requests in one list (*Scope* item 2) is no number from runs: it bounds a list's cost at ten of GitHub's pages of 100, which is ten GraphQL points at most by G8's reading. The page size of 100 is `unverified`, and phase 1's crafter answers it by reading `gh api rate_limit` before and after a list of more than 100 pull requests. The bound of 262,144 characters is the gate's (G14).

## Scope

In:

1. **The watch follows every followed pull request whether or not a client is connected.** Every open pull request stored with a work item that is not archived and whose chain does not run is read on the watch's timer from the daemon's start, as the work items that owe a merge are read at the commit above. Whatever narrows the reads by a client's presence goes, a narrowing that #917's work adds there among it where the base holds that work when this work is built. The watch still holds the daemon in no way (G2). Rows P1, P2 and P8.
2. **Finding a work item's open pull request.** A new subject in the module `apps/desktop/src/daemon/pull-request-find.ts`, with its cases in `apps/desktop/test/pull-request-find.test.ts`. A work item is looked for where it is not archived, its chain does not run, its branch is a pushed branch, and it stores no pull request or stores a closed one. For each repository with a work item looked for, the daemon lists the repository's open pull requests with one `gh pr list` in a worktree of that repository, up to 1,000 of them, at most once each 5 minutes. A listed pull request belongs to a work item where it does not come from another repository and its head branch's name is that of the work item's branch's upstream, or the branch's own name where it has no upstream. A work item that one listed pull request belongs to has it read and stored, with its head as the commit pushed, and merged where it owes a merge, as the look at the commit above does. A work item that more than one belongs to stores none. This replaces the look of a work item that owes a merge by its branch. Rows P3 and P8.
3. **The failed-check event.** A new subject, a judgment from values alone, in the module `apps/desktop/src/daemon/check-failures.ts`, with its cases in `apps/desktop/test/check-failures.test.ts`: from the checks a read lists at a head and the events stored, which events stand after the read, which are new and owe a read of their output, and which cleared and owe the removal of their text (H1). Rows P4 to P6.
4. **The output of a failure.** A new subject in the module `apps/desktop/src/daemon/check-output.ts`, with its cases in `apps/desktop/test/check-output.test.ts`: the reads of what GitHub gives of a failure through the person's `gh`, the text they compose, its bound, its keeping in the run folder and its read back (H3). Rows P4 and P6.
5. **The daemon's side of the protocol.** H1 in `apps/desktop/src/shared/protocol-github.ts`, with the store's reader of a pull request keeping it; H2 in `apps/desktop/src/shared/protocol.ts`, answered by the subject of the watch through an entry of the table of `apps/desktop/src/daemon/daemon-handlers.ts`. `apps/desktop/src/daemon/daemon.ts` gains no line (`frame/plan.md`, row A8). Rows P10 and P11.
6. **The window.** A notification for each new failed-check event, in `apps/desktop/src/renderer/view/notifications.ts`; a failed check's row in a view's pull request section and its output, its facts in `apps/desktop/src/renderer/view/facts.ts`, and the request and the answer of H2 in a module of their own, `apps/desktop/src/renderer/check-output.ts`, with its cases in `apps/desktop/test/view-check-output.test.ts`. `apps/desktop/src/renderer/renderer.ts` gains the answer's entry in its table of handlers and nothing else. Rows P4 and P10.
7. **The screenshot run.** The scene holds a work item whose pull request's check failed, and the view `check-failed` stands in the module `apps/desktop/test/screenshots-check.ts`, which `apps/desktop/test/screenshots-views.ts` takes in as it takes `apps/desktop/test/screenshots-edit.ts`. The stand-in `apps/desktop/test/fixtures/sample-gh/gh` answers that view's reads of the output and of the repository's list.
8. **The places that state what changes.** The phase that changes each fact rewrites the comments and cases G12 names. The stand-ins of G11 learn each call of `gh` this work adds, so a case that names no answer for it still holds.
9. **The policy documents**, as `## Rule changes` states.

Out, with why:

- **Starting a fix from the event.** It is #72's, which reads H1 and H3.
- **What another person writes on the pull request.** It is #71's, which adds its own events beside H1 and spends from G8's limits beside this work's reads.
- **A notification while no window runs.** The window raises notifications, and a daemon with no client stores the event, which the next window's lists and its summary of the changes since the last look show. The daemon raising a system notification of its own is a follow-up issue.
- **A branch pushed only from another clone, and a pull request from a fork.** The first is no pushed branch until a fetch writes its remote-tracking branch (G4). The second is no work item's pull request (row P3).
- **A floor on the reads a client's hello and the person's refresh make.** Each is a person's act or a window's start, and `docs/architecture.md` *Screen framework: Electron*, in the rule that opens **A press of the sidebar's refresh button**, already states that a refresh reads every followed pull request at once.
- **The chain command a pane's session runs.** It reads no pull request.
- **Each part of *What the daemon could do beyond the issue*** that the orchestrator does not take by a correction row.

## What the daemon could do beyond the issue

The daemon outlives the window while a session lives, and holds each work item's records, chain, pull request and ledger. Past the issue's request it could do the following. None of it is in this work's scope; the first two are cheap and inside the issue's aim, and the orchestrator may take them by a correction row in phase 3. The rest are follow-up issues.

- **Count the line's age from the event.** The line of a work item that waits on a failed check could count its age from the event's `since` (H1).
- **Name in the notification what failed, beside the check.** Where the text of H3 holds a last line the check printed, the notification could carry it.
- **Tell a check that fails on many work items at commits that did not touch it.** The daemon sees each work item's events. A check that failed on several pull requests of the same base at once is likely the base's or the runner's, and the line could say so.
- **Say that a check waits for a runner.** A check pending long past the time it usually takes, as release 0.6.1's jobs that got no macOS runner were, could be named on the line.
- **Raise a system notification while no window runs.** Out of scope above.
- **Spend less of the person's GitHub limit.** GitHub's REST API answers a conditional request with a 304 where nothing changed, and a read of the checks over REST with the last answer's tag could cost less at rest. Whether a 304 counts against the limit is `unverified`: GitHub's page on the REST API's rate limits does not say (G9's source), and the follow-up issue measures it before anything is built.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| P1. Followed with no window | Given a work item whose stored pull request is open, when no client is connected, then the watch reads it on its timer as with a client, and a check that fails meanwhile is stored as an event with the time of that read. A work item that is archived, or whose chain runs, is not read. | a case of the watch's choice from values, and a daemon case whose client leaves |
| P2. A restart | Given a stored open pull request with an event, when the daemon closes and a new one starts on the same run folder and store, then the new daemon reads the pull request at its start, and where the read lists the same check failed at the same head, the event keeps its `since` and its text. | a daemon case that starts a second daemon on the first's folders |
| P3. A pull request opened outside Owlery | Given a work item with a pushed branch and no open pull request stored, when its repository's list holds one pull request of the same repository whose head branch is the work item's (*Scope* item 2), then the daemon stores and follows it within one 5-minute wait of the look. A branch that is not pushed is looked for with no call of `gh`. A pull request from another repository is not taken. Where two listed pull requests belong to the work item, none is stored, and it is looked for again. A work item whose stored pull request closed is looked for again; one whose pull request merged is not. | cases of `pull-request-find.ts` from values, and a daemon case with a `gh` stand-in |
| P4. A check fails | Given a followed pull request, when a read lists a check failed at the head, then the stored pull request holds its event (H1) with the time of that read, and the line says "Check failed:" and the check's name, as at the commit above. The window raises one notification, titled with the work item's title, whose body says "Check failed:" and the check's name. The daemon then reads the failure's output once (H3), and the event reads `kept` or `none`. A second check that fails later at the same head is a second event with a second notification. | cases of `check-failures.ts` and of the notifications from values, a daemon case with a `gh` stand-in, and the run on the real path |
| P5. A pass clears it | When a later read no longer lists that check failed at the pull request's head, because it passed, runs again or the head moved, then the event goes, its text goes from the run folder, and the line follows the checks as at the commit above. A failure of the same check at a later read is a new event with a new notification. | cases of `check-failures.ts`, and the daemon case of P4 carried on |
| P6. The output cannot be read | Where a read of the output fails, passes its time limit or is ended by the daemon's close, the event reads `unread` and keeps no text, and its output is read again at a later read of the pull request, at most once each 5 minutes while the event stands. | cases of `check-output.ts` with a failing `gh`, and a daemon case of the close |
| P7. No agent waits | While the daemon follows pull requests and holds events, it starts no session, no chain and no process but `gh`, and an event starts nothing. | the daemon case of P4, reading the adapter's starts and the chains |
| P8. The stated interval | The daemon asks GitHub no more often than this: one `gh pr view` of a followed pull request at most once each 30 seconds while its checks run or GitHub's head is not the commit the daemon pushed, and once each 5 minutes otherwise; one `gh pr list` of a repository at most once each 5 minutes; and, for each new event, the reads of H3 once, and again only as P6 states. A client's hello and the person's refresh read each followed pull request at once, as at the commit above. | cases of the watch's due times from values, and the count of the stand-in's calls in the daemon cases of P1 and P3 |
| P9. No vendor in the event | H1 and H2 hold no word of a CI vendor. | the search `git grep -n -i -E "actions\|workflow\|job\|runner" -- apps/desktop/src/shared/protocol-github.ts` prints nothing at phase 2's close (G13), and review reads H2's lines of `apps/desktop/src/shared/protocol.ts` |
| P10. The output in the view | Given a failed-check event that reads `kept`, the check's row in the view's pull request section offers "Show output", and a press shows the text whole and wrapped and says where its start was cut. Where the event reads `unread`, the row says so. Where it reads `none`, the row offers nothing. A refusal of the daemon, an earlier build's among them, stands under the row in the daemon's words. | cases of `apps/desktop/test/view-check-output.test.ts`, and the screenshot view `check-failed` |
| P11. An older build | A daemon of an earlier build reads a store this work wrote, drops H1 at its load and reads the pull request as before. A window of an earlier build reads no H1. A window of this work beside a daemon of an earlier build offers no output, since that daemon sends no H1. | read at review: G3, G14 and H1 |
| P12. Owlery's own pull request | A failing check on an open pull request of Owlery's own repository appears in the inbox on its work item, with its notification and its output. | the run on the real path that `frame/plan.md` phase 3 names, or `frame/questions.md` Q1 |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The failed-check events of a stored pull request.** `PullRequest` of `apps/desktop/src/shared/protocol-github.ts` gains `failedChecks`, a list with one entry for each check that the last read listed failed at the pull request's head, in the order of the read's list. An entry holds `name`, the check's name as the read's list gives it; `link`, its address as GitHub gave it, or null; `head`, the whole id of the head commit the same read gave, at which it failed; `since`, the daemon's clock in milliseconds at the first read that listed it failed at that head; and `output`, one of `kept`, where the daemon keeps text of the failure (H3), `none`, where GitHub gave no text for it, and `unread`, where no read of its text has succeeded. An entry is the same event across reads while its `name` and its `head` are. The field is absent where no check failed at the head, and a daemon of an earlier build and a store it wrote hold none, which a reader reads as no event. No field's name or value names a CI vendor. | phases 2 and 3; the window; #72, whose fix starts from an event; a daemon of an earlier or a later build |
| H2 | **The read of a failure's output.** A client sends `readCheckOutput { requestId, workItemId, name }`. The daemon answers with `checkOutput { requestId, workItemId, name, head, text, cut }`, `name` and `head` being the event's, `text` the text H3 keeps, and `cut` true where the text is as long as H3's bound. It answers with an `error` that holds its sentence for an id it lists no work item under, for a work item whose stored pull request holds no event of that name, and for an event whose `output` is not `kept` or whose text is gone. A daemon of an earlier build answers with an `error` whose `unknown` is true. | phase 3; the phone's client later |
| H3 | **The text of a failure.** The daemon reads it through the person's `gh` at the head commit's whole id that H1's `head` holds, and never at a branch's or a reference's name. For a check run it holds, in this order and each where GitHub gives it: the output's title, summary and text; each annotation at the level `failure`, as its path, its line and its message; and, for a check run GitHub's Actions ran, the log of its failed steps as `gh run view --job <id> --log-failed` prints it. For a commit status it holds the status's description. A check of the read's list is matched to GitHub's REST answer by its address where both give one, and by its name otherwise. The parts stand in that order, with a blank line between two parts. The daemon keeps the last 262,144 characters in its run folder, so a later daemon answers the same, and removes the text when its event clears or its work item is removed. | phase 3, through H2; #72, which hands a fix the text as #147's pass is handed a gate's output |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon then reads the open pull request again on a timer with one call of `gh`, while a client is connected, and keeps no agent, no process and no hold on the Mac for it.
  to: The daemon then reads each open pull request of a work item again on a timer with one call of `gh`, whether or not a client is connected, from the daemon's start and for as long as the pull request is open, and keeps no agent, no process and no hold on the Mac for it. It reads one at most once each 30 seconds while its checks run or GitHub's head is not the commit the daemon pushed, and at most once each 5 minutes otherwise, and a client's hello and the person's refresh read each one at once.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 뒤로 데몬은 클라이언트가 붙어 있는 동안 타이머에 맞춰 `gh` 호출 한 번으로 열린 PR을 다시 읽고, 그 일로 에이전트도 프로세스도 Mac을 깨워 두는 잠금도 두지 않습니다.
  to: 그 뒤로 데몬은 클라이언트가 붙어 있든 없든 데몬이 시작할 때부터 PR이 열려 있는 동안 작업마다의 열린 PR을 타이머에 맞춰 `gh` 호출 한 번으로 다시 읽고, 그 일로 에이전트도 프로세스도 Mac을 깨워 두는 잠금도 두지 않습니다. PR 하나는 검사가 도는 동안이나 GitHub의 head가 데몬이 올린 커밋이 아닌 동안에는 많아야 30초에 한 번, 그 밖에는 많아야 5분에 한 번 읽고, 클라이언트의 인사와 사람의 새로 고침은 PR마다 곧바로 읽습니다.
- remove
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: A work item whose route takes the merge into its base is read on that timer whether or not a client is connected, from the daemon's start, since the person delegated the merge in order to walk away.
- remove
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: So is a work item whose open pull request another work item's build waits for, since the person handed that work over in order to walk away too.
- remove
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 경로가 base로의 머지를 받은 작업은 클라이언트가 붙어 있든 없든 데몬이 시작할 때부터 그 타이머에 맞춰 읽습니다. 사람이 자리를 비우려고 머지를 맡겼기 때문입니다.
- remove
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 다른 작업의 구현이 그 열린 PR을 기다리는 작업도 그렇게 읽습니다. 사람이 그 일도 자리를 비우려고 맡겼기 때문입니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where the daemon stores no pull request for it, as for one a pane's session opened, it looks for the branch's open pull request with `gh pr list`.
  to: A work item whose branch was pushed, so that it has an upstream or a remote-tracking branch of its name, and that stores no open pull request, as one whose pull request a person opened outside Owlery or a pane's session opened, is looked for among its repository's open pull requests, with one `gh pr list` of the repository at most once each 5 minutes. A pull request of the same repository whose head is that branch is followed from then on, and where two are, none is.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬이 그 작업의 PR을 저장하지 않았으면, pane의 세션이 연 PR처럼, `gh pr list`로 브랜치의 열린 PR을 찾습니다.
  to: 브랜치를 올려서 upstream이나 같은 이름의 원격 추적 브랜치가 있고 열린 PR을 저장하지 않은 작업은, 사람이 Owlery 밖에서 연 PR이나 pane의 세션이 연 PR처럼, 저장소의 열린 PR 가운데서 찾습니다. 저장소마다 많아야 5분에 한 번 `gh pr list`를 한 번 부릅니다. 같은 저장소에서 그 브랜치를 head로 둔 PR이 하나면 그때부터 지켜보고, 둘이면 어느 것도 지켜보지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: to list, create, edit, read and merge a pull request, to read the repository's default branch and merge method,
  to: to list, create, edit, read and merge a pull request, to read what GitHub gives of a check that failed at a pull request's head, to read the repository's default branch and merge method,
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: `gh`는 PR을 찾고, 만들고, 고치고, 읽고, 머지하는 데와,
  to: `gh`는 PR을 찾고, 만들고, 고치고, 읽고, 머지하는 데와, PR의 head에서 실패한 검사에 대해 GitHub가 주는 것을 읽는 데와,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The work item's line shows whether the checks run, passed or failed, and names the first that failed.
  to: The work item's line shows whether the checks run, passed or failed, and names the first that failed. A check that failed at the pull request's head is an event of the work item, which the daemon stores with the pull request: the check's name, its address, the head and when the daemon first read it failed, in fields that name no CI vendor. The daemon reads once what GitHub gives of the failure, at the head's commit id: a check run's output and its annotations at the level `failure`, the log of the failed steps of a check run GitHub's Actions ran, and a commit status's description. It keeps the last 262,144 characters of that text in its run folder and sends it to a window that asks, so the lists carry none of it. The window raises one notification for each event, which names the check. A read that no longer lists the check failed at the head, because it passed, runs again or the head moved, clears the event and removes its text. No event starts an agent or a chain.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 작업의 줄은 검사가 도는지, 통과했는지, 실패했는지를 보이고 처음 실패한 검사의 이름을 말합니다.
  to: 작업의 줄은 검사가 도는지, 통과했는지, 실패했는지를 보이고 처음 실패한 검사의 이름을 말합니다. PR의 head에서 실패한 검사는 작업의 사건이고, 데몬은 그것을 PR과 함께 저장합니다. 사건은 검사의 이름, 주소, head, 데몬이 처음 실패로 읽은 때를 담고, 어느 필드도 CI 업체의 이름을 쓰지 않습니다. 데몬은 실패에 대해 GitHub가 주는 것을 head의 커밋 ID에서 한 번 읽습니다. 체크 런의 출력과 `failure` 수준의 주석, GitHub의 Actions가 돌린 체크 런이면 실패한 단계의 로그, 커밋 상태이면 그 설명입니다. 그 글의 마지막 262,144자를 실행 폴더에 두고 요청한 창에 보내므로, 목록에는 그 글이 실리지 않습니다. 창은 사건마다 검사의 이름을 말하는 알림을 하나 띄웁니다. 그 검사가 통과했거나 다시 돌거나 head가 움직여서 읽기가 더는 head에서 그 검사를 실패로 보이지 않으면, 사건은 사라지고 그 글도 지워집니다. 어떤 사건도 에이전트나 체인을 시작하지 않습니다.
- change
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  from: The daemon reads a stored pull request again through `gh` while a window is connected, so the run puts a stand-in for `gh` first on the login shell's `PATH`.
  to: The daemon reads a stored pull request again through `gh`, so the run puts a stand-in for `gh` first on the login shell's `PATH`.
- change
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  from: 데몬은 창이 붙어 있는 동안 저장된 PR을 `gh`로 다시 읽으므로, 실행은 로그인 셸의 `PATH` 맨 앞에 `gh` 대역을 둡니다.
  to: 데몬은 저장된 PR을 `gh`로 다시 읽으므로, 실행은 로그인 셸의 `PATH` 맨 앞에 `gh` 대역을 둡니다.
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene holds a work item whose pull request's check failed.** The run stores the pull request with the work item before the app starts, with one check failed at its head, and the stand-in for `gh` answers the read of that failure's output with a text of its own, so no call reaches GitHub. The view `check-failed` opens that work item's view and shows the failed check's output under its row.
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면에는 PR의 검사가 실패한 작업이 있습니다.** 실행은 앱을 띄우기 전에 head에서 검사 하나가 실패한 PR을 작업과 함께 저장하고, `gh` 대역은 그 실패의 출력을 읽는 호출에 자기 글로 답하므로 어떤 호출도 GitHub에 닿지 않습니다. 화면 `check-failed`는 그 작업의 작업 화면을 열고 실패한 검사의 행 아래에 그 출력을 보입니다.
- add
  file: docs/design.md
  section: Components and their states
  to: | A failed check's output | In a view's pull request section, on the row of a check that failed at the pull request's head. Where the daemon keeps text of the failure, the row ends with "Show output", a button and not the main button, and a press shows the text under the row, whole and wrapped in the fixed-width face at `--size-caption` in `--ink-muted`, which the person can select, opening with a sentence that says its start was cut where the daemon cut it. Where the daemon has not read the text yet, a sentence in `--ink-muted` under the row says so, and where GitHub gave none, the row ends with nothing. A refusal of the daemon stands under the row in the daemon's words. |
- add
  file: docs/design.ko.md
  section: 부분과 그 상태
  to: | 실패한 검사의 출력 | 작업 화면의 PR 부분에서, PR의 head에서 실패한 검사의 행에 놓입니다. 데몬이 실패의 글을 두고 있으면 행은 주 단추가 아닌 단추 "Show output"으로 끝나고, 누르면 행 아래에 글 전체를 `--size-caption` 크기의 `--ink-muted` 고정폭 글꼴로 줄바꿈해 보이며 사람이 고를 수 있습니다. 데몬이 글의 앞을 잘랐으면 글은 앞이 잘렸다고 말하는 문장으로 시작합니다. 데몬이 아직 글을 읽지 못했으면 행 아래의 `--ink-muted` 문장이 그렇다고 말하고, GitHub가 글을 주지 않았으면 행 끝에 아무것도 없습니다. 데몬의 거절은 데몬의 문장 그대로 행 아래에 섭니다. |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The choice of which followed pull requests a turn reads by whether a client is connected, with any condition #917's work adds to it | `apps/desktop/src/daemon/pull-request-watch.ts#watchedNow` | *Scope* item 1: which work items a turn reads is decided by the watch's choice of what it follows alone, whatever the clients. |
| The look of a work item that owes a merge, by its branch alone | `apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.findPullRequest` | *Scope* item 2: the look among a repository's open pull requests in `apps/desktop/src/daemon/pull-request-find.ts`, which takes these work items among the others and merges where owed, as the look did. |
| The test pin that a turn reads every followed work item while a client is connected and only those that owe a merge while none is | `apps/desktop/test/pull-request-watch.test.ts#reads now every work item it watches while a client is connected, and only those that owe a merge while none is, in the order given` | It held the split by a client. The case of P1 holds that every followed work item is read with or without one, in the order given. |
| The test pin that a work item that stores no pull request is looked for only where it owes a merge | `apps/desktop/test/pull-request-watch.test.ts#looks for the pull request of a work item that stores none only where it has a branch and owes a merge, and asks nothing of the branch where it has none` | It held which work items are looked for and that a work item with no branch asks nothing. The cases of P3 hold both under the new choice: a pushed branch, and no open pull request stored. |
| The part of the test pin that the daemon calls no `gh` while no client is connected and once its client left | `apps/desktop/test/daemon-pull-request.test.ts#calls gh for no work item while no client is connected, nor once its client left, nor for an archived work item` | The case is narrowed to the archived work item, whose pull request is still not read, and the daemon case of P1 holds the reads with no client. |
| The rule sentences that read only the work items owing a merge while no client is connected, and that look for a pull request only of such a work item | `docs/architecture.md` *Code runs the order, the orchestrator judges*, with its `.ko.md` edition | `## Rule changes` removes and rewrites them. |

Framed 2026-12-14 by framer, before the build.
