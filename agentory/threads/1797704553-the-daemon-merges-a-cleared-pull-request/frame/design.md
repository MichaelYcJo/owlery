# Design: the daemon merges a cleared pull request into the release branch where the person delegated the merges (#918)

## Grounding

The tree as read at `3ae66377c`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *What holds for every workflow*, item 7 | Owlery merges a work item's pull request "only into the base the person chose it into" and never into a branch the person merges. *Scope* item 1 closes the one place where the daemon asks a merge without having read that base last (G4). |
| `docs/aicd.md` *What holds for every workflow*, item 7 | A person's press of "Merge" is the person's own merge, and "none of the conditions above holds it but these". The press stays out of *Scope* on it. |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call* | A failed check returns to the work item "and nothing starts by itself". The issue's third *Done when* item asks no more than the event, so this work adds no start from a failed check. |
| `CLAUDE.md` *Framing and research* | A fix of a symptom is framed only after what produces it is named. G7 says the producer of GitHub's refusal was not shown, so this work frames no fix of it. |
| `CLAUDE.md` *Work items across sessions and machines* | A unit of work stays small enough to finish before what it stands on moves. The work is one phase, and each part that changes the window goes to *What the daemon could do beyond the issue*. |

| # | Fact | Label | The read or the run |
|---|---|---|---|
| G1 | **The issue's three *Done when* items stand in the tree.** A release records who merges its work items, as `answers.workItemMerges` with `by`, `words` and `at`. The watch merges a delegated pull request under the conditions `docs/aicd.md` item 7 lists, one merge into a base at a time with the work item made first going first, and never into the default branch. A check that failed at the head is an event of the work item. They merged as pull request #1337, `3ed0c3483`, which carried `Part of #918`. | read; the merge executed | `apps/desktop/src/daemon/releases.ts`, `apps/desktop/src/shared/protocol-release.ts`, `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/merge-turns.ts`, `apps/desktop/src/daemon/check-failures.ts`; `gh pr view 1337 --json title,body,mergeCommit,baseRefName,state` |
| G2 | **The issue stays open on three runs that leave the machine.** Its comment lists them: the merge of a delegated pull request on GitHub by a daemon of that build, the read of a branch's rules under an account with no admin role, and a failed run beside a passing run of one check for two events. The earlier work item's `frame/questions.md` gave each to a person. | executed | `gh issue view 918 --comments`; `git show origin/feat/918-merge-delegated-cleared-pull-request:agentory/threads/1797363384-merge-delegated-cleared-pull-request/frame/questions.md` |
| G3 | **What the session's merge reads today.** `agentic pr-merge` reads, in order: the pull request is open; its base is not the default branch; the checkout's head is the pull request's head; the routing's `Merge` row at that head; the inspection at that head; the checks, through `agentic pr-wait`'s wait; GitHub's compare of the base with the head; and the pull request's base once more, last, "since `--match-head-commit` pins the head and nothing pins the base". It then merges with a squash pinned to the head. | read | the plugin's `skills/code-review/scripts/pr_merge.py` and `skills/code-review/scripts/pr_wait.py`, AgenticSeal 0.63.3 |
| G4 | **The daemon reads each of those but the base read last.** Between the watch's `gh pr view`, whose base is compared with the base the person chose, and its `gh pr merge`, the watch reads git, asks `gh repo view`, waits for its turn of the base behind every merge into that base asked before it, makes the reads of the reviews, the rules, the runs and the tip, and reads the branch's head again. It does not read the pull request's base again. The merge call names the pull request's address, the method and `--match-head-commit` with the head. | read | `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/github.ts`, `apps/desktop/src/daemon/chain/pull-request.ts` |
| G5 | **`gh pr merge` has no flag that names a base.** Its help lists `--match-head-commit` and the three methods, and no line of it holds the word a flag for the base would carry. | executed | `gh pr merge --help`, searched for `base` and `match-head` |
| G6 | **A base that moved after the checks ran holds the daemon's merge.** The watch holds a pull request whose head lacks commits of its base, with a sentence that counts them. Bringing that head up is #683's, of this release. | read | `apps/desktop/src/daemon/base-tip.ts`; `gh issue view 683` |
| G7 | **What made GitHub refuse pull request #1630's merge was not shown.** `agentory/threads/1797684997-a-gate-and-a-screenshot-run-build-one-dist-at-once/frame/plan.md` *Judgments of the run* says the release ruleset refused the merge at a head with every check passed, after an edit of the body had cancelled one run of `inspection`. At that head GitHub lists two runs of the workflow `inspection` for `pull_request`, created three seconds apart. The earlier run's first attempt concluded `cancelled` four seconds after it was created, with its check `records` cancelled. The later run passed, and the check `inspection` it posted, concluded `success`, stands in the check suite of the earlier, cancelled run. The ruleset of the release branches requires the status check `inspection` and allows a squash alone. The earlier run's second attempt, started two minutes later, passed. No record holds the text GitHub refused with, and no read tells whether the cancelled run, the suite the check was filed under or something else made the refusal. Making it again needs a push, an edit of a body and a merge asked on GitHub, which no agent of the run may make. `frame/questions.md` Q2 holds it. | executed for the runs and the ruleset; the refusal itself is the orchestrator's account, opened in that record and unverified beyond it | `gh api repos/{owner}/{repo}/commits/<head>/check-runs?filter=all`, `gh api repos/{owner}/{repo}/commits/<head>/check-suites`, `gh api 'repos/{owner}/{repo}/actions/runs?head_sha=<head>'`, `gh api repos/{owner}/{repo}/actions/runs/<run>/attempts/1` and `/attempts/2`, `gh api repos/{owner}/{repo}/rulesets/<id>`, each on 2026-12-20, `<head>` being the head that row names |
| G8 | **What cancels a run of `inspection` stands in the repository.** `.github/workflows/owlery-inspection.yml` runs for the pull request's events `synchronize` and `edited` in one concurrency group for each pull request, with `cancel-in-progress: true`, so an edit of the body that follows a push cancels the run the push started. The daemon reads a run that a later run of the same check replaced nowhere (`docs/aicd.md` item 7), so such a head reads passed. | read | `.github/workflows/owlery-inspection.yml`; `docs/aicd.md` *What holds for every workflow* |
| G9 | **What the daemon does with a merge GitHub refuses.** It stores the refusal's first line as the pull request's hold, which the work item's view shows, and asks the merge again only once the head or the listed checks change. No rule of the line's state reads that hold, so such a work item's line reads `finished`, as a pull request whose checks passed does. | read | `apps/desktop/src/daemon/pull-request-watch.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/shared/line-state.ts` |
| G10 | **A clearance that lapsed holds the daemon's merge.** The merge is owed only while the inspection reads cleared at the pull request's head, and the line of a work item whose inspection lapsed reads `lapsed`. What brings the inspection again is the chain's, which this issue does not ask to change. | read | `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/shared/line-state.ts`, `docs/aicd.md` *The three states, as Owlery reads them* |
| G11 | **Structural assumption: the watch's merge is one sequence in one file, inside a turn of the base.** The reads a merge takes, the read of the head again and the merge call stand in order in `apps/desktop/src/daemon/daemon-pull-request.ts`, between the turn's start and its end. | read | `apps/desktop/src/daemon/daemon-pull-request.ts` |
| G12 | **Structural assumption: the watch's merge has daemon cases against a stand-in `gh` that notes each call.** | read | `apps/desktop/test/watch-merge.test.ts` |
| G13 | **Structural assumption: `gh pr view` gives a pull request's base by the field `baseRefName`.** | executed | `gh pr view 1639 --repo <this repository> --json baseRefName,state` printed the base's name and the state |
| G14 | **Structural assumption: the sentences `## Rule changes` quotes stand in the documents.** The English sentence and its check line stand in `docs/aicd.md`, and the Korean sentences in `docs/aicd.ko.md`. | executed | `grep -o` of each `from` in its file |
| G15 | **The bound on a file's size.** `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1000 under `apps/desktop/src` and `apps/desktop/test`. `apps/desktop/src/daemon/daemon-pull-request.ts` holds 880 lines, so the read's own code stands in the module of *Scope* item 1 and the file takes the call alone. | executed | `wc -l apps/desktop/src/daemon/daemon-pull-request.ts`; `scripts/file-sizes.mjs` |
| G16 | **Other places that state the merge's reads hold as they stand.** `docs/architecture.md` *Code runs the order, the orchestrator judges* lists that the daemon calls `gh` "to list, create, edit, read and merge a pull request", which holds the new read, and cites item 7 for the merge's conditions. `docs/product.md` cites item 7 the same way. | read | `grep` for `match-head-commit` and `how a commit compares with a branch` in `docs/` |
| G17 | **#239 changes the line of `docs/aicd.md` that holds item 7, and leaves the sentence this work quotes as it is.** | executed | `git diff 3ae66377c origin/feat/239-the-settle-starts-when-a-release-s-work-has-merged -- docs/aicd.md`, on 2026-12-20 |
| G18 | **The repository holds no index of its policy root and no `agentory/follow-up.md`.** Each `file:` of `## Rule changes` is the document read. | executed | `ls docs/README.md agentory/follow-up.md` |

