# Design: a second pull request under another branch name (#1473)

## Grounding

The tree as read at `d0c815568`, the base of `release/v0.10.3`. On 2026-12-18 the remote held no branch of a sibling of the release other than #1335's carried branch (executed: `git ls-remote origin` over `refs/heads/fix/*`, `refs/heads/feat/*` and `refs/heads/test/*`), so no sibling's frame was read, as `frame/plan.md` *Overlap with the release* states.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **After a cleared inspection the daemon pushes the commit it read as the branch's head and opens the pull request through the person's `gh`** | It says "A branch that already has an open pull request gets its inspection section replaced, and no second pull request", and names no branch the push goes to. The work states that branch in both editions, and names the case file that holds it on the paragraph's check line (`## Rule changes`). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph that opens **A person's press in a work item's view opens its pull request outside the chain** | It says the press makes "the push and the calls of `gh` the pull request stage makes", so the stage's rule covers the press and this paragraph holds as it stands (G5). |
| `docs/architecture.md` *Overall layout* | A file under `apps/desktop/src` and `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G8). The work adds no subject: the name the remote holds a branch under is already the subject of `apps/desktop/src/daemon/pull-request-find.ts` (`frame/plan.md` *Alternatives considered*). |
| `docs/testing.md` *The runs of a work item* | The phase runs the files `node apps/desktop/scripts/tests-reading.mjs` lists for its paths, the built-app files since it changes `apps/desktop/src/`, the typecheck, and each changed file of the layers `process`, `daemon`, `pty` and `app` once slowed (`frame/plan.md` *Phases*). |
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the second pull request. It stands in the repository and is what the issue asks to change, so the frame changes it, and no row of `frame/questions.md` offers a narrowing. |

**G1. What produces the symptom: the sending pushes the head under the local branch's name, lists and opens the pull request under that name, and rewrites the branch's upstream to it** (read, and executed). `apps/desktop/src/daemon/pull-request-send.ts`, `sendHead`, calls `pushBranch` and `openPullRequests` of `apps/desktop/src/daemon/github.ts` with the work item's local branch name. `pushBranch` runs `git push <remote> <commit>:refs/heads/<local name>` and then sets `branch.<local name>.merge` to `refs/heads/<local name>`. `openPullRequests` runs `gh pr list --head <local name>`, and where it lists none, `createPullRequest` runs `gh pr create --head <local name>`. A probe on 2026-12-18 ran `sendHead` from a scratch clone at `d0c815568`, in a test file of the layer `process` built on the world, the bare remote and the stand-in for `gh` of `apps/desktop/test/pull-request-send-head.test.ts`. The branch `feat/greet` was first pushed with `git push --set-upstream origin feat/greet:person-named`. Before the send, the remote held `main` and `person-named`, and `pushedAs` read `person-named`. After it, the remote held `feat/greet`, `main` and `person-named`. The upstream read `refs/heads/feat/greet`, `pushedAs` read `feat/greet`, and the stand-in noted `list --head feat/greet`, `create --head feat/greet` and a `view`. The command was `node scripts/test-in-electron.mjs test/test_tmp_second_pull_request.test.ts` in the clone's `apps/desktop`. The issue asks to change exactly that, so the frame changes it.

**G2. The stage is owed at the first cleared head after the look adopts a pull request** (read). `apps/desktop/src/daemon/daemon-pull-request.ts`, `adopt`, stores the pull request it found with `pushed` as `""`, and `apps/desktop/src/daemon/chain/pull-request.ts`, `pullRequestOwed`, owes the stage where a stored open pull request's `pushed` is not the cleared head. So a chain that clears a head after the adoption runs the stage, which sends through `sendHead` (`runPullRequest`).

**G3. The watch's rewrite already lists under the name the remote holds the branch under, and the stage's upstream write takes that name away from it** (read, and executed by the probe of G1). Since #1513 (#1435's pull request, merged into `release/v0.10.2` on 2026-12-18), `followHead` in `apps/desktop/src/daemon/daemon-pull-request.ts` lists the open pull requests under `pushedAs`, or under the local name where `pushedAs` gives none. The issue was read at `90c6132ee`, before that merge, and says the rewrite lists by the local name. At `d0c815568` the rewrite reads the branch's upstream, so it lists by the local name only after a send has rewritten that upstream, which G1's probe showed (`pushedAs` read `feat/greet` after the send). The work leaves the rewrite as it stands. After the work the stage no longer moves the upstream, so the rewrite keeps the name the person pushed under (S1).

**G4. The cases of the name, built from what git holds of the branch** (read: `pushedAs` and `branchRefs` in `apps/desktop/src/daemon/pull-request-find.ts`, `pushTarget` in `apps/desktop/src/daemon/github.ts`). `branchRefs` reads the clone's remotes and, for the branch, its upstream's remote and the ref that upstream names, beside each remote's remote-tracking branch of the local name. `pushTarget` names the one remote the sending pushes to: the base's remote where the base is a remote's branch, else the clone's one remote, else `origin`. These give the cases of S4:
- no upstream and no remote-tracking branch of the local name;
- an upstream on the push remote that names another branch than the local name;
- an upstream on the push remote that names the local name;
- an upstream that is the work item's base, as a branch cut from its base's remote-tracking branch has;
- an upstream the branch was cut from, as `git switch -c L origin/<name>` leaves, which the oldest entry of the branch's reflog names (round 2);
- an upstream of another name whose branch's reflog holds no creation entry (round 2);
- an upstream on another remote than the push remote;
- an upstream that is another local branch (remote `.`);
- an upstream whose branch the remote no longer holds;
- a read of git that fails.

`pushedAs` reads an upstream on any remote. The look uses it as it is, since the look lists the open pull requests of one repository and needs no remote.

**G5. The person's press sends through the same function** (read). `apps/desktop/src/daemon/daemon-open-pull-request.ts`, `press`, calls `sendHead` with the same arguments the stage gives, and `apps/desktop/test/pull-request-send.test.ts` holds that both send one head with one body. So a change of `sendHead` reaches "Open pull request" and "Retry pull request" with no change of the press.

**G6. The Changes tab's push also pushes under the local name** (read). `apps/desktop/src/daemon/hand-push.ts`, `pushWorkItem`, runs `git push <remote> <commit>:refs/heads/<local name>` and writes no upstream. That is #1509's, which the milestone's description leaves in `backlog: later` (*Scope* *Out* item 1).

**G7. The sending does not set a fork's pull request aside** (read). `sendHead` takes every pull request `gh pr list --head` lists, a fork's of the same name among them, where the look (`belonging`) and the rewrite (`followCleared`) read `isCrossRepository`. That is #1510's, in `backlog: later` (*Scope* *Out* item 2).

**G8. The files the work grows, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `d0c815568`). The guide is 800 lines and the limit 1,000. `apps/desktop/test/chain-pull-request.test.ts` stands at 984, `apps/desktop/src/daemon/daemon-pull-request.ts` at 870 and `apps/desktop/test/daemon-pull-request.test.ts` at 860, each past the guide. `apps/desktop/src/daemon/github.ts` stands at 790, `apps/desktop/test/pull-request.test.ts` at 547, `apps/desktop/test/daemon-open-pull-request.test.ts` at 540, `apps/desktop/src/daemon/pull-request-find.ts` at 191, `apps/desktop/test/pull-request-find.test.ts` at 181, `apps/desktop/src/daemon/pull-request-send.ts` at 171 and `apps/desktop/test/pull-request-send-head.test.ts` at 135. The case of *Done when* goes into `apps/desktop/test/pull-request-send-head.test.ts` (*Scope* item 3), and no case goes into `apps/desktop/test/chain-pull-request.test.ts`, which has 16 lines left under the limit.

**G9. The places outside the policy root that state where the sending pushes and lists** (executed: `git grep -n -i -E 'writes? (its|the branch.s) upstream|refs/heads/<branch>|refs/heads/\$\{branch\}|open pull requests of the branch|branch.s open pull requests|the local name|pushedAs' d0c815568 -- apps docs scripts`). Of the lines it prints, these state what the work changes: the head comment and the docstring of `sendHead` in `apps/desktop/src/daemon/pull-request-send.ts`; the docstring of `pushBranch` in `apps/desktop/src/daemon/github.ts`; the docstring of `runPullRequest` in `apps/desktop/src/daemon/daemon-pull-request.ts`, which says the stage pushes "to the branch on the remote" and "writes the branch's upstream"; and the head comment of `apps/desktop/src/daemon/pull-request-find.ts`, which names the look as the reader of the name. The case "pushes the commit it is given, by its id, and not a commit that landed on the branch after it, and writes the branch's upstream" in `apps/desktop/test/pull-request.test.ts` holds `pushBranch` and stays, its upstream assertion read against what the work writes (H1). The lines of `hand-push.ts`, `branch-since-base.ts`, `worktree-*.ts`, `release-close-github.ts`, `daemon-releases.ts` and the cases that push with `HEAD:refs/heads/${branch}` hold other subjects, and the lines of `followHead`, `followCleared` and their cases hold the rewrite, which stays (G3). The search is a sample, and `frame/plan.md` leaves each further place by a row.

**G10. The policy root has no index** (executed: `ls docs`). `docs/README.md` does not stand, so each `file:` of `## Rule changes` is the document that states the rule, with its `.ko.md` edition, as release 0.10.2's frames wrote their operations.

