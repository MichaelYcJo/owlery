# Review round 1: 1798062721-two-acts-of-one-repository-take-turns

```aicd
target: 0af1fa2cb against origin/release/next
```

`<scratch>` below is the round's scratch directory. The clone that ran the probes is deleted.

## Findings

### 1. The new rule on the git `config` says a rename and the making of a tracking branch fail on a held lock, and leaves out that git has renamed or made the branch by then

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:83`, `docs/architecture.ko.md:83`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:72`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:103`
evidence: executed `git branch -m old new` and `git branch --quiet --track tr origin/ro` beside a held `.git/config.lock`; `git grep -n -F -e "fail with git's words" -e "git의 말과 함께 실패" -- docs/architecture.md docs/architecture.ko.md apps/desktop/src agentory/threads/1798062721-two-acts-of-one-repository-take-turns`
```

Why it matters: the rule opens by saying that a write begun while another holds the lock "does not happen". It then sets the three writes that "fail with git's words" against the removal, which "removes the branch and leaves its section". A reader takes from this that a failed rename or tracking branch changed nothing. With the lock held, git 2.54.0 gave:

- `git branch -m old new`: exit 128, `fatal: branch is renamed, but update of config-file failed`. The branch stands as `new`.
- `git branch --quiet --track tr origin/ro`: exit 1. The branch `tr` stands.

The daemon keeps the state from before in both cases. The rename throws before the store takes the new name (`apps/desktop/src/daemon/daemon-work-items.ts:317`). The making of the tracking branch stands outside the `try` that removes it (`apps/desktop/src/daemon/worktrees.ts:304`), so the branch stays. `gaps.md` says this of the rename, and `frame/grounding.md` F3 says it of both, but the policy document that outlives them says neither. The behaviour is older than this work and *Scope* leaves it out, so the finding asks for the sentence alone. The search printed the two documents and `frame/design.md` lines 21, 72 and 103. It is a sample, since other wordings escape it. Line 21 is *Scope*'s own statement, which takes the same addition.

```text
docs/architecture.md, in place of "The daemon's write of an upstream, its rename and its making of a tracking branch then fail with git's words, and at a removal git removes the branch and leaves its section in the file.":

The daemon's write of an upstream then fails with git's words. Its rename and its making of a tracking branch fail with git's words too, though git has renamed or made the branch by then: the daemon keeps the work item's old branch name, and a creation that failed so leaves the branch it made. At a removal git removes the branch, reports no failure and leaves the branch's section in the file.

docs/architecture.ko.md, in place of the sentence that opens "그때 upstream을 적는 일":

그때 upstream을 적는 일은 git의 말과 함께 실패합니다. 이름을 바꾸는 일과 리모트를 따르는 브랜치를 만드는 일도 git의 말과 함께 실패하지만, git은 이미 브랜치의 이름을 바꾸었거나 브랜치를 만든 뒤입니다. 데몬은 작업의 옛 브랜치 이름을 그대로 갖고 있고, 그렇게 실패한 작업 생성은 만든 브랜치를 남깁니다. 브랜치를 지우는 일에서는 git이 브랜치를 지우고 실패를 알리지 않으며, 파일에 그 브랜치의 항목을 남깁니다.

The two `add` items of frame/design.md `## Rule changes` take the same text.
```

```aicd
verdict: fixed 35fe412d9
answer: Both editions say that git has renamed or made the branch by the time the command fails, that the daemon keeps the old branch name, and that the failed creation leaves the branch. The paste-ready words "reports no failure" became "exits as after a success", since git prints a warning there. The same fact went into *Scope* of the frame, the open item of `gaps.md`, the docstring of `worktrees.ts#renameBranch` and `changelog.md`, whose sentence bca702dcd words again. The search of `evidence:` prints the two editions at the corrected sentences, *Scope* of `frame/design.md` corrected, this record, and the two `add` items of `## Rule changes`, which hold the old words until the orchestrator refreshes them from the documents' diff. The search for other wordings, on the lock and on git's words, is a sample. Whether the daemon repairs such a rename is #1926's.
location: `docs/architecture.md:83`, `docs/architecture.ko.md:83`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:21`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/gaps.md:11`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/changelog.md:6`, `apps/desktop/src/daemon/worktrees.ts:386`
```

