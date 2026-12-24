# Review round 1: 1798111412-a-shared-history-is-read-as-the-branchs-own

```aicd
target: 345cc68108691a015b1f9231e763e0225c176fdd against origin/release/next
```

## Findings

### 1. The check tells a person on the pull request that a commit landed, where only the base moved

```aicd
severity: should
kind: unforeseen defect
location: `pr-check/skills/code-review/scripts/chain_check.py:3410`, `pr-check/skills/code-review/scripts/chain_check.py:3411`, `README.md:78`, `README.ko.md:78`
evidence: executed `git grep -n -F 'a commit landed after' -- . ':!agentory/threads'` and `git grep -n -F 'Inspection lapsed:' -- apps/desktop/src`; read `pr-check/skills/code-review/scripts/chain_check.py:3410`, `apps/desktop/src/daemon/pull-request-checks.ts:35`
```

Why it matters: `judged_outcome` gives every lapse the title "Inspection lapsed: a commit landed after" and the inspected commit. Before this work that was true, since each lapse needed a commit on the branch. The new lapse needs none. A person who opens the pull request then reads the title, looks for a commit after the inspected one and finds only the records' own. The title is the description of the commit status, so it is the one sentence GitHub shows without opening the run. The build fixed the same false sentence in the Changes tab and left this one, and its phase record leaves the choice to the round.

The smallest true wording keeps the opening and widens the cause, so one title is true of each lapse: a commit of the branch, a merge, a head that no longer holds the inspected commit, and the base alone. No code of the app compares the title of a lapsed inspection. `pull-request-checks.ts#NEUTRAL_TITLES` compares the neutral ones alone, and a failed check's title is shown as GitHub gives it, so an app older or newer than the check reads either title.

The first command printed the two constants, the two README rows and the cases that quote the title: `check-output.test.ts`, `daemon-pull-request.test.ts`, `inspection-apart.test.ts` and `pr-check-post.test.ts`. The cases that read what the check prints, in `pr-check-post.test.ts`, change with the constants. The others use the title as a sample and may follow. The search is of the title's words, so a statement of it in other words escapes it. The changelog names the Changes tab's sentence and owes this one too.

```python
LAPSED_TITLE = "Inspection lapsed: the branch or its base changed after {commits}"
OWL_CHAIN_LAPSED_TITLE = "Inspection of the Owl Chain lapsed: the branch or its base changed after {commits}"
```

```aicd
verdict: fixed b08987d4a
answer: Both titles, the two README rows and each case that quotes the title take the record's words, and the changelog names the new title. The case of `pr-check-post.test.ts` was seen red against the old constants. `git grep -n -F 'a commit landed after' -- . ':!agentory/threads'` prints none after the fix, and `git grep -n -F 'Inspection lapsed:' -- apps/desktop/src` prints none.
location: `apps/desktop/test/pr-check-post.test.ts:162`, `apps/desktop/test/check-output.test.ts:72`, `apps/desktop/test/daemon-pull-request.test.ts:648`, `apps/desktop/test/inspection-apart.test.ts:26`, `agentory/threads/1798111412-a-shared-history-is-read-as-the-branchs-own/changelog.md:10`
```

### 2. The policy's own definition of a lapsed inspection leaves the new lapse out, and the architecture still says the daemon reads the answer only when the head moves

```aicd
severity: must
kind: unforeseen defect
location: `docs/aicd.md:153`, `docs/aicd.ko.md:153`, `docs/architecture.md:419`, `docs/architecture.ko.md:419`, `docs/design.md:485`, `docs/design.ko.md:485`, `docs/design.md:495`, `docs/design.ko.md:495`, `docs/design.md:546`, `docs/design.ko.md:546`
evidence: executed `git grep -n -E 'later commit lapsed|commit after the inspection lapsed|it reads them again when|after it changed more than the closing records' -- docs`; read `docs/aicd.md:152`, `docs/aicd.md:156`, `apps/desktop/src/daemon/daemon-reads.ts:347`
```