**G11. Each `from` of `## Rule changes` stands once in its file** (executed: `grep -c -F` of each `from` over its file at `d0c815568`, each printing 1). Each stands in the paragraph of *Code runs the order, the orchestrator judges* (`순서는 코드가, 판단은 orchestrator가` in the Korean edition) that opens with the stage's push, the last heading above that paragraph in each file (executed: the headings of each file listed with their line numbers).

**G12. Every operation of `## Rule changes` reads and places** (executed on 2026-12-18: a probe in the framer's scratch directory ran the plugin's `skills/settle/scripts/rule_changes.py` over this design, its `parse` and then its `apply_op` over each document as the worktree held it at `d0c815568`, in the order of the operations, and printed no error, nothing unread, and each of the four operations placed).

**G13. The diff changes what the built app is built from, and nothing the screenshot run selects** (read). `Check inputs` in `agentory/config.json` selects `apps/desktop/src/` for `test:app`, so the built-app files belong to the phase. Its `screenshots` entry selects `apps/desktop/src/renderer/`, `apps/desktop/src/shared/`, `apps/desktop/src/main/` and named test files, and no path this work changes, so no screenshot run is owed.


## Scope

In:

1. **The sending pushes, lists and opens under the name the push remote holds the branch under** (S1 to S5). `sendHead` in `apps/desktop/src/daemon/pull-request-send.ts`, which the stage and the press both call (G5), reads that name from git before its push, since the push writes the upstream it reads: the upstream, and, for an upstream of another name on a remote, the oldest entry of the branch's reflog; and, where the upstream names another branch on the push remote, it lists that branch's open pull requests with `gh` once (S4). It pushes the head by its id to that branch, writes the upstream of H1, and lists, and where none is open opens, the pull request of that branch. Everything else the sending does stays as it is (S8).
2. **The reading of the name on one remote** (S4), in `apps/desktop/src/daemon/pull-request-find.ts`, beside `pushedAs`, whose head comment names "under which name the remote holds it" as that file's subject. The look and the watch's rewrite keep reading `pushedAs`, whose upstream is now narrowed as S4 says, through `upstreamOf` (G3, G4).
3. **The cases.** The case of *Done when* stands in `apps/desktop/test/pull-request-send-head.test.ts`, which the rule's check line names (`## Rule changes`): a branch pushed with `--set-upstream` under another name on the push remote, whose head `sendHead` sends. It reads that the remote holds no branch of the local name, that the branch of the other name stands at the head, that `gh` was asked for the pull request of the other name, and that the upstream still names it. The cases of S3 to S7 stand where the build places them, and none in `apps/desktop/test/chain-pull-request.test.ts` (G8).
4. **The comments and docstrings of G9 that state where the sending pushes, which upstream it writes and which name it lists by,** each corrected to H1 and S4. `frame/plan.md` leaves each further place by a row.
5. **The operations of `## Rule changes`**, written by phase 1.

