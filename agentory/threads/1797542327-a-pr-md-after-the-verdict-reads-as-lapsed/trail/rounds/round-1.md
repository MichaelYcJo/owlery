# Review round 1: 1797542327-a-pr-md-after-the-verdict-reads-as-lapsed

```iadd
target: 8d8bf1d2f against origin/release/v0.10.2
```

The round reviewed the branch against its merge base with the release branch, `90c6132ee`. This is the first round, so it carries no fact from an earlier one.

## Findings

### 1. The rewritten walk of a line's commits reads a signature's words as part of a commit's hash where the person's git sets `log.showSignature`

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/commit-reads.ts:378-397`, `apps/desktop/src/daemon/commit-reads.ts:439-441`
evidence: executed `node test_tmp_signature.mjs <repo>` in the round's scratch folder, over `commit-reads.ts` bundled with esbuild, against a scratch repository whose last commit is signed with an ssh key; executed `git grep -n -E '\["log"|"log",' -- apps/desktop/src`; read `apps/desktop/src/daemon/branch-since-base.ts:217-218`
```

Why it matters: `lineCommitsOutside` runs `git log` with the person's own git configuration, as every git call of the daemon does (`apps/desktop/src/daemon/worktree-git.ts:18-25`). Where that configuration sets `log.showSignature`, git prints the check of each signed commit's signature before the commit's format. A signed commit can stand on the branch's first-parent line after the cleared commit. A merge commit that GitHub's "Update branch" makes is signed by GitHub's key, for example. The parse reads the hash as the part before the first NUL, so the signature's words become part of the hash. The probe printed `"commit": "No signature\n71734f6d2c…"` from `lineCommitsOutside`. `newestCommitOutside` returned the same string. `chain/standing.ts:319` takes that string as `inspected`, the commit the inspection is owed on. `build-stages.ts#lapseOf` hands it to the round's prompt. `inspection-sheet-records.ts#lapsedByOf` and `#earlierOf` give it to the sheet as the commit that lapsed the inspection. Without the setting, the same range gave the plain hash.

The repository already guards against this. `branch-since-base.ts:217` passes `--no-show-signature` for this reason: "its words would stand where a commit opens, and no commit would open". The walk this diff replaced lacked the option too. Phase 2's record says so ("It passes no `--no-show-signature`, which the walk it replaces did not pass either"). So the defect is older than this work. This diff rewrote the walk's parse and its arguments, though, and the release ships the rewritten walk with the gap.

The search above printed fifteen `git log` calls under `apps/desktop/src` that pass no `--no-show-signature`. It is a sample of the class, since a call built in other words escapes it. The fix below covers the walk this diff wrote, at line 380. The other calls stood before this work, and the fix pass owes them a follow-up issue that names them, not a change in this pull request. A case can open the window with `GIT_CONFIG_COUNT=1`, `GIT_CONFIG_KEY_0=log.showSignature` and `GIT_CONFIG_VALUE_0=true` in the environment of the daemon's git, and one commit signed with `git -c gpg.format=ssh -c user.signingkey=<key>.pub commit -S`. It belongs in `apps/desktop/test/inspection-sheet-records.test.ts`, beside the case that names the oldest commit that lapsed an inspection. Precondition: `ssh-keygen` and git 2.34 or later for ssh signing, both present on the macOS runner. The option itself has no precondition beyond git 2.10.

```ts
  // Under `--first-parent` git prints a merge's paths against its first parent. `--no-show-signature` keeps the check of a signed commit out of the log where the person's git sets `log.showSignature`: its words would stand where a commit opens (`branch-since-base.ts#changedPaths`).
  const printed = await git(worktree, ["log", "-z", "--no-show-signature", "--first-parent", "--reverse", "--no-renames", "--name-status", "--format=%H%x00%s", `${from}..${to}`, "--"], BRANCH_OUTPUT_BYTES);
