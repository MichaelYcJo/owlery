# Design: a build does not wait for an issue done elsewhere

The tree as read at `060c452a2`.

## Scope

The `build-after:` block of a work item's plan names the issues its build waits for. Today the hold on that block ends only through the pull request of a work item this daemon holds, and the inbox line of a chain at rest on it reads as asleep. The work adds a read of the issue on GitHub to the hold, and gives the wait a row of the line's rule.

1. **What ends the wait for an issue.** The wait for an issue ends as it does today, and also once a commit *closes the issue* and the base holds that commit. A commit closes an issue where it is one of these:
   - the commit GitHub names as what closed the issue, while the issue reads closed: the merge commit of the merged pull request that closed it, or the commit that closed it;
   - the merge commit of a merged pull request of the issue's repository whose description closes the issue with a closing keyword, as `apps/desktop/src/daemon/release-close.ts` already reads one, and which merged after the issue was last opened again, whether the issue reads open or closed.

   The second is needed because GitHub links and closes no issue from a pull request into a branch other than the default one (`frame/grounding.md` F3, F4). Whether the base holds the commit is asked of git as the hold asks it today, so no name of a branch is compared.

   The mentions of the issue are read from the newest back, 100 to a page, and each page's closing commits are asked of the base before the next page is read. The read ends at the first closing commit the base holds, or once the mentions end. A closing commit the base does not hold ends nothing, since an older pull request can be the one that merged into this base. The first page says how many mentions the issue has, and the read takes no more pages than hold that many, so mentions written while it runs do not lengthen it (`frame/grounding.md` F14).
2. **For which issues.** Each issue that holds the build is read, whatever the daemon holds of it: no work item, or one that stopped, was archived, or still works. An issue whose wait ended so counts as merged in the hold everywhere: its commit is one the branch takes with the base before the build, and it breaks a ring of plans.
3. **When the hold is read again.** While a chain rests on the hold, its repository's hold is read again each rest wait of the pull request watch (`PR_REST_POLL_MS`, 5 minutes), beside the times it is read today, and at once where a window connects or a person has the lists read again. A read of the hold asks GitHub of an issue only where no answer or failure of that issue is younger than the rest wait, or where the lists were asked for since. Each such read starts from the newest page again, since a pull request can merge long after it mentioned the issue. The issues of one read are asked at once and not one after another, and the pages of one issue in turn.
4. **What the wait says.** For an issue with no work item, the wait's clause says what GitHub gave where that tells the person something to act on: S5 to S7. Every other clause stays.
5. **The line.** A chain at rest on the hold gives its line a row, `prerequisites`: it waits for the person where the wait for one of its issues is the person's (H1), and is at work otherwise. Its text names the issues.
6. **Where the new subjects live.** What GitHub's answer says of an issue, decided from values, is `apps/desktop/src/daemon/issue-done.ts`. The calls of `gh`, the answers kept and when each is asked again are `apps/desktop/src/daemon/issue-done-reads.ts`. The judgment of the hold stays in `apps/desktop/src/daemon/prerequisite-hold.ts`, its reads and turn in `apps/desktop/src/daemon/daemon-prerequisites.ts`, and the row in `apps/desktop/src/shared/line-state.ts`. `apps/desktop/src/daemon/daemon-pull-request.ts` takes nothing of this work.