### 2. The changelog and the pull request's text say a press holds back its own worktree alone, while a start that waits for the press holds back creations and starts everywhere

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/changelog.md:8`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/pr.md:5`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_queue.test.ts`; read `apps/desktop/src/daemon/daemon-chain-start.ts:170`, `apps/desktop/src/daemon/daemon-chain-start.ts:286`, `apps/desktop/src/daemon/daemon.ts:446`
```

Why it matters: a chain's start runs as a step of the daemon's one queue of changes, and inside that step it waits for the worktree's turn, which the press now holds. Every creation, branch rename, archive that removes a folder, delete and chain start of every repository waits behind that step.

The probe held a press at `gh pr create`:

- A creation asked for beside the press alone was answered in 109 ms.
- A creation asked for once a start of the pressed work item waited was not answered after 5 s. It was answered at 5.25 s, once the press was let go.

Each call of `gh`, the push and each `git config` may run 60 s, so a slow push hook can hold the whole daemon this way for minutes. `frame/plan.md` *Alternatives considered* chose this and names it ("so creations wait too"), so the design is no finding. The person who merges and the person who reads the release note are told a smaller cost: `pr.md` says "The cost is that a save, or an act of the Changes tab, in the same worktree also waits". The changelog's list also leaves out the other acts that take the same turn: a commit of the person's answer or of a route change, and a send of line comments.

```text
changelog.md, in place of the bullet that opens "While that press runs":

- **While that press runs, other acts wait for it.** In the same worktree, a save in the Files tab, a stage, a commit or a push in the Changes tab, a send of line comments and the commit of an answer you gave go on once the press has ended. Where you start that work item's chain during the press, new work items, branch renames, archives, deletes and other chains' starts wait until the press has ended too, in every repository.

pr.md, in place of the sentence that opens "The cost is":

The cost is a wait. A save, an act of the Changes tab, a send of line comments and the commit of an answer in the same worktree wait while the press runs. A start that waits for the press also holds the daemon's one queue of changes, so creations, branch renames, archives, deletes and other chains' starts wait with it, in every repository. Each call of `gh` and the push end after 60 seconds at most.
```

```aicd
verdict: fixed e1812ac2b
answer: `changelog.md` and `pr.md` say that a start waiting for the press also holds the one queue of changes, and name what waits in every repository, as examples of that queue's steps. Read from the callers of `queueChange`, the queue also holds restores, a repository's setup and removal, settles and others, so the list is worded as open, and an archive is named only where it removes the folder. The commit of a changed route joined the acts of the worktree. `pr.md` also says that the press's own reads of git have no limit, which the paste-ready sentence on 60 seconds left out. Two more places held the narrower claim or left the wait out: `## User flow` of the frame, and the rule on a chain's start in both editions, which now names the queue. The comments and `frame/plan.md` stated no narrower claim in what the search on the queue and on the waits printed, which is a sample.
location: `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/changelog.md:8`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/pr.md:5`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:47`, `docs/architecture.md:80`, `docs/architecture.ko.md:80`
```

### 3. The lists of what the close ends and of what takes the worktree's turn leave out members this change gives them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon.ts:360`, `apps/desktop/src/daemon/daemon.ts:426`, `apps/desktop/src/daemon/daemon.ts:432`, `docs/architecture.md:59`, `docs/architecture.ko.md:59`, `apps/desktop/src/daemon/daemon.ts:168`, `apps/desktop/src/daemon/daemon-word.ts:75`, `apps/desktop/src/daemon/daemon-work-items.ts:126`, `apps/desktop/src/daemon/daemon-chain-start.ts:86`
evidence: executed `git grep -n -E "calls of (\`gh\`|gh)" -- apps/desktop/src/daemon/daemon.ts apps/desktop/src/daemon/daemon-open-pull-request.ts`, `git grep -n -E "inWorktree|wordCommits" -- apps/desktop/src`; read `apps/desktop/src/daemon/github.ts:371`, `apps/desktop/src/daemon/daemon-chain-stage.ts:165`
```

Why it matters: these comments are what the next change reads to learn what is ordered and what is ended.

- **What the close ends of a press.** Three comments in `daemon.ts` name the push and the calls of `gh`. The signal also ends git's write of the upstream and the read before it (`github.ts#writeUpstream` passes `ended`), as `daemon-open-pull-request.ts:52` says of the same signal.
- **The policy rule on the close.** `docs/architecture.md:59` and its Korean edition list what the close ends, "a commit past its wait" among it. This change gives the press the same wait and end, and the list does not name it.
- **Who takes the worktree's turn.** The four comments on `wordCommits` were rewritten to add the press, as a closed list: a person's word, an act of the person's, a chain's start. The commits of the chain's own stages and the chain's merge of the base take the turn too (`daemon-chain-stage.ts#ChainStageSubject.turnOf`), and the conclusion that "two commits of one worktree never run git at once" rests on them.

