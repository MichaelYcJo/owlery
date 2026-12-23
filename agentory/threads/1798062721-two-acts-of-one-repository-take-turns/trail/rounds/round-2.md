# Review round 2: 1798062721-two-acts-of-one-repository-take-turns

```aicd
target: 3aca73457, fixes 0af1fa2cb..3aca73457
```

## Findings

### 1. The rule on a chain's start says every start that waits for the turn holds the queue of changes, and the start that brings a branch up to its base takes no step of that queue

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:80`, `docs/architecture.ko.md:80`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:71`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:107`, `apps/desktop/src/daemon/daemon-open-pull-request.ts:119`
evidence: executed `git grep -n -E "startBringUp|beginChain\(" -- apps/desktop/src`, `git grep -n -i "queue of changes" -- apps/desktop/src docs`; read `apps/desktop/src/daemon/daemon-chain-start.ts:473`, `apps/desktop/src/daemon/daemon-chain-start.ts:482`, `apps/desktop/src/daemon/daemon-pull-request.ts:722`
regression: round-1#2
```

Why it matters: the unit is the last sentence of the rule, which e1812ac2b added. The frame says that a start waits for the press inside the queue of changes. The fix stated that for each start that waits for the turn, whatever holds the turn, and the defect came from that wider wording. `ChainStartSubject.startBringUp` calls `beginChain` directly from the watch, and its own comment says it "takes no step of the queue of changes". It holds the base's turn instead. The other callers of `beginChain` run in a step of the queue. A later change that orders the turns by this rule would miss the one start that waits outside the queue.

The comment in `daemon-open-pull-request.ts` says the same in passing, and its conclusion holds, since the press asks for no base's turn either. The changelog, `pr.md` and `## User flow` speak of a start during a press. A branch is brought up only for a stored open pull request, whose press is refused before it sends anything, so those three stand. The searches list each caller and each use of the queue's name; other wordings escape the second.

