# Design: a shared history is read as the branch's own

The tree as read at `84223f721`.

## Scope

Words used below. The *shared commits* of two names are the newest commits both hold, none of which holds another. Two names can have more than one. Their *shared state* is git's own merge of those commits, which `apps/desktop/src/daemon/shared-state.ts` and `pr-check/lib/shared_state.py` give since #1907. *The base now* is the base's commit at the moment of a reading.

In:

1. **What the branch changed since its base is read from the shared state, in the daemon's prompts and steps** (S1 to S4). The readers are the diff round 1 gets and the diff a first inspection gets, the merges round 1 reads for dropped lines, the changed paths the judgment of the route gets, the changed files of the work item's workflow and of its inspector module, the changed values of the checks, and the start of a first phase and of the memo's reading. The start of the heavy runs a crafter's prompt names is the first parent of the oldest commit, as S4 says. They stand in `apps/desktop/src/daemon/commit-reads.ts`, `apps/desktop/src/daemon/build-stages.ts`, `apps/desktop/src/daemon/stage-records.ts` and `apps/desktop/src/daemon/gate-checks.ts`, and each extends the subject its file answers for.
2. **The pull request check reads what the pull request changed the same way** (S5), in `pr-check/skills/code-review/scripts/chain_check.py`: the list of changed paths, on a commit and on a worktree alike, and the commit it reads settled directories and the records root's name at.
3. **The verdict names the base's commit it was read against** (H1, S6 to S8). The inspection's prompt reads its diff against that same commit.
4. **An inspection lapses where the branch had taken back work of a shared commit that the base gained after it** (H2, S9 to S14). The rule lives in two new modules, `apps/desktop/src/daemon/base-gained.ts` and `pr-check/lib/base_gained.py`, each called where its reader reads the lapse today.
5. **The inspection after such a lapse is handed what lapsed it** (S15). `cleared..head` shows nothing at such a path, so the prompt names the path and carries its diff from the shared state to the head.
6. The statements of R1 to R3 and the rules of `## Rule changes`, in both editions.

Out:

- **The tabs "Changes" and "Files" of the window, and the push from the Changes tab** (`apps/desktop/src/daemon/branch-since-base.ts`, `apps/desktop/src/daemon/hand-push.ts`). They show what GitHub shows on the pull request, which reads one shared commit, and none is one of the four #1938 names. *What the daemon could do beyond the issue* holds them.
- **The newest commit outside the work item's directory and the newest unruled verdict** (`apps/desktop/src/daemon/chain/standing.ts`). Each takes only the newest one of the branch's own line, so an older shared commit changes neither.
- **The start of a new work item's branch** (`apps/desktop/src/daemon/worktrees.ts`) and the broad gate's own course (`scripts/gate-course.mjs`). Neither says what a branch changed.
- **A chain whose base is given as a commit.** The daemon reads the branch against that one commit always, so its base gains nothing. The check reads the pull request's base, as today.
- **A new run of the check on GitHub at the moment the base gains the commit.** The workflow starts at a pull request's events, so an earlier passed status stands until the next one. The daemon reads the lapse at once, and merges at no head whose inspection lapsed.

## User scenarios & acceptance *(mandatory)*

