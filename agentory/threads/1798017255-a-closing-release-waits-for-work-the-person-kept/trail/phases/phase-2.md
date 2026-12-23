# Phase 2: 1798017255-a-closing-release-waits-for-work-the-person-kept

## What this phase found

**The unit (the `left to the build` row of `frame/plan.md` *Alternatives considered* on its names, arguments and order).** `apps/desktop/src/daemon/release-left-out.ts#mayLeaveOut` takes the repository's folder, the close's git and the tip, and the work item's branch and worktree. It reads the worktree before the branch's head. The window's rename moves the branch in git, then rewrites the worktree's routing, then stores the new name, so a close that meets that routing under its new name while it still holds the old name finds no such branch, and waits.

**States that A1 to A8 do not name, and what the code does there.** Judged against H1 and the row "A state of the branch that A1 to A8 do not name" of `frame/plan.md`. The proofer reads them.

| State | What the close does |
|---|---|
| A `routing.md` stands in the worktree and cannot be read: a link, no plain file, over the size Owlery reads, or refused by the system | It waits, since which branch that routing names is not known. A link committed at the branch's head counts as no routing, as before. |
| The worktree's records root has lost its `README.md` | Its routings are read all the same. The watch reads none there and so merges nothing. |
| Git names several last shared commits, after merges both ways | It counts each routing that one of them lacks, so it can wait for work A5 would let it ship beside. That ends when the work commits a routing of its own. H1 names one shared commit, and which one git prints first is no fact to ship on. |
| The last shared commit holds the directory with no routing that reads, and the branch added one | It counts that routing. H1 speaks of a directory the shared commit does not hold, and A6 of a routing the branch's commits added. The code takes A6's words, which wait in more states. |
| A read of the close is under way while the branch is renamed | That read waits and names the work item, and the next read goes on. A4's case met this, so it holds the release's end and no sentence. |
| **The release already holds the work's directory**, as after an earlier pull request of the same branch merged, the branch is then renamed with its commit refused, and the worktree does not show the routing | **It ships beside the work, whoever keeps the merge.** H1 counts only what the branch added since the last shared commit. While the worktree stands with its routing, the close waits. |
| **The routing was never committed** and stands in the worktree under another name than the branch's, as where the window's rename could not rewrite it | **It ships beside the work, whoever keeps the merge.** H1 reads the worktree by the branch's name alone. |

The two rows in bold follow H1 as it stands. Whether H1 should hold the close there too is a design choice the frame did not state, and the orchestrator reads it.

**Cases.** A1 to A5 are in `apps/desktop/test/daemon-release-left-out.test.ts`. The states above that a call can show are in the new `apps/desktop/test/release-left-out.test.ts`, which the `check:` line of the paragraph on the hold now names. The moved cases of A7 on a call of git that fails now delete the worktree's routing first. With it standing, the worktree alone keeps the merge and git is never asked, so they would have passed whatever a failed call gave. For the same reason the moved row on a second routing at the head now removes the worktree's folder, and a case of the new file holds two routings in a worktree.

**Comments rewritten (the `left to the build` row on them).** `HeldItem.keepsMerge` and `heldBack` in `apps/desktop/src/daemon/release-hold.ts`, the docstring of `openClose` in `apps/desktop/src/daemon/daemon-release-close.ts`, and the header of `apps/desktop/test/daemon-release-left-out.test.ts`.

**Left for phase 3.** The sentence of both editions that names one failed read as lifting the hold, with the issue's number, stands, as does the close's own reading of a merge from GitHub's list.

**Runs.** Each command ran in `apps/desktop` at 25ae8ffd4. `<out>` is a folder of the crafter's scratch.

The cases of A1, A2 and A3, seen red against the close before the change:

```
agentic red --from d5873b107 --timeout 1800 --tests "node scripts/test-in-electron.mjs test/daemon-release-left-out.test.ts -t A[123]" src/daemon/daemon-release-close.ts
agentic red: red (exit 1 with the paths as d5873b107 holds them, exit 0 at HEAD 25ae8ffd4; 0 of 1 paths did not stand at d5873b107, and 0 files of HEAD's were taken out; 231.9s)
```

The module's units, broken under the cases that call it. In the order of the mutants, a case of `test/release-left-out.test.ts` fails for the two commits that share none, the two last shared commits, the two routings of a worktree, the plain file in the records, the link, the failed read, and the directory the release holds with no routing:

```
agentic mutate src/daemon/release-left-out.ts --timeout 1500 --out <out> --tests "node scripts/test-in-electron.mjs test/release-left-out.test.ts --bail 1" --replace 'if (answering.length === 0) {' 'if (answering.length === 0 && declared.size > 0) {' --replace '!before.every(' '!before.some(' --replace '?? []).every((name)' '?? []).some((name)' --replace 'if (code === "ENOENT" || code === "ENOTDIR") return null;' 'if (code === "ENOENT") return null;' --replace '    throw error;' '    return null;' --replace '<the catch of mayLeaveOut, return false>' '<return true>' --replace 'held.has(directory)' '(held.has(directory) || directory.endsWith("2-empty"))'
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (405.1s)
```

The same module under the daemon's cases. In the order of the mutants, the failing cases are A3's; the three of A2; the two of A5; those of A7, with the two that end a wait for work whose branch is gone; A4's, with the two that ship beside work Owlery has; and the row on a second routing at the head:

```
agentic mutate src/daemon/release-left-out.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/daemon-release-left-out.test.ts" --replace 'return worktreeGives(worktree, branch) && ' 'return ' --replace 'if (answering.length === 0) {' 'if (Date.now() < 0) {' --replace 'answering = [...declared.keys()].filter((directory) => !before.every((held) => held.has(directory)));' 'answering = [...declared.keys()].filter(() => before.length > 0);' --replace '<the catch of mayLeaveOut, return false>' '<return true>' --replace 'rows.merge === "Owlery"' 'rows.merge === null' --replace 'of answering)' 'of answering.slice(-1))'
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (918.1s)
```

The seam, the call of `mayLeaveOut` in `apps/desktop/src/daemon/daemon-release-close.ts#ReleaseCloseSubject.openClose`:

```
agentic mutate src/daemon/daemon-release-close.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/daemon-release-left-out.test.ts" --replace '(await mayLeaveOut({ folder, git, tip }, item))' 'mayLeaveOut !== undefined'
red: the cases failed against the mutation (exit 1) (403.3s)
```

The row on a routing that declares no route, which rests on `apps/desktop/src/daemon/settle-removal.ts#declaredAt`:

```
agentic mutate src/daemon/settle-removal.ts --timeout 1800 --out <out> --tests "node scripts/test-in-electron.mjs test/release-left-out.test.ts" --replace 'if (branch !== null) declared.set(directory, branch);' 'declared.set(directory, branch ?? "");'
red: the cases failed against the mutation (exit 1) (6.0s)
```

The files `node apps/desktop/scripts/tests-reading.mjs <the paths of 25ae8ffd4>` prints, run once:

- The files of the layers `logic`, `process`, `daemon` and `pty`, through `node scripts/test-in-electron.mjs`: exit 1, 1784 passed, 7 skipped, 1 failed. The failed case, of `test/daemon-resume.test.ts`, read "A session did not end in time". That file run alone after: exit 0, 14 passed.
- The built-app files, through `OWLERY_BACKGROUND=1 pnpm run test:app <files>`: exit 1, 472 passed, 20 skipped, 1 failed. The failed case, of `test/machine-dialog.test.ts`, waited for 5 tabs on a page that had loaded anew. That file run alone after: exit 0, 15 passed.
- `pnpm run typecheck`: exit 0. From the repository's top, `node scripts/documents-check.mjs`: exit 0.