Why it matters: the row *cleared* now rules out a head that took back work the base gained, and the paragraph below the table says the inspection lapses there. The row *lapsed* lists its causes as a commit of the branch, a merge, a head without the cleared commit, and in the daemon alone a step owed. Where the base alone moved, none of the first three holds. So by the table the check's answer is neither cleared nor lapsed, while the paragraph says it lapsed. The build changed one row and not the other, in both editions.

`docs/architecture.md` says the daemon "reads them again when a branch's head moves and when it starts". `daemon-reads.ts` now reads the inspection a third time, where the head stayed and the count of commits ahead of the base changed. A person who follows the old sentence would take that read out as a stray one, and the lapse would then wait for the next commit.

Three rows of `docs/design.md` draw the parted mark "where a commit after the inspection lapsed it" or "where a later commit lapsed the inspection". The window draws it for this lapse too, as the bar's row, which the build did rewrite, now allows for.

The search is of these sentences' words and is a sample. It leaves out sentences on the commit that lapsed an inspection "where one did", which stay true. Each edit of `docs/aicd.md` and its Korean edition is also an item of `## Rule changes` in `frame/design.md`, which the orchestrator adds.

```text
docs/aicd.md:153, after "or is one whose resolution cannot be read,":
  the base gained work after the inspection that the head took back, as the paragraph below says,

docs/aicd.ko.md:153, after "해결을 읽을 수 없는 머지이거나,":
  아래 문단이 말하는 대로 검수 뒤에 베이스가 얻은 일을 head가 되돌려 둔 경로가 있거나,

docs/architecture.md:419, in place of "it reads them again when a branch's head moves and when it starts, so a restart changes none.":
  it reads them again when a branch's head moves, when its base gains a commit the branch already held, and when it starts, so a restart changes none.

docs/architecture.ko.md:419, in place of "브랜치의 head가 움직일 때와 데몬이 시작할 때 다시 읽으므로,":
  브랜치의 head가 움직일 때, 브랜치가 이미 가진 커밋을 베이스가 얻었을 때, 데몬이 시작할 때 다시 읽으므로,

docs/design.md:485, "Lapsed, where a commit after the inspection lapsed it:" becomes
  Lapsed, where the inspection lapsed:
docs/design.md:495, "Where a later commit lapsed the inspection, the place" becomes
  Where the inspection lapsed, the place
docs/design.md:546, "draws the mark parted where a commit after the inspection lapsed it," becomes
  draws the mark parted where it lapsed,
docs/design.ko.md:485 and :546, "검수 뒤에 들어온 커밋이 검수의 효력을 잃게 했으면", and :495, "뒤에 들어온 커밋이 검수의 효력을 잃게 했으면", each become
  검수가 효력을 잃었으면
```