```text
docs/architecture.md:80, the last sentence:
A start holds the daemon's one queue of changes while it waits for the turn, so creations, branch renames, deletes and the other steps of that queue wait with it, in every repository. The start that brings a branch up to its base is the exception: it runs outside that queue and holds its base's turn while it waits.

docs/architecture.ko.md:80, the last sentence:
시작은 차례를 기다리는 동안 데몬에 하나뿐인 변경의 대기열을 잡고 있으므로, 작업의 생성, 브랜치의 이름 변경, 삭제와 그 대기열의 다른 일도 모든 저장소에서 함께 기다립니다. 브랜치를 base까지 끌어올리는 시작만은 그 대기열 밖에서 돌고, 기다리는 동안 그 base의 차례를 잡고 있습니다.

daemon-open-pull-request.ts:117, the sentence that opens "The press itself":
The press itself asks for no turn of a worktree, no step of the queue of changes and no base's turn. A start that waits for this turn holds one of the last two, so the press waits for nothing that waits for it.

The two items of frame/design.md `## Rule changes` take the documents' text.
```

```aicd
verdict: fixed 1a22f8442
answer: The last sentence of the rule now excepts the start that brings a branch up to its base, which holds its base's turn, in both editions and both items; the record's two sentences became one, so that no sentence was added. The comment of the press takes the record's words, in 709b87889. The searches still print `startBringUp` and its callers and each other caller of `beginChain`, which run in a step of the queue, and the uses of the queue's name, which stand.
location: `docs/architecture.md:80`, `docs/architecture.ko.md:80`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:71`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:107`, `apps/desktop/src/daemon/daemon-open-pull-request.ts:117`
```

### 2. The sentences on what the close ends claim every git of an act, and three rewritten sentences on the close and the turn read wrongly

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon.ts:359`, `apps/desktop/src/daemon/daemon.ts:427`, `apps/desktop/src/daemon/daemon-word.ts:33`, `docs/architecture.md:59`, `docs/architecture.ko.md:59`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:61`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:97`, `apps/desktop/src/daemon/daemon.ts:168`, `apps/desktop/src/daemon/daemon-parts.ts:163`
evidence: executed `git grep -n -E "ended|bounds" -- apps/desktop/src/daemon/index-acts.ts apps/desktop/src/daemon/hand-commit.ts apps/desktop/src/daemon/hand-save.ts apps/desktop/src/daemon/hand-push.ts`; read `apps/desktop/src/daemon/hand-save.ts:127`, `apps/desktop/src/daemon/hand-push.ts:82`, `apps/desktop/src/daemon/hand-push.ts:98`, `apps/desktop/src/daemon/daemon-hand-git.ts:101`
regression: round-1#3
recurs: round-1#3
```

Why it matters: the units are the comments of `Daemon.close` and the rule on the close, which 2c3113687 and b5594d375 rewrote. The frame's P5 says that no signal ends a read of git the press has begun. The fix widened the comments to the acts of the Changes tab and saves, and did not carry that limit over. The shared function with round 1's finding is `Daemon.close`.

- **`daemon.ts:359` and `daemon.ts:427`** say the close ends "the git" of such an act. The signal reaches the git that writes and a push's upstream and its calls of `gh`. A save's `git status` (`hand-save.ts:127`) and a push's `git rev-parse` (`hand-push.ts:82`) take no signal, and the close waits for them. The calls of `gh` of a push (`hand-push.ts:98`) are ended and not named.
- **`daemon-word.ts:33`** says the close ends "what still runs of them", which has the same fault. `daemon.ts:84` words it rightly.
- **`docs/architecture.md:59`** puts "once the close has waited for them" in the middle of a list that goes on after it, so the reads of a shared workflow and the calls of `gh` that search GitHub read as waited for too. They are ended at once. In the Korean edition "기다려도 끝나지 않은" can be read of the commit and the save alone.
- **`daemon.ts:168`** says "An act ends once every one before it has". An act begins then.
- **`daemon-parts.ts:163`** lists the person's own git acts as a stage and an unstage. `HandGitSubject` also takes the commit, the push and the save. The omission is older than this work, and the sentence was rewritten here.

The search lists each use of the signal in the four modules of the person's acts.

```text
daemon.ts:358, in the comment of `close`:
"then ends each commit that still runs, the git of an act of the Changes tab or a save that writes, and the calls of `gh` of a push from that tab (`commitBounds`), the push, git's write of the upstream and the calls of `gh` of a press that opens a pull request, [...]"
and after "waits for each to end.": "A read of git such an act or press has begun takes no signal, and the close waits for it."

daemon.ts:427:
"and so are the git that writes and the calls of gh of an act of the Changes tab or a save, and the push, git's write of the upstream and the calls of gh of a press that opens a pull request; [...]"

daemon-word.ts:33:
"How long the daemon's close waits for the acts under way in the worktrees' turns before it ends the git and the `gh` of theirs its signal reaches, where the options name no time."

docs/architecture.md:59, from "The close ends" to "after the close.":
The close ends what the daemon started in the background, the pull request watch's calls of `gh`, a creation's read of its issue, a measure of a worktree, the fetches of a base, the reads of a shared workflow's source, and the calls of `gh` that search GitHub for shared workflows, count their copies and read or set a repository's mark among them. It gives a commit, a save, an act of the Changes tab and a press that opens a pull request a few seconds to end by themselves, and then ends their writes of git and their calls of `gh`. It waits until each process has exited, so no git or `gh` of the daemon writes into a repository, a worktree or the run folder after the close.

docs/architecture.ko.md:59, from "PR 감시가 부르는" to "그런 것입니다.":
PR 감시가 부르는 `gh`, 작업을 만들 때 이슈를 읽는 것, 워크트리를 재는 것, 베이스의 fetch, 나눠 쓰는 워크플로의 출처를 읽는 것, 나눠 쓰는 워크플로를 GitHub에서 찾고 그 사본을 세고 저장소의 표시를 읽거나 다는 `gh` 호출이 그런 것입니다. 커밋, 저장, Changes 탭에서 사람이 하는 git 작업, PR을 여는 누름에는 스스로 끝날 시간을 몇 초 준 다음, 그때까지 끝나지 않은 git의 쓰기와 `gh` 호출을 끝냅니다.

