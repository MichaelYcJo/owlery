# Phase 3: 1798017255-a-closing-release-waits-for-work-the-person-kept

## What this phase found

**A17, in a commit of its own (6d46724de).** `apps/desktop/src/daemon/release-left-out.ts#mayLeaveOut` now finds the routings that answer by one function, `answering`, asked once for the worktree and once for the branch's head. The worktree is still read first. The state H1 leaves outside is named in the function's docstring and in the hold's paragraph of both editions, and a case holds it.

**Gaps of the frame, and what the code does there.** The proofer reads them.

| State | What the code does |
|---|---|
| The worktree stands on a newer commit of the release's branch than the one the work's branch last shared with it, as detached there | The close waits for a routing that commit shows under another name and that keeps the merge with the person, since the last shared commit lacks it. This is H1's letter, and it errs to the wait. |
| `git describe` exits alike where no tag stands and where it could not read | Where it fails, `apps/desktop/src/daemon/settle.ts#newestTag` asks git for the list of the release tags the commit reaches. An empty list is a repository with no release tag, as before. With a tag on the list, or with no list read, the read fails with git's words. The command a person runs for the settle reads the tag by the same function. |
| The watch calls `gh` for a work item in more places than the read of its pull request: the read of one the look finds, the output of a failed check, and the comments | Each runs in the repository's folder where the worktree's is gone (`apps/desktop/src/daemon/daemon-pull-request.ts#ghFolder`). *Scope* item 5 names the pull request's read alone. A read that then failed at the next step would have stored a pull request with its failed check unread. |
| A pull request read where the worktree is gone reaches the merge and the rewrite of the body, which it did not before | Neither acts: both look for the work item's directory in the worktree and find none. Where a rewrite was owed, the pull request says that the worktree holds no directory of the records, which is so. |

**The release branch's own work (H2).** The close gives a directory whose routing names the release's branch a reason of its own, after the read of the records gave none. `liftsHold` is asked with the reasons the close gave, so a settle a person closed at a tip that holds only such a directory lifts nothing. A case in `apps/desktop/test/daemon-release-settle.test.ts` holds it.

**Comments and cases on the old rule.** The case of `apps/desktop/test/release-hold.test.ts` that let an `open` release's settled tip lift the hold is rewritten to H2. The row of `apps/desktop/test/daemon-release-left-out.test.ts` in which GitHub's list alone ended the wait is now one in which the watch stores the merge. The stand-in `git` that refuses calls moved to `apps/desktop/test/release-settle-world.ts#refusingGit`, since two files use it.

**File size.** `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/src/daemon/daemon-pull-request.ts`, 960 lines, 957 before. The three lines are `ghFolder`, which the watch's calls alone use, so the file holds the one subject it held.

**Runs.** Each command ran in `apps/desktop`. `<out>` is a folder of the crafter's scratch.

The new cases, seen red against the code before the phase. The first fails A9, both rows of A10, A12, the case of the release branch's own work, both A14 rows on a pull request closed without a merge, both rows of the watch, and the case of `test/settle.test.ts`. The two A14 rows on a merged pull request pass on both, since they hold what the removed exception gave. The second fails both rows of A17:

```
agentic red --from 2374cbec9 --timeout 1800 --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts test/daemon-release-left-out.test.ts test/daemon-pull-request.test.ts test/settle.test.ts -t #1837" src/daemon/daemon-release-close.ts src/daemon/release-hold.ts src/daemon/settle.ts src/daemon/daemon-pull-request.ts src/daemon/daemon-pull-request-comments.ts
agentic red: red (exit 1 with the paths as 2374cbec9 holds them, exit 0 at HEAD ca086e1dd; 0 of 5 paths did not stand at 2374cbec9, and 0 files of HEAD's were taken out; 118.3s)
agentic red --from 2374cbec9 --timeout 1800 --tests "node scripts/test-in-electron.mjs test/release-left-out.test.ts" src/daemon/release-left-out.ts
agentic red: red (exit 1 with the paths as 2374cbec9 holds them, exit 0 at HEAD ca086e1dd; 0 of 1 paths did not stand at 2374cbec9, and 0 files of HEAD's were taken out; 92.4s)
```

