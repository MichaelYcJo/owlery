# Phase 2: 1798349685-a-pull-request-without-a-work-item-is-tested

## What this phase found

The frame holds against the tree this phase built on. The four shards of `unit` (#2085) already stood in it when it was drawn at `ca4edf28f`: `git diff ca4edf28f a895403d5 -- .github` prints nothing. One ground was mended with the orchestrator's leave: the row of `frame/plan.md` *Alternatives considered* on the limit of 150 minutes now gives the times read below, in place of a ratio between two runners.

**Choices from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *How the jobs call `scripts/gate.mjs`, and in which output `changes` says that a work item names the branch*: `node scripts/gate.mjs --work-item --head <commit> --branch <name>` prints `named` or `none`, and `changes` hands the word on as its output `work-item`. `node scripts/gate.mjs --reading --base <ref>` is the job's run.
- *The words of the lines*: a run of `--reading` says "the pull request's change" where the gate's own says "the work item's change".

**What decides which pull request is tested.** The control decides by the `routing.md` files at the pull request's head and by the name of its head branch. The check `inspection` judges the same head, and refuses a pull request that a `routing.md` there names and that holds no gate record. The merge that `check` has checked out also holds the base's directories, so a branch of a merged work item, used again after a settle has not yet run, would read as named there and be judged by nobody. So the head is read. Judged against `frame/design.md` S12 and S16.

| Pull request into a release branch | What it runs |
|---|---|
| Commits with `AICD-Routing: no work item`, with no trailer, or with both kinds, or a merge commit with an empty trailer | No trailer is read. `reading` runs unless one `routing.md` at the head names the branch |
| A release's settle, or a move of the version | `reading`, about 25 minutes: the version is read by every built-app file and by the files that hold it |
| A change that moves nothing but documents the suite does not read | No macOS job. `check` answers in about a minute |
| A document the suite reads (`scripts/suite-reads.mjs`), which *Scope* item 4 of `frame/design.md` does not name and `--decide` counts as code | `reading`, with the typecheck and the few files that open it |
| A pull request from a fork | As any other, by the name of its branch, with a token that reads alone. One that adds a `routing.md` that names its own branch is `inspection`'s to judge |
| A branch no directory names in one row, or that two name | `reading` runs |
| A work item's own | No macOS job, as before |

No pull request waits on a job that does not start: a skipped `reading` ends at once, and `check` reads its result. A job that no runner took is cancelled by GitHub after about 15 minutes, and `rerun-unstarted.yml`, which knows no job by its name, runs it again.

**What another person writes.** The branch's name, the base's and the head's commit reach the scripts as variables of the step, quoted, and reach git as one argument after an option or as a fixed string. The title and the paths are read by no step that this phase adds. `reading` runs the pull request's code with `contents: read` alone and leaves no token in the checkout.

**What it costs of the hosted runner.** One macOS job, for a pull request no work item names, and none for any other. It never stands beside `unit` or `app`, so no pull request starts more than five.

**The times behind the limit.** Read on 2026-12-28 from the times the nine hosted runs of 2026-12-23 to 2026-12-27 kept, by the median of each file's times. Every file takes 75 minutes before the built app, two at once, and 13 minutes of the built app's, three at once, so about 88. The slowest runner of the nine took 1.24 times the median, so about 110, beside a few minutes for the install, the listing and the typecheck. The files a move of the version runs take about 5 and 13 minutes, so about 25 with the rest. One job holds the whole list within 150 minutes, and it is not split.

**The test files that read this change**, by `node apps/desktop/scripts/tests-reading.mjs $(git diff --name-only a895403d5 HEAD)`, and `rerun-unstarted.test.ts` of the plan's cell:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/case-candidates-new.test.ts test/case-candidates.test.ts test/chain-gate.test.ts test/check-workflow-result.test.ts test/check-workflow.test.ts test/citations.test.ts test/file-sizes.test.ts test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/rerun-unstarted.test.ts test/tests-reading.test.ts
      Tests  194 passed (194)
```

`pnpm run typecheck` and `node scripts/documents-check.mjs` ended at 0 at the same commit.

**Each new unit and seam broken alone.** In `scripts/gate-course.mjs`, in turn: a directory with a second `Branch` row counted, two directories that name the branch taken for one, the checkout read in place of the head, no base for the change, the base's branch in place of the merge base, a record written into a work item, times kept, the files the change holds named in the second run's line as for a next gate, no base for a rerun's own change, and the work item's words:

```
agentic mutate ../../scripts/gate-course.mjs --timeout 3600 <ten pairs> --tests 'node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts --bail 1' --out <scratch>
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (1511.3s)
```

In `scripts/gate.mjs`, the gate's own course in place of `--reading`'s, and the checkout's commit in place of `--head`'s:

```
agentic mutate ../../scripts/gate.mjs --timeout 3600 <two pairs> --tests 'node scripts/test-in-electron.mjs test/gate-course.test.ts test/repository-gate.test.ts --bail 1' --out <scratch>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (85.3s)
```

In `.github/workflows/check.yml`, `reading` for a work item's pull request too, `reading` into `main` too, `check` passing a skipped `reading` with no work item named, `check` passing a `reading` of any result, `check` not waiting for `reading`, the branch's name written into the script, and the token left in the checkout:

```
agentic mutate ../../.github/workflows/check.yml --timeout 3600 <seven pairs> --tests 'node scripts/test-in-electron.mjs test/check-workflow.test.ts test/check-workflow-result.test.ts --bail 1' --out <scratch>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (604.8s)
```

**The search for the facts this phase changed.** Which pull request runs tests on GitHub, `check`'s macOS jobs by name, and the arguments of the gate:

```
git grep -n -E "asks? for no macOS|request into a release branch the run|any change into a release branch|under .suite. into a release branch|into a release branch runs no suite|whole suite runs in two places|on the runner only in .check. of a pull request|only a pull request into .main. runs the suite|.check.'s .unit. and .app. jobs" HEAD -- .github docs CLAUDE.md README.md scripts apps/desktop agentory/config.json
git grep -n -E "macOS 러너를 쓰지|릴리스 브랜치로 향하는|러너에서 도는 것은 .main.으로|테스트 묶음은 .main.으로 향하는|.check.의 .unit.과 .app." HEAD -- docs
git grep -n -E -- "--decide" HEAD -- scripts apps/desktop docs .github
```

- `docs/testing.md` and `docs/testing.ko.md`, *The runs of a work item*, "`check` runs every file at each push of a pull request into `main`": still true.
- `scripts/version-alone.mjs`, `scripts/gate-course.mjs` and `apps/desktop/test/repository-gate.test.ts` name `--decide`, which does what it did.

**The run on the real path of S10 and S11, for the orchestrator.** Its bound is 120 minutes from the first push. The commits stand on the release branch and hold this phase's change squashed, with `no work item` as their routing, so that `inspection` reads no work item's trailers on a branch no `routing.md` names. They leave out `58fab8205`, round 5's fix of the documents a test reads: it changes `scripts/suite-reads.mjs`, which the setup of every test file imports, so with it `reading` would run every test file in each of the two runs, and neither the bound nor what #1649 changed would hold. Nothing that S10 and S11 read stands in that commit. `<scratch>` is a folder outside the repository, and `<end>` the start plus the bound, such as `2026-12-28T12:00:00+09:00`. The first commit:

```
git fetch origin release/next && git worktree add -b probe/1651-the-version-moves-alone <scratch>/probe origin/release/next && cd <scratch>/probe
git merge --squash ci/1651-a-pull-request-with-no-work-item-runs-its-tests && git revert --no-commit 58fab8205 && git restore --source origin/release/next --staged --worktree agentory
old=$(node -p 'require("./apps/desktop/package.json").version'); new=$(node -p 'const [a, b, c] = process.argv[1].split(/[.-]/); `${a}.${b}.${Number(c) + 1}-next`' "$old"); echo "$old to $new"
sed -i '' "s/^  \"version\": \"$old\",\$/  \"version\": \"$new\",/" apps/desktop/package.json && git commit -a -m "chore: move the version alone, on the job of #1651 (throwaway)" -m "AICD-Routing: no work item"
git push -u origin probe/1651-the-version-moves-alone
gh pr create --draft --base release/next --head probe/1651-the-version-moves-alone --title "chore: a throwaway run of the job reading (#1651)" --body "The run on the real path of #1651. It closes unmerged."
pr=$(gh pr view --json number --jq .number); node scripts/checks-wait.mjs "$pr" "$(git rev-parse HEAD)" --until <end>; echo "exit $?"
sleep 90; gh pr checks "$pr"; gh run view --job "$(gh pr checks "$pr" --json name,link --jq '.[] | select(.name == "reading").link' | sed 's|.*/||')" --log | grep -E 'FAIL|The gate at|run once more|The change since'
```

`checks-wait` ends at the first check that failed, which is `reading`, so the last line gives `check` its time and then reads both. An exit 0 counts only where the list holds `check`: a job that needs another is not listed until that one ends, so an early 0 means that the wait is run again. Expected: `reading` fails and its log names `test/records-place-workflow-text.test.ts` and `test/version-files.test.ts`, which #1698 added after #1649, in both runs of the files, and `check` fails. The second commit, once the first has been read:

```
cd <scratch>/probe; new=$(node -p 'require("./apps/desktop/package.json").version'); old=$(sed -n 's/.*the check, at Owlery //p' .github/workflows/owlery-inspection.yml); echo "$old to $new"
sed -i '' "s/Owlery $old\$/Owlery $new/; s/--branch v$old /--branch v$new /" .github/workflows/owlery-inspection.yml && git diff --stat && git commit -a -m "chore: move the workflow's pin with the version (throwaway)" -m "AICD-Routing: no work item"
git push && sleep 20; pr=$(gh pr view --json number --jq .number); node scripts/checks-wait.mjs "$pr" "$(git rev-parse HEAD)" --until <end>; echo "exit $?"; gh pr checks "$pr"
```

Expected: `reading` and `check` pass, and `checks-wait` exits 0. A failure of another file is read against the change first: it can be the runner's own. Then the end of both:

```
gh pr close probe/1651-the-version-moves-alone && git push origin --delete probe/1651-the-version-moves-alone; git worktree remove <scratch>/probe && git branch -D probe/1651-the-version-moves-alone
```

S12 is read on this phase's own pull request: `reading` is skipped and `check` passes.

The same two commits were rehearsed in a clone on this machine, with a stand-in for `pnpm` that runs nothing. `--work-item` printed `none` for each, and `scripts/records-check.mjs` refused neither. Over `95bdcc1f7`, which holds the base and round 5's fixes, `--reading` chose the typecheck and 139 test files for each, `records-place-workflow-text.test.ts` and `version-files.test.ts` among them, and 894 with `58fab8205` left in.

In the same clone, the two test files that hold the version to the pin, at the first commit and at the second:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/version-files.test.ts
      Tests  2 failed | 15 passed (17)
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/version-files.test.ts
      Tests  17 passed (17)
```

Cases that drive another program: none in `apps/desktop/test/gate-course.test.ts`, `apps/desktop/test/gate-reruns.test.ts` and `apps/desktop/test/repository-gate.test.ts`: the gate over a repository of the case's own with a stand-in for `pnpm`, each started and waited for to its end before the case reads; `apps/desktop/test/check-workflow-result.test.ts`: the step of `check` in one bash waited for to its end; `apps/desktop/test/check-workflow.test.ts`: the text of the workflow.
