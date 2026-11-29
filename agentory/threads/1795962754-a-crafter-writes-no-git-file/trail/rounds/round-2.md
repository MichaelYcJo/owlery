# Review round 2: 1795962754-a-crafter-writes-no-git-file

```iadd
target: 9f98dddf, fixes 03b2d423..9f98dddf
```

A verifying round over the fixes after round 1's record (`03b2d423`): the framer's fold `28ff038a`, the fix pass's `19f4fbe1` and `7b16b50d`, the closes at `1666b737`, and the orchestrator's `9f98dddf`, which narrows *Scope* item 1's sentence on what the fold refuses. It ran in a `git clone --no-local` of the branch worktree checked out at `9f98dddf`. The range holds no merge, and `1f591805`, the base, is an ancestor of the target (executed, `git merge-base --is-ancestor`). The code this round reviewed is the fix diff of `apps/desktop/src/daemon/role-grants.ts`, `apps/desktop/test/daemon.test.ts` and `apps/desktop/test/role-session.test.ts`. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md` whole at the target, and issues #470 and #469 with `gh issue view <n> --json title,body,comments` (executed).

Carried from round 1 and not established again: the `from:` sentences of `## Rule changes` at `docs/architecture.md:95` and `docs/architecture.ko.md:95`, which no commit of the range touches, and the readings of the other work items' rule changes on *Agent adapters*. This round read the changes of `1795908385-a-role-session-runs-tests-that-need-a-terminal` (its `frame/design.md:100-139`) against the `to:` lines that `28ff038a` widened. They add a scratch folder that a crafter's commands write, and the widened `to:` does not contradict that. Also carried: `daemon.ts#writableOf`, probes P1 to P3 of `frame/design.md` *Grounding*, and Q1's answer (a), which `trail/phases/phase-1.md:7` records. Round 1's row of `## Not judged` on the sandbox and a command's write of a worktree `.gitattributes` now has a home: #470's comment of 2026-11-29T15:16:47Z carries it (executed, `gh issue view 470`).

Read and not a finding: the line numbers in *Scope* items 2 to 4 and scenario 3 of `frame/design.md` (`role-grants.ts:176-191`, line 1386, line 556, line 1390) name the tree the framer read, as *Grounding* dates it. Each also names its target by what it holds, so a reader finds it at the target.

## Findings

### 1. The fix pass's statements of the fold say it folds case as a case-insensitive volume does, and *Scope* item 1 says git tracks none of the extra names, while the fold also merges a dotless i that the volume keeps apart and that git tracks