Out:

1. **The Changes tab's push** (`apps/desktop/src/daemon/hand-push.ts`, G6). It is #1509's, which the milestone leaves in `backlog: later`. This work takes the pull request stage's push, the part of #1509 that names `pushBranch`, so after it merges #1509 holds the Changes tab's push alone. The orchestrator's comment on #1509 is drafted in the framer's follow-ups.
2. **A fork's pull request of the same branch name in the sending's list** (G7). It is #1510's. The sending lists under another name after this work, and takes what `gh` lists under that name as it takes what it lists today.
3. **The merge.** It reads the name as it does (G3, G4). The look and the watch's rewrite read the upstream as S4 narrows it, so they keep one name with the sending.
4. **A branch whose upstream stands on another remote than the one the sending pushes to.** The sending pushes it under the local name, as it does today (S4). Such an upstream is a fork's branch or a mirror's, which #1510 meets, and a push of the fork's name to the push remote would make a branch nobody named there.
5. **A work item an earlier build already gave a second branch and a second pull request.** No step closes, merges or moves either (S6).
6. **A branch pushed under another name with no upstream set.** Git holds no name of it, so neither the look nor the sending can find it, as today.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The pull request the look found gets the cleared head | Given a work item whose local branch `L` the person pushed with `git push --set-upstream <push remote> L:N`, `N` another name, and from which they opened pull request #n, which the look found and stores. When the chain clears a head and its pull request stage runs, then the stage pushes that head by its id to `N`, so #n's head on GitHub becomes the cleared head. The remote holds no branch `L`. The stage lists the open pull requests of `N`, finds #n, replaces its inspection section, its section of the screenshots' links and its back's section, and stores #n with its events, as at the same address today. The upstream still names `N` (H1), so the look, the watch's rewrite and the next send read `N`. No second pull request opens. | the case of *Done when* in `apps/desktop/test/pull-request-send-head.test.ts`; the run on the real path of `frame/plan.md` *Phases* row 1 |
| S2. The person's press sends the same way | Given S1's branch. When the person presses "Open pull request" or "Retry pull request" at a cleared head, then the press pushes, lists and opens as S1 says, since it sends through the same function (G5). | the existing case of `apps/desktop/test/pull-request-send.test.ts`, which holds that the two send alike, and a case of the press where the build places it |
| S3. No pull request is open under the other name | Given S1's branch, where no pull request of `N` is open, as where the person closed #n or opened none. When the stage or the press sends a cleared head, then it pushes under the local name, as today, and opens one pull request with that branch as its head, its base and its body as today: an upstream with no open pull request of its branch may be a shared branch, such as the branch the work item was cut from, and a push there would move it (round 1 finding 1). | a case of the sending |
| S4. Which branch the sending pushes to | The sending reads the branch's upstream before it pushes. Where that upstream stands on the remote the sending pushes to (`pushTarget`), names a branch there, is not the work item's base, is not the branch the local branch was cut from, and GitHub lists exactly one open pull request of this repository with that branch as its head (one `gh pr list --head` before the push), the sending pushes to that branch. The branch the local branch was cut from is read from the oldest entry of the branch's reflog, `branch: Created from <start point>`, which `git branch`, `git switch -c`, `git checkout -b` and `git worktree add -b` write; where that entry names the upstream, or where the reflog holds no entry because git pruned it or never wrote it, the upstream is not taken, so a branch whose origin git cannot show is pushed under its own name. In every other case of G4 it pushes to the branch of the local name, as today: no upstream; an upstream that is the base; an upstream the branch was cut from, as `git switch -c L origin/<name>` leaves a branch cut from the release branch or from another person's branch, each of which may hold an open pull request of its own; an upstream with no reflog entry; an upstream on another remote; an upstream that is another local branch. An upstream whose branch has no open pull request of this repository, as a branch the person deleted on GitHub, is not pushed to: the sending pushes under the local name, and S3 follows. The look and the watch's rewrite read the same upstream (`pull-request-find.ts#upstreamOf`), so a branch cut from its upstream, or with no reflog entry, is not looked for by that name. | cases of the reading of the name, one for each case of G4 |
| S5. A step that fails | Where git cannot be read for the upstream, the sending pushes nothing, calls no `gh`, and the stage stops with a sentence that says Owlery could not read the branch's upstream, with git's first line; it does not fall back to the local name. Where the push is refused, as where another clone moved `N` on the remote or a hook refuses it, the stage stops with git's line as today, and nothing is listed. Where `gh` fails, it stops as today. Each stop leaves the stored pull request as it was and offers "Retry pull request". | cases of the sending, from the existing refusals of `apps/desktop/test/pull-request-send-head.test.ts` |
| S6. A work item an earlier build sent | Given a work item whose upstream an earlier build's send rewrote to `L`, and which holds a second pull request of `L` beside the person's of `N`. When this build sends, then it reads `L` and sends to `L` and its pull request, as the earlier build did, and neither pull request is closed, merged or moved. The store holds no new field, so no migration runs and a daemon of either build reads the other's store. | the case of S4 whose upstream names the local name |
| S7. A push that races the send | Where the person pushes a later commit to `N` between the sending's read and its push, the push, which never forces, is refused as non-fast-forward, and S5 holds. Where the person changes the upstream between the two, the sending pushes to the branch it read, and the next send reads the upstream again. | the existing case of a branch another clone moved, run on a branch of another name |
| S8. What does not change | The Changes tab's push still pushes under the local name (G6). The hotfix prefix is still read from the local name. Where the upstream names another branch on the push remote, the sending lists that branch's open pull requests once before its push; otherwise it calls `gh` the same times, in the same order, as today, and only its reads of git before the push are added. The merge stands as it is. The look and the watch's rewrite read the upstream through `upstreamOf` as S4 narrows it, and only a branch whose upstream names another branch than its own adds one read of its reflog. | the existing cases of `apps/desktop/test/pull-request-send-head.test.ts`, `apps/desktop/test/hand-push.test.ts` and `apps/desktop/test/daemon-pull-request.test.ts`, which stand as they are |

