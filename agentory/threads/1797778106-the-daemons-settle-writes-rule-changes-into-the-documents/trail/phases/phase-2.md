# Phase 2: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

## What this phase found

### The frame before the build

The frame holds against the tree at `5fd22057f` in every part phase 2 builds. Each path *Technical context* names for *Scope* items 2 and 3 stands. The correction row of 2026-12-21, which gives the settle's version move to #1698, touches nothing phase 2 builds.

Phase 2 builds the decisions and the reads and wires neither into the daemon. `daemon-release-settle.ts#startSettle` still calls `release-settle.ts#settleRead`, so a settle with the setting on behaves as before this phase.

### A gap filled: the prompt names the worktree

H2 lists what the prompt hands the session and names no worktree. Phase 1's `apps/desktop/role-bundle/agents/settler.md` *What your prompt hands you* says the prompt names the worktree by the absolute path of its top, and the settler reads every other path from that top. `release-settle-judgment.ts#judgmentPrompt` takes the worktree's path and names it in its first paragraph, as `release-proposal.ts#proposalPrompt` names its checkout. The scratch folder stays the daemon's paragraph of the grant, as phase 1 left it. The readers are the builder of phase 3, which makes the worktree and passes its path, and the proofer. The documents judged against are `frame/design.md` H2 and the settler's definition.

### The choice taken from row 21 of *Alternatives considered*

Row 21 leaves to the build what the policy root is where `config.json` at the tip is no JSON, or its key names a path outside the tree. `release-settle-judgment-git.ts#policyRootOf` reads it as the pull request check does (`pr-check/lib/config.py#policy_root`): the value without a leading `./` or a trailing `/`, and `docs` where the file is missing, is no JSON object, holds no such key, holds a value that is no string or is empty, or holds an absolute path or a part `..`. A `config.json` that is no file of the commit, a folder among them, reads as missing.

One case departs from the check. A value with a part `.`, such as `.` alone, reads as `docs`, where the check keeps `.`. A policy root of `.` would make the judgment's commit take every path the session changed, and H3 restricts that commit to documents and memos. The proofer and the inspector read this choice here. The documents judged against are `frame/design.md` H3 and the paragraph above its scenario table, which defines the policy root.

### The parts of *Scope* item 2 phase 2 built beyond its scenarios

*Scope* item 2 places the body of the pull request (H5) and the row's sentences in `release-settle-judgment.ts`, and phase 2's row delivers *Scope* item 2. A16's body sentence needs the body, so `judgedBody` stands in phase 2 and phase 3 calls it. H5 lists the parts of the body and leaves out the second paragraph of today's body, which says the settle writes no rule change, so `judgedBody` does not hold it. The row's sentences of A8, A10 and A13 are phase 4's scenarios and are not built. Of the sentences, phase 2 builds only A6's, `judgmentSays.unread`.

To share the parts, `release-settle.ts` gives the opening paragraph as `settleOpening` and the directories' lines as `settleDirectories`. `settleBody` is composed of them and gives the same text wherever it removes a directory, which every settle that starts does (the cases of `release-settle.test.ts` hold it). `settleDirectories` writes the heading `## Directories it removes` only where the removal removes one, since a judged settle whose rows all stay open removes none.

### Reads shared with the removal rather than made again

`settle.ts#DirectoryAt` gains `memo`, the memo's reading that `readCommit` already made to give its reasons, and `settle-removal.ts#declaredAt` is exported. `readJudgmentTip` reads the directories and their memos through `readCommit` and the declared branches through `declaredAt`, so the judgment, the close and the removal read one commit by one reader. A directory `readCommit` cannot read, a link among them, stays one of the release's directories, and the prompt names why the reader cannot read it.

### A constraint found by trying: no detection of renames

`git log` detects renames by default. A commit that removes one work item's `routing.md` and adds another's, whose texts are alike, read as a rename and not as an add, so `--diff-filter=A` dropped that directory from the order. `mergeOrder` reads the log with `--no-renames`. A case holds it. In it, the commit that adds `6-f` removes `3-c`'s `routing.md`.

### What the next phases need