```aicd
verdict: fixed b08987d4a
answer: The rows and sentences of `docs/aicd.md`, `docs/architecture.md` and `docs/design.md` and their Korean editions hold the record's texts, read against `base-gained.ts` and `daemon-reads.ts` first. The four edits of `docs/aicd.md` and `docs/architecture.md` in both editions are items of `## Rule changes`, each `from:` found once at the base and each `to:` once at HEAD. Two more statements of the facts were fixed: the head comment of `inspection-state.ts`, which named two moments of the read, and, in 5803d6317, the README row on a hotfix branch, which named a later commit alone as what lapses. The finding's command still prints three places of `docs`: line 153 of `docs/aicd.md`, whose first cause stands beside the added one, line 419 of `docs/architecture.md`, which now names the third moment, and line 592 of `docs/design.md`, which describes the screenshot scene, where a commit does lapse the inspection.
location: `apps/desktop/src/daemon/inspection-state.ts:23`, `README.md:85`, `README.ko.md:85`, `agentory/threads/1798111412-a-shared-history-is-read-as-the-branchs-own/frame/design.md`
```

### 3. The texts say the check fails once the base gains the work, and the green status on GitHub stays

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/docs/forms/the-inspection.md:46`, `README.md:71`, `README.ko.md:71`
evidence: executed `git grep -n -F 'check fails until that run clears'`; read `.github/workflows/owlery-inspection.yml:13`, `docs/architecture.md:601`, `README.md:71`
```

Why it matters: the form says that such work "owes a new run before the branch merges the base as after, and the check fails until that run clears". The workflow starts from the events of a pull request, and `docs/architecture.md` says that "GitHub runs no check again when a base moves". So once the other branch merges, the pull request keeps the passed status `inspection` it had. It keeps it until someone pushes, edits the body or changes the draft state.

That is the moment the danger of #1948 stands: the merge would take the other work out of the base. A person who merges on GitHub reads "Cleared", and `README.md` tells them the inspection lapses there "since the pull request now removes work the base holds". It does not say that GitHub still shows the old answer. Owlery's own merge is safe, since the daemon reads the lapse. `frame/design.md` *Out* knows the gap and keeps it, and no text a person reads says it. The search is of the form's words. The README sentences were found by reading.

```text
apps/desktop/role-bundle/docs/forms/the-inspection.md:46, in place of "owes a new run before the branch merges the base as after, and the check fails until that run clears.":
  owes a new run before the branch merges the base as after. The app reads the lapse once the clone has fetched the base. GitHub runs no check again when a base moves, so a status the check posted before stands until the pull request's next event, and from then on the check fails until that run clears.

README.md:71, after "since the pull request now removes work the base holds.":
  GitHub runs no check again when a base moves, so the status it shows is the earlier one until the pull request's next event, such as a push or an edit of its body. The app reads the lapse once it has fetched the base, and does not merge.

README.ko.md:71, after "이제 PR이 베이스가 가진 일을 지우므로 검수가 효력을 잃습니다.":
  GitHub는 베이스가 움직여도 검사를 다시 돌리지 않으므로, 푸시나 본문 수정 같은 PR의 다음 이벤트까지는 전의 상태를 그대로 보입니다. 앱은 베이스를 가져온 뒤 효력을 잃은 것으로 읽고 머지하지 않습니다.
```

```aicd
verdict: fixed b08987d4a
answer: The form and both README files take the record's texts, read against the events `owlery-inspection.yml` starts from, and the changelog says it too. The case that pins the form's sentence was seen red against the old form. `git grep -n -F 'check fails until that run clears'` still prints the form and that case, whose sentence now says that the earlier status stands until the pull request's next event, and this record.
location: `apps/desktop/test/role-bundle-review.test.ts:390`, `agentory/threads/1798111412-a-shared-history-is-read-as-the-branchs-own/changelog.md:10`
```

### 4. An inspection stands where the branch removed the other work's lines and wrote a line of its own beside them, and the policy says it lapses

```aicd
severity: should
kind: unforeseen defect
location: `docs/aicd.md:156`, `docs/aicd.ko.md:156`, `apps/desktop/src/daemon/base-gained.ts:76`, `pr-check/lib/base_gained.py:148`
evidence: executed `python3 -B test_tmp_build.py 150`, the histories "other's added block taken out beside the branch's own added line" and "one of two adjacent lines taken back, the other refined"
```

Why it matters: the policy says the inspection lapses "at each path where the head does not hold that change", with one exception, "a place where the branch wrote the same lines anew". Both readers do less. In the first history the other work added three lines, `guard 1` to `guard 3`. The branch removed the three and wrote one line of its own at that place, and was cleared. Its inspected diff showed one added line and no removed one. The base then took the other work by a merge commit. The pull request now removes the three lines, and both readers let the inspection stand. In the second history the other work changed two neighbouring lines, and the branch restored one and refined the other. The restored one is not named.

The cause is H2's `git merge-file --ours`. It answers with the head's side for the whole region in conflict, and a removal beside the branch's own line falls in that region. `frame/grounding.md` accepts the miss, because the inspector saw that the place changed. The inspector did see a change there, and did not see that it removed anything. That is the case #1948 opens with, at a narrower place.

The rule that tells a refined line from a removed one beside a new one would have to guess. A stricter rule lapses a stacked branch that refined the other work's lines, which S10 keeps and #1907 fixed. So this round proposes no change of the rule. It asks that the policy and its Korean edition say what the rule does, so that a person who reads "each path" is not told more. The two `to:` texts of `## Rule changes` in `frame/design.md` quote these sentences and change with them.

