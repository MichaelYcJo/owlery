# Review round 1: 1798075792-cases-read-before-what-they-read-has-arrived

```aicd
target: 7453161e8 against origin/release/next
```

## Findings

### 1. The architecture document still bounds the watch's reads at one each 30 seconds or 5 minutes, which the read after a chain's run now passes

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:502`, `docs/architecture.ko.md:502`
evidence: executed `git grep -n -F "at most once each 30 seconds" -- docs apps/desktop` and `git grep -n -F "많아야 30초에 한 번" -- docs`; read `apps/desktop/src/daemon/daemon-pull-request.ts:535`, `apps/desktop/src/daemon/daemon-chain-run.ts:494`
```

Why it matters: the paragraph says the daemon reads an open pull request "at most once each 30 seconds" while its checks run and "at most once each 5 minutes" otherwise, and names a client's hello and the person's refresh as the reads that come at once. The change adds a third. A read that ends while the chain runs leaves its due time as it was, `daemon-pull-request.ts:535`, and the end of the run arranges a turn that starts at once, `daemon-chain-run.ts:494`. A run that ends two seconds after such a read therefore has the watch read twice within those bounds. A later work item that holds the watch to this policy would take the new read for a defect. The two commands print the one paragraph of each edition. They search the sentence's words, so they are a sample. The comments on `prPollMs` and `prRestPollMs` in `apps/desktop/src/daemon/daemon.ts` and on their defaults in `apps/desktop/src/daemon/github.ts` name the length of a wait and no bound, so they can stand.

Insert after the sentence that ends "read each one at once.", and in the Korean edition after the one that ends "PR마다 곧바로 읽습니다.". `frame/design.md` `## Rule changes` owes an item for each.

```markdown
A read that ends while the work item's chain runs stores nothing and starts no such wait, so the daemon reads the pull request again as the run ends, unless the run set the time of the next read or the pull request is no longer followed.

작업의 체인이 도는 동안 끝난 읽기는 아무것도 저장하지 않고 이 간격도 새로 시작하지 않으므로, 데몬은 그 실행이 끝날 때 PR을 다시 읽습니다. 실행이 다음 읽기의 시각을 정했거나 더는 지켜보지 않는 PR이면 그때 읽지 않습니다.
```

```aicd
verdict: fixed 86dd11653
answer: both editions name the read as a run ends.
```

### 2. The design document's row on an ended pane names an archived work item, and not one whose archive is under way

```aicd
severity: should
kind: unforeseen defect
location: `docs/design.md:478`, `docs/design.ko.md:478`
evidence: executed `git grep -n -F "the work item is archived, the sentence says which" -- docs` and `git grep -n -F "작업이 보관되었으면, 문장이" -- docs`; read `apps/desktop/src/daemon/conversation-start.ts:86`, `apps/desktop/src/shared/protocol-sessions.ts:41`
```

Why it matters: the row lists each state in which the bar holds a sentence and no "Resume". The change adds one, an archive under way, and `ResumeRefusal`'s comment in `protocol-sessions.ts` gained it while this list did not. An archive that removes the folder can last for as long as its copies and the end of its panes take, and the row gives a reader "Resume" for that time. The commands print the row of each edition. No other list of these states was found that the change left behind: `resumeOffer`, `OfferReads` and `ResumeRefusal` name it.

`frame/design.md` `## Rule changes` owes an item for each edition.

```markdown
Where the work item's folder or branch is gone, the agent no longer keeps the conversation, or the work item is archived or being archived, the sentence says which, an archive under way read as archived, and no button stands.

작업의 폴더나 브랜치가 없어졌거나, 에이전트가 그 대화를 더는 갖고 있지 않거나, 작업이 보관되었거나 보관되는 중이면, 문장이 그중 무엇인지 말하고 단추는 서지 않습니다. 보관되는 중인 작업은 보관된 작업으로 말합니다.
```

```aicd
verdict: fixed 86dd11653
answer: both editions name an archive under way.
```

### 3. The case of a refused archive fails where the read of the ended pane's place comes in right after the refusal

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-resume.test.ts:478`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1788` in `apps/desktop`, with `daemon-resume.ts#ResumeSubject.readPlace` held until the archive was no longer under way
```

Why it matters: this is the kind of case the work item repairs. As a pane ends, the daemon asks git whether its branch stands and sends the lists once that first read is in (`apps/desktop/src/daemon/daemon-resume.ts`, `readPlace`). The case then expects exactly one lists message between the refusal and the answer to `settled`. Where git answers in that span, two arrive, and the case fails on a correct daemon: `expected [ { can: true, cut: true }, …(1) ] to deeply equal [ { can: true, cut: true } ]`. The daemon's own timed read of git can send lists there too. The span is one round trip of the client, so the failure is rare. It would be one more case that fails once under load.

The daemon sends the refusal and its lists in one turn of its loop, so the lists are the very next message the client is sent. The snippet reads that one message. Under the same held read the case passed with it. With the lists after the refusal taken out of `daemon-archive.ts` it failed with `expected [] to deeply equal [ { can: true, cut: true } ]`.

```ts
    // The daemon sends the refusal and its lists together, so they are the next message. Other lists can follow, as those of the read of the pane's branch, and the answer to what the client sends next comes after the refusal's.
    await settled(c);
    expect(offers(refused, refused + 2)).toEqual([{ can: true, cut: true }]);
