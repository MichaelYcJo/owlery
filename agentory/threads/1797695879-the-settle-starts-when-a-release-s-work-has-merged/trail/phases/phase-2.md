# Phase 2: 1797695879-the-settle-starts-when-a-release-s-work-has-merged

## What this phase found

**The frame holds for this phase.** I read `frame/design.md` *Scope* items 4, 5, 6 and 8, H2, H3 and H4, and A4, A8, A10, A14 and A15, against the tree at `3496ce655`. Each file and unit the frame names for this phase stands as G4 to G7 and G12 state it. `frame/plan.md` *Judgments of the run* holds no correction row. The build departs from the frame nowhere.

**What phase 3 stands on (row 26 of `frame/plan.md` *Alternatives considered*, left to the build).** The reader of this row is the builder of phase 3.

- `apps/desktop/src/daemon/settle-removal.ts#readRemoval(folder, revision, own)` gives `SettleRemoval { commit, root, removes, keeps }`. It reads the commit from git's objects alone and is blocked by no state of a checkout. `own` is an `OwnBranch { name, of: "checkout" | "release" }` or null. The settle of a release passes `{ name: release.branch, of: "release" }`, and the row that keeps the directory declaring that branch reads "its routing.md declares the branch `<name>`, the release's branch, so it is that branch's own work". `planSettle` now reads its directories through `readRemoval` with `of: "checkout"`, and its rows read as before.
- `apps/desktop/src/daemon/release-settle.ts` exports `settleBranch(version, tip)`, `settleTitle(version)` and `settleBody({ version, branch }, removes, keeps)`.
- `apps/desktop/src/daemon/release-settle-github.ts` exports these:
  - `SettleReach { folder, cli }` and `pushSettle(reach, { remote, branch, tip, removes })`. `pushSettle` gives `{ stands: "pushed" | "taken" | "other", commit }`, where `commit` is the commit the remote's branch holds. An `other` means a person removes the branch or settles by hand (A10).
  - `settleTree` and `settleCommit`, which `pushSettle` calls.
  - `findSettlePullRequest(cli, branch, base)` and `settlePullRequestOf(text)`. They give `{ number, url, state: "open" | "merged" | "closed" }` or null.
  - `openSettlePullRequest(cli, { branch, base, title, body })`.
- `apps/desktop/src/daemon/github.ts#pushCommit` is the push that `pushBranch` made before it wrote the upstream, split out so the settle pushes with no upstream and no local branch.

**Constraints phase 3 needs.**

- `pushSettle` makes and pushes a commit even where `removes` is empty, and that commit's tree is the tip's. *Scope* item 3 owes a settle only where the removal removes a directory, so phase 3 calls `pushSettle` only then. The first run on the real path below shows such a commit.
- `pushSettle` throws the call's words on a failed `git` (A14), and on a refused push it first reads the remote again (A15). `openSettlePullRequest` takes an open pull request of the same head and base when `gh pr create` fails. Otherwise it throws the words of `gh pr create`, even where the find that follows also failed.
- The body is not cut at `github.ts#BODY_LIMIT`. A release whose lists pass 65,536 characters has its opening refused by `gh` with that call's words. The release's body in `release-close.ts#pullRequestBody` is not cut either, and no row of the frame asks for a cut.

**Decisions taken while writing the code.** Each was judged against H2, H3 and H4 and *Scope* items 5 and 6 of `frame/design.md`.

- The tree is made with `git read-tree` of the tip into an index file in a folder of its own under the system's temporary folder. Each file under a removed directory leaves that index through `git ls-files` with a `:(literal)` pathspec and `git update-index --force-remove`, handed 500 paths a call. Then `git write-tree` writes the tree, and the folder is removed. G6 found that `git rm --cached` with such an index compares it with the checkout's files and refuses, so I did not use it. The `:(literal)` pathspec keeps a directory whose name holds `[` from taking a file its pattern would match, as `settleRecords` does.
- The commit is `git commit-tree <tree> -p <tip> -m SETTLE_SUBJECT -m SETTLE_TRAILER`, from the constants of `settle-removal.ts` (H3). It runs no hook. A push runs the repository's push hooks, as `pushBranch` does, since H3 names only the hooks of a commit.
- `pushSettle` reads `git ls-remote <remote> refs/heads/<branch>` and takes only the ref whose name is exactly the branch's. `ls-remote` also lists a ref whose name only ends as the branch's does, and a case holds that.
- `openSettlePullRequest` opens through `release-close-github.ts#openReleasePullRequest`, so one unit runs `gh pr create` for both pull requests. Its folder for the body file keeps the name `owlery-release-close-`.