## Scope

In:

1. **The pull request's base is read once more, as the last read of GitHub, before the watch asks GitHub to merge, and the branch's head is read again after it.** H1 states the read. It stands in the module `apps/desktop/src/daemon/base-again.ts`, which holds the judgment from `gh`'s answer and the call. The watch in `apps/desktop/src/daemon/daemon-pull-request.ts` calls it inside the merge's turn, and holds the merge as rows A2 and A3 say. Rows A1 to A6.
2. **The texts the work makes untrue.** The operations of `## Rule changes`, and each comment or docstring that states the order of the watch's reads before a merge.
3. **The stand-ins of `gh` the existing cases use.** Each case that merges today merges as it does once its stand-in answers the read of item 1. Row A9.
4. **Where the cases of the new module stand.** `apps/desktop/test/base-again.test.ts`, which the check line of `## Rule changes` names.

Out, with why:

- **The issue's three *Done when* items.** They stand in the tree (G1), and this work changes none of them.
- **The merge on GitHub's real path, and the two other runs the issue stays open on (G2).** Each leaves the machine. `frame/questions.md` Q1 carries the first. The other two change nothing this work builds, and stay in the issue's comment.
- **A fix of GitHub's refusal of a merge whose checks Owlery reads as passed.** What made the refusal was not shown (G7), so no wait, no second ask and no rerun is framed here. `frame/questions.md` Q2 holds the measurement.
- **Making a refused merge a state of the line that waits for the person.** It changes the line's rule, a message's type, the window's words and its shots (G9), which is a pull request of its own. It is the first part of *What the daemon could do beyond the issue*.
- **Bringing a head up to its base's tip.** #683's (G6).
- **Starting the inspection again where a clearance lapsed.** The chain's (G10).
- **The release's merge into the default branch, and the merge of a settle's pull request.** Both are #1107's, which reads H1.
- **The window.** No view changes. The hold's sentence shows where a held merge's sentence shows today.

