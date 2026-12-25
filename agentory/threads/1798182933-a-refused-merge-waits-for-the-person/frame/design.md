# Design: a delegated merge that did not merge waits for the person (#1641)

The tree as read at `4a369364f`.

Words used below. A **delegated merge** is a merge the person gave Owlery: the watch's merge of a work item's pull request, and the merge of a release's pull request by the release's close. A **call** is one run of `gh pr merge` that Owlery starts for a delegated merge. The **read after** is Owlery's read of that pull request with `gh pr view` once the call has ended. The **hold** is the sentence a pull request carries in `PullRequest.held`, which the work item's view shows under the pull request, and for a release the sentence its row shows.

The issue lists three parts and no *Done when*. This frame is built to these four results, and the rows of *User scenarios & acceptance* are its promises:

1. A delegated merge that Owlery asked for and that left the pull request open makes the work item's line wait for the person, with one notification. So does one that stops on a conflict with its base that is the person's to resolve, which the issue's comment adds.
2. The hold of such a call names each check the base's rules require that Owlery's reads show missing at the head.
3. Where the call ended with 0 and the pull request is still open, the hold says so.
4. Owlery never asks a second merge before a read has said what became of the first, and until then the other delegated merges into that base wait and say why.

## Scope

1. **What became of a call is what the read after says, whatever `gh` answered** (M1 to M4, M7, M8). The judgment and its sentences are a new subject, in a module of its own, `apps/desktop/src/daemon/merge-end.ts`. The watch's merge in `apps/desktop/src/daemon/daemon-pull-request.ts` and the release's merge in `apps/desktop/src/daemon/release-merge.ts` both take it, and the release's close in `apps/desktop/src/daemon/daemon-release-close.ts` keeps what it says.
2. **The hold of a call that left the pull request open names the required checks the reads show missing** (M3). The rules of the base are the answer `apps/desktop/src/daemon/merge-method.ts` already reads in the merge's turn, so the work adds no call for them.
3. **While no read has said what became of a call, Owlery asks no other delegated merge into that base and brings no other work item up to it** (M5, M6). The wait of the merges stands with the turns of a base in `apps/desktop/src/daemon/merge-turns.ts`, whose subject it is, and the turn of the bring-up in `apps/desktop/src/daemon/base-bring-up.ts`.
4. **The pull request says where its hold is the person's, and the line waits** (H1, H2, M2, M9, M10), in `apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/src/shared/protocol-work-item.ts` and `apps/desktop/src/shared/line-state.ts`.
5. **The window says the wait on the line and raises one notification** (M11, M12), in `apps/desktop/src/renderer/view/line.ts` and `apps/desktop/src/shared/merge-left.ts`.
6. **The screenshot run holds a work item whose delegated merge GitHub did not make** (M13). A scene file the build adds is added to the entry `screenshots` of `Check inputs` in `agentory/config.json`.
7. **The policy documents say the rule**, as `## Rule changes` gives it, in both editions.

Out, with why:

- **A person's press of "Merge".** It is the person's own merge and answers under the button with what `gh` printed. The issue is about the merge Owlery makes. *What the daemon could do beyond the issue* gives its cost.
- **The other holds that only a person ends**, such as a draft, a base the person did not choose, and a repository that allows no merge method. Each is a judgment of its own of whose act ends it, and the issue names the refusal and the conflict. `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* says a heavy decision and a step left for the person change no state. *What the daemon could do beyond the issue* names them.
- **A second call that Owlery makes by itself after a call left a work item's pull request open.** `frame/plan.md` *Alternatives considered* decides it.
- **A notification for a release's merge.** A release has no line, and its row keeps the sentence. *What the daemon could do beyond the issue* names it.
- **A notification while no window is connected.** That is #1266's, as `frame/plan.md` *Overlap with the release* states.
- **The required checks of a classic branch protection, and the state of a merge queue.** The rules read holds neither (`frame/grounding.md` F7, F9), and each asks a further call.

## User scenarios & acceptance *(mandatory)*

In each scenario the merge is owed on every condition Owlery reads before the call, and Owlery makes the call.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| M1 merged, whatever the call said | Given a call that did not end with 0, as one stopped at its time limit, when the read after says the pull request merged, then Owlery stores it merged, the line says "Merged", and no hold says the merge failed | a case of the layer `daemon` with the suite's stand-in for `gh` |
| M2 GitHub did not merge | Given a call that did not end with 0, when the read after says the pull request is open, then the hold opens with "Owlery's merge did not go through:" and `gh`'s first line, and says when Owlery asks again and that "Merge" in the work item's view asks at once. The pull request carries `personHold` `call` (H1). Owlery makes no further call at that head and those checks, as today. Where the read after shows another head than the call named, the call was refused at a head no longer there: the hold opens the same, says that Owlery judges the new head at its next read, and the pull request carries no `personHold` | a case of the layer `daemon`, and a case of the judgment's module for each end of a call |
| M3 the cause is named | Given M2 and rules of the base that require status checks, then the hold names each required check of which the pull request's checks at the head, as that read listed them, hold no run that passed, was skipped or concluded neutral. Where each required check has such a run and a rule names the app a check must come from, the hold names that check, says GitHub counts it from that app alone, and claims no more than that it may be a reason, since GitHub may have refused for another. The hold names no check that the reads do not show missing | cases of the judgment's module; the crafter's read of this repository's rules on the real path, as `frame/plan.md` phase 1 states |
| M4 not known | Given a call that has ended, when the read after fails, then the hold says that Owlery does not know whether GitHub merged the pull request and reads it again. The pull request carries no `personHold`. Owlery makes no call for it before a read of it answers, and judges that answer with how the call ended, as M1, M2 or M7 | a case of the layer `daemon` whose stand-in notes each call |
| M5 the base while not known | Given M4, then Owlery asks no other delegated merge into that base, a release's among them, and each pull request whose merge is owed otherwise carries a hold that says Owlery has not read what became of its merge into that base and names the work item or the release whose merge it is. It ends once a read of that pull request answers, or, for a work item's, the store no longer lists the work item, shows it archived, or stores that pull request merged or closed. A person's press is not held | a case of the layer `daemon` with two work items of one base |
| M6 the bring-up while not known | Given M4 for the work item that holds its base's turn, then that read does not free the turn, and the work item behind it says it waits for the one ahead, as it does today | a case of `apps/desktop/test/base-bring-up.test.ts` |
| M7 open after a call that ended with 0 | Given a call that ended with 0, when the read after says the pull request is open, then the hold says GitHub took the call and holds the pull request open, as where a merge queue merges it later, and that Owlery asks no second merge at that head and those checks. The pull request carries no `personHold`, and the line stays as it was | a case of the layer `daemon` |
| M8 a release's merge | Given the release's merge, then M1, M3, M4 and M7 hold for its pull request and the release's row keeps the hold. Where the call did not end with 0 and the read after says the pull request is open, the hold opens as M2's does and says that Owlery asks again at each read of the release's close, and the close asks again at each such read, after it has read the pull request open, since a release's row holds no "Merge". After M7 the row no longer says GitHub reads the pull request as merged, and the close asks no second merge at that head and those checks | cases of `apps/desktop/test/release-merge.test.ts` and of `apps/desktop/test/daemon-release-close.test.ts` |
| M9 a conflict that is the person's | Given a delegated merge held on the base's tip, where git cannot merge the base into the branch alone and the chain hands that merge to no crafter, then the pull request carries `personHold` `base` beside the sentence it carries today. Where Owlery could not read whether the chain hands it over, the pull request carries no `personHold`, and its sentence says so, until a read answers | a case of the layer `daemon` |
| M10 the line waits | Given an open pull request that carries `personHold`, then the line's state is `waiting` with the row `merge` (H2), below a person's writing that holds the line and a request for changes | cases of `apps/desktop/test/line-state.test.ts` |
| M11 the window's words | Given M10, then the line says "GitHub did not merge the pull request" for `call` and "The merge of the base is yours" for `base`, in the group "Needs you", and the view shows the hold under the pull request, where "Merge" stands | cases of `apps/desktop/test/view-line-state.test.ts`, and a built-app case |
| M12 one notification | Given lists in which a work item's pull request carries a `personHold` that the lists before did not hold for it, or held with another value or at another head, then the window raises one notification, titled with the work item's title, that says the line's words. A later read with the same value at the same head raises none. Neither does a refusal the window told before, which a read between took off the pull request and a later read set again: the pull request, its head, the value and, for `call`, the hold's sentence name the refusal. A muted work item, the work item in front of a focused window and the first lists a window finds raise none | cases of `apps/desktop/test/merge-left.test.ts` |
| M13 the shot | Given the screenshot run, then one view shows the waiting line of M11 and one the hold under the pull request | the view waits for those words before its capture |
| M14 an older build | Given a daemon of an earlier build, which sends no `personHold`, then the line is the one that daemon sent. Given a store an earlier build wrote, then the first read sets the field or leaves it absent | a case of `apps/desktop/test/line-state.test.ts` |
| M15 the daemon ends | Given a daemon that closes during the call or before the read after, then it stores nothing of the merge, and the next daemon reads the pull request before any call, as today | a case of the layer `daemon` |
| M16 a press meanwhile | Given M2 or M4, when the person presses "Merge", then the press reads the pull request and merges it or answers that it merged already, as today, and the next read stores what GitHub says. A press that asks no merge or that GitHub refuses leaves the hold and `personHold` as they stood, until a read of the watch replaces them; only a press that merges, or whose own read finds the pull request merged, closed or at another head, drops them | a case of the layer `daemon` |

## User flow

The work changes a flow the person follows, so it owes `user-flow.md`. The person is the one who gave Owlery a work item's merge. Today a merge that GitHub did not make leaves the line "Cleared", and the person finds the sentence only by opening the view. After the work a notification says the merge was not made, the line stands under "Needs you", the view says why and names the check, and "Merge" there asks again.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `PullRequest.personHold`, an optional field of the pull request a work item stores and the lists send, with the value `"call"` or `"base"`. A read of the watch sets it beside `held`, on an open pull request alone. `"call"`: the read after a call that did not end with 0 found the pull request open at the head the call named, and no later read has judged the merge otherwise. `"base"`: the hold is the sentence of a merge of the base that git cannot make alone and that is the person's. The field is absent in every other case. Each read that stores sets it again or leaves it out, as it does `changesHold`, and a read that fails keeps what the read before stored. A press of "Merge" sets none, and drops it only as M16 gives | phases 3 and 4; a window and a daemon of another build, through the lists and `repositories.json` |
| H2 | `LineWhy` gains the value `"merge"`. Row 15 of `lineState` gives `waiting` with `changes` where the open pull request holds a `changesHold` that names someone, and otherwise with `merge` where it holds `personHold`. `since` is null. The rows keep their numbers | phase 4; each client that reads `WorkItem.state` |
| H3 | The judgment of `apps/desktop/src/daemon/merge-end.ts` answers, for a call whose read after failed, that the result is not known, apart from each answer a read gave, and the watch's merge and the release's merge each hold that answer for the pull request until a read of it answers | phase 2, which holds the base's merges and the base's turn on it |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: Where the merge is not owed or does not go through, the pull request carries the sentence that says why, which the work item's view shows under it, and a merge that did not go through is asked again only once the head or the checks change.
  to: Where the merge is not owed or does not go through, the pull request carries the sentence that says why, which the work item's view shows under it, and a merge that did not go through is asked again only once the head or the checks change. Whether a merge Owlery asked for went through is what a read of the pull request after the call says, whatever `gh` answered, and until such a read answers Owlery asks no other merge a person gave it into that base. Where the call did not end well and the pull request is still open, the sentence gives `gh`'s line and each check the base's rules require that Owlery's reads show missing at the head, and the work item waits for the person. Where that read shows the head had moved, the work item waits for no one, and Owlery's next read judges the new head.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 머지할 때가 아니거나 머지가 이루어지지 않았으면 PR에 그 이유를 말하는 문장이 붙고 작업 화면이 PR 아래에 그 문장을 보이며, 이루어지지 않은 머지는 head나 검사가 바뀐 뒤에만 다시 요청합니다.
  to: 머지할 때가 아니거나 머지가 이루어지지 않았으면 PR에 그 이유를 말하는 문장이 붙고 작업 화면이 PR 아래에 그 문장을 보이며, 이루어지지 않은 머지는 head나 검사가 바뀐 뒤에만 다시 요청합니다. Owlery가 요청한 머지가 이루어졌는지는 `gh`가 무엇이라고 답했든 그 요청 뒤에 PR을 다시 읽어서 알고, 그 읽기가 답할 때까지는 사람이 맡긴 다른 머지를 그 base로 요청하지 않습니다. 요청이 제대로 끝나지 않았고 PR이 아직 열려 있으면, 문장은 `gh`의 줄과 함께 base의 규칙이 요구하는 검사 가운데 Owlery가 읽기에 head에 없는 것을 대고, 작업은 사람을 기다립니다. 그 읽기에서 head가 이미 옮겨 갔으면 작업은 아무도 기다리지 않고, 다음 읽기가 새 head를 판정합니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: it waits where Owlery holds a merge the person delegated because a review requests changes, and names who requested them;
  to: it waits where Owlery holds a merge the person delegated because a review requests changes, and names who requested them; it waits where a merge the person delegated is left to the person, because GitHub did not make it at Owlery's call or because git cannot merge the base into the branch alone and no pass of the crafter makes that merge, and says which;
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 사람이 맡긴 머지를 리뷰의 변경 요청 때문에 Owlery가 멈추고 있으면 기다리고, 누가 변경을 요청했는지 댑니다.
  to: 사람이 맡긴 머지를 리뷰의 변경 요청 때문에 Owlery가 멈추고 있으면 기다리고, 누가 변경을 요청했는지 댑니다. 사람이 맡긴 머지가 사람의 몫으로 남으면 기다리고 어느 쪽인지 말합니다. Owlery의 요청에 GitHub가 머지하지 않았을 때와, git이 base를 브랜치에 혼자 머지할 수 없고 crafter의 패스도 그 머지를 하지 않을 때입니다.
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: change no state, and the line marks them in every state.
  to: change no state, and the line marks them in every state. While a window is connected, one notification comes each time a merge the person delegated is newly left to the person and says the line's words, but for a work item whose notifications are muted or whose view is in front of a focused window. A merge that the window finds left to the person as it connects raises none.
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 상태를 바꾸지 않고, 줄은 어느 상태에서든 그것을 표시합니다.
  to: 상태를 바꾸지 않고, 줄은 어느 상태에서든 그것을 표시합니다. 창이 연결되어 있는 동안에는 사람이 맡긴 머지가 새로 사람의 몫으로 남을 때마다 줄과 같은 말을 하는 알림이 하나 오고, 알림을 끈 작업과 화면이 초점을 가진 창의 앞에 있는 작업에는 오지 않습니다. 창이 연결될 때 이미 사람의 몫으로 남아 있던 머지는 알리지 않습니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: where the clone's ref of the base holds no commit the head lacks, or where git gave the test no answer, and the pull request says which.
  to: where the clone's ref of the base holds no commit the head lacks, where git gave the test no answer, or where Owlery could not read whether the chain hands the merge over, and the pull request says which.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: git이 그 물음에 답하지 못했을 때도 아무것도 머지하지 않으며,
  to: git이 그 물음에 답하지 못했을 때, 체인이 머지를 넘기는지를 Owlery가 읽지 못했을 때도 아무것도 머지하지 않으며,
- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The scene holds a cleared work item whose delegated merge GitHub did not make.** Its line stands among the lines that wait and says so, and its view shows the sentence under the pull request. The stand-in for `gh` refuses that one merge and answers the read after it with an open pull request, so no call reaches GitHub.
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **장면에는 맡긴 머지를 GitHub가 하지 않은 합격한 작업이 있습니다.** 그 작업의 줄은 기다리는 줄들 사이에 서서 그렇게 말하고, 작업 화면은 PR 아래에 그 문장을 보입니다. `gh` 대역이 그 머지 하나를 거절하고 그 뒤의 읽기에 열린 PR로 답하므로, GitHub에는 어떤 호출도 닿지 않습니다.

## Statements of a rewritten fact

### R1 what a call that did not merge leaves, and when Owlery reads the pull request after a call

*Scope* items 1 and 2 change it: the read after follows every call, and the hold says more than `gh`'s line.

```
git grep -n -i -E "did not go through|mergeRefusedSays" -- apps docs scripts
git grep -n -i -E "where the merge went through|went through or not" -- apps docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/pull-request-watch.ts`, "The hold a merge that did not go through leaves on the pull request", with the function under it | removed `apps/desktop/src/daemon/pull-request-watch.ts#mergeRefusedSays` |
| `apps/desktop/src/daemon/pull-request-watch.ts`, "A merge the watch asked of GitHub: the head and the checks it was asked at" | rewritten |
| `apps/desktop/src/daemon/pull-request-watch.ts`, "whether it went through or not, so a merge is asked again only once" | stands: a merge is still asked again only once the head or the checks change |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "Each merge the watch asked of GitHub, by the work item's id" | rewritten |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "`held` why the merge was not owed, or why the call did not go through", with the sentence "A merge asked once at a head" before it, and the import and the call of `mergeRefusedSays` | rewritten |
| `apps/desktop/src/daemon/release-merge.ts`, "settled, and reads the pull request again where the merge went through", with the import and the call of `mergeRefusedSays` | rewritten |
| `apps/desktop/src/daemon/daemon-bring-up.ts`, "the head and the commit of each start, so a merge that did not go through" | stands: it speaks of the merge of the base into the branch |
| `apps/desktop/src/renderer/view/facts.ts`, "Why Owlery did not merge a pull request whose work item delegated the merge to it" | stands: the field holds the same sentence |
| `apps/desktop/test/pull-request-watch.test.ts`, the case "says a merge that did not go through with gh's first line and one full stop at its end", with the import | removed `apps/desktop/test/pull-request-watch.test.ts`, that case |
| `apps/desktop/test/pull-request-watch.test.ts`, the holds of the cases of `mergeTurn` that read "Owlery's merge did not go through: no." | stands: `mergeTurn` passes any hold on |
| `apps/desktop/test/chain-pull-request.test.ts`, "const refused = mergeRefusedSays(", with the import | rewritten |
| `apps/desktop/test/release-merge.test.ts`, "expect(end).toEqual({ asked: false, says: \"Owlery's merge did not go through" | stands: M2 keeps the opening and `gh`'s line; the build adds the read after to the case's stand-in |
| `apps/desktop/test/daemon-release-close.test.ts`, "release.close?.says === \"Owlery's merge did not go through" | stands, for the same reason |
| `apps/desktop/test/daemon-release-settle.test.ts`, "await says(\"Owlery's merge did not go through" | stands, for the same reason |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Where the merge is not owed or does not go through" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "머지할 때가 아니거나 머지가 이루어지지 않았으면" | rewritten |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A merge that did not go through is tried again only once the branch's head or the base's commit has moved" | stands: it speaks of the merge of the base into the branch |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "is tried again as a merge that did not go through is" | stands, for the same reason |