**Row 27, left to the build.** A branch of the settle's name is told apart by reading its commit's parents and tree, and not by making the same commit at each try. A commit made by another daemon, or at another time, carries another identity or another time, so only the parents and the tree say the branch holds the settle (A10, A15). The branch is fetched into its remote-tracking branch, `refs/remotes/<remote>/<branch>`, by `release-close-github.ts#fetchTip`, which is the fetch the close makes of the release's branch. H2 says the daemon makes no local branch, and a remote-tracking branch is none.

**Row 28, left to the build.** This phase took no choice there: the close's read of the open pull requests is phase 3's. Phase 2 gives `findSettlePullRequest`, a call of its own by head and base. `release-close-github.ts#PULLS_JQ` still reads no head branch (G4).

**Row 29, left to the build.** The run on the real path read `3496ce655`, this branch's merge of the release branch before this phase. At that commit, read with `release/v0.12.0` as the release's branch, the removal removes one directory and keeps seven. The removed one is this work item's own, which holds no closing memo yet. The inspector stands on this commit. I took it from a probe that ran `readRemoval` at the newest 31 commits of `HEAD` that touched `agentory/threads`. Of those, only commits of this work item's branch removed a directory, and each commit of the release branches among them removed none. G12 gives why a closing memo of the form before #1609's keeps its directory. `997f35c97`, the tip that G6 read, removes none and keeps eleven.

**Row 30, left to the build.** `settle-removal.ts`'s head comment, its `planSettle` docstring and the head comment of `apps/desktop/test/settle-removal.test.ts` now name the reading at a commit. `release-close-github.ts#openReleasePullRequest`'s docstring names the settle's call of it. The search was `git grep -n -i 'runs no settle\|a person starts\|no settle of owlery\|settle.*main checkout\|only a person\|settle a release' -- apps/desktop/src`, and it is a sample. Of what it printed, only the head comment of `apps/desktop/src/daemon/settle.ts` says who starts a settle, and that comment is phase 3's (G15). No other line it printed says who starts a settle. The reader of this row is the proofer.

**Row 31, left to the build.** No file passed the limit of 1000 lines. `apps/desktop/src/daemon/github.ts` grew from 805 to 816 lines, and it already stood past the guide of 800 before this phase. It grew by the split of `pushCommit` out of `pushBranch`.

**The runs.** The phase's paths are the eight paths `git diff --name-only 3496ce655 711f2c571` printed. `node apps/desktop/scripts/tests-reading.mjs <those paths>` printed 248 test files: 29 of the layer `logic`, 41 of `process`, 79 of `daemon`, 34 of `pty` and 65 of `app`. `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/citations.test.ts` were among them. Each run below was made in `apps/desktop` at `711f2c571`. `<scratch>` is my scratch directory of this phase.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs $(cat <scratch>/files.txt)
      Tests  2430 passed | 13 skipped (2443)
```

The skipped files are built-app files that start the app only where a variable of their own is set, `test/screenshots.test.ts` and `test/launch.test.ts` among them.

The files whose cases the phase added or changed in the layer `process` ran slowed once.

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle-github.test.ts test/settle-removal.test.ts
      Tests  20 passed (20)
```

```
pnpm run typecheck
> tsc --noEmit
```

The typecheck exited 0. `agentory/config.json` declares no `Fast checks` key, so no run of it was made. The phase changes no path that the `screenshots` entry of `Check inputs` selects.

**The run on the real path (A4, A8, H4).** I made `<scratch>/real/clone` with `git clone --no-local <root>` and a bare remote `<scratch>/real/remote.git` beside it. The bare remote was added to the clone as `bare`. A probe file, `<scratch>/real/test_tmp_settle_real_2.ts`, was bundled with the worktree's `esbuild`, with `node-pty` stood in by a stub, and run once with Node at `711f2c571`'s code. It used the person's own environment, so it ran the person's git and `gh` with no stand-in. The setup's push of `3496ce655` as the bare remote's `release/v0.12.0` named the commit by an abbreviation that `git push` refused. So the bare remote held no release branch, and the settle's push carried the tip's objects itself. The reach reads the tip from the clone, as the close's fetch leaves it, and reads no release branch on the remote.

```
node <scratch>/real/test_tmp_settle_real_2.cjs <scratch>/real/clone <scratch>/real/remote.git <root> 3496ce655 0.12.0 release/v0.12.0
findSettlePullRequest: {"number":1611,"url":"https://github.com/MichaelYcJo/owlery/pull/1611","state":"merged"}
```

These are the lines the run printed before its last:

- `tip 3496ce65566df6b5c3bf3630993707a365997681: removes 1, keeps 7`
- `pushSettle: {"stands":"pushed","commit":"81731e636ea5a29ba4a5cc5e98c830a335f74202"} on settle/v0.12.0-3496ce6`
- `parents: 81731e636ea5a29ba4a5cc5e98c830a335f74202 3496ce65566df6b5c3bf3630993707a365997681`
- `paths changed: 7, outside the removed directories: 0`
- `message: "chore: settle the released work records\n\nAICD-Routing: no work item\n\n"`
- `at the settle's commit: removes 0, keeps 7, keeps the same directories: true`
- `the close's reader at the settle's commit names 0 directories, each one kept: true`
- `clone unchanged: true`, which compared the clone's head, its local branches, the bytes of its own index and its status, read with no lock, before and after
- `second pushSettle: {"stands":"taken","commit":"81731e636ea5a29ba4a5cc5e98c830a335f74202"}`

The last line is the read-only finding of pull request #1611 through the person's `gh`, run in `<root>`, whose `origin` is this repository on GitHub. `gh pr view 1611 --json number,state,baseRefName,headRefName,mergeCommit,isCrossRepository` printed `MERGED`, the base `release/v0.11.0`, the head `docs/settle-release-0-11-0` and `isCrossRepository` false. The probe pushed nothing to GitHub and opened no pull request.

An earlier probe file of the same run, `test_tmp_settle_real.ts`, ran once at `997f35c97`, with `0.11.0` and `release/v0.11.0`. It printed `removes 0, keeps 11`. It pushed `settle/v0.11.0-997f35c` to the bare remote, a commit whose tree is the tip's, and found #1611 the same way. That run is what the constraint above on an empty `removes` stands on.

**Seen red.** Every new case holds a unit the change adds, so each was shown red with `agentic mutate`, by breaking the unit it names. Each run was made in `apps/desktop`. The calls on `release-settle.ts`, `release-settle-github.ts` and `settle-removal.ts` stood in scripts of my scratch directory, run as `sh <scratch>/mut-<name>.sh <scratch>/mut-<name>`. Each block gives the call its script held, and the last line it printed.

The names and the body, `release-settle.ts#settleBranch`, `#settleTitle` and `#settleBody`, ran at `3f83cf62f`, whose `release-settle.ts` and `release-settle.test.ts` `711f2c571` holds unchanged. The mutants cut the tip, lengthened it, reworded the title, kept the heading where nothing is kept, dropped a row's line, the row's code span, the removed directories and the branch. The cases of `release-settle.test.ts` failed under each.

```
agentic mutate src/daemon/release-settle.ts --replace 'tip.slice(0, TIP_CHARS)' 'tip' --replace 'const TIP_CHARS = 7;' 'const TIP_CHARS = 8;' --replace 'return `chore: settle the records of release ${version}`;' 'return `chore: settle release ${version}`;' --replace 'if (keeps.length > 0) {' 'if (true) {' --replace '${line === null ? "" : `Line ${String(line)} of ${codeSpan(RECORD_FILE)}: `}' '' --replace '${codeSpan(why)}`));' '${why}`));' --replace '...removes.map((directory) => `- ${codeSpan(directory)}`),' '' --replace 'merged into ${codeSpan(release.branch)}.' 'merged.' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-settle
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (11.1s)
```

The reach, `release-settle-github.ts#settleTree`, `#settleCommit`, `#pushSettle`, `#settlePullRequestOf`, `#findSettlePullRequest` and `#openSettlePullRequest`, ran at `0f8cd68a3`. The 21 mutants each removed one guard:

- the read of the tip and the removal of the paths;
- a chunk cut to one path, and the `:(literal)` pathspec;
- the parent and the trailer;
- the exact ref, the count of parents, the parent and the tree;
- the read before the push and the read after a refused one;
- the fork filter and the check of the state;
- the open, the merged and the order;
- the base of the find, the open state of a taken pull request, and the catch of a failed find;
- the push.

The cases of `release-settle-github.test.ts` failed under 20 of them.