```text
docs/aicd.md:156, in place of "A place where the branch wrote the same lines anew is no such path.":
  A place where the branch wrote lines of its own over that change or right beside it is read as the branch's own change, and lapses nothing, also where the branch took lines of that work out there.

docs/aicd.ko.md:156, in place of "브랜치가 같은 줄을 고쳐 쓴 곳은 그런 경로로 치지 않습니다.":
  브랜치가 그 변경 위나 바로 옆에 자기 줄을 쓴 곳은 브랜치 자신의 변경으로 읽으므로, 그곳에서 그 일의 줄을 지웠더라도 검수는 효력을 잃지 않습니다.
```

```aicd
verdict: fixed b08987d4a
answer: The policy in both editions, the two `to:` texts, `pr-check/README.md`, the comments of both readers and the changelog say what the rule does, and the rule is unchanged. The case of S10 now also holds a file in which the branch took three lines of the other work out and wrote one of its own there: both readers let the inspection stand. It was seen red on a mutant of `base-gained.ts` that reads that removal, naming `beside.txt`, and the case was red on `--ours` replaced by `--union` in each reader.
location: `pr-check/README.md:5`, `apps/desktop/test/pr-check-base-gained.test.ts:142`, `agentory/threads/1798111412-a-shared-history-is-read-as-the-branchs-own/frame/design.md`, `agentory/threads/1798111412-a-shared-history-is-read-as-the-branchs-own/changelog.md:10`
```

### 5. With two shared commits a crafter is not told of the heavy runs its merge of the base owes

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/build-stages.ts:94`, `apps/desktop/test/chain-command-shared-commits.test.ts:209`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_lapse.test.ts`, the case that reads `runsSince` over the two histories; read `apps/desktop/src/daemon/build-stages.ts:66`, `docs/architecture.md:529`
```

Why it matters: a crafter's prompt names each heavy command whose input changed since the newest building stage. Where no stage is recorded, as on a branch built in a pane, `docs/architecture.md` says the branch "reads every path since its base", and that a merge of the base owes a run like any other commit. The same branch was read twice, holding its own `own.txt`, the other work's `x.txt` and a merge of the base that brought `base-heavy-input.txt`. While the base had not taken the other work, `runsSince` gave a start from which all three paths are read. Once the base took it, the start gave `own.txt` alone. Nothing on the branch had changed.

So a heavy run that the merge of the base owed is silently not named, because another work item merged. The branch with one shared commit is still told of it, and its comment says that is why the start is the first parent. A run too many costs minutes. A run too few leaves the merged tree untried by that command, and the broad gate does not make up for each: the screenshot run is a command of its own.

S4 of `frame/design.md` asks the start to leave out both shared commits "and what they hold". That is right for the phase's commits and for the memo, which ask whose work it is. It is not right for the heavy runs, which ask what this tree has not been run with. The build followed S4 and named the difference for the round.

Taking the line out gives with two shared commits the start that one gives, which is also the start before this work. The comment above `runsSince` then loses its sentence "Where the two share more than one commit", the case at the second location expects the first parent of the oldest commit, and S4 of the frame loses "and the heavy runs". The orchestrator rewrites S4.

```diff
-  if (fork.merged) return { commit: fork.commit, stage: null };
```

```aicd
verdict: fixed 9c7694b04
answer: The line is out, so the start is the first parent of the oldest commit with two shared commits as with one. The field `merged` of `commit-reads.ts#branchedAt`, which that line alone read, is out with its comment. The case expects that parent and `base.txt` and `minutes.txt` among the paths, in both orders of the two commits; it was seen red against the old code, and red with the parent replaced by the shared state. The removed line decided one kind of input, a branch with more than one shared commit and no recorded stage, and that is what the fix changes. A recorded stage is still read first, and the start of a first phase still leaves out both shared commits, which the same case holds. The sentence of a phase record that names the start with two shared commits as the shared state states its own commit and stays.
location: `apps/desktop/src/daemon/commit-reads.ts:120`
```

### 6. No case holds the reading of the recorded base where the head has no run of the broad gate

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-state.ts:178`, `apps/desktop/test/inspection-state.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/inspection-state.test.ts test/chain-command-base-gained.test.ts test/daemon-shared-commit.test.ts test/chain-command-inspection-reads.test.ts` with the argument `readBaseWord(standing.verdicts.at(-1)?.base ?? "").commit` replaced by `null`: 44 passed
```

Why it matters: `standing.sinceCleared` is null where the head holds no run of the broad gate and the base names no check that runs it, as after the base takes `Test runner` out. `inspectionAt` then reads the lapse itself, with the recorded base this work hands it. With that argument broken, no case of the four files on both sides of the call failed. The person would then read that the broad gate is owed, and not that the pull request removes the base's work at a path. The state is `lapsed` either way, so the loss is of the sentence.

```text
In `apps/desktop/test/inspection-state.test.ts`, one case: a branch that merged another branch's commit and took its file back, cleared by a verdict whose target names `main@<main's commit>`, with no `trail/gate.md` at the head and no `Test runner` on the base. `main` then merges the other branch. `workItemInspection` answers `lapsed`, and its `why` names the file and the base. It fails with the argument above replaced by `null`.
```