## User flow

The work changes no flow a user follows. The person who pushes a branch under another name and opens its pull request already reaches Owlery's adoption of it; after the work the chain's and the press's sends reach that pull request, and the person's steps do not change.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | After a send pushed the head of local branch `L` to branch `N` of remote `R`, git's configuration of the clone holds `branch.L.remote` = `R` and `branch.L.merge` = `refs/heads/N`. `N` is the branch S4 names, which is `L` in every case where today's send writes `refs/heads/L`. Where the push or the read of S5 failed, the configuration is as it was. | `pushedAs` at the look and at the watch's rewrite, and the next send (`apps/desktop/src/daemon/pull-request-find.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`); the person's own `git pull` and `git status`, which read it as they read the upstream the person set with `--set-upstream` |

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The push names that commit by its id, so a commit that lands on the branch after the read reaches no pull request under the inspection.
  to: The push names that commit by its id, so a commit that lands on the branch after the read reaches no pull request under the inspection. It pushes to the branch the remote holds the work item's branch under: the branch the local branch's upstream names, where that upstream stands on the remote the daemon pushes to, is not the work item's base, is not the branch the local branch was cut from as the oldest entry of its reflog names it, which must stand, and GitHub lists exactly one open pull request of this repository with that branch as its head, and otherwise the branch of the local branch's own name. It writes that branch as the local branch's upstream, and lists, edits and opens the pull request of that branch, so a branch the person pushed under another name, and the pull request they opened from it, take the cleared head and its inspection section, and no second branch or pull request opens beside them.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: push는 그 커밋을 ID로 지정하므로, 읽은 뒤에 브랜치에 올라온 커밋은 그 검수를 단 PR에 들어가지 않습니다.
  to: push는 그 커밋을 ID로 지정하므로, 읽은 뒤에 브랜치에 올라온 커밋은 그 검수를 단 PR에 들어가지 않습니다. 데몬은 리모트가 작업의 브랜치를 두고 있는 이름의 브랜치로 올립니다. 로컬 브랜치의 upstream이 데몬이 올리는 리모트에 있고, 작업의 base가 아니며, 로컬 브랜치 reflog의 가장 오래된 항목이 있고 그 항목이 이 브랜치를 잘라 온 브랜치로 가리키지 않으며, GitHub가 그 브랜치를 head로 하는 이 저장소의 열린 PR을 정확히 하나 나열하면 그 upstream이 가리키는 브랜치이고, 그렇지 않으면 로컬 브랜치와 같은 이름의 브랜치입니다. 데몬은 그 브랜치를 로컬 브랜치의 upstream으로 적고, 그 브랜치의 PR을 찾고 고치고 엽니다. 그래서 사람이 다른 이름으로 올린 브랜치와 거기서 연 PR이 합격한 head와 그 검수 구역을 받고, 그 곁에 두 번째 브랜치나 PR이 생기지 않습니다.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts
  to: check: apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pull-request.test.ts apps/desktop/test/pull-request-send-head.test.ts apps/desktop/test/daemon-pull-request.test.ts apps/desktop/test/issues.test.ts

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: so that its upstream is a remote's branch and not the work item's base
  to: so that its upstream is a remote's branch that is neither the work item's base nor the branch it was cut from, as the oldest entry of its reflog names it

- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: upstream이 작업의 base가 아닌 리모트의 브랜치이거나
  to: upstream이 작업의 base도, reflog의 가장 오래된 항목이 가리키는 잘라 온 브랜치도 아닌 리모트의 브랜치이거나

## Removes

- nothing
  why: The work changes which branch the sending pushes to and lists by, and takes nothing out of the tree. Each existing case of the sending, the push and the look keeps what it asserts (S8), and the case of `pushBranch` that reads the upstream it writes stays, read against H1.

## What the daemon could do beyond the issue

The daemon reads git's refs of every work item's branch at each look, and lists every open pull request of each repository it looks in, so it sees more of where a branch stands on the remote than one send does.

- **Taken here, inside the scope, cheap: the upstream the send writes keeps the remote's name** (H1). The issue names the push and the list. The same send's upstream write is what turned the look and the watch's rewrite away from the person's pull request (G1, G3), so the work keeps it on the branch it pushed to.
- **Beyond the scope: the Changes tab's push under the remote's name.** It is #1509's, which stays in `backlog: later`; after this work #1509 holds that push alone (*Scope* *Out* item 1).
- **Beyond the scope: the daemon says where one work item's branch stands on the remote under two names, each with an open pull request.** A work item an earlier build sent (S6), or one the Changes tab pushed under the local name, holds two remote branches and two pull requests, and the look's listing already holds both. The work item's view could name the two and the one Owlery follows, so the person closes the other. Drafted as a follow-up.

Framed 2026-12-18 by framer, before the build.