Out of scope: a change of what the framer writes into the block, and a write to GitHub of any kind.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "The build starts by itself once GitHub reads the issue closed" | The daemon ended, a minute after the last window, agent and running chain. | The build starts by itself at the next start of the daemon, which reads the hold at once, and not before. | Every hold of this kind stands so today, a merge of the daemon's own work items among them. A wait for an issue has no end the daemon knows, so a stay needs the bound and the measurement of memory that #2049 asks for. | A bound on the stay, its measurement in memory and calls, and the sentence at the bound: #2049's work, with this wait as one more thing that keeps the daemon. | deferred 2026-12-27, #2049: the build is late and not lost, since the next start of the daemon reads the hold at once; a stay for a wait with no end needs the bound and the measurement #2049 asks for |
| "closed by a merged pull request" | The description of a pull request that merged into the base names the issue after a closing keyword only inside an HTML comment or an indented code block. | The build starts, as though the pull request closed the issue. | `closingIssues` counts those today, and the release's close reads the same function to close issues, so this work and that close agree. | A change of that function, which changes which issues a release closes. | deferred 2026-12-27, #2063: the function is the release close's too, and #2063 now holds both readers of it |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Closed on GitHub by a pull request | Given a chain at rest on an issue no work item of the daemon is of, when GitHub reads that issue closed by a merged pull request whose merge commit the base holds, then the build starts within one rest wait with no act of a person, and its branch holds that commit. | A daemon case with a stand-in for `gh`, and the run on the real path of phase 1. |
| S2 Merged into an integration branch | Given the same, when a pull request whose description says `Closes #<N>` merged into the base and the issue still reads open, then the build starts as in S1. | The same. |
| S3 Closed by a commit | Given the same, when GitHub names a commit as what closed the issue and the base holds it, then the build starts as in S1. | A case of the pure judgment. |
| S4 The daemon holds a work item of it | Given an issue whose work item here stopped, was archived without a merge, had its pull request closed or still works, when S1 or S2 holds of the issue, then the build starts. An issue whose wait ended so breaks a ring of plans. | A case of the hold for each. |
| S5 Closed, and the base lacks the work | Given an issue with no work item here, when a commit closes it and the base does not hold that commit, then the build waits, and the clause names the pull request or the commit and says that the base does not hold it. Once the base holds it, the build starts within one rest wait. | A daemon case. |
| S6 Closed by hand | Given an issue with no work item here that reads closed, when no commit closes it, as after a close by hand or as not planned, then the build waits, and the clause says that the issue is closed and that no merged pull request closed it. | A case of the hold's sentence. |
| S7 GitHub is not read | Given an issue with no work item here, when `gh` is missing, fails, does not answer within its limit, or answers with something that does not read, as for a number that is no issue's, on any page before the base is found to hold a closing commit, or gives a page it gave before, then the build waits, the clause says that the issue was not read on GitHub and why, and the next read comes after the rest wait. One issue's failure keeps no other issue from being read. | A daemon case. |
| S8 Opened again | Given an issue opened again after the pull request that says it closes it had merged, then that pull request does not end the wait. | A case of the pure judgment. |
| S9 Nothing asked for nothing | Given no chain at rest on the hold, then the daemon asks GitHub of no issue, and while one rests, each issue that holds a build is read at most once each rest wait, all its pages counting as one read, however often the store is written, but for a window that connects and a person's read of the lists. | A daemon case that counts the calls. |
| S10 Beside a person's word | Given "Start without…" or "Stop" pressed while a read of GitHub is under way, then a stopped chain is not started by that read, and a chain is started once. | A case with a call of `gh` held. |
| S11 The daemon closes during a read | Given a call of `gh` under way, when the daemon closes, then the call ends, no further page is asked for, nothing is started or written after it, and the next daemon's start reads the hold. | A case with a call that hangs. |
| S12 The line waits for the person | Given a chain at rest on the hold, when the wait for one of its issues is the person's (H1), then its line stands under "Needs you", is counted by the bell, and says "Build waits for" and the issues' numbers, those whose wait is the person's first. | Cases of the rule and of the line's text, and the inbox of the screenshot run. |
| S13 The line is at work | Given a chain at rest on the hold whose every issue has a work item here that goes on (H1), then its line stands under "Working" and says the same words. It goes under "Needs you" once none of an issue's work items goes on, in the same lists that show it on their own lines: once one stops, is archived, has its pull request closed, falls asleep, finishes with no merge, lapses, or is cleared where Owlery does not make the merge by itself (H1). A merged pull request leaves the line under "Working" until the hold's next turn judges the merge. | The same cases, and a case of `withLineStates` for each state of the other work item's line. |
| S14 What stands above the line's row | Given such a chain, when the work item is parked, its request's batch waits, its branch took unmerged work, or its pane waits for the person, then that row gives the line, and where only a pane works, the wait for the person gives it. | The ordered table of `apps/desktop/test/line-state.test.ts`. |
| S15 Another build's daemon or window | Given a chain stored or sent with neither `person` nor `workItems` on any issue, then its line is at work until the daemon's first turn after its start writes the list again. A window of an earlier build groups the line by the state the daemon sent. | A case of the store's reader and one of the rule. |
| S16 An issue with many mentions | Given an issue that more than 100 pull requests, issues and comments mention, when S2 holds of a pull request that is not among the newest 100, then the build starts as in S1, also where a newer pull request closes the issue with a commit the base does not hold. Where no page gives a closing commit the base holds, S5 or S6 holds once every page is read, and the read has ended. | A daemon case with a stand-in for `gh` that gives the pages by their cursor, the closing pull request on the last, and one whose stand-in gives the same page again. |