- **The read is not wired.** Phase 3 replaces `settleRead` with `judgmentRead` inside `startSettle`, which needs `readJudgmentTip` of the tip. Where the read holds only for a memo the settler rewrites, the removal at the tip may remove no directory. `release-settle.ts#settleStep` then says nothing or names the kept directories, so the judgment runs before that arm.
- **The paths a session changed.** `judgmentPaths` takes the paths as the caller lists them. A listing that detects renames would give one path for a rename, so the list is read with `--no-renames` or with both sides of each rename.
- **The memos after the session.** `memosLeftUnread` takes the directories `readJudgmentTip` reads at the tip and at the judgment's commit.
- **The body.** `judgedBody` takes the settler's account, the paths `judgmentPaths` leaves out, the policy root, and the removal read at the judgment's commit.
- **Row 22 of *Alternatives considered*.** Phase 2 changed no place outside the policy root that states what the work changes.

### Each new case seen red, and each break

Every mutant below ran in `apps/desktop`, as one batch per file, with its output under `<scratch>/mutants-<name>`, `<scratch>` being this phase's scratch directory.

The decisions of `release-settle-judgment.ts`: the memo readings rewritten, the read's merged work, the design under a policy root, the memo's reasons, the closed-rows words, the design's words, the memos and the root's prefix in the commit's paths, the memos left unread, the body's separator, cut, bound and A16 sentence, and the prompt's line of an unread directory:

```
agentic mutate src/daemon/release-settle-judgment.ts --replace 'const REWRITTEN: readonly MemoReading["is"][] = ["old form", "no block"];' 'const REWRITTEN: readonly MemoReading["is"][] = ["old form"];' --replace '|| (workMerged(workItems) && directories.some(rewrites));' '|| directories.some(rewrites);' --replace '(design && policyRoot !== null) ||' '(design) ||' --replace '(memo !== null && memoKeeps(memo).length > 0));' '(memo !== null && memo.is === "rows" && memoKeeps(memo).length > 0));' --replace 'if (memo.is === "rows" && under.length === 0) return' 'if (false) return' --replace 'const design = root === null ? [] :' 'const design = false ? [] :' --replace 'const taken = (path: string): boolean => memos.has(path) ||' 'const taken = (path: string): boolean =>' --replace '(policyRoot !== null && path.startsWith(`${policyRoot}/`));' '(policyRoot !== null && path.startsWith(policyRoot));' --replace 'atTip.filter((directory) => rewrites(directory) &&' 'atTip.filter((directory) =>' --replace '!["rows", "none"].includes(' '!["rows"].includes(' --replace '...(left.length > 0 && directories.length > 0 ? [""] : [])' '...([] as string[])' --replace 'if (end > 0 && last >= 0xd800 && last <= 0xdbff) end -= 1;' '' --replace 'limit - body("", true).length - 1)' 'limit - body("", true).length)' --replace 'given.policyRoot === null' 'false' --replace '...(directory.unread === null ? [] : [`Owlery' '...(true ? [] : [`Owlery' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment.test.ts --bail=1" --timeout 1500 --out <scratch>/mutants-judgment
agentic mutate: 15 mutants, 15 red, 0 SURVIVED, 0 with no verdict (32.2s)
```

The reads of `release-settle-judgment-git.ts`, first batch: the policy root's `./`, trailing `/`, `..`, `.` and no-string arms, its directory's mode, the design's depth, the first-parent line, the first add of a `routing.md`, the release branch's own work, the place of a directory no add placed, and the tag's bound. The design's depth, the directory's mode, the first add and the tag's bound survived:

```
agentic mutate src/daemon/release-settle-judgment-git.ts --replace 'while (path.startsWith("./")) path = path.slice(2);' '' --replace 'path = path.replace(/\/+$/u, "");' '' --replace 'parts.includes("..") || parts.includes(".")' 'parts.includes(".")' --replace '|| parts.includes(".")) return POLICY_DEFAULT;' ') return POLICY_DEFAULT;' --replace 'if (typeof value !== "string") return POLICY_DEFAULT;' 'if (typeof value !== "string") return "x";' --replace '?.mode === "040000" ? path : null;' '!== null ? path : null;' --replace 'if (parts.length === 3 &&' 'if (' --replace '"--first-parent", "--diff-merges=first-parent", ' '' --replace '&& !order.has(directory)) order.set' ') order.set' --replace '.filter(({ directory }) => declared.get(directory) !== branch)' '' --replace '?? order.size;' '?? -1;' --replace 'since === null ? commit : `${since}..${commit}`' 'commit' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --bail=1" --timeout 1500 --out <scratch>/mutants-git
agentic mutate: 12 mutants, 8 red, 4 SURVIVED, 0 with no verdict (45.2s)
```

Commit `924ac1e46` wrote the cases that each of the four breaks fails: in `release-settle-judgment-git.test.ts`, the case opening "lists the release's directories in the order their work merged since the tag" gained `2-b`'s `frame/design.md` as a folder, `6-f` added before the tag and again after it, and `3-c`'s `routing.md` removed and added again. The case opening "reads the policy root `config.json` names" gained a policy root that is a file. Writing them found the renames' constraint above, and the same commit adds `--no-renames`. The second batch breaks the four again, with `--no-renames` and the mode of `config.json`. That last mode survived:

```
agentic mutate src/daemon/release-settle-judgment-git.ts --replace '?.mode === "040000" ? path : null;' '!== null ? path : null;' --replace 'if (parts.length === 3 &&' 'if (' --replace '&& !order.has(directory)) order.set' ') order.set' --replace 'since === null ? commit : `${since}..${commit}`' 'commit' --replace '"--no-renames", ' '' --replace 'const text = config === null || !["100644", "100755"].includes(config.mode) ? null' 'const text = config === null ? null' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --bail=1" --timeout 1500 --out <scratch>/mutants-git-2
agentic mutate: 6 mutants, 5 red, 1 SURVIVED, 0 with no verdict (16.0s)
```

Commit `af769232f` added to the same case a commit whose `config.json` is a folder. The break is red against it:

```
agentic mutate src/daemon/release-settle-judgment-git.ts --replace 'const text = config === null || !["100644", "100755"].includes(config.mode) ? null' 'const text = config === null ? null' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --bail=1" --timeout 1500 --out <scratch>/mutants-git-3
red: the cases failed against the mutation (exit 1) (5.2s)
```

The seams the change touches. In `release-settle.ts`, the parts of the body and the read of merged work, which `release-settle.test.ts` and `release-settle-judgment.test.ts` read: `settleDirectories`' heading of removes and its separator, `workMerged`'s count of live work items, and `settleRead`'s call of it:

```
agentic mutate src/daemon/release-settle.ts --replace 'const lines = removes.length === 0 ? [] : ["## Directories it removes"' 'const lines = false ? [] : ["## Directories it removes"' --replace 'lines.push(...(lines.length === 0 ? [] : [""]), "## Directories it keeps", "");' 'lines.push("", "## Directories it keeps", "");' --replace 'return live.length > 0 && live.every(' 'return live.every(' --replace 'return workMerged(workItems) && unsettled.length > 0;' 'return unsettled.length > 0;' --tests "node scripts/test-in-electron.mjs test/release-settle.test.ts test/release-settle-judgment.test.ts --bail=1" --timeout 1500 --out <scratch>/mutants-seam-settle
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.9s)
```

`settle.ts#readCommit`'s new field `memo`, which `readJudgmentTip` reads, and its reasons, which the removal and the close read:

```
agentic mutate src/daemon/settle.ts --replace 'gaps: memo === null ? [] : memoKeeps(memo), memo });' 'gaps: memo === null ? [] : memoKeeps(memo), memo: null });' --replace 'gaps: memo === null ? [] : memoKeeps(memo), memo });' 'gaps: [], memo });' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts test/settle.test.ts test/settle-removal.test.ts --bail=1" --timeout 1500 --out <scratch>/mutants-seam-commit
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (20.3s)
```

`settle-removal.ts#declaredAt`, which `readJudgmentTip` now calls:

```
agentic mutate src/daemon/settle-removal.ts --replace 'if (branch !== null) declared.set(directory, branch);' 'if (false) declared.set(directory, branch);' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --bail=1" --timeout 1500 --out <scratch>/mutants-seam-declared
red: the cases failed against the mutation (exit 1) (4.7s)
```

### The runs of the phase

- `pnpm run typecheck` in `apps/desktop` at `af769232f`: exit 0 (executed).
- `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since `5fd22057f` printed 209 test files, built-app files among them. `node scripts/test-in-electron.mjs <the 209 files>` in `apps/desktop` at `af769232f` (executed) printed `Test Files  201 passed | 8 skipped (209)` and exit 0. The eight files skipped whole run only under a variable of their own, as the screenshots and the measurements do (`docs/testing.md` *The layers*).
- No path of the change is one the `screenshots` entry of `Check inputs` selects, so no screenshot run is owed.
- `agentory/config.json` holds no `Fast checks` key, so no fast check ran over the tree.