*X* is a commit of another work item that this branch holds. "Two shared commits" means that X reached the base by a merge commit after this branch had merged the base, so the two share X and the base's commit B. Each row of two shared commits holds with either of them the newer.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the diff of a round and of an inspection | Given two shared commits, when round 1 or the first inspection starts, then its paths and its diff hold this branch's own work alone, with no file of the base and no `routing.md` of another work item. A file in which the branch took X's work back is in it | a case over a real repository, in both orders |
| S2 the route, the workflow and the module | Given two shared commits, when the judgment of the route is asked, a round's or an inspection's prompt names changed workflow files, or the gate's and the inspection's steps look for a changed inspector module, then each names the branch's own paths alone, and no step is refused for a module only X or the base changed | the same |
| S3 the checks' values | Given two shared commits, when the inspection's prompt compares the values of `agentory/config.json` a check runs or reads, then a value X or the base brought is not named as the branch's. Where the shared commits conflict in that file, a value is named where the head's differs from the value at each shared commit, and the sentence gives the value at each | the same, the conflict among them |
| S4 the start of a first phase | Given two shared commits and no record of a stage, when a build or a fix pass starts, then the start its prompt names, and the commits and the memo read from it, leave out X, B and what they hold. The heavy runs a crafter's prompt names are read from the first parent of the oldest commit, as with one shared commit, since they ask what this tree was not run with and not whose work it is | the same |
| S5 the check's changed paths | Given two shared commits and X's work item with a `routing.md` of its own, when the check runs as its own process, then it judges this pull request's work item alone. Today it takes X's work item for one this pull request declares, and refuses it | a case that runs the script |
| S5a no shared state, or a conflict | Given a git that makes no merge of the shared commits, then every reader of S1 to S5 reads as today, from the one commit `git merge-base` prints. Given shared commits that conflict at a path, that path is among the changed ones, and the prompt of a round or of an inspection says of each such path that the shared commits conflict there | a case each |
| S6 the verdict's base | Given a base given by its name, when an inspection runs, then its prompt, its section and its verdict block hold the target line of H1, and the app's inspection sheet shows the base's name alone in its row "Base" | the chain's case, the sheet's case |
| S7 an older check | Given a workflow that pins the check of an earlier release, when it reads such a block, then it reads it as before, since `<base>` is any one word there | a run of the released check's own copy on such a record |
| S8 the base moves while a pane inspects | Given a pane's inspection whose prompt named a commit of the base, when the base gains a commit before the verdict is recorded, then the verdict is recorded with the target the prompt gave. One that names another inspected commit, another base or a commit the base does not hold is refused as today | a case of the chain command |
| S9 the lapse | Given a cleared inspection at a head that holds X and had taken work of X back, when the base gains X, by a merge commit or a fast-forward, then the daemon and the check read the inspection as lapsed at each path taken back, before this branch merges the base and after. The branch had undone X whole or in one of two places of a file, deleted a file X added, or restored a file X deleted | the same histories read by both readers |
| S10 what still stands | Given the same, where the branch refined X's lines, edited a file X added, or never touched X's paths, then the inspection stands, as #1907 made it | the same |
| S11 two inspections | Given the lapse of S9, when the next inspection clears, then its verdict names the base that holds X, and no reading lapses it for X again | the same |
| S12 an older inspection | Given a verdict whose target names no commit of the base, as every one the daemon wrote before this work, then both readers read it as today: it stands or lapses by today's rule alone. A verdict that names the base's commit as the whole word, as the AgenticSeal plugin's inspector writes it, is read by H2 | a case each |
| S13 a commit that cannot be used | Given a target whose base commit the repository does not hold, or that the base now does not hold, as after a rewrite of the base, then the inspection is read as S12's first | a case |
| S14 paths H2 cannot merge | Given a path where the shared commits conflict, or a git that makes no merge of them, then the inspection lapses as H2 says. A binary file, a link or a submodule both sides changed stands | a case each |
| S15 the next inspection's prompt | Given the lapse of S9, when the next inspection starts, with a new session or a resumed one, then its prompt names each path the lapse named and carries that path's diff from the shared state to the head | the prompt's case |

## User flow

