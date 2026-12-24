# Design: a pull request merged by hand is found by the look, and only a merge into the base counts

The tree as read at `84223f721`.

## Scope

In:

1. **Only a merge into the work item's base counts.** The test of which merged pull request is the branch's own work (`apps/desktop/src/daemon/merged-of-branch.ts`) takes one mark more: the pull request merged into the branch the work item's pull request would open against, as GitHub names it (`apps/desktop/src/daemon/github.ts`, which gives that name for `gh pr create`). One that merged elsewhere is passed over. Where the work item has no base branch, or none can be told, a merge into any branch counts, as today. The four marks of today stand (S4, S5).
2. **A pruned upstream still gives its name.** Where the local branch's upstream names another branch, on the remote Owlery pushes to and not the base, and the clone holds no remote-tracking branch of that name, the merged pull requests of that name are asked for too. One of that name counts only where a commit of it that the head holds, and the work's start does not, holds the work item's own `routing.md`: the upstream can also be a shared branch the work item's branch was cut from. Where the work item's directory is not known, that name is not asked for (S6, S7).
3. **A sending keeps that name until it has asked.** Where the upstream gives such a name, the sending writes the upstream over only right before it opens or ties the pull request, as it does today for an upstream that names another standing branch, so a retry asks again (S6). The branch a push goes to stays as today's rule gives it, and no open pull request is looked for under a pruned name.
4. **The look asks for merged ones too.** `apps/desktop/src/daemon/pull-request-find.ts` asks, in the same look and after the list of open ones, for each work item it looks for of whose names no open pull request of this repository bears one. Its names are those the look takes today and the one of item 2. One `gh pr list` of the repository's 100 newest merged pull requests serves every such work item. Each listed one that is this repository's, bears one of a work item's names, merged after that work item was made and merged into its base is then read with its commits, and the test of items 1 and 2 decides, against the branch's head in the clone and the commit the work item starts from (S1 to S3, S8). Where the clone holds the local branch no more, the head is that of the remote-tracking branch of its name on the remote Owlery pushes to, and the pull request counts only where one of its commits holds the work item's own `routing.md`.
5. **What is stored.** The one found is read by its address and stored as merged, with the commit pushed as the empty string, by the store the read before a create uses today, and for an archived work item by `apps/desktop/src/daemon/archived-pull-request.ts`. No body is rewritten, no merge is asked for and no comments read is owed (S1, S9).
6. **The refusal names the branch.** Each sentence that says a merged pull request keeps Owlery from opening another also names the branch that one merged into, where the read gives it. It is the sentence for the pull request found by its branch's name, and the one for the pull request the work item stores, which can have merged elsewhere, since the look follows an open one whatever its base (S5).
7. **Where the code stands.** The list of the repository's merged pull requests, its reading and the test stand in `merged-of-branch.ts`, which work items are asked for and when in `pull-request-find.ts`, which names git gives there too, and the store in `apps/desktop/src/daemon/merged-meanwhile.ts`. No new module: each part extends the subject its file answers for. `apps/desktop/src/daemon/daemon-pull-request.ts` takes its wiring in place (`grounding.md` G9).
8. **Both editions of the architecture document**, by `## Rule changes`, and the statements of `## Statements of a rewritten fact`.

Out:

1. **A work item that stores a merged pull request.** It is looked for no more, as today. A next part a person opens from its branch is one for a new work item, and the owner closed #1893, which asked for more, as not planned on 2026-12-24.
2. **A branch pushed with no upstream and then pruned.** Git holds no sign that it was ever pushed, so the look makes no call for it, as for one that never left the Mac. The read before a create asks for its own name.
3. **A merged pull request older than the repository's 100 newest merged ones, by when they were opened.** The look misses it, and the read before a create, which lists by the branch's name, still meets it.
4. **An upstream that a push from the Changes tab wrote over.** Its earlier name is lost, as `git config` holds one.
5. **A work item whose local branch and remote-tracking branch are both gone from the clone,** as after a fetch that prunes. Nothing there tells its commits, so the look finds no merged pull request of it.
6. **The other sentences on a merged work item**, which say that no step of its route is left. They refuse a start and not a pull request.

## What the daemon could do beyond the issue

- Say in the work item's view which branch its merged pull request went into where that is not the work item's base. The daemon stores the base already, so it costs one line of the view, its design rule and a screenshot. Not taken: neither issue asks for the window.
- Name in the work item's view a merged pull request of its branch that was passed over for its base. It costs a stored field and a line of the view. Not taken.

## User scenarios & acceptance *(mandatory)*