## What the daemon could do beyond the issue

The daemon outlives the window and sees every pull request, check and merge of the machine. Past the issue's request it could do the following. None is inside this work's scope; the fourth is the cheapest, and the orchestrator may take it by a correction row.

- **Make a merge GitHub refused a line that waits for the person, and notify of it.** Today the refusal's sentence stands in the work item's view alone and the line reads `finished` (G9), so a delegated release stops with nothing that asks for the person.
- **Send a push and the body it carries so that no run of `inspection` is cancelled.** The cancel stands in the repository's own workflow (G8), and each pull request stage that pushes and then rewrites the body makes one. A workflow that lets a run in progress end, or a stage that waits for the push's run before it edits the body, would leave no cancelled run on a head.
- **Say what GitHub refused a merge for, beside Owlery's own reading of the head.** Where every condition Owlery reads holds and GitHub still refuses, the daemon could read the rules on the base and the check suites of the head, and name the required check GitHub does not count as passed. It needs Q2's measurement first.
- **Read the base again at a person's press of "Merge" too**, and say where it changed since the view drew it. The press waits for its turn of the base as the watch does.
- **Read the base again in the release's merge into the default branch and in the merge of a settle's pull request.** #1107 frames both and reads H1.
- **Read the pull request's state after a merge call that exited 0**, and say where it is still open, as it stays where GitHub's merge queue took it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. The base stands | Given a delegated pull request whose merge is owed on every condition of `docs/aicd.md` item 7. When the watch reads it. Then the watch reads the pull request's base as H1 states, GitHub gives the base the watch judged, and the watch calls `gh pr merge` as today. Between that read and the merge call the watch reads the branch's head again with git and the work item's route, and makes no other call of `gh`. | A daemon case of the watch with a stand-in `gh` that notes each call in order |
| A2. The base changed while the merge waited | Given the same pull request, and GitHub gives another base at the read of H1, as where a person gave the pull request another base while an earlier merge into the base took its turn. Then the watch calls no `gh pr merge`, and the pull request's hold is a sentence that names the base the watch judged and the base GitHub gives now. The next read of the watch judges the pull request again from what GitHub gives then: where the base is the person's chosen base again, it merges. | A daemon case of the watch with a stand-in `gh` that answers another base once; cases of `base-again.ts` |
| A3. The read fails or does not read | Given `gh` fails at the read of H1, or its answer is no JSON, holds no `baseRefName`, or holds one that is empty or no text. Then the watch calls no `gh pr merge`, and the pull request's hold is a sentence that says Owlery could not read the base again, with `gh`'s first line where `gh` failed. The next read of the watch reads again. | Cases of `base-again.ts`; a daemon case of the watch for a call that fails |
| A4. Never the default branch | Given GitHub gives the repository's default branch at the read of H1. Then no merge is asked, as A2 says, whatever the method, the runs and the tip read before it. | The daemon case of A2, with the default branch as the base GitHub gives |
| A5. The daemon closes during the read | The close ends the `gh` call of H1 as it ends each other call of a merge under way. No merge is asked and nothing is stored. | A daemon case of the close during the read, or the existing cases of the close where they reach it |
| A6. Two merges into one base | Given two delegated pull requests whose merges into one base are owed in one turn of the watch. Then the second's read of H1 runs after the first's merge ended, inside the second's own turn of the base. | A daemon case of the watch with two work items, by the order of the stand-in's calls |
| A7. A press and the close of a release | A person's press of "Merge", in its turn of the base, reads the pull request's base once more, last, and merges nothing where that base is no longer the one it read at the press or the read fails, with the sentence H1 gives; the release's merge into the default branch makes the calls it makes today. | A case of the press, and the existing cases of the close |
| A8. A daemon or a window of another build | No message and no field of the store changes. A hold of A2 or A3 is a text of `PullRequest.held`, which a window of an earlier build shows as it shows each other hold. | The existing cases of the protocol and the store |
| A9. The cases that merge today | Each existing case whose watch merges against a stand-in `gh` merges with the same method and the same `--match-head-commit`. | The existing cases of the watch's merge |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The base of a pull request, read again as the last read of GitHub before a merge.** One call of the person's `gh` in the work item's worktree, `gh pr view <the pull request's address> --json baseRefName`, made after every other read of GitHub the merge takes; after it the watch reads the branch's head again with git and the work item's route (`mergeWaits`), and nothing of `gh` stands between those and `gh pr merge`, so a commit that lands while GitHub answers the base's read is seen. The base stands where the answer's `baseRefName` is a text equal to the base the merge's other reads judged, compared as GitHub names a base, without a remote's name. It does not stand where that text differs, which gives both names for the sentence. A call that fails, and an answer that is no JSON or holds no `baseRefName` that is a text of one character or more, is no reading, with a sentence. Where the base does not stand or was not read, no merge is asked, the pull request's `held` takes the sentence, and the watch does not count that read as a merge it asked, so its next read judges again. | The one phase's cases; #1107, for the release's merge into the default branch and for the merge of a settle's pull request; the person, who reads the sentence in the work item's view |

## Rule changes

- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: apps/desktop/test/merge-reviews.test.ts apps/desktop/test/watch-merge.test.ts
  to: apps/desktop/test/merge-reviews.test.ts apps/desktop/test/watch-merge.test.ts apps/desktop/test/base-again.test.ts
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: apps/desktop/test/merge-reviews.test.ts apps/desktop/test/watch-merge.test.ts
  to: apps/desktop/test/merge-reviews.test.ts apps/desktop/test/watch-merge.test.ts apps/desktop/test/base-again.test.ts
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: A pull request whose head lacks the base's tip waits, since GitHub runs no check again when a base moves. A work item's pull request waits too while a review requests changes that no later review of the same login approves and that nobody dismissed on GitHub, a bot's among them, a review that only comments changing nothing, and the work item's line says so, naming who requested the changes.
  to: A pull request whose head lacks the base's tip waits, since GitHub runs no check again when a base moves. Before it asks GitHub to merge a work item's pull request, Owlery reads that pull request's base on GitHub once more, as its last read of GitHub, and it merges nothing where that base is no longer the base it judged or that read fails, since GitHub holds a merge to the head Owlery names and to no base, and a pull request can be given another base while its merge waits for its turn. The close of a release does not read the release's pull request's base again before its merge. A work item's pull request waits too while a review requests changes that no later review of the same login approves and that nobody dismissed on GitHub, a bot's among them, a review that only comments changing nothing, and the work item's line says so, naming who requested the changes.
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: It names that head to GitHub, so GitHub refuses a head that moved after the read. GitHub's own rules on the base, its required checks among them, decide the rest: the view says beside the button where GitHub reports a conflict, a blocked merge or a head out of date, and shows GitHub's reason where it refuses.
  to: It names that head to GitHub, so GitHub refuses a head that moved after the read. In its turn of the base it reads the pull request's base on GitHub once more, as its last read of GitHub, and merges nothing where that base is no longer the one it read at the press or that read fails, as Owlery's merge of a work item's pull request does. GitHub's own rules on the base, its required checks among them, decide the rest: the view says beside the button where GitHub reports a conflict, a blocked merge or a head out of date, and shows GitHub's reason where it refuses.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: base가 움직여도 GitHub은 검사를 다시 돌리지 않기 때문입니다. 작업의 PR은 리뷰 하나가 변경을 요청했고, 같은 로그인이 뒤에 남긴 리뷰가 승인하지 않았고, 누구도 GitHub에서 그 요청을 기각하지 않은 동안에도 기다립니다.
  to: base가 움직여도 GitHub은 검사를 다시 돌리지 않기 때문입니다. Owlery는 작업의 PR을 GitHub에 머지해 달라고 요청하기 전에, GitHub에서 하는 마지막 읽기로 그 PR의 base를 한 번 더 읽습니다. 그 base가 Owlery가 판단한 base가 아니거나 그 읽기가 실패하면 아무것도 머지하지 않습니다. GitHub은 머지를 Owlery가 가리킨 head에만 묶고 base에는 묶지 않으며, 머지가 차례를 기다리는 동안 PR의 base가 바뀔 수 있기 때문입니다. 릴리스를 닫는 일은 릴리스의 PR을 머지하기 전에 그 base를 다시 읽지 않습니다. 작업의 PR은 리뷰 하나가 변경을 요청했고, 같은 로그인이 뒤에 남긴 리뷰가 승인하지 않았고, 누구도 GitHub에서 그 요청을 기각하지 않은 동안에도 기다립니다.
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 데몬은 그 head를 GitHub에 밝히므로, 읽은 뒤에 head가 움직였으면 GitHub이 머지를 거절합니다. 나머지는 base에 걸린 GitHub의 규칙이 정하고 필수 검사도 그 안에 듭니다.
  to: 데몬은 그 head를 GitHub에 밝히므로, 읽은 뒤에 head가 움직였으면 GitHub이 머지를 거절합니다. 데몬은 그 base의 머지 차례에서 GitHub에서 하는 마지막 읽기로 PR의 base를 한 번 더 읽고, 그 base가 누르는 순간 읽은 base가 아니거나 그 읽기가 실패하면 Owlery가 작업의 PR을 머지할 때처럼 아무것도 머지하지 않습니다. 나머지는 base에 걸린 GitHub의 규칙이 정하고 필수 검사도 그 안에 듭니다.
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The daemon reads the branch's head with git, the inspection at that head, and the pull request with `gh pr view`, then the method the base's rules on GitHub allow ([docs/aicd.md *What holds for every workflow*](aicd.md#what-holds-for-every-workflow) 7), and calls `gh pr merge` with that method and `--match-head-commit` naming the head it read.
  to: The daemon reads the branch's head with git, the inspection at that head, and the pull request with `gh pr view`, then the method the base's rules on GitHub allow ([docs/aicd.md *What holds for every workflow*](aicd.md#what-holds-for-every-workflow) 7). In its turn of the base it reads the pull request's base again with `gh pr view`, and calls `gh pr merge` with that method and `--match-head-commit` naming the head it read.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 데몬은 git으로 브랜치의 head를, 그 head의 검수를, `gh pr view`로 PR을 읽고, 그다음 base에 걸린 GitHub의 규칙이 허락하는 머지 방식을 읽어([docs/aicd.ko.md *모든 워크플로에 성립하는 것*](aicd.ko.md#모든-워크플로에-성립하는-것) 7), 그 방식과 읽은 head를 밝히는 `--match-head-commit`으로 `gh pr merge`를 부릅니다.
  to: 데몬은 git으로 브랜치의 head를, 그 head의 검수를, `gh pr view`로 PR을 읽고, 그다음 base에 걸린 GitHub의 규칙이 허락하는 머지 방식을 읽습니다([docs/aicd.ko.md *모든 워크플로에 성립하는 것*](aicd.ko.md#모든-워크플로에-성립하는-것) 7). 그 base의 머지 차례에서 `gh pr view`로 PR의 base를 다시 읽고, 그 방식과 읽은 head를 밝히는 `--match-head-commit`으로 `gh pr merge`를 부릅니다.

## Removes

- nothing
  why: the work adds one read before the watch's merge and one sentence of the policy; it takes no unit, case or rule out of the tree, and the sentences it rewrites are operations of `## Rule changes` and *Scope* item 2.

Framed 2026-12-20 by framer, before the build.