```aicd
verdict: fixed b08987d4a
answer: One case of `inspection-state.test.ts` holds it: with no run of the broad gate at the head and no check named by the base, the sentence names the gate before `main` merges the other branch, and the file and the base after. With the argument replaced by `null` it failed, giving the gate's sentence in place of the file's.
```

## Confirmations

What matched: the change does what #1938 asks. Its four readers take the shared state, round 1's diff and the first inspection's through `commit-reads.ts#sinceFork`, the checks' values and the first phase's start through `#branchedAt`, and the check's paths through `chain_check.py:2967`. `chain-command-shared-commits.test.ts` and `pr-check-shared-commits.test.ts` hold them in both orders of the two commits. The heavy runs' start, which is none of the four, is finding 5.

What matched: the change does what #1948 asks. The history of its body lapses in both readers, before the merge of the base and after, and finding 4 names what stays outside.

What matched: a base that gains ordinary work lapses nothing. The probe's histories of unrelated work, of a file both sides edit, of a conflict resolved before the inspection, of one change held by two commits, of a squash merge of the branch this one shares commits with, kept or taken back, and of a base that gains and reverts work the branch keeps all stand in both readers. The rule reads nothing unless the base gains a commit the cleared one already held, by a merge commit or a fast-forward, and a repository that squashes its pull requests gives it none. Two rare histories cost one inspection that removes nothing: the base takes the other work and reverts it itself before the branch merges the base, and two shared commits conflicted at a path that the later gain did not touch. The first ends once the branch merges the base. The frame names the first and S14 decides the second.

What matched: the daemon and the check give one answer. Over 280 built histories, 260 of them random and 23 of those random ones with work the base gained and the head had taken back, both readers named the same first path or none, and `takenFromGained` and `base_gained.py#read` gave the same list. The known differences are of what each is asked: a chain whose base is a commit, which `frame/design.md` *Out* names, and a repository whose workflow pins an older check, which *Operational impact* names.

What matched: the daemon's new read costs little and misses little. It runs only for a work item that holds an inspection and whose count of commits ahead changed. A base that gains ordinary commits or a squash merge changes no such count, so a moved base reads no inspection again, whatever the number of work items. Any gain by which this rule can lapse an inspection takes at least one commit off that count while the head stays. Only a base rewritten to lose as many commits as it gains keeps it, and the next move of the head reads that one.

What matched: a conflict at a file of the inspector's module refuses the gate, and the refusal ends. The branch holds a party's resolution of that file there, so the refusal is on the careful side, and a merge of the base leaves one shared commit and no conflict.