"By hand" means by a person on GitHub or with `gh`, unseen by the daemon.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. Opened and merged between two looks | Given a work item with no stored pull request, or a closed one, whose branch was pushed and whose chain does not run, when a person opens a pull request of it into the base and merges it by hand between two looks, then the next look stores it as merged with its merge commit, with no press and no chain. The view shows it as merged, the work reads as merged to a build and a release that wait for it, and the daemon asks for it no more. The same holds after GitHub deleted the branch and a fetch pruned it, where the branch has an upstream. | a case on a running daemon with real git and the stand-in for `gh`, shown red at the base |
| S2. The next part is still looked for | Given a merged pull request of the branch's name, when the branch holds its merge, or holds none of its commits past the work's start, or the work item was made after it merged, then the look stores nothing of it, and an open pull request of the next part is followed at the look that lists it. | the histories of `apps/desktop/test/merged-of-branch.test.ts`, and a case of the look that lists a passed-over one, then an open one, and stores the open one |
| S3. An open one comes first | Given an earlier merged pull request of the branch and an open one, when the look runs, then it follows the open one. Where two open ones bear the name, it stores none, open or merged, as today. | cases of the look |
| S4. Merged into another branch, before a create | Given a work item whose base is one branch and a pull request of its branch that merged by hand into another, when the chain's stage or a press would open one, then it opens one into the base. | a case of the stage, shown red at the base |
| S5. Merged into another branch, at the look | Given the same merge between two looks, then the look stores nothing of it and goes on looking. Where the look had met it open and followed it, the work item stores it as merged as today, and a sending it stops names the branch it merged into. | a case of the look, and the cases of `apps/desktop/test/chain-merged-meanwhile.test.ts` that hold that sentence |
| S6. Merged under another name, then pruned | Given a branch pushed under another name whose pull request merged into the base, a branch deleted on GitHub and a `git fetch --prune`, when a stage or a press would open a pull request, then it opens none, names the merged one and stores it. A try that failed at the push or at a question leaves the upstream, and the retry ends the same way. The look finds it too. | cases on real git with a real prune: one of the stage, one of a retry after a failed list, one of the look, each shown red at the base |
| S7. A shared branch, pruned | Given a branch cut from a shared branch that it tracks and whose later commits it pulled in, when the shared branch's pull request merges into the base and the branch is deleted and pruned, then neither a create nor the look counts it as the work item's. | a case of the test on real git, shown red with the record's mark removed |
| S8. The calls to GitHub | Given a look of a repository, then it makes one list as today; one more where a pushed work item it looks for has no open pull request; and one read for each merged pull request that passes the marks the list gives, and one more for the one it stores. It makes none for work items whose branch never left the Mac and names no pruned upstream. A create makes as many calls as today, and one more where S6's name stands. | cases that list every call |
| S9. The work item changed while GitHub was asked | Given a look under way, when the daemon closes, or the work item is archived, deleted, starts its chain or stores another pull request by then, then the merge is not stored for it. An archived work item is stored to only while a resting chain waits for it, whose build that merge then starts. | cases of the look or of the store it calls |
| S10. A call that fails | Given a look, when the list of merged ones or the read of one fails or gives an answer Owlery does not read, or git fails for one work item, then the log says so, what that look adopted for the others stands, nothing false is stored, and the next look asks again. Before a create, such a failure opens none, as today. | cases of the look |
| S11. Builds of different ages | Given a store or a window of an earlier build, when it reads what S1 stored, then it reads a merged pull request in the fields it knows. | no field is added |

## User flow