The first search is on the words of the fact, so it is a sample. The second lists each user of the turn by its name.

```text
daemon.ts:360, in the comment of `close`: "such a press's push, git's write of its upstream and its calls of `gh`"
daemon.ts:426: "and so are the push, git's write of the upstream and the calls of gh of a press"
daemon.ts:432: "whose push, write of the upstream and calls of gh the signal ended where they had not ended before it"

docs/architecture.md:59, in place of "and a commit past its wait,":
"and a commit or a person's press that opens a pull request past its wait,"
docs/architecture.ko.md:59, in place of "기다림이 지난 베이스와 커밋의 fetch" (which today reads as a fetch of a commit):
"베이스의 fetch, 기다림이 지난 커밋과 PR을 여는 누름"
Both editions then need an item in frame/design.md `## Rule changes`.

daemon.ts:168, daemon-word.ts:75, daemon-work-items.ts:126 and daemon-chain-start.ts:86, the list:
"The last commit of a person's word or of a chain's stage, act of the person's, a press that opens the pull request among them, or chain's start that was asked for in each worktree"
```

```aicd
verdict: fixed b5594d375
answer: The takers of the worktree's turn are listed once, at `daemon.ts#Daemon.wordCommits`, and the other comments cite that list in place of a copy, so the paste-ready list was not pasted. The list was made from each user of `inWorktree` and `wordCommits`, and holds members the paste-ready one lacked: the chain's merge of the base and its declaration of the routing, the commits of a changed route and of a renamed branch's routing, a send of line comments and a carry in a worktree. The comments on the close name git's write of the upstream, and the acts of the Changes tab and saves, which take the same signal through `commitBounds`. Both editions name a save, an act of the Changes tab and the press among what the close ends once it has waited, first in 2c3113687 and reworded in b5594d375. The list of the config turn's writers in `config-turns.ts` matches its callers and stands. The first search of `evidence:` still prints lines of `daemon.ts` and `daemon-open-pull-request.ts`: those on a press that opens a pull request name the write of the upstream now, and the others speak of the watch, a carry, "Merge", a draft and a proposal. The second prints the users of the turn, each of them in the list. The comments that open "Fired once the daemon's close has waited for the commits under way" stand: they say when the signal fires, and list nothing.
location: `apps/desktop/src/daemon/daemon.ts:168`, `apps/desktop/src/daemon/daemon.ts:358`, `apps/desktop/src/daemon/daemon.ts:427`, `apps/desktop/src/daemon/daemon.ts:433`, `docs/architecture.md:59`, `docs/architecture.ko.md:59`, `apps/desktop/src/daemon/daemon-word.ts:33`, `apps/desktop/src/daemon/daemon-word.ts:75`, `apps/desktop/src/daemon/daemon-work-items.ts:126`, `apps/desktop/src/daemon/daemon-chain-start.ts:86`, `apps/desktop/src/daemon/daemon-chain-start.ts:285`, `apps/desktop/src/daemon/daemon-hand-git.ts:6`, `apps/desktop/src/daemon/daemon-hand-git.ts:45`, `apps/desktop/src/daemon/daemon-parts.ts:163`
```

## Confirmations

What matched: whether the change does what the issues ask. #1569: each write of a repository's `config` the daemon starts runs in `apps/desktop/src/daemon/config-turns.ts#inConfigTurn`. The writers were listed from every git subcommand named in `apps/desktop/src/daemon`: `github.ts:371`, `worktrees.ts:304`, `worktrees.ts:310`, `worktrees.ts:393` and `worktree-loss.ts:179`. A probe showed that `git switch -c` from a detached `HEAD`, which `worktrees.ts#makeBranch` runs, writes no section even with `branch.autoSetupMerge=always`. #967: a start and a press take one turn in both orders (`daemon-open-pull-request.ts:138`, `daemon-chain-start.ts:286`). #987: the pass reads the count that holds the request's own try (`daemon-word.ts:643`, `daemon-route.ts:444`). #956: the start and the send already take one turn, and the new case holds the missing order.

What matched: the key of the config turn. `git rev-parse --path-format=absolute --git-common-dir` gave one path for the main checkout, a linked worktree, a symbolic link to each, and each folder spelt in another letter case.