```iadd
severity: should
location: `apps/desktop/src/daemon/role-grants.ts:181`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/changelog.md:7`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:28`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/design.md:38`, `agentory/threads/1795962754-a-crafter-writes-no-git-file/frame/plan.md:13`
evidence: executed `node <scratch>/probe/test_tmp_fold_scan.mjs` (one code point in place of one letter of `.git` or `.gitattributes`, up to U+1FFFF: the volume finds 17 names and the tip's fold lets none through; the fold also refuses three names that the volume does not find, each with U+0131 in place of an `i`), `sh <scratch>/probe/test_tmp_git_tracks.sh` (`git update-index --add --cacheinfo` exits 0 for `.g` U+0131 `t/config`, `.g` U+0131 `tattributes` and `sub/.g` U+0131 `tattributes`, and 128 for `sub/.git/config` and `.GIT/config`; with `.g` U+0131 `tattributes` holding `* diff=probe`, `git check-attr diff a.txt` prints `unspecified`), `git grep -n -F 'volume that ignores case' -- apps/desktop agentory/threads/1795962754-a-crafter-writes-no-git-file ':!*/trail/rounds/*'`, `git grep -n -F 'git tracks none' -- apps/desktop agentory/threads/1795962754-a-crafter-writes-no-git-file`, `git grep -n -F 'reads as `.git` or `.gitattributes`' -- apps/desktop agentory/threads/1795962754-a-crafter-writes-no-git-file ':!*/trail/rounds/*'`, `git log --all --name-only --format=` searched for U+0131 (no path); read `role-grants.ts:181`, `role-grants.ts:183`, `changelog.md:7`, `frame/design.md:28`, `frame/design.md:38`, `frame/plan.md:13`
regression: round-1#1
```

Why it matters: the fold at `role-grants.ts:183` is `toUpperCase().toLowerCase()`. In JavaScript, the upper case of a dotless i (U+0131) is `I`, so the fold reads `.g` U+0131 `t` as `.git`. The scan shows that this volume keeps that name apart from `.git`, and git tracks it. The tip refuses it to a crafter (executed, `test_tmp_verdict.mts`). The commit `9f98dddf` states this in *Scope* item 1, and that clause is true. The other statements that the fix pass and the frame's fold wrote still say the fold is the volume's own:

- `role-grants.ts:181`, written by `19f4fbe1`: "Then case is folded by upper case and then lower, as a volume that ignores case folds it".
- `changelog.md:7`, written by `19f4fbe1`: "folds case as a volume that ignores case does". The release notes carry this sentence to the person who reads them.
- `frame/design.md:28`, written by `28ff038a`: "case folded as a volume that ignores case folds it (*Scope* item 1)".
- `frame/plan.md:13`, the opening clause, which `28ff038a` left as it stood: "the refused set is the names that git, on this file system, reads as `.git` or `.gitattributes`". The probe shows the refused set holds names that git reads as neither.

*Scope* item 1 at `frame/design.md:38`, as `9f98dddf` wrote it, gives the extra names a false ground: "it loses no work, since git tracks none of them". Git tracks each of the three names the scan found, and `git check-attr` reads no attribute from `.g` U+0131 `tattributes`. The refusal still costs no work that the history shows, since no path on any ref holds U+0131, so the conclusion stands on other grounds. The same sentence says "The fold refuses every name a case-insensitive APFS or HFS+ volume reads as one of these". On APFS, the scan supports this for three kinds of name: one code point in place of one letter, one BMP code point inserted, and one BMP code point in place of two letters. The volume found no inserted or two-letter name, and the fold let none of the 17 through. HFS+ was not measured, and no volume of that kind stands on this machine. A name with two or more code points in place of one letter is outside the scan. So the universal goes beyond the measurement.

Set beside the frame: *Scope* item 1 at `9f98dddf` says the fold refuses the volume's names "and a few more it keeps apart". The fix `19f4fbe1` wrote the comment and the changelog as if the fold were the volume's own. That wording came from round 1's own paste-ready comment, "as a volume that ignores case folds it", which the fix pass rewrote while keeping that clause. The frame's fold `28ff038a` wrote the same clause into the paragraph at line 28. The orchestrator's `9f98dddf` narrowed item 1 alone. The searches above printed `role-grants.ts:181`, `changelog.md:7` and `frame/design.md:28` for the first wording, `frame/design.md:38` for the second and `frame/plan.md:13` for the third, and nothing outside the round records. They are a sample under contract rule 12, since a statement in other words escapes them. The snippet below covers all five lines. The comment at `daemon.test.ts:1332` says only that APFS reads the long s as `s`, which holds, and it needs no change.

```text
apps/desktop/src/daemon/role-grants.ts:181, the third and fourth sentences of the comment, rewritten:
      // ... Then case is folded by upper case and then lower, which folds each letter APFS folds in these names: APFS reads `.GIT` as `.git`, and a long s (U+017F) as `s`, which a lower case alone keeps, since the long s is lower case already. The fold also reads a dotless i (U+0131) as `i`, which APFS keeps apart, so a name git tracks, such as `.g` U+0131 `t`, is refused too, and a crafter refused one names the step in its report. Both grants' tests read the part after this one fold. ...

changelog.md:7, the sentence on the test of a name, rewritten:
The test of a name drops Unicode's default-ignorable code points and folds case through upper case and then lower case, so a long s (U+017F) reads as `s`, as APFS reads it.

frame/design.md:28, the clause rewritten:
... the daemon refuses a part whose name, with default-ignorable code points dropped and case folded by upper case and then lower (*Scope* item 1), is `.git` or `.gitattributes`, and nothing more. ...

frame/design.md:38, the sentence opening "The fold refuses every name", rewritten:
On this Mac's APFS volume, measured at `9f98dddf` for one code point in place of one letter, one inserted and one in place of two, the fold refuses each name the volume reads as one of these. It also refuses the names with a dotless i (U+0131) in place of an `i`, which the volume keeps apart and git tracks; no path on any ref held one at `9f98dddf`, so the refusal costs no work the history shows, and a crafter refused one names the step in its report. HFS+ is not measured.

frame/plan.md:13, the opening clause rewritten:
The failure scenario of the chosen approach, six months on: the refused set is the names that git, on this file system, reads as `.git` or `.gitattributes`, and the names the fold reads as one of them that the volume keeps apart, such as a dotless i (U+0131) in place of an `i`.
```

```iadd
verdict: fixed 301ff8ab
answer: The finding holds for the two lines that are mine: `role-grants.ts:181` and `changelog.md:7` said the fold folds case as a volume that ignores case does. `301ff8ab` rewrites both in my own words, following the rule of the last row of `frame/plan.md` *Judgments of the run*. I did not take the snippet's "which folds each letter APFS folds in these names", which is a universal over the names the scans did not reach. The comment now says what the fold does, upper case and then lower after the default-ignorable code points are dropped, and what was measured: this Mac's APFS volume reads `.GIT` as `.git` and a long s (U+017F) as `s`, which a lower case alone keeps (round 1, finding 1). It also says the fold reads a dotless i (U+0131) as `i`, which that volume keeps apart and git tracks, so such a name is refused and the crafter names the step (round 2, finding 1). The changelog's sentence says the fold goes through upper case and then lower case, so a long s reads as `s`, as APFS reads it, and that a dotless-i name such as `.g` U+0131 `t` is refused too. The frame's lines `frame/design.md:28`, `:38` and `frame/plan.md:13` were folded by the framer at `63060fb4`, and this pass wrote none of them. The refusal sentence the code builds, which ends its first clause with "whatever its case", is unchanged: it claims no volume and no tracking, and *Scope* item 1 quotes it. The evidence's searches were run again at `301ff8ab` (executed). `git grep -n -F 'volume that ignores case'` over the same paths, with the rounds excluded, prints nothing. `git grep -n -F 'git tracks none'` prints the judgment row `frame/plan.md:57` and this round's lines, which quote the finding. `git grep -n -F 'reads as `.git` or `.gitattributes`'`, with the rounds excluded, prints `frame/design.md:38`, the framer's measured sentence "The fold refuses each name those scans found the volume reads as `.git` or `.gitattributes`", which stands. The change is comment-only in the code, so the module was shown to still import by `node scripts/test-in-electron.mjs test/daemon.test.ts -t "permission requests"`, 11 passed, run under the machine lock (executed).
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `gitOwn` at `role-grants.ts:183` drops the default-ignorable code points and folds by `toUpperCase().toLowerCase()`, and both grants' tests read the part through it. The tip's `verdictOn` refuses `.gitattribute` U+017F and `sub/.GITATTRIBUTE` U+017F to the crafter under `outside-worktree`. It still refuses `.gitattributes`, `.git` and `sub/.git/config`, it allows `.gitignore` and `docs/gitattributes.md`, and it refuses the framer's `frame/.gitattribute` U+017F under `outside-frame` (executed, `test_tmp_verdict.mts`, round 1's probe written again). Round 1's scan, written again, finds that the volume reads 17 one-code-point names as `.git` or `.gitattributes`, and the tip's fold lets none of them through (executed, `test_tmp_fold_scan.mjs`). The case of `daemon.test.ts` writes `.gitattribute` U+017F, as an escape, at line 1336 and expects its refusal in the slice at line 1351. Without `.toUpperCase()`, the name's fold keeps U+017F, the write is allowed, and line 1351 is the one that fails (read). The close's runs, the red run with `.toUpperCase()` removed and 176 of 176 at `7b16b50d`, are the fix pass's executed claims, and this round did not repeat them. The close's `location:` names `changelog.md:7`, whose new sentence finding 1 above takes up.

```iadd
confirms: round-1#2
```
What holds: `frame/design.md:46` names a worktree `.gitattributes` that a command writes as the third member of the commands arm, and it says the sandbox's refusal of that write is not measured. `frame/design.md:71` and `frame/design.md:76` each add, to their `to:`, that the refusal holds the crafter's file tools alone. `frame/design.md:93` widens the walk to a `.gitattributes` that a stage made or changed. `frame/plan.md:13`, `frame/plan.md:27` and the judgment row at `frame/plan.md:56` say the same (read). The claim that #470 carries the three holds: #470's body names a nested `.git`, its comment of 2026-11-29T14:52:30Z names `info/attributes`, and its comment of 2026-11-29T15:16:47Z names a worktree `.gitattributes`. #469's comment of 2026-11-29T15:16:48Z names a file under a path git ignores, such as `node_modules/` (executed, `gh issue view 470` and `gh issue view 469`).

```iadd
confirms: round-1#3
```
What holds: the log's `status` at `role-session.test.ts:510-517` returns `git status failed: <error>` in place of throwing. In the crafter's branch, the assertion of the crafter's sentence at line 560 stands before the `git log` at line 564 and every other git call of the branch. The earlier code of the case makes no git call after `launched` except that `status` (read, `role-session.test.ts:495-562`). The comment at line 567 no longer says the daemon refused the file tool's write, and the new comment at line 559 says it. The close's red run, `agentic mutate` with `--tests "pnpm run role:refusal:crafter"`, which failed at line 560, and the siblings' runs at `7b16b50d` are the fix pass's executed claims, and this round did not repeat them.

What matched: `9f98dddf`'s clause that the fold also refuses names the volume keeps apart, such as a dotless i, holds. Of the one-code-point names, the fold refuses exactly three that the volume does not find, each with U+0131 (executed, `test_tmp_fold_scan.mjs`).

What matched: `pr.md`'s four quotes still render the bold sentences of *Scope* items 1, 2 and 4 and the first row of `frame/plan.md` *Judgments of the run*, none of which the range changed. The opening sentence of `changelog.md:7` is unchanged. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed (read). `gaps.md` is unchanged in the range, so no row left it.

What matched: the case line of `.gitattribute` U+017F at `daemon.test.ts:1336` covers the one fact that no other write of its group covers, a letter that `toLowerCase` keeps and the volume folds. The other writes of the case and the framer's cases each pass under a lower case alone (read). The change to `role-session.test.ts` moves an assertion and makes the log tolerate a broken worktree; it adds no case.

## Not judged

| What | Location | Who answers |
|---|---|---|
| What an HFS+ volume, or a name with two or more code points in place of one letter, reads as `.git` or `.gitattributes`. No HFS+ volume stands on this machine, and the scan covers the kinds of name finding 1 names | `apps/desktop/src/daemon/role-grants.ts:183`; finding 1 | the orchestrator, should a port or an issue want it |
| `node scripts/test-in-electron.mjs test/daemon.test.ts` (layer `pty`), `pnpm run role:refusal:crafter` and its siblings (layer `app`), the built-app files, the typecheck and the lint: `unverified` by this round, which read the case and probed `verdictOn` directly. The `unverified` label of `gaps.md` *Not verified* is honest | `gaps.md` *Not verified*; the closes of round 1's findings 1 and 3 | the orchestrator, at the broad gate |
| Items 3 and 4 of `frame/design.md` *What the daemon could do beyond the issue* name no issue, and line 91 says the orchestrator files one for each. A search for `hooksPath` lists #313 and #314, neither of which names a `core.hooksPath` inside the worktree (executed, `gh issue list --state all --search hooksPath`) | `frame/design.md:91`, `frame/design.md:95`, `frame/design.md:96` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node --experimental-strip-types <scratch>/probe/test_tmp_verdict.mts` (it imports the clone's `role-grants.ts` at `9f98dddf`) | For the crafter, `.gitattributes`, `.gitattribute` U+017F, `sub/.GITATTRIBUTE` U+017F, `.git`, `sub/.git/config`, `.g` U+0131 `t/config`, `.g` U+0131 `tattributes` and `docs/.g` U+0131 `tattributes` were refused under `outside-worktree`. `.gitignore` and `docs/gitattributes.md` were allowed. The framer's `frame/.gitattribute` U+017F was refused under `outside-frame`. |
| `node <scratch>/probe/test_tmp_fold_scan.mjs` | The volume is case-insensitive (it finds `.GIT` and `.GITATTRIBUTES`). With one code point in place of one letter, up to U+1FFFF, the volume finds 17 names and the tip's fold lets none through. The fold refuses three names the volume does not find: U+0131 at position 2 of `.git`, and at positions 2 and 8 of `.gitattributes`. With one BMP code point inserted, or one in place of two letters, the volume finds no name and the fold refuses none. It ran in 19 s. |
| `sh <scratch>/probe/test_tmp_git_tracks.sh` | `git update-index --add --cacheinfo` exited 0 for `.g` U+0131 `t/config`, `.g` U+0131 `tattributes`, `sub/.g` U+0131 `tattributes`, `.gitattribute` U+017F and `.gitattributes`, and 128 for `sub/.git/config` and `.GIT/config`. With `.g` U+0131 `tattributes` holding `* diff=probe`, `git check-attr diff a.txt` printed `a.txt: diff: unspecified`, and the volume did not find `.gitattributes`. |