The work changes no flow a user follows: every press stays where it is, and the view comes to show a merge it showed only after a press or a chain.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The names a work item's merged pull requests are asked for, read from git in `pull-request-find.ts`: today's names of the branch on the remote, and beside them the name of a pruned upstream by *Scope* item 2, told apart from the others, since a pull request of it counts by the record's mark alone. None is given where the branch was not pushed and no pruned upstream stands. | phase 2, for the look |
| H2 | The test, in `merged-of-branch.ts`: from listed merged pull requests with their commits, the head, the commit the work starts from or none, when the work item was made, the base as GitHub names it or none, and the work item's directory from the repository's top or none, it gives the first that is the branch's own merged work by *Scope* items 1 and 2, or none, and it throws where git fails. It runs in any folder of the clone, a repository's own among them. | phase 2, for the look |

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: upstream이 다른 브랜치를 가리켰으면 그 이름의 머지된 PR도 찾습니다.
  to: upstream이 다른 브랜치를 가리켰으면 그 이름의 머지된 PR도 찾습니다. 클론에 그 이름의 원격 추적 브랜치가 없어도, 지워진 브랜치를 정리하는 fetch 뒤처럼 upstream이 그 이름을 아직 가리키면 찾습니다. 다만 그 upstream은 작업의 브랜치가 갈라져 나온 공유 브랜치일 수도 있으므로, 이때는 브랜치에 있고 작업이 시작한 커밋에는 없는 그 PR의 커밋에 이 작업의 `routing.md`가 들어 있어야 작업의 PR로 봅니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 이 저장소의 PR이고, 작업을 만든 뒤에 머지되었고,
  to: 이 저장소의 PR이고, 새 PR을 열 base로 머지되었고, 작업을 만든 뒤에 머지되었고,
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 머지 커밋이 들어 있는 브랜치는 나누어 머지하는 작업의 다음 부분처럼 그 머지에서 이어 가는 것이므로 자기 PR을 엽니다.
  to: 다른 브랜치로 머지된 PR은 base에 작업을 들여놓지 않았으므로 새 PR을 여는 것을 막지 않습니다. 머지 커밋이 들어 있는 브랜치는 나누어 머지하는 작업의 다음 부분처럼 그 머지에서 이어 가는 것이므로 자기 PR을 엽니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: upstream의 이름으로 먼저 찾고, 거기서 찾지 못하면 브랜치 자신의 이름으로 찾습니다.
  to: upstream의 이름으로 먼저 찾고, 거기서 찾지 못하면 브랜치 자신의 이름으로 찾습니다. 이렇게 찾는 작업이나 upstream이 위처럼 클론에 없는 브랜치의 이름을 아직 가리키는 작업 가운데 이 저장소의 열린 PR이 없는 작업이 있으면, 데몬은 같은 때에 `gh pr list`를 한 번 더 불러 저장소의 머지된 PR을 최근에 연 것부터 100개까지 봅니다. 그 브랜치의 이름으로 작업의 base에 머지된 PR마다 `gh`로 커밋을 읽고, 위의 기준으로 그 브랜치의 작업이 머지된 것이면 머지된 PR로 저장합니다. 사람이 두 번 찾는 사이에 PR을 열고 머지할 수 있기 때문입니다. 사람이 지운 뒤처럼 클론에 작업의 브랜치가 없으면, 데몬이 올리는 리모트에 있는 같은 이름의 원격 추적 브랜치를 그 기준의 head로 삼습니다. 그 이름의 브랜치는 다른 사람이 올린 것일 수도 있으므로, 이때는 위의 정리된 이름처럼 PR의 커밋에 이 작업의 `routing.md`가 들어 있어야 작업의 PR로 봅니다. 브랜치를 정리하는 fetch 뒤처럼 그 원격 추적 브랜치도 없거나, Owlery가 작업의 디렉터리를 모르면, 그런 작업의 머지된 PR은 찾지 못합니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: apps/desktop/test/chain-merged-by-hand.test.ts apps/desktop/test/merged-of-branch.test.ts
  to: apps/desktop/test/chain-merged-by-hand.test.ts apps/desktop/test/look-merged-by-hand.test.ts apps/desktop/test/merged-of-branch.test.ts
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: since a person can open one and merge it while the daemon looks for none.
  to: since a person can open one and merge it while the daemon looks for none. It asks for that other name too where the upstream still gives it and the clone holds no remote-tracking branch of it, as after a fetch that prunes. That upstream can also be a shared branch the work item's branch was cut from, so a pull request of such a name counts only where a commit of it that the branch holds and the commit the work item starts from does not holds the work item's own `routing.md`.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: where the pull request is this repository's, merged after the work item was made,
  to: where the pull request is this repository's, merged into the base a new one would open against, merged after the work item was made,
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: It then opens none, and stores that one as merged.
  to: It then opens none, and stores that one as merged. One that merged into another branch did not bring the work into the base, so it keeps no pull request from opening.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: the upstream's is looked for first, and then the branch's own where the first gave none.
  to: the upstream's is looked for first, and then the branch's own where the first gave none. Where one of these work items, or one whose upstream still gives the name of a branch the clone no longer holds as above, has no open pull request of this repository, the same look lists the repository's 100 newest merged pull requests with one more `gh pr list`. It reads the commits of each that bears a name of the branch and merged into the work item's base, and stores the one that is the branch's own merged work by the marks above as merged, since a person can open a pull request and merge it between two looks. Where the clone holds the work item's own branch no more, as after a person deleted it, the marks are read against the remote-tracking branch of its name on the remote the daemon pushes to. A pull request then counts only by the work item's `routing.md` in its commits, as one of a pruned name does, since another person can have pushed a branch of that name. The look finds no merged pull request of such a work item where the clone holds no such remote-tracking branch, as after a fetch that prunes, or where Owlery does not know the work item's directory.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: apps/desktop/test/chain-merged-by-hand.test.ts apps/desktop/test/merged-of-branch.test.ts
  to: apps/desktop/test/chain-merged-by-hand.test.ts apps/desktop/test/look-merged-by-hand.test.ts apps/desktop/test/merged-of-branch.test.ts

