# Review round 3: 1795962754-a-crafter-writes-no-git-file

```iadd
target: 2f502d51, fixes 7adae231..2f502d51
```

A verifying round over the fixes after round 2's record (`7adae231`): the framer's fold `63060fb4`, the fix pass's `301ff8ab`, and the close at `2f502d51`. It is the run's last round, by the last row of `frame/plan.md` *Judgments of the run*. It ran in a `git clone --no-local` of the branch worktree checked out at `2f502d51`. The range holds no merge, and `1f591805`, the merge base with the release branch, is an ancestor of the target (executed, `git merge-base --is-ancestor`). The code in the range is one comment line, `apps/desktop/src/daemon/role-grants.ts:181`; `git diff 7adae231..2f502d51` changes no other line of `apps/desktop` (executed). It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md` whole at the target.

The release branch moved to `cfaf1490` with #453 (work item `1795946049-the-orchestrator-judges-every-route`), which this branch does not hold. The round held the work item against the branch as it stands. #453 changes none of the files this branch changes: `git diff --name-only 1f591805 origin/release/v0.3.0` and `git diff --name-only 1f591805 2f502d51` share no path (executed). #453's diff of `daemon.ts` has no hunk at `writableOf` or `commandsOf`, which this frame cites, and its frame cites neither *Agent adapters* nor `role-grants.ts` (executed, `git grep -n -F` at `origin/release/v0.3.0`).

Carried from rounds 1 and 2 and not established again: the `from:` sentences of `## Rule changes` at `docs/architecture.md:95` and `docs/architecture.ko.md:95`, since no commit of the range touches `docs/`. Also carried: the readings of the other work items' rule changes on *Agent adapters*, `daemon.ts#writableOf`, probes P1 to P3 of `frame/design.md` *Grounding*, Q1's answer (a), and round 2's fold scan, since the fold at `role-grants.ts:183` is unchanged in the range (executed, the diff above). Round 2's tracking probe was written again for the dotless-i names, because the range's new sentences state its results.

Read and not a finding: the sentence of `role-grants.ts:181` that HFS+ reads a `.git` with a zero-width non-joiner in it as `.git` stood at `1f591805`, before this work. It gives the reason for dropping the default-ignorable code points and states no measurement of the case fold. The case of *Scope* item 3 writes no dotless-i name, as `frame/design.md:38` says (executed: `git grep -n -i` for `u0131` and for the character U+0131 itself, over `apps/desktop/test` and `apps/desktop/src`, prints only `record-blocks.test.ts:82`, which tests another fold).

## Findings

### 1. The rule change's `to:` says git tracks no `.git` path right after it defines the refused part by the fold, which also refuses a dotless-i name that git tracks and does not read as `.git`

```iadd
severity: should
location: `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:71`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:76`
evidence: executed `sh <scratch>/probe/test_tmp_git_names.sh` (`git update-index --add --cacheinfo` exits 0 for `.g` U+0131 `t/config` and `.g` U+0131 `tattributes`; with `.g` U+0131 `tattributes` holding `* diff=probe`, `git check-attr diff a.txt` prints `unspecified`), `node --experimental-strip-types <scratch>/probe/test_tmp_verdict.mts` (the tip refuses `.g` U+0131 `t/config` to the crafter under `outside-worktree`), `git grep -n -F 'tracks no such path'`, `git grep -n -F '추적하지 않습니다'`, `git grep -n -F 'git tracks none'`; read `frame/design.md:30`, `frame/design.md:71`, `frame/design.md:76`, `role-grants.ts:180`, `role-grants.ts:181`
reopens: round-2#1
```

Why it matters: round 2's finding 1 is closed `fixed 301ff8ab`, and its close holds for the five lines it named. `role-grants.ts:181`, `changelog.md:7`, `frame/design.md:28`, `frame/design.md:38` and `frame/plan.md:13` now state what the fold does and what was measured. None of them claims that the fold matches a volume or that git tracks none of what it refuses. The class of that finding is wider than its five lines, as round 2 said of its own searches. The last row of `frame/plan.md` *Judgments of the run* states the rule for this fix: "Every statement of the fold ... makes no claim that it matches a volume or that git tracks none of what it refuses." The `to:` lines of `## Rule changes` are statements of the fold, and they still make the second claim.