What matched: the build's own reading in `standing.ts:327`. A branch that holds only another work item's commit and a merge of the base holds no build, which is what the judgment of the route is asked about.

What matched: `docs/design.md` and its Korean edition quote a sentence of the window that the build made true, and changed with it in the same commit. They state no rule, so the missing item in `## Rule changes` hides no change of policy. Finding 2 adds edits that are such items.

What matched: the tests protect the change at the seams the build broke, and at the order's reading of the recorded base, which this round broke in `standing.ts:385`. Finding 6 is the seam they leave.

What matched: the pair `case-candidates.mjs` prints, "reads from the one commit `git merge-base` prints where git makes no merge" in `chain-command-shared-commits.test.ts:235` and in `pr-check-shared-commits.test.ts:510`, stands. The first holds the daemon's fallback in TypeScript and the second the check's in Python, and neither runs the other's code.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` holds what Owlery hands each stage's session, and the new words stand in modules of their own, so the file gained their placing and the account of it.

One subject: `apps/desktop/src/daemon/commit-reads.ts` holds the reads of commits and paths a chain makes in a worktree. The rule of the new lapse stands in `base-gained.ts`, and what the file gained is where two names went apart and the call.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the run of a work item's chain, and gained one line of a comment.

## Nits

| What differs | Location |
|---|---|
| R3 says the lines its search prints of `docs/architecture.md` stand, since they speak of a crafter's prompt, a merge and the inbox's reads. Line 419 speaks of when the daemon reads an inspection again, and finding 2 changes it | `agentory/threads/1798111412-a-shared-history-is-read-as-the-branchs-own/frame/design.md` *R3 at which path a commit of the base lapses an inspection* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite's other files, the lint and the typecheck of the whole repository | `gaps.md`, rows 1, 3 and 4 | the broad run |
| One real inspection through a pane, whose verdict holds the new target line | `gaps.md`, row 2 | the orchestrator, before the preflight |
| How the Changes tab draws the new sentence | `gaps.md`, row 5 | the orchestrator, before the preflight |

## Probes

`<clone>` is a clone of the branch at the target in this round's scratch folder, and `<scratch>` is that folder.

| Command | Result |
|---|---|
| `python3 -B test_tmp_build.py 150` in `<scratch>`: 20 named histories and 150 random ones over real repositories, each read by `chain_check.py#since_cleared` and `base_gained.py#read` | exit 0, no reading ended in an exception. The named ones answer as *Confirmations* and finding 4 say. 5 of the random ones gave a path of the new rule and 40 one of the older rule |
| `python3 -B test_tmp_build2.py 110` in `<scratch>`: random histories in which the branch always takes work back and the base always takes the other branch by a merge commit | exit 0, no exception, 18 gave a path of the new rule and 6 one of the older |
| `node scripts/test-in-electron.mjs test/test_tmp_lapse.test.ts` in `<clone>/apps/desktop`, once for each set: `pathsSinceCleared` and `takenFromGained` beside the check's answers, and `runsSince` with one shared commit and with two | exit 0 both times: 170 and 110 histories read and none answered differently. `runsSince` gave `base-heavy-input.txt`, `own.txt` and `x.txt` with one shared commit, and `own.txt` with two |
| `standing.ts:385` with the recorded base replaced by `null`, then `node scripts/test-in-electron.mjs test/chain-command-base-gained.test.ts test/pr-check-base-gained.test.ts test/daemon-shared-commit.test.ts` | 17 of 22 cases failed, among them "reads its inspection as lapsed at that path once its base gains the work" and each "names `<path>` in both readers" |
| `inspection-state.ts:178` with the recorded base replaced by `null`, then the four files of finding 6 | 44 passed, none failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three files: `chain/prompts.ts` 831 lines, `commit-reads.ts` 804, `daemon-chain-run.ts` 959 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | one line, the pair judged above |
| `node scripts/documents-check.mjs` | exit 0 |