daemon.ts:168: "An act begins once every one before it has ended, so [...]"

daemon-parts.ts:163: "The person's own git acts in the window, a file or a hunk staged or unstaged, a commit, a push and a save, in the worktree's turn (`wordCommits`), whose takers `daemon.ts#Daemon.wordCommits` lists, and which the close waits for."

The two items of frame/design.md `## Rule changes` on the close take the documents' text.
```

```aicd
verdict: fixed 1a22f8442
answer: Each place takes the record's words but two. The sentence that a read of git takes no signal was left out of the comment of `close`, since `github.ts#writeUpstream` reads the config under the signal, and "the git that writes" holds the limit. The comment in `daemon-parts.ts` names the acts of the Changes tab and saves with no list of them. The search prints the uses of the signal as before, since no code changed.
location: `apps/desktop/src/daemon/daemon.ts:168`, `apps/desktop/src/daemon/daemon.ts:359`, `apps/desktop/src/daemon/daemon.ts:427`, `apps/desktop/src/daemon/daemon-word.ts:33`, `apps/desktop/src/daemon/daemon-parts.ts:163`, `docs/architecture.md:59`, `docs/architecture.ko.md:59`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:61`, `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/frame/design.md:97`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both editions, *Scope* of the frame, `gaps.md`, `changelog.md` and the comment of `worktrees.ts#renameBranch` say that git has renamed or made the branch by the time the command fails. That is what round 1's run of the three commands beside a held lock gave. "Exits as after a success" is right of the removal, which exits 0 with a warning. The creation keeps no removal of the branch at `worktrees.ts:304`, so "leaves the branch it made" holds.

```aicd
confirms: round-1#2
```
What holds: `changelog.md` and `pr.md` name the acts of the worktree that wait and the queue that a waiting start holds, with its steps worded as examples. Each named step is a caller of `queueChange`, and an archive is one only where it removes the folder (`daemon-archive.ts:296`). The new sentence in the policy rule is finding 1.

```aicd
confirms: round-1#3
```
What holds: the list at `Daemon.wordCommits` names each taker of the turn. Compared with each user of `inWorktree` and `wordCommits`: the chain's turn (`daemon-chain-stage.ts:165`), its declaration of the routing (`daemon-chain-run.ts:501`), the start (`daemon-chain-start.ts:286`), the words (`daemon-word.ts:524`), the route (`daemon-route.ts:305`), a renamed branch's routing (`daemon-work-items.ts:718`), the line comments (`daemon-line-comments.ts:338`), a carry (`carry-place.ts:67`), the acts of the Changes tab and saves (`daemon-hand-git.ts:189`) and the press (`daemon-open-pull-request.ts:138`). The other comments cite it. The write of the upstream stands in the three comments on the close. The faults of the new wording are finding 2.

What matched: the range changes no code. In `apps/desktop/src` it changes comments alone, and it touches no test, so it touches no seam and owes no break.

What matched: each `from` of `## Rule changes` stands in the base's document and each `to` in the target's, read by a script over the fourteen items.

One subject: `apps/desktop/src/daemon/github.ts` holds the daemon's push with the person's git and its calls of `gh` for one pull request, and the range did not touch it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0. Both nits of round 1 are taken: P5 and the reason under `## Removes` hold as they now read.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the typecheck and the repository-wide checks at the target | `agentory/threads/1798062721-two-acts-of-one-repository-take-turns/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | one line, `apps/desktop/src/daemon/github.ts`, 887 lines and 870 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| a script that compares each `from` and `to` of `## Rule changes` with the document at the base and at the target | all fourteen items hold |