### R2 what row 15 of the line's rule gives

H2 changes it.

```
git grep -n -E '"changes" \| "checks"|`waiting`, `changes`' -- apps
git grep -n -E "requests changes, and names who|변경 요청 때문에 Owlery가" -- docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/line-state.ts`, "15. `waiting`, `changes`: its pull request is open" | rewritten |
| `apps/desktop/src/shared/protocol-work-item.ts`, "export type LineWhy" | rewritten |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "it waits where Owlery holds a merge the person delegated because a review requests changes" | rewritten |
| `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널*, "사람이 맡긴 머지를 리뷰의 변경 요청 때문에" | rewritten |

### R3 what the release's row says of a pull request still open after a call that ended with 0

*Scope* item 1 changes it (M8).

```
git grep -n "noMergeCommit" -- apps
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-release-close.ts`, "if (end.after.state !== \"merged\")", which keeps `closeSays.noMergeCommit` | rewritten |
| `apps/desktop/src/daemon/release-close.ts`, "noMergeCommit: (number: number): string =>" | stands: a pull request that reads merged with no merge commit still takes it |
| `apps/desktop/src/daemon/daemon-release-close.ts`, "if (viewed.state !== \"merged\" \|\| mergeCommit === null)" | stands: it is the close's own read of a pull request it follows, which this work leaves as it is |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the sentence of a call that did not go through, made from the thrown error alone | `apps/desktop/src/daemon/pull-request-watch.ts#mergeRefusedSays` | `apps/desktop/src/daemon/merge-end.ts`, which makes the hold from how the call ended and what the read after gave |
| the case that the sentence holds `gh`'s first line and one full stop | `apps/desktop/test/pull-request-watch.test.ts`, the case "says a merge that did not go through with gh's first line and one full stop at its end" | the behaviour is the text of the hold, which a case of the new module's test file holds as M2; the call that wires it into the watch is held by M2's case of the layer `daemon`, and into the release's merge by `apps/desktop/test/release-merge.test.ts` |

The work adds no gate, check, hook or mark, so nothing is owed in return for one.

## What the daemon could do beyond the issue

- **Each other hold that only a person ends makes the line wait**: a draft, a base the person did not choose, a base the person merges, a repository that allows no merge method, a base that is a branch of the clone, and a worktree whose folder is gone. Each takes a value of H1 and a case, and the rule of `docs/product.md` takes their class.
- **A release whose merge GitHub did not make raises a notification.** The release has no line, so it takes a notification of its own kind and its place in what #1266 carries.
- **A person's press of "Merge" names the required check too.** The press would call the same judgment, with one read after the call.
- **A pull request that a merge queue dropped waits for the person.** `gh pr view` gives no field for the queue (`frame/grounding.md` F9), so it takes one more call at each read of such a pull request, and the bases of this repository hold no merge queue to show it on.
- **The required checks of a classic branch protection are named.** It takes one more call after a call that left the pull request open.

Framed 2026-12-25 by framer, before the build.