The framer's fold `63060fb4` rewrote the `to:` at `frame/design.md:71`. It now defines the refused part by the fold: "a part named `.git` or `.gitattributes`, the part read with Unicode's default-ignorable code points dropped and its case folded through upper case and then lower." The next sentence gives the reason and the cost: "Git reads a `.git`, such as the worktree's own `.git` file or a nested `.git` folder, as a repository's own, ..., and git tracks no such path." Read after that definition, "a `.git`" is a part the fold reads as `.git`, and that set holds `.g` U+0131 `t`. Git does not read that name as a repository's own, and git tracks it (executed, the probe above). So the sentence has two readings, and one of them is false. The Korean `to:` at `frame/design.md:76` says the same: "git은 그런 경로를 추적하지 않습니다". The settle writes these sentences into `docs/architecture.md` *Agent adapters* and `docs/architecture.ko.md` *에이전트 어댑터*, where a later framer reads them to judge what the refusal costs. Neither `to:` names the dotless-i cost, which `frame/design.md:30` and `:38` state. The text before `63060fb4` read "whatever its case", and it held the same claim, so the defect stood at round 2's target and the fix left it in a unit it changed.

The searches printed `frame/design.md:71`, `frame/design.md:76` and `role-grants.ts:180` for the claim, and `git grep -n -F 'git tracks none'` printed only the judgment row `frame/plan.md:57` and round 2's lines, which quote the finding. These searches are a sample under contract rule 12, since a statement in other words escapes them. `role-grants.ts:180` says "git tracks no such path" too. But the next line of the same comment, `role-grants.ts:181`, says the fold refuses a dotless-i name "which that volume keeps apart and git tracks", so that comment has one reading and needs no change. `frame/design.md:30` already scopes the claim, "Git refuses to track a path with a part it reads as `.git` (probe P1)". The snippet below takes that wording into both `to:` lines.

```text
frame/design.md:71, inside the `to:`, the sentence opening "Git reads a `.git`", rewritten as two sentences:
Git reads a `.git`, such as the worktree's own `.git` file or a nested `.git` folder, as a repository's own, whose config runs a command for every git run there, outside the sandbox, and git tracks no path with a part it reads as `.git`. The fold also refuses a few names that git reads as neither `.git` nor `.gitattributes` and tracks, such as one with a dotless i (U+0131) in place of an `i`, and a crafter refused one names the step in its report.

frame/design.md:76, inside the `to:`, the sentence opening "git은 워크트리 자신의", rewritten as two sentences:
git은 워크트리 자신의 `.git` 파일이나 안에 든 `.git` 폴더 같은 `.git`을 저장소의 것으로 읽고, 그 설정은 그 자리에서 도는 모든 git 명령에 샌드박스 밖에서 명령을 하나씩 돌리며, git은 자신이 `.git`으로 읽는 부분이 든 경로를 추적하지 않습니다. 이렇게 읽으면 `i` 자리에 점 없는 i(U+0131)가 든 이름처럼, git이 `.git`으로도 `.gitattributes`로도 읽지 않고 추적하는 이름도 몇 가지 거절되며, 그런 이름을 거절당한 crafter는 그 단계를 보고에 적습니다.
```

```iadd
verdict: fixed 936deebb
location: `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/plan.md:22`
answer: The framer's fold `936deebb` applies the paste-ready text to both `to:` lines, with one change: it drops "a few" and "몇 가지", so neither line states a count, as the last rows of `frame/plan.md` *Judgments of the run* ask. At HEAD, `frame/design.md:71` reads "git tracks no path with a part it reads as `.git`". It then says the fold also refuses names that git reads as neither `.git` nor `.gitattributes` and tracks, such as one with a dotless i (U+0131) in place of an `i`, and that a crafter refused one names the step in its report. `frame/design.md:76` says the same in Korean: "git은 자신이 `.git`으로 읽는 부분이 든 경로를 추적하지 않습니다", followed by the dotless-i sentence. Each line now has one reading, which agrees with `frame/design.md:30` and with *Scope* item 1 at `:38` (read). The fold also changed `frame/plan.md:22`, row 4 of *Alternatives considered*, which this block's `location:` names. Its "every `.git` path" now reads "a path with a part it reads as `.git` (probe P1)", and a new sentence points to *Scope* item 1 for the names the fold also refuses that git tracks (read). The evidence's searches were run again at `936deebb` (executed). `git grep -n -F 'tracks no such path'` prints `role-grants.ts:180` and this round's own lines. The round judged `role-grants.ts:180` as having one reading, because line 181 of the same comment names the dotless-i names git tracks, so it stands. `git grep -n -F '추적하지 않습니다'` prints `frame/design.md:76`, now in its scoped form, and this round's lines. `git grep -n -F 'git tracks none'` prints the judgment row `frame/plan.md:57` and the round records, which quote the finding. This pass wrote no line of the fix, ran no test and committed nothing.
```

## Confirmations