## User flow

The work changes a flow the person follows. The person who reads the inbox sees a build that waits on something this machine will not end under "Needs you", opens it, and starts the build without the issue, stops the chain, or leaves it; and a build whose issue somebody finished elsewhere starts with nothing pressed. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `WaitedIssue` of `apps/desktop/src/shared/protocol-chain.ts` gains the optional field `person: true`. The daemon sets it on each issue whose wait nothing on this machine ends. The hold sets it on an issue with no work item here, one whose work item stopped, was archived, had its pull request closed or rests at the end of a route with no pull request, one whose merge commit the base does not hold, and one on a ring. Every other issue has work items here of the standing the hold calls `waiting`, and the hold writes their ids in the optional field `workItems` in place of the mark. For each list a client is sent, `withLineStates` of `apps/desktop/src/shared/line-state.ts` then sets `person` on such an issue where none of its `workItems` goes on, read from the rule that gives those work items their own lines. One goes on where its line is `working` or `waiting`, where its chain rests on a hold that starts it again, where its pull request merged, since the hold's next turn judges that merge, or where its line is `cleared`, its pull request is open and Owlery makes the merge with nothing more from the person. That is so where the person chose the merge in the window, the work item's route gives Owlery the merge too, and the stored pull request carries no `heldForPerson: true`. This optional field of `PullRequest` of `apps/desktop/src/shared/protocol-github.ts` stands where only a person's act ends what holds the merge and neither `changesHold` nor a `personHold` alone says so, as `mergeOwed` of `apps/desktop/src/daemon/chain/pull-request.ts`, the bring-up of the branch to its base and the watch's read of the pull request judge it, and is dropped where `held` is; no row of `lineState` reads it. So one whose line is asleep or `lapsed`, `finished` with no merge, or `cleared` with a merge Owlery does not make by itself, leaves the build to the person. `person` is absent otherwise, and never `false`. The store keeps both fields with the list, as the hold wrote them, and reads any value but `true`, or but a list of ids, as absent. | The rule of a line's state; a window. |
| H2 | A line's row: `why` is `prerequisites`, `is` is `waiting` where an issue of `Chain.waitsFor` carries `person`, and `working` otherwise, with a chain that holds no list among them. `since` is `Chain.since`. The waiting row stands after the row `waiting`, `pane`, and before the rows of a running chain. The working row stands directly after the row `usage`. | A window, and a client of a later build. |
| H3 | The read of one issue is one call of `gh api graphql` for each page of its mentions (*Scope* item 1), run as the daemon's other reads of GitHub are, in the repository's folder. The query of each opens with `query IssueDone(`. A call for a page after the first carries the page's cursor as the variable `cursor`, and the first call carries none. No call writes anything. | The stand-ins for `gh` of the suite and of the screenshot run. |
| H4 | The optional field `heldForPerson: true` of `ReleaseClose` of `apps/desktop/src/shared/protocol-release.ts`, stored in `releases.json`, stands where only a person's act ends what the close's sentence names, and before the release holds also on work Owlery may merge itself, where nothing reads it. Absent, a later read may end it, and so it reads in a store of an earlier build. | `mergeHold` of `apps/desktop/src/daemon/release-hold.ts`, which gives H1's field to each pull request the release holds. |

## Rule changes

| Rule | Document |
|---|---|
| The wait for an issue of the `build-after:` block also ends once the base holds a commit that closes the issue on GitHub, whoever did the work, by the rule of *Scope* item 1. | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, *순서는 코드가, 판단은 orchestrator가*, in the rule that opens "A work item's build waits" |
| While a chain rests on that hold, the daemon reads the hold and its issues on GitHub again each 5 minutes, and at once as a window connects or a person has the lists read again. | The same rule of the same documents |
| The block names the issues whose work has to be in the base before a build stage starts, whether or not a work item of this daemon does it. | `docs/aicd.md` and `docs/aicd.ko.md`, *The record blocks*, *기록의 블록* |
| A line waits for the person where a build waits for work that nothing on this machine will finish, and is at work where a build waits for work that goes on here. | `docs/product.md` and `docs/product.ko.md`, *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* |
| The text of such a line names the issues the build waits for. | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, *부분과 그 상태*, in the row "A line of the inbox" |

## Statements of a rewritten fact

### R1 What ends the wait for an issue of the block

*Scope* items 1 and 2.