```

```aicd
verdict: fixed 86dd11653
answer: the case reads the one message after the refusal.
```

## Confirmations

What matched: whether the change does what the issues ask. For #1788 the cause is named and the daemon lists no resume it would refuse while an archive is under way. For #1847 the null is the count `ready` sends before the read of git ends, and the case reads the lists that carry it. For #1008 each clear that `git grep -c 'messages.length = 0' -- apps/desktop/test` prints stands in the sort of `frame/grounding.md`, 63 lines in 27 files, and A8, H4 and K4 of its comments are answered.

What matched: whether each end of an archive gives the offer back. A refusal at either reading of the plan, a pane that outlives the wait, a store that fails, a removal that changed nothing, a repository removed meanwhile and a throw after the store all pass the `catch` of `apps/desktop/src/daemon/daemon-archive.ts` `archiveWorkItem`, after `archiving` lost the id, so the lists follow the error. A removal that took part of the folder stores the archive, and the pane stays `archived`, which is right. A request that is refused or done before it began sends no lists and changed no offer.

What matched: whether the due time makes a loop. `watched` leaves out a work item whose chain runs, so a due time that passed arranges no turn during the run. A read dropped at one run is made once at that run's end, so runs that follow each other cost at most one dropped read each. A read that starts a run itself does not start it again at the same head and base commit (`daemon-bring-up.ts` `onTip`, `tried`).

What matched: whether what worked before still works and whether a case can fail for the fault it names. The breaks under `## Probes` turned the cases red that the build had shown no mutant for: the rename, the work item from before the base commit, the list after a restart, the start from an earlier build, the Changes tab's first case and the three rows of H4. A daemon that reads no git at a hello passes the repaired cases that reach it, since `listsRead` asks for a read of its own, and `daemon-inbox-reads.test.ts` fails on it.

What matched: whether the two cases of a gate still read early under another order. `daemon-gate.ts` stores the running stage once, with its process id and after the turn was given, so the first lists that match hold all the case compares.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the broad gate of a work item's chain alone, and the two lines it grew by wait for that gate's stage.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is judged by it.

## Nits

| What differs | Location |
|---|---|
| "Seven cases took the first message of a new connection as the result of a read of git" holds for five. The case of a hand-over counted the lists that came after, and the case of an archive that names its pane read the first message after a clear. A wording that holds: "Seven cases did not wait for the read of git that a new connection starts: five took the connection's first message as its result, and two met its late lists among the messages they read." | `agentory/threads/1798075792-cases-read-before-what-they-read-has-arrived/pr.md` *the paragraph opening "The other failures"* |
| "No case waits a fixed time" reads as said of the suite, where `docs/testing.md` *Waits* allows such a wait. A wording that holds: "None of the repairs adds a wait of a fixed time." | `agentory/threads/1798075792-cases-read-before-what-they-read-has-arrived/pr.md` *the paragraph opening "The other failures"* |
| "After such a run it calls the person's `gh` once more than before" does not hold where the run set the next read, which the sentence before it excepts. A wording that holds: "Where it does so, it calls the person's `gh` once more than before." | `agentory/threads/1798075792-cases-read-before-what-they-read-has-arrived/pr.md` *the paragraph opening "Owlery watches"* |
| The same: "After a run that such a read met, Owlery calls the person's `gh` once more than before." A wording that holds: "Where Owlery reads the pull request again as a run ends, it calls the person's `gh` once more than before." | `agentory/threads/1798075792-cases-read-before-what-they-read-has-arrived/changelog.md` *the paragraph after the list* |
| The same: "After a chain's run that dropped a read, the daemon calls `gh` once more than before", without the run that set the next read | `agentory/threads/1798075792-cases-read-before-what-they-read-has-arrived/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the lint and the typecheck over the change | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| K4 and the slow runs of the ten repaired cases, which this round did not run: the wait was read, and the build's red and green runs were read as claims | `apps/desktop/test/keyboard-place.test.ts` | the orchestrator, by the broad run and the hosted job `app` |
| The build's probes of S1, S3, S5, S6 and S7 and its nine mutants, read as claims and not run again | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | the inspector, where it samples them |

## Probes

Each ran in a clone at the target, in `apps/desktop`, one break at a time, and the clone is deleted.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` over the seven files whose cases use `listsRead`, with `daemon-inbox-reads.test.ts`, with the hello in `daemon-clients.ts` waiting for no read of git and starting none | 37 cases failed, those of `daemon-inbox-reads.test.ts` on the counts at a hello among them. Of the seven repaired cases, the rename failed, and those of the hand-over, the earlier build, the list after a restart, the archive that names the pane, the Changes tab and the work item from before the base commit passed |
| `node scripts/test-in-electron.mjs` over `daemon-work-items`, `daemon-reads-branches`, `daemon-creation-panes`, `daemon-repositories` and `daemon-diffs`, narrowed by `-t`, with `daemon-reads.ts` `readCommits` passing over each work item made before the daemon started | the five repaired cases failed, each on the count, the commits or the changed files it names |
| `node scripts/test-in-electron.mjs test/chain-gate-closed.test.ts`, with `daemon-gate.ts` entering the run of a closed daemon through `Ledger.add` in place of `addLater` | the three rows of H4 failed on two entries for one |
| `node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1788`, with `daemon-resume.ts` `readPlace` held until the archive was no longer under way | failed on a correct daemon, as finding 3 says |
| The same with finding 3's snippet | passed |
| `node scripts/test-in-electron.mjs test/daemon-resume.test.ts -t 1788` with finding 3's snippet, and with the lists after a refused archive taken out of `daemon-archive.ts` | failed on the offer it names |