```

```iadd
verdict: fixed 19b2e230d
answer: `lineCommitsOutside` (`apps/desktop/src/daemon/commit-reads.ts:380`) now passes `--no-show-signature`, as `branch-since-base.ts#buildCommits` does, with a comment that cites that function; the round's paste-ready comment cited `branch-since-base.ts#changedPaths`, a name that file does not hold, so the comment names the function that passes the option. The fix adds an option to the walk and replaces no mechanism, the finding carries no `recurs:` line, and it is no race. The case `inspection-sheet-records.test.ts` "names a signed commit that lapsed an inspection by its hash alone where the repository's git sets `log.showSignature`" commits one signed commit after the cleared commit under the case's own repository settings (an ssh key of the case's own, `commit.gpgSign` and `log.showSignature` set with `git config` in that repository, never the person's), asserts that git's own log prints the signature's check, and expects `lapsedBy` to name the commit by its hash with its subject; run against the code before the fix it failed on that last line, with `"commit": "Good \"git\" signature for test@owlery.invalid with ED25519 key …` where the hash was owed. `agentic mutate` over `commit-reads.ts`, with `--no-show-signature` taken out of the walk, ran the case and reported `red: the cases failed against the mutation`; no mutant survived. The three callers reach the option through this one walk: `firstCommitOutside` (the sheet's lapse and its earlier inspections) and `newestCommitOutside` (`chain/standing.ts`) read its list, and `build-stages.ts#lapseOf` calls it. The evidence command `git grep -n -E '\["log"|"log",' -- apps/desktop/src`, run again after the fix, prints `branch-since-base.ts:218` and `commit-reads.ts:380`, which pass the option, and `branch-since-base.ts:181`, `commit-reads.ts:198`, `:243`, `:262`, `:268`, `:299`, `:338`, `:356` and `:428`, `github.ts:302`, `round-commits.ts:69` (two calls), `settle.ts:140`, `worktree-bases.ts:166` and `worktree-loss.ts:122`, which pass none; each of those lines stood at the merge base `90c6132ee` before this work, so they stand here and go to a follow-up issue the orchestrator files, as the finding asks; the listing is a sample, since a call built in other words escapes it. `trail/phases/phase-2.md` *The walk's form* says the walk "passes no `--no-show-signature`", which held at its commit; at HEAD the walk passes it. Runs in `apps/desktop` at `dcd79fd3f`: `node scripts/test-in-electron.mjs` over `inspection-sheet-records.test.ts`, `round-commits.test.ts`, `pr-check-gate.test.ts`, `inspection-state.test.ts`, `daemon-hand-save.test.ts`, the six test files the merge of the release branch changed (`chain-pull-request.test.ts`, `daemon-release-close.test.ts`, `head-runs.test.ts`, `pull-request-owed.test.ts`, `release-close.test.ts`, `watch-merge.test.ts`), `citations.test.ts` and `file-sizes.test.ts` gave `Tests  197 passed (197)`, and `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts` gave `Tests  16 passed (16)`; `pnpm run typecheck` was not run, as part of the broad run; the other files the listing of the tests that read the changed paths prints are the broad run's, as `gaps.md` `## Not done` says.
location: `apps/desktop/test/inspection-sheet-records.test.ts:245-261`
```

## Confirmations

What matched: whether the change does what the issue asks. Read: `pr-check/skills/code-review/scripts/chain_check.py:256-267` and `:1190-1210` let `pr.md` and each name directly in the work item's directory that `fnmatch.fnmatchcase` matches to `pr.*.md` follow the cleared commit. Every arm that asks whether a path is a closing record reads that one object: `follows`, `since_cleared` and `since_run`. The daemon reads the same members through `apps/desktop/src/daemon/chain/record-names.ts:111-122` and `chain/step.ts:307-310`. The regular expression `^pr\.[^/]*\.md$` gives `fnmatchcase`'s answer on a name that holds no `/`. Both lists match the plugin 0.61.1's `CLOSING_RECORDS` and `CLOSING_PATTERN`, with Owlery's `trail/refusals.md` added. Executed: the parity case of `apps/desktop/test/inspection-state.test.ts` runs the tree's `chain_check.py` under `python3` beside the daemon's reading. It failed under break B5 at `pr.ko.md` (*Probes*). So the issue's comment, "The check and the daemon hold one list of closing records", is held by one case over the two copies.

What matched: whether what worked before still works. Read and executed: the rewritten `lineCommitsOutside` (`commit-reads.ts:378-397`) parses `git log -z --name-status`. The round printed that output for a scratch range that held a commit with an empty subject and no change, a commit whose subject is the one letter `M`, a merge of another branch, and a commit of a `pr.ko.md`. The parse takes the hash and the subject by position, and it reads a status only as one capital letter, after a line break or not. The merge printed its path against its first parent, as the old walk counted it. The option `--diff-merges=first-parent` was dropped. git documents first-parent as the default diff format for merges under `--first-parent`, and the daemon already requires git 2.31 (`apps/desktop/src/daemon/worktree-repository.ts:14`). Executed: `git log -- ':(top,exclude,literal)d/pr.md'` dropped a commit that changed only `d/pr.md/x`, which bears out the build's reason for comparing the paths git prints in place of a pathspec.

What matched: whether the tests protect the change. Each seam the diff touches was broken back to the three old members, by an edit restored after its run, and a case failed on each: B1 to B5 under *Probes*. Phase 2's record breaks the same callers to `() => false` instead. That break shows the walk is wired, not that the new members reach it, so the round ran its own breaks.

What matched: the row of `gaps.md` that asks this round to read the policy documents. Read: `docs/aicd.md:109-110`, `docs/aicd.ko.md:109-110`, `docs/architecture.md:383` and `docs/architecture.ko.md:383` hold each `to` of `frame/design.md` `## Rule changes` word for word, with the `check:` line. The two links reach the headings at `docs/aicd.md:92` and `docs/aicd.ko.md:92`. The orchestrator closes the row.