What matched: no turn waits in a circle. The queue of changes waits for a worktree's turn (a start) and for the config turn (the branch commands). A base's turn waits for a worktree's turn (`daemon-chain-start.ts#ChainStartSubject.startBringUp`). A worktree's turn waits for the order of the record's commits and for the config turn. The config turn waits for git alone. The press calls no `queueChange`, no `inWorktree` and no base's turn, down to `pull-request-send.ts#sendHead` and `merged-meanwhile.ts#MergedMeanwhile.beforeCreate`. An act that owes a start queues it without waiting inside its turn (`daemon-route.ts:317`), or asks for it after its turn has ended (`daemon-line-comments.ts#LineCommentsSubject.chainStarted`).

What matched: each turn is given back. `inConfigTurn` and `daemon-word.ts#WordSubject.inWorktree` both store a promise that settles after a throw. A push, a write of the upstream and a call of `gh` end at their limit or at the close's signal. A git with no limit is the exception, and `gaps.md` *Not done* states it.

What matched: the press's sentences are true in each order. A press behind a start is refused because the chain runs, the second of two presses reads the pull request the first stored, and a press whose turn comes after the close began refuses before its first read of git. No client reads that last sentence, since the close has ended every socket.

What matched: #987's count cannot hold the pass off for good. `word-tries.ts#whileCounted` gives the count back in a `finally`, and what a try waits for is the worktree's turn, whose acts end as said above. The pass is a repeating timer, so a turn it skipped while a try ran is made up at a later one.

What matched: what worked before still works, and the tests protect the seams. The seams are the wiring of the press's turn, the four writers, the request's try and the pass's check. The phase records hold a red break of each, whose replaced text is the seam and whose command runs the cases beside it, so the round broke none again.

One subject: `apps/desktop/src/daemon/github.ts` holds the daemon's push with the person's git and its calls of `gh` for one pull request, and the lines this change adds order and shorten that push's own write of the upstream, with the turn itself in a module of its own.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a judgment.

## Nits

| What differs | Location |
|---|---|
| P5 says the close "ends its git and `gh`". The press's own reads of git take no signal. The wording that holds: "Given a press under way at the close, the close waits for it as it waits for a commit, up to `COMMIT_CLOSE_WAIT_MS`. It then ends the press's push, git's write of its upstream and its calls of `gh`, and waits for a read of git the press has begun, which no signal ends. Nothing is stored." The row's second sentence holds as it stands. | `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:39` |
| The reason says no code stands only for the old order. The build took out the press's own queue of presses and the check in `RouteSubject.tryRoute`, each of which the new order replaced. | `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:123` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the typecheck and the repository-wide checks at the target | `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/gaps.md` | the broad run |
| The cases' result at the target and the build's red and mutation runs, which were read as claims and not run again | `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/trail/phases/phase-1.md`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/trail/phases/phase-2.md` | the broad run for the cases |
| Whether a rename that failed on a lock another process holds should be repaired by the daemon, since the store keeps a branch name git no longer has | `apps/desktop/src/daemon/worktrees.ts:393` | the orchestrator, as an issue of its own |

## Probes

| Command | Result |
|---|---|
| `git rev-parse --path-format=absolute --git-common-dir` in a scratch repository, its linked worktree, a symbolic link to each and each folder in another letter case | one path for all of them |
| `git branch -m old new`, `git branch -D gone`, `git branch --quiet --track tr origin/ro`, each beside a held `.git/config.lock` | exit 128 and the branch renamed; exit 0 with a warning, the branch gone and its section left; exit 1 and the branch made |
| `git switch -q -c <name>` from a detached `HEAD` with `branch.autoSetupMerge=always`, then `git config --get-regexp` of the branch | no section written |
| `node scripts/test-in-electron.mjs test/test_tmp_queue.test.ts`, first case: a press held at `gh pr create`, a creation beside it, then a start of the pressed work item and a second creation | the first creation answered in 109 ms; the second not after 5,000 ms, and at 5,250 ms once the press was let go. The run exited 1 on the suite's guard alone, since the creations started a pane in a file of the layer `daemon` |
| the same file, second case: the close with a press held and a start behind it, the press let go within the wait | `gh` got `list, create, view`; the pull request was not stored; the chain was stored `running`, for the next daemon to start again; no git ran after the close |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | one line, `apps/desktop/src/daemon/github.ts`, 887 lines and 870 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