```
agentic mutate src/daemon/release-settle-github.ts --replace 'await git(["read-tree", tip]);' '' --replace 'for (let at = 0; at < paths.length; at += PATHS_A_CALL) await git(["update-index", "--force-remove", "--", ...paths.slice(at, at + PATHS_A_CALL)]);' '' --replace '...paths.slice(at, at + PATHS_A_CALL)' '...paths.slice(at, at + 1)' --replace '`:(literal)${directory}`' 'directory' --replace '"commit-tree", tree, "-p", tip,' '"commit-tree", tree,' --replace '"-m", SETTLE_SUBJECT, "-m", SETTLE_TRAILER]' '"-m", SETTLE_SUBJECT]' --replace '.some((line) => line.split("\t")[1] === ref);' '.some((line) => line !== "");' --replace 'parents.length === 1 && ' '' --replace 'parents[0] === tip && ' '' --replace ' && (await git(["rev-parse", `${commit}^{tree}`])).trim() === tree;' ';' --replace 'if (before !== null) return before;' '' --replace 'if (after !== null) return after;' '' --replace '.filter(({ isCrossRepository }) => isCrossRepository !== true)' '' --replace ' && Object.hasOwn(STATES, entry.state)' '' --replace 'return first("open", true) ?? ' 'return ' --replace 'first("merged", false) ?? ' '' --replace '(lowest ? a.number - b.number : b.number - a.number)' '(a.number - b.number)' --replace '"--head", branch, "--base", base, "--state", "all"' '"--head", branch, "--state", "all"' --replace 'if (found?.state === "open")' 'if (found !== null)' --replace '.catch(() => null);' ';' --replace 'await pushCommit({ ...reach.cli, cwd: reach.folder }, remote, commit, branch);' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle-github.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-reach
agentic mutate: 21 mutants, 20 red, 1 SURVIVED, 0 with no verdict (68.9s)
```

The mutant that survived dropped the `:(literal)` pathspec. Git matches a pathspec with `[` as a pattern only against a whole path, so it differs only where a file stands at a path the pattern matches. The world now holds a file `agentory/threads/4-x` beside the removed directory `4-[x]`. The case "pushes a commit whose one parent is the tip" asserts the files the commit removes, and it failed on that mutant at `711f2c571`, with `"D	agentory/threads/4-x"` among the received paths.

```
agentic mutate src/daemon/release-settle-github.ts --replace '`:(literal)${directory}`' 'directory' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-settle-github.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-literal
red: the cases failed against the mutation (exit 1) (6.2s)
```

The removal at a commit, `settle-removal.ts#readRemoval` and `#ownWork`, ran at `711f2c571`. The mutants took away the release's words, dropped the branch's own row, and gave a commit with no root no id. The case of `settle-removal.test.ts` "reads a commit the checkout does not stand at" failed under each. The other three mutants of this call are seams, below.

**Seams broken.** The change touches three seams. The first is the plan's call of the reading it now goes through, `settle-removal.ts#planSettle`'s call of `readRemoval`. Its breaks were the checkout's branch dropped, the plan's stop at no root removed, and the commit read moved to `HEAD~1`. The cases of `settle-removal.test.ts` under "the plan of a settle" failed under each. No break survived, so no case was kept or written for one.

```
agentic mutate src/daemon/settle-removal.ts --replace 'of === "checkout" ? "which this checkout stands on" : "the release'"'"'s branch"' '"which this checkout stands on"' --replace '...(own !== null && declared.get(directory) === own.name ? [ownWork(own)] : [])' '' --replace 'if (reading.root === null) return { commit: reading.commit, root: null, removes: [], keeps: [] };' 'if (reading.root === null) return { commit: "", root: null, removes: [], keeps: [] };' --replace 'branch === null ? null : { name: branch, of: "checkout" }' 'null' --replace 'if (root === null) return plan(commit, [], [], NO_ROOT_SAYS);' '' --replace 'const { commit, root, removes, keeps } = await readRemoval(folder, atHead.stdout.trim(),' 'const { commit, root, removes, keeps } = await readRemoval(folder, "HEAD~1",' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/settle-removal.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-removal
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (52.1s)
```

The second is `github.ts#pushBranch`'s call of the push it now makes through `pushCommit`, and the third is `pushCommit`'s throw on a failed push, which `pushBranch` and `pushSettle` both stand on. The cases of `pull-request.test.ts` that push a work item's branch and of `release-settle-github.test.ts` failed under each break, run at `711f2c571`. The call of `pushCommit` from `pushSettle` is the reach's 21st mutant above.

```
agentic mutate src/daemon/github.ts --replace '  await pushCommit(cli, remote, commit, as);\n  await writeUpstream' '  await writeUpstream' --replace 'const why = whyFailed(`git push to ${remote}`, ended, cli.limitMs);\n  if (why !== null) {' 'const why = whyFailed(`git push to ${remote}`, ended, cli.limitMs);\n  if (false) {' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pull-request.test.ts test/release-settle-github.test.ts" --cwd <root>/apps/desktop --out <scratch>/mut-seam-push
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (43.6s)
```

In that block `\n` stands for the new line each pair held as typed.