What matched: the entry the build added to `scripts/suite-reads.mjs` `PATH_READERS` `"pr-check"`. Read: the parity case calls `runsTheCheck(__filename)`, which reaches `pr-check` through `ownPath` (`apps/desktop/test/pr-check-cases.ts:83-85`). Every other test file that imports `pr-check-cases.ts` already stood in that list (`git grep -l 'from "./pr-check-cases"'`). The entry is needed, and it is the only one missing.

What matched: the suite's label. The phases ran fourteen files and labelled the 561 files the listing printed as not run, under `gaps.md` `## Not done`. That label is honest, and the broad gate is the orchestrator's.

What matched: the release brief's items 3 and 4. `git diff 90c6132ee..HEAD` adds no machine path, user name or host to any file, and it names no other product.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` named no file past the guide. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed no line.

## Nits

| What differs | Location |
|---|---|
| S5's *Verifiable how* cell gives the daemon's side of the broad gate's input to `apps/desktop/test/inspection-state.test.ts`. The build holds that side in `apps/desktop/test/pr-check-gate.test.ts`, whose rows compare `gateHolds` with the check's gate arm for `pr.md`, `pr.ko.md` and `trail/pr.ko.md`. The parity case reads the inspection state and not the gate the daemon owes. | `agentory/threads/1797542327-a-pr-md-after-the-verdict-reads-as-lapsed/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| `git log -z --first-parent --reverse --no-renames --name-status --format=%H%x00%s HEAD~4..HEAD -- \| od -c`, in a scratch repository with an empty-subject commit, a commit subjected `M`, a merge and a `pr.ko.md` commit | Each commit printed its hash, a NUL and its subject. A commit with changes then printed a line break, its one-letter status and its path, each pair ended by a NUL. The merge printed `A b` against its first parent. |
| `git log --format=%s HEAD~1..HEAD -- ':(top,exclude,literal)d/pr.md'` after a commit of `d/pr.md/x` alone | printed nothing: the pathspec dropped the path under the folder |
| `node test_tmp_signature.mjs <repo>`, in `<scratch>`, the round's scratch folder, over `commit-reads.ts` bundled by `apps/desktop/node_modules/.bin/esbuild`, on a commit signed with a scratch ssh key, `<repo>` being the scratch repository | without the setting, `{"commit": "71734f6d…", "subject": "signed"}`; with `log.showSignature` set through `GIT_CONFIG_*`, `{"commit": "No signature\n71734f6d…"}`, and `newestCommitOutside` gave the same string (finding 1) |
| B2: `build-stages.ts#lapseOf`'s predicate given `&& !/(^\|\/)pr(\.[^/]*)?\.md$/u.test(path)`, then `node scripts/test-in-electron.mjs test/round-commits.test.ts` in `apps/desktop` | `Tests  1 failed \| 6 passed (7)`: the case opening "names the run of the newest verdict block" failed |
| B1, B3 and B4 at once, each on its own code path: the same clause added to `chain/standing.ts:318`'s `closing`, to `inspection-sheet-records.ts#lapsedByOf`'s predicate and to `#earlierOf`'s `closing`, then `node scripts/test-in-electron.mjs test/inspection-sheet-records.test.ts test/pr-check-gate.test.ts` | `Tests  3 failed \| 25 passed (28)`: the sheet's cases opening "names the oldest commit on the branch's own line" (B3) and "gives an earlier inspection no lapse" (B4) failed, and so did `pr-check-gate.test.ts`'s case opening "names as the commit the inspection is owed on" (B1). The sheet's file calls no `standingOf`, and `pr-check-gate.test.ts` calls neither of the sheet's functions. |
| B5: `chain_check.py#since_cleared`'s `allowed` set back to `{f"{item}/{name}" for name in CLOSING_RECORDS}`, then `node scripts/test-in-electron.mjs test/pr-check-records.test.ts test/inspection-state.test.ts -t '1189'` | `Tests  2 failed \| 56 skipped (58)`: the parity case received `agentory/threads/1-x/pr.ko.md` where it owed `cleared`, and the case of S1 to S4 failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` | named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` | printed nothing, exit 0 |
| the plugin's `chain_check.py --baseline 90c6132ee --root <root> --worktree`, then the tree's `pr-check/skills/code-review/scripts/chain_check.py` with the same arguments | each refused this record only for finding 1, which has no close block yet, and printed no notice at `frame/design.md` |

Each break was restored after its run, and `git -C <root> status --porcelain` printed nothing after the last one.