## Statements of a rewritten fact

### R1 The look finds open pull requests alone

*Scope* items 4 and 5.

```
git grep -n -E "looks for none|among its repository's|opened and merged, which the daemon found|open pull request at the address that the look" -- apps/desktop/src docs/architecture.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/pull-request-find.ts`, "The look for a work item's open pull request among" | rewritten |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "the look for a work item's pull request among its repository's in" | stands: it names no state |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "The look for the open pull request of each work item" | rewritten |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "Reads and stores the open pull request at the address" | stands: that adoption keeps to open ones |
| `apps/desktop/src/daemon/archived-pull-request.ts`, "Reads and stores the open pull request at the address" | rewritten |
| `apps/desktop/src/daemon/merged-meanwhile.ts`, "merge it while the daemon looks for none" | stands: the daemon looks for none while a chain runs and between two looks |
| `apps/desktop/src/daemon/merged-of-branch.ts`, "merge it while the daemon looks for none, so the store holds none of it" | rewritten, with what the file is asked by |
| `apps/desktop/src/shared/protocol-github.ts`, "for a pull request a person opened and merged, which the daemon found right before" | rewritten |
| `apps/desktop/src/renderer/view/menus.ts`, "List the work item among its repository's ungrouped work items" | stands: it speaks of groups |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "since a person can open one and merge it while the daemon looks for none" | rewritten by `## Rule changes` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "is looked for among its repository's open pull requests" | stands: the sentence `## Rule changes` adds after it says the rest |

### R2 Which merged pull request is the branch's own

*Scope* item 1.

```
git grep -n -E "merged pull requests? of|merged ones of|merged pull request that is the branch's" -- apps/desktop/src/daemon docs/architecture.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/merged-of-branch.ts`, "Which merged pull request of a branch's name is" | rewritten |
| `apps/desktop/src/daemon/merged-of-branch.ts`, "The merged pull request that is the branch's own merged work" | rewritten, with the comment on the test above it, which lists its marks in other words |
| `apps/desktop/src/daemon/merged-meanwhile.ts`, "That last one also lists the merged pull requests of the branch's name" | stands: it leaves the marks to `merged-of-branch.ts` |
| `apps/desktop/src/daemon/merged-meanwhile.ts`, "the merged pull requests of the branch's names" | rewritten, for the base it is asked with |
| `apps/desktop/src/daemon/daemon-open-pull-request.ts`, "it then lists the merged pull requests of the" | stands: it says what is listed and not what counts |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "lists the merged ones of the branch's name" | stands: as above |
| `apps/desktop/src/daemon/push-name.ts`, "asks for the merged ones of both names before it opens one" | stands under this fact, and rewritten under R3 |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "it then lists the merged pull requests of the branch's name" | rewritten by `## Rule changes`, in the sentences after it |

### R3 The other name is asked for only while the clone holds its remote-tracking branch

*Scope* items 2 and 3.

```
git grep -n -E "asks for the merged ones|upstream names where that is another|its upstream named where|names the remote may hold its merged|the branch it was pushed to and the one" -- apps/desktop/src/daemon docs/architecture.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/push-name.ts`, "asks for the merged ones of both names before it opens one" | rewritten |
| `apps/desktop/src/daemon/pull-request-send.ts`, "the branch it was pushed to and the one the upstream names" | rewritten, with the comment there on when the upstream is written over |
| `apps/desktop/src/daemon/merged-meanwhile.ts`, "and the names the remote may hold its merged pull requests under" | rewritten |
| `apps/desktop/src/daemon/merged-meanwhile.ts`, "of the branch its upstream names where that is another" | stands: a pruned upstream still names it |
| `apps/desktop/src/daemon/daemon-open-pull-request.ts`, "and of the branch its upstream names where that is another" | stands: as above |
| `apps/desktop/src/daemon/daemon-pull-request.ts`, "and of the branch its upstream names where that is another" | stands: as above |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "and those of the branch its upstream named where that is another" | rewritten by `## Rule changes`, in the sentences after it |

## Removes

- nothing
  why: the work adds marks to a test and a second list to a look; every unit and every case of today stays, with the calls and the words it pins brought up to date.

Framed 2026-12-24 by framer, before the build.