The work changes no flow a user follows: a lapsed inspection owes the inspector again, as today, and only when one lapses changes.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The base in an inspection's `target:` line.** The line is `target: <commit> against <base>`, `<base>` one word. The daemon and the chain command write `<name>@<id>`: the base's name as today, and the whole id of the commit it named when the standing was read. Where the base is given by a commit, or its name gives none, the word is as today. A reader takes what follows the word's last `@`, or the whole word where it holds none. That is *the recorded base* where it is 7 to 40 characters of lower-case hexadecimal, git resolves it to a commit whose id opens with it, and the base now is or holds that commit. Otherwise the block records no base. A round's `target:` line does not change | phase 3; the check of this and of earlier releases; the inspector, who copies the line; the inspection sheet, which shows the name; the pull request body's copy of the block |
| H2 | **The lapse at work the base gained.** It is read beside today's rule, and lapses more and never less. *Seen* is the shared state of the cleared commit and the recorded base, *left* that of the cleared commit and the base now, and *fork* that of the head and the base now. With no recorded base, or where *seen* and *left* have the same shared commits, it reads nothing. Otherwise it reads each path outside the work item's directory at which the head differs from *fork*, by content and mode. It lapses there where *seen* or *fork* conflicts at the path. Else it passes the path where *seen* and *fork* hold the same there. Else it lapses where the head holds what *seen* holds, or where the head's mode is *seen*'s and *fork*'s is another. Else, for a regular text file, with an absent side read as empty, it lapses where `git merge-file -p --ours <head> <seen> <fork>` prints another content than the head's. Any other path stands. Where git makes no merge for *seen* or for *fork*, it lapses at each path outside the directory that differs both between the head and a shared commit of the head and between one of those and a shared commit of *seen*. A path is reported as today's lapse at the base is, with today's sentence. The merge runs with no global and no system configuration of git, as the shared state does | the daemon and the check, which have to give one answer; the inspection's prompt (Scope item 5) |

## Rule changes

- change
  file: docs/aicd.ko.md
  section: 기록의 블록
  from: 그리고 `cleared`, `withheld reason: <…>`, `undecided question: <…>` 가운데 하나로 쓰는 `Verdict:`가 이 차례로 있습니다.
  to: 그리고 `cleared`, `withheld reason: <…>`, `undecided question: <…>` 가운데 하나로 쓰는 `Verdict:`가 이 차례로 있습니다. Owlery는 `<base>`를 베이스의 이름과, 검수가 읽은 베이스 커밋의 전체 id를 `@`로 이어 `release/next@<id>`처럼 씁니다. 베이스를 커밋으로 준 작업에서는 그 커밋만 쓰고, 이름이 가리키는 커밋이 없으면 이름만 씁니다. 이슈 #1948 전의 빌드는 언제나 이름만 썼습니다.
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 그 커밋이 베이스에서 갈라진 뒤로 베이스의 내용이 바뀌었는데 head가 그 내용을 담지 않은 경로도 없고,
  to: 그 커밋이 베이스에서 갈라진 뒤로 베이스의 내용이 바뀌었는데 head가 그 내용을 담지 않은 경로도 없고, 아래 문단이 말하는 대로 검수 뒤에 베이스가 얻은 일을 head가 되돌려 둔 경로도 없고,
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 해결을 읽을 수 없는 머지이거나, head가 그 합격 커밋을 더는 담지 않을 때,
  to: 해결을 읽을 수 없는 머지이거나, 아래 문단이 말하는 대로 검수 뒤에 베이스가 얻은 일을 head가 되돌려 둔 경로가 있거나, head가 그 합격 커밋을 더는 담지 않을 때,
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 두 커밋이 베이스와 같은 커밋들을 함께 가졌으면 그렇지 않습니다.
  to: 두 커밋이 베이스와 같은 커밋들을 함께 가졌으면 그렇지 않습니다. 검수 뒤에 베이스가, 합격한 커밋이 이미 가지고 있던 커밋을 얻을 때도 있습니다. 다른 작업의 브랜치 위에 쌓은 브랜치에서 그 작업이 먼저 머지된 때가 그렇습니다. 브랜치가 그 커밋의 일을 되돌려 둔 경로가 있으면, 검수 때는 PR이 바꾸는 것이 없던 그 경로에서 이제 PR이 베이스의 일을 지웁니다. 그래서 검수의 `target:` 줄이 베이스의 커밋을 밝혔으면, 두 독자는 합격한 커밋이 그 커밋과 함께 가진 상태에서 지금의 베이스와 head가 함께 가진 상태로 바뀐 것을 경로마다 읽고, head가 그 변경을 담지 않은 경로에서 검수가 효력을 잃은 것으로 읽습니다. 브랜치가 그 변경 전의 모습으로 되돌려 놓지 않은 곳은 브랜치 자신의 변경으로 읽으므로 검수가 효력을 잃지 않습니다. 그 변경 위나 바로 옆에 자기 줄을 쓴 곳, 그곳의 변경을 일부만 되돌린 곳, 그 일이 고친 줄이나 파일을 지운 곳이 그렇습니다. 그 일이 지운 파일을 브랜치가 전과 같은 모드로 다시 가지고 있으면, 그 파일을 고쳤더라도 검수는 효력을 잃습니다. 베이스의 커밋을 밝히지 않은 검수와, 밝힌 커밋을 베이스가 더는 담지 않은 검수에는 이 규칙이 없습니다. 브랜치가 베이스에서 갈라진 뒤로 무엇을 바꿨는지 말하는 데몬의 프롬프트와 단계, 그리고 검사도 둘이 갈라진 커밋을 이 문단이 말한 대로 읽습니다. git이 그 머지를 만들지 못하면 그 독자들은 `git merge-base`가 찍는 커밋 하나에서 읽습니다. 함께 가진 커밋들이 충돌하는 경로는 브랜치가 바꾼 경로에 들고, 회차와 검수의 프롬프트가 그 경로를 충돌한 것으로 밝힙니다. 창의 탭 "Changes"와 "Files"는 GitHub가 PR에 보이는 것처럼 커밋 하나에서 읽습니다.