```
git grep -nE "issue whose work item's pull request has not merged|before the pull request of each$|prerequisite has merged|every named issue has merged|issues whose work items' pull requests merge|그 작업의 PR이 base에 머지되어야 하는 이슈|until the pull request of each work item its frame|적은 작업마다 PR이 base에 머지될 때까지" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/prerequisite-hold.ts`, "prerequisite has merged where one of its work items holds a pull request" | rewritten |
| `apps/desktop/src/daemon/prerequisite-hold.ts`, "starts where every named issue has merged, the commits are the merge" | rewritten |
| `apps/desktop/src/daemon/prerequisites-record.ts`, "that no build stage of the work item starts before the pull request of each" | rewritten |
| `apps/desktop/src/shared/protocol-chain.ts`, "Set by the chain's rest `rested` on a hold, and names it." | rewritten |
| `docs/aicd.md` *The record blocks*, "A plan's prerequisites stand in at most one block" | rewritten |
| `docs/aicd.ko.md` *기록의 블록*, "plan의 선행 작업은" | rewritten |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A work item's build waits until the pull request of each work item" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "작업의 구현은, 설계가 그 작업보다 먼저 머지되어야 한다고 적은 작업마다" | rewritten |

### R2 When the hold is read again

*Scope* item 3.

```
git grep -nE "A local base is read again only when|로컬 base는 붙잡음을 다시 읽을 때만" -- docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A local base is read again only when the hold is" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "로컬 base는 붙잡음을 다시 읽을 때만 다시 읽습니다" | rewritten |

### R3 The rows of a line's rule and their numbers

*Scope* item 5 and H2.

```
git grep -nE "stands between two or waits for its account's usage limit|계정의 사용 한도가 다시 채워지기를|the sentence of a chain that waits for its account's usage limit to reset|falls to a later row|(\(|, |on |from |for )rows? [0-9]+" -- docs/product.md docs/product.ko.md docs/design.md docs/design.ko.md apps/desktop/src/shared apps/desktop/src/renderer apps/desktop/test/line-state.test.ts
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/line-state.ts`, each sentence that counts rows, "rule hold (`lineState`, rows 16 to 19 and 22)", "(`lineState`, row 14)" and "`since` is, for rows 1, 2 and 4" | rewritten |
| `apps/desktop/src/shared/came-back.ts`, "The rows of the rule of a line's state that a way back ends on" | rewritten |
| `apps/desktop/src/shared/notices.ts`, "The rows of the rule of a line's state that a work item's branch gives" | rewritten |
| `apps/desktop/src/renderer/view/summary.ts`, "request says more than a lapsed inspection on the line" and "carry: a state the look kept from row 5 stands" | rewritten |
| `apps/desktop/test/line-state.test.ts`, "gives an open pull request whose hold is the person's the row `merge`, on row 15" | rewritten |
| `apps/desktop/test/line-state.test.ts`, "gives the row of the usage limit to a chain that rests on that hold alone" | rewritten |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "A work item's line takes one state by one rule" | rewritten |
| `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*, "작업의 줄은 규칙 하나로 상태 하나를 얻고" | rewritten |
| `docs/design.md` *Components and their states*, "The line's text is what the agent says, or another sentence of the work item in its place" | rewritten |
| `docs/design.ko.md` *부분과 그 상태*, the same sentence in Korean | rewritten |
| `docs/design.ko.md` *창을 바꾸는 PR은 스크린샷을 싣습니다*, "창을 바꾸는 PR은" | stands: it tells of the shot of a work item whose chain waits for its usage limit, whose row stays |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The pin that a chain at rest on its prerequisites gives its line no row of its own | `apps/desktop/test/line-state.test.ts` | The behaviour goes: S12 to S14 hold the new one in the same file. The case keeps what it pins of a chain at rest on its request's hold and of one at rest on none. |

The work adds no gate, check or mark, so it owes no mechanism in return.

## What the daemon could do beyond the issue

- **Take the issue on here.** The place of the wait could offer a work item of an issue nobody here works on, so the person ends the wait without retyping the issue. Not taken: the form makes one from the issue's number today.
- **Say who has the issue.** The same answer of GitHub could name the issue's assignee and an open pull request that says it closes it, so the person knows whether to wait. Not taken: it costs two more fields of the query and a clause, and S5 to S7 hold what the person acts on.
- **Tell the person.** A notification could come when a wait turns into the person's. Not taken: such a wait can be as ordinary as another machine at work.
- **Stay while a build waits.** The daemon could stay after the window closed. It is the first row of *Cases left out*.

Framed 2026-12-27 by framer, before the build.