What matched: the fix pass's claim that the refusal sentence the code builds keeps "whatever its case" and claims no volume and no tracking holds. `role-grants.ts:198` is unchanged in the range, and *Scope* item 1 at `frame/design.md:38` quotes it word for word (read). For `.g` U+0131 `t/config` the crafter is told "Owlery lets the crafter write no part named .git or .gitattributes in the work item's worktree, whatever its case: ... .g" U+0131 "t/config holds one." (executed, `test_tmp_verdict.mts`). The sentence names no volume and says nothing of tracking. The upper case of U+0131 is `I`, so the name is one of `.git`'s cases as the fold reads it.

What matched: the comment at `role-grants.ts:181` states what the fold does and what was measured, and each measured fact holds. The tip refuses `sub/.GIT/config`, `.gitattribute` U+017F, `.g` U+0131 `t/config` and `.g` U+0131 `tattributes` to the crafter under `outside-worktree`, and allows `.gitignore` and `.github/workflows/check.yml` (executed, `test_tmp_verdict.mts`). Git tracks both dotless-i names and reads no attribute from `.g` U+0131 `tattributes` (executed, `test_tmp_git_names.sh`). The citations "(round 1 of #460, finding 1)" in a comment follow the repository's use, for example `role-bundle.test.ts:509` (executed, `git grep -n -E 'round [0-9]+ of #[0-9]+'`).

What matched: `changelog.md:7` says the fold goes through upper case and then lower case, so a long s reads as `s`, as APFS reads it. It says the fold reads a dotless i as `i`, which APFS keeps apart, and makes no claim about tracking. Its opening sentence is unchanged, so `pr.md` still renders it (read).

What matched: `frame/plan.md:13`'s new claim holds. Git 2.54.0 (Apple Git-157) exits 128 for `git update-index --add --cacheinfo` of `.git./x`, `.git /x`, `git~1/x` and `sub/GIT~1/x` (executed, `test_tmp_git_names.sh`). `frame/design.md:28`, `frame/design.md:30` and `frame/design.md:38` state the fold and what was measured, and their coordinates (`trail/rounds/round-1.md` finding 1, `trail/rounds/round-2.md` finding 1, round 2's probes) say what the sentences say (read).

What matched: `pr.md`'s four quotes still render the bold sentences of *Scope* items 1, 2 and 4 and the first row of `frame/plan.md` *Judgments of the run*, none of which the range changed. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. `gaps.md` is unchanged in the range, so no row left it (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| `node scripts/test-in-electron.mjs test/daemon.test.ts` (layer `pty`), `pnpm run role:refusal:crafter` and its siblings (layer `app`), the built-app files, the typecheck and the lint: `unverified` by this round, whose code range is one comment line. The `unverified` label of `gaps.md` *Not verified* is honest. The fix pass's run of `daemon.test.ts -t "permission requests"`, 11 passed, is its executed claim, and this round did not repeat it | `gaps.md` *Not verified*; the close of round 2's finding 1 | the orchestrator, at the broad gate |
| What an HFS+ volume, or a name with two or more code points in place of one letter, reads as `.git` or `.gitattributes`, carried from round 2. `frame/design.md:38` now says both were not measured | `apps/desktop/src/daemon/role-grants.ts:183` | the orchestrator, should a port or an issue want it |
| Items 3 and 4 of `frame/design.md` *What the daemon could do beyond the issue* still name no issue, and line 91 says the orchestrator files one for each, carried from round 2 | `frame/design.md:91`, `frame/design.md:95`, `frame/design.md:96` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `sh <scratch>/probe/test_tmp_git_names.sh` | `git update-index --add --cacheinfo` exited 0 for `.g` U+0131 `t/config`, `.g` U+0131 `tattributes` and `.gitignore`, and 128 for `.git./x`, `.git /x`, `git~1/x`, `sub/GIT~1/x` and `sub/.git/config`. With `.g` U+0131 `tattributes` holding `* diff=probe`, `git check-attr diff a.txt` printed `a.txt: diff: unspecified`. Git 2.54.0 (Apple Git-157). |
| `node --experimental-strip-types <scratch>/probe/test_tmp_verdict.mts` (it imports the clone's `role-grants.ts` at `2f502d51`) | For the crafter, `.git`, `sub/.GIT/config`, `.gitattribute` U+017F, `.g` U+0131 `t/config` and `.g` U+0131 `tattributes` were refused under `outside-worktree`, and `.gitignore` and `.github/workflows/check.yml` were allowed. The reason for `.g` U+0131 `t/config` is the sentence of `role-grants.ts:198` with that path. |