- change
  file: docs/aicd.ko.md
  section: Owlery가 읽는 세 상태
  from: 다만 워크플로나 액션을 바꾸는 브랜치에 `Test runner`의 검사 이름을 가져오는 머지는 예외입니다([검수와 그 검사](#검수와-그-검사)).
  to: 다만 워크플로나 액션을 바꾸는 브랜치에 `Test runner`의 검사 이름을 가져오는 머지([검수와 그 검사](#검수와-그-검사))와, 합격한 커밋이 되돌려 둔 일을 가져오는 머지는 예외입니다.
- change
  file: docs/aicd.ko.md
  section: 데이터로서의 워크플로
  from: 검수한 커밋과, 그 커밋이 그 기준과 마지막으로 공유한 것 사이에서 `Test runner`가 바뀌었으면
  to: 함께 가진 커밋이 둘 이상이고 `config.json`에서 충돌하면, 값은 그 커밋 하나하나와 모두 다를 때만 바뀐 것으로 밝히고 커밋마다의 값을 함께 밝힙니다. 검수한 커밋과, 그 커밋이 그 기준과 마지막으로 공유한 것 사이에서 `Test runner`가 바뀌었으면
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: 그런 머지도 워크플로나 액션을 바꾸는 브랜치에 `Test runner`의 검사 이름을 가져오면 검수의 효력을 잃게 합니다.
  to: 그런 머지도 워크플로나 액션을 바꾸는 브랜치에 `Test runner`의 검사 이름을 가져오면 검수의 효력을 잃게 합니다. 검수한 커밋이 되돌려 둔 일을 검수 뒤에 베이스가 얻으면, 그 베이스를 머지하기 전에도 검수는 효력을 잃습니다.
- change
  file: docs/aicd.md
  section: The record blocks
  from: and `Verdict:` written as `cleared`, `withheld reason: <…>` or `undecided question: <…>`, in that order.
  to: and `Verdict:` written as `cleared`, `withheld reason: <…>` or `undecided question: <…>`, in that order. Owlery writes `<base>` as the base's name and the whole id of the base's commit the inspection was read against, joined by `@`, as in `release/next@<id>`. It writes the commit alone where the work item's base is given by a commit, and the name alone where the name gives none. A build before issue #1948 always wrote the name alone.
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: or content on the base that moved after its commit forked from the base and that the head does not hold, and no path
  to: or content on the base that moved after its commit forked from the base and that the head does not hold, no path holds at the head a taking back of work the base gained after the inspection, as the paragraph below says, and no path
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: or is one whose resolution cannot be read, or the head no longer holds the cleared commit,
  to: or is one whose resolution cannot be read, the base gained work after the inspection that the head took back, as the paragraph below says, or the head no longer holds the cleared commit,
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: unless the two share the same commits.
  to: unless the two share the same commits. After an inspection the base can also gain a commit that the cleared commit already held, as where a branch stands on another work item's branch and that one merges first. Where the branch had taken work of that commit back, the pull request changed nothing at that path when it was inspected, and now removes the base's work there. So where the inspection's `target:` line names a commit of the base, both readers take, path by path, what changed from the state the cleared commit shared with that commit to the state the head shares with the base now, and the inspection lapses at each path where the head does not hold that change. A place the branch did not put back as it was before that change is read as the branch's own change, and lapses nothing: where it wrote lines of its own over the change or right beside it, took back only a part of the change there, or deleted the lines or the file that work edited. A file that work deleted and the branch holds again with its old mode lapses the inspection, also where the branch edited it. The rule reads no inspection whose line names no commit of the base, or one the base no longer holds. The daemon's prompts and steps that say what the branch changed since its base, and the check, read the commit the two forked at as this paragraph gives it too. Where git cannot make the merge, those readers read from the one commit `git merge-base` prints. A path at which the shared commits conflict counts among the paths the branch changed, and the prompt of a round and of an inspection names it as one in conflict. The window's tabs "Changes" and "Files" read from one commit, as GitHub shows a pull request.
- change
  file: docs/aicd.md
  section: The three states, as Owlery reads them
  from: to a branch that changes a workflow or an action ([The inspection and its check](#the-inspection-and-its-check)).
  to: to a branch that changes a workflow or an action ([The inspection and its check](#the-inspection-and-its-check)), and one that brings work the cleared commit had taken back.
- change
  file: docs/aicd.md
  section: A workflow as data
  from: It names a change of `Test runner` between the inspected commit
  to: Where the two share more than one commit and those conflict at `config.json`, a value is named only where it differs from the one at each of them, with the value at each. It names a change of `Test runner` between the inspected commit
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: Such a merge lapses it too where it brings the name of a check in `Test runner` to a branch that changes a workflow or an action.
  to: Such a merge lapses it too where it brings the name of a check in `Test runner` to a branch that changes a workflow or an action. It lapses as well where the base gains, after the inspection, work that the inspected commit had taken back, before the branch merges that base as after.
- change
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  from: 데몬은 브랜치의 head가 움직일 때마다 검수와 함께 읽으며(
  to: 데몬은 브랜치의 head가 움직일 때, 브랜치가 이미 가진 커밋을 베이스가 얻었을 때, 데몬이 시작할 때 검수와 함께 읽으며(
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 브랜치가 아직 머지하지 않은 변경은 그 실행도 검수도 무효로 만들지 않습니다.
  to: 브랜치가 아직 머지하지 않은 변경은 그 실행도 검수도 무효로 만들지 않습니다. 다만 검수한 커밋이 그 변경을 되돌려 두었으면 검수만 효력을 잃습니다.
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 브랜치의 head가 움직일 때와 데몬이 시작할 때 다시 읽으므로,
  to: 브랜치의 head가 움직일 때, 브랜치가 이미 가진 커밋을 베이스가 얻었을 때, 데몬이 시작할 때 다시 읽으므로,
- change
  file: docs/architecture.md
  section: State lives in three places
  from: read with the inspection at each move of the branch's head (
  to: read with the inspection when the branch's head moves, when its base gains a commit the branch already held and when the daemon starts (
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: lapses neither that run nor the inspection.
  to: lapses neither that run nor the inspection, unless the inspected commit had taken that change back, which lapses the inspection alone.
- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: it reads them again when a branch's head moves and when it starts,
  to: it reads them again when a branch's head moves, when its base gains a commit the branch already held, and when it starts,
- change
  file: docs/product.ko.md
  section: 바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널
  from: 가 밝히는 한 경우 말고는 검수를 그대로 두고,
  to: 가 밝히는 경우들 말고는 검수를 그대로 두고,
- change
  file: docs/product.ko.md
  section: 검수
  from: 단계마다 프롬프트는 효력을 잃은 검수와 그 효력을 잃게 한 커밋을 밝힙니다.
  to: 단계마다 프롬프트는 효력을 잃은 검수와, 그 효력을 잃게 한 커밋이나 베이스와 함께 효력을 잃은 경로를 밝힙니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 효력을 잃은 검수의 시트는 그대로 남고, 검수의 효력을 잃게 한 커밋을 말합니다.
  to: 효력을 잃은 검수의 시트는 그대로 남고, 검수의 효력을 잃게 한 커밋이 있으면 그 커밋을 말합니다.
- change
  file: docs/product.ko.md
  section: 검수
  from: 하나하나 그 커밋, 그 효력을 잃게 한 커밋, 그 커밋부터 돈 단계의 비용과 함께 보이고,
  to: 하나하나 그 커밋과 함께, 그 효력을 잃게 한 커밋이 있으면 그 커밋과 거기서부터 돈 단계의 비용도 함께 보이고,
- change
  file: docs/product.md
  section: Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call
  from: which keeps it outside the one case [
  to: which keeps it outside the cases [
- change
  file: docs/product.md
  section: The inspection
  from: each prompt naming the inspection that lapsed and the commits that lapsed it.
  to: each prompt naming the inspection that lapsed and the commits that lapsed it, or the paths where it lapsed with the base.
- change
  file: docs/product.md
  section: The inspection
  from: A lapsed inspection's sheet stays whole and names the commit that lapsed it.
  to: A lapsed inspection's sheet stays whole and names the commit that lapsed it, where one did.
- change
  file: docs/product.md
  section: The inspection
  from: with its commit, the commit that lapsed it and what the stages that ran from that commit on cost,
  to: with its commit and, where a commit lapsed it, that commit and what the stages that ran from it on cost,

## Statements of a rewritten fact

### R1 the commit from which a reader takes what the branch changed

*Scope* items 1 and 2 change it, from the one commit `git merge-base` prints to the shared state.

```
git grep -nE 'merge-base|<from>\.\.\.<to>|\}\.\.\.\$\{|\.\.\.HEAD' -- apps/desktop/src/daemon pr-check docs apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/commit-reads.ts` "The commit two names last shared, whole" | `rewritten`, with who still reads one commit and why |
| `apps/desktop/src/daemon/commit-reads.ts`, the two readings of `<from>...<to>` and the comment "The paths `to` changed since the commit it last shared with `from`" | `rewritten` |
| `pr-check/skills/code-review/scripts/chain_check.py` "Every path the diff `base...HEAD` names", and the two calls under it | `rewritten` |
| `pr-check/skills/code-review/scripts/chain_check.py`, the call that asks for the merge base of a ref and `HEAD` | `rewritten` |
| `pr-check/skills/code-review/scripts/chain_check.py` and `apps/desktop/src/daemon/commit-reads.ts`, the calls with `--is-ancestor` | `stands`: they ask whether one commit holds another |
| `apps/desktop/src/daemon/shared-state.ts` and `pr-check/lib/shared_state.py`, each naming `git merge-base --all` | `stands`: they are the shared state |
| `apps/desktop/src/daemon/branch-since-base.ts`, `apps/desktop/src/daemon/worktrees.ts` | `stands`: *Out* gives why |
| `apps/desktop/src/daemon/merge-drops.ts`, `apps/desktop/src/daemon/release-left-out.ts` | `stands`: each reads every shared commit already |
| `apps/desktop/src/daemon/base-tip.ts` | `stands`: it asks GitHub how far a branch is behind |
| `apps/desktop/role-bundle/skills/implement/SKILL.md` "item's branch holds it through" | `stands`: it asks whether a branch holds a commit |

The wording "the commit it last shared with its base" in prompts, comments and documents stands: the paragraph on the shared state in `docs/aicd.md` *The three states, as Owlery reads them* says what it means where there is more than one.

### R2 what the word after `against` holds in an inspection's target

H1 changes it.

```
git grep -nE 'against <base>' -- docs apps pr-check
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The record blocks* "**The inspection** is one block per run", and `docs/aicd.ko.md` *기록의 블록* "**검수**는 검수자가 돌 때마다" | `rewritten`, by `## Rule changes` |
| `docs/aicd.md` *The record blocks* "**A round** holds one block", and its Korean edition | `stands`: a round's line does not change |
| `apps/desktop/src/daemon/stage-records.ts` "`target:` line its verdict carries" and `apps/desktop/src/daemon/daemon-chain-run.ts` "line its verdict carries" | `rewritten` |
| `apps/desktop/role-bundle/docs/forms/the-inspection.md` "**Its answer is its run's section" | `rewritten`, to say that the prompt's word holds the base's commit and is copied whole |
| `apps/desktop/role-bundle/templates/records/sdd-inspection.md` "target: <the line your prompt gives" | `stands`: the inspector copies the line |
| `apps/desktop/src/daemon/record-blocks.ts`, `pr-check/lib/fields.py`, each a round's line and an inspection's | `stands`: the form is one word still, and an older check has to read it |
| `pr-check/skills/code-review/scripts/chain_check.py` and `apps/desktop/test/pr-check-records.test.ts`, the refusal of an inspection with no block | `stands`: it names the form |

### R3 at which path a commit of the base lapses an inspection

H2 adds a path.

```
git grep -nE 'forked (from|at)|resolution git made|갈라진 (커밋|뒤)|해결을 git이 만든' -- apps/desktop/src/daemon pr-check docs README.md README.ko.md apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `docs/aicd.md` *The three states, as Owlery reads them*, the row "cleared" and the paragraph "**A merge's resolution is what its commit changed", and `docs/aicd.ko.md` *Owlery가 읽는 세 상태*, the same two | `rewritten`, by `## Rule changes` |
| `docs/aicd.md` *What holds for every workflow* "**One commit.**", and `docs/aicd.ko.md` *모든 워크플로에 성립하는 것* "**커밋 하나.**" | `rewritten`, by `## Rule changes` |
| `README.md` "Failed" of the inspection's table, and `README.ko.md` "실패" | `rewritten` |
| `README.md` "When a repository is connected", and `README.ko.md` "저장소를 연결하면" | `rewritten` where it names the merge that keeps an inspection |
| `pr-check/README.md` "With `--post`" | `rewritten` |
| `pr-check/skills/code-review/scripts/chain_check.py`, the head's "the base whose resolution git made keeps it" and the comment of the inspection's reading | `rewritten` |
| `pr-check/skills/code-review/scripts/chain_check.py`, the printed sentences "forked from it, and HEAD does not hold the base's content there" | `stands`: true of the added path, where the base's content changed and the head does not hold it |
| `apps/desktop/src/daemon/inspection-state.ts` "The base's" and its sentence | `stands`: the same |
| `apps/desktop/src/daemon/commit-reads.ts` "path whose content on the base moved" | `rewritten` |
| `apps/desktop/src/daemon/inspection-state.ts` "resolution git made or where the base stopped naming", `apps/desktop/src/daemon/chain/step.ts`, the comments on the gate's step and on the closing records | `stands`: they say what the gate owes, or point at the reading; the one on the closing records is `rewritten` where it lists what lapses |
| `apps/desktop/role-bundle/agents/inspector.md` "base whose resolution git made, which owes no new run", and `apps/desktop/role-bundle/docs/forms/the-inspection.md` "**A ready pull request passes only where" | `rewritten`: each names the added case |
| `docs/architecture.md` and `docs/product.md` in both editions, the lines the search prints there | `stands`: they speak of a crafter's prompt, of a merge the daemon makes and of the inbox's reads. The sentence of `docs/architecture.md` on when the inspection is read again is the one that changed, by its item of `## Rule changes` |

## Removes

- nothing
  why: the work changes what readings compare with and adds one, and takes no unit, rule or case out of the tree.

## What the daemon could do beyond the issue

- **Show the branch's own changes alone in the tabs "Changes" and "Files".** With two shared commits they list the base's or another branch's files as this branch's. It costs a decision, since they would then differ from GitHub's own page, and a change in one file with its cases. Not taken: #1938 does not name them.
- **Ask GitHub to run the check again once the base gained a commit that lapses an open pull request's inspection.** The status on GitHub then stops saying "cleared" at once. It costs a call for each such pull request and a permission the app's use of `gh` may not hold. Not taken: the daemon already refuses the merge.
- **Read the shared state once for a stage and hand it to each reader of it.** #1653 named it for the shared commit. It costs a field of the standing. Not taken unless a case that counts git's processes asks for it.

Framed 2026-12-24 by framer, before the build.