The units and the seams, broken at ca086e1dd:

```
agentic mutate src/daemon/release-left-out.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/release-left-out.test.ts" --replace '  if (own.length > 0) return own;' '' --replace 'if (routings.size > 0) {' 'if (routings.size > 99) {' --replace '!before.every(' '!before.some(' --replace '["merge-base", "--all", head, tip]' '["merge-base", head, tip]' --replace 'if (routings.get(directory)?.merge !== "Owlery") return false;' '' --replace 'if (rows !== null) routings.set' 'if (rows !== null && rows.branch === "x") routings.set'
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (15.3s)
agentic mutate src/daemon/release-hold.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/release-hold.test.ts" --replace '<the rule of liftsHold>' 'unsettled.length > 0 || version.is === "moves"' --replace '<the same>' 'unsettled.some(({ why }) => why === null)' --replace '<the same>' 'unsettled.some(({ why }) => why === null) || version.is !== "holds"'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.1s)
agentic mutate src/daemon/settle.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/settle.test.ts" --replace '.trim() === "") return null;' '.trim() !== "x") return null;' --replace '<the line that asks for the list>' ''
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.9s)
agentic mutate src/daemon/daemon-release-close.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts test/daemon-release-left-out.test.ts -t #1837" --replace 'if (settleClosed && liftsHold({ unsettled: waitsFor, version }))' 'if (settleClosed && !owed.owed)' --replace 'liftsHold({ unsettled: waitsFor, version })' 'liftsHold({ unsettled, version })' --replace 'state: item.pullRequest.state };' 'state: "open" };'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (594.7s)
agentic mutate src/daemon/settle.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts -t A12" --replace '.trim() === "") return null;' '.trim() !== "x") return null;'
red: the cases failed against the mutation (exit 1) (79.0s)
agentic mutate src/daemon/daemon-pull-request.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/daemon-pull-request.test.ts -t #1837" --replace '<the folder of each of the five calls: the read, the look's read, the comments after each, the output of a check>' '<item.worktree>'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (258.2s)
```

The mutant that survived takes away that a routing of the branch's name answers alone. 8dee47451 adds a case for it to `test/release-left-out.test.ts`, and against that case:

```
agentic mutate src/daemon/release-left-out.ts --timeout 160 --tests "node scripts/test-in-electron.mjs test/release-left-out.test.ts" --replace '  if (own.length > 0) return own;' ''
red: the cases failed against the mutation (exit 1) (4.5s)
```

The files `node apps/desktop/scripts/tests-reading.mjs <the paths changed since 2374cbec9>` prints, run once at 8dee47451. After it, 83236e0e3 changes comments alone:

- The files of the layers `logic`, `process`, `daemon` and `pty`, through `node scripts/test-in-electron.mjs`: exit 0, 1938 passed, 7 skipped.
- The built-app files, through `OWLERY_BACKGROUND=1 pnpm run test:app <files>`: exit 0, 473 passed, 20 skipped.
- `pnpm run typecheck`: exit 0. From the repository's top, `node scripts/documents-check.mjs`: exit 0.
- `git grep -n '#1837' -- docs/architecture.md docs/architecture.ko.md` prints nothing.

**The run on the real path (A14).** `apps/desktop/src/daemon/daemon.ts#Daemon`, bundled from the sources e63813c2c holds, with a stand-in for the role adapter and no client, ran in a scratch folder on a clone of this repository whose remote is GitHub's, with the person's own `gh`. Before `gh` stood a script that let through only `pr view`, `pr list`, `repo view` and a GraphQL query, so nothing could be written to GitHub. The store held one work item whose worktree's folder does not stand and whose pull request #1852 it read open. GitHub reads #1852 closed without a merge.

| Tree | What the store held after the daemon's first read of the pull request |
|---|---|
| e63813c2c | `closed`, no failure, GitHub's head. The one read of it ran in the clone's folder |
| 2374cbec9, before the phase | `open`, with the failure "gh pr view did not start", since its folder does not stand |

The script refused one more read of the daemon, through `gh api`, which the result does not rest on. The run shows the watch's store. That the close then names the pull request as closed without a merge is held by A14's cases, with a stand-in for GitHub.
