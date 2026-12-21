# Phase 3: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

## What this phase found

### The frame before the build

The frame holds against the tree at `821c0f3dc` in every part phase 3 builds, but for the place of the settle's worktree below. Each path *Technical context* names for *Scope* items 4 and 5 stands or is new in this phase. The correction row of 2026-12-21, which gives the settle's version move to #1698, touches nothing phase 3 builds.

`daemon-release-settle.ts#startSettle` now reads the tip with `readJudgmentTip` and decides with `judgmentRead` in place of `settleRead`. `release-settle.ts#settleStep` gains the step `judge`, taken where a judgment is owed and no pull request of the tip's settle is listed, before the arm that names the kept directories, as phase 2's record asked. The judgment runs in the background (`daemon-release-settle-judgment.ts#SettleJudgments`): the close reads one release at a time, and a session that runs for minutes would hold every other release's read. While it runs, each read of the release says `judgmentSays.working`. Once it ended well, the subject reads the release's close again at once, and that read pushes the branch and opens the pull request.

### A departure: the settle's worktree stands under Owlery's folder of worktrees

*Scope* item 4 places the worktree "under the daemon's own folder". `daemon-role-sessions.ts#commandsOf` gives every role session's commands the daemon's run folder as a place they may not read, so a settler's commands could not read its own worktree there, and H1's grant runs commands in the worktree. `release-settle-worktree.ts#makeSettleWorktree` places it at `<worktrees root>/<the clone's folder name>/.owlery-settle-<8 hex digits>`, `<worktrees root>` being `worktrees.ts#worktreesRoot`, where Owlery's ready worktrees stand, and the dot keeps the name apart from every slug of a title. The readers are the proofer, the inspector, and phase 4, whose cleanup of A13 looks for the worktrees there by the prefix and by git's lock reason `owlery settle worktree`. The documents judged against are `frame/design.md` *Scope* item 4 and H1.

### Gaps filled

- **No hook at the worktree's add.** H3 says the judgment's commit runs no hook, and `git commit-tree` runs none. `git worktree add` runs the repository's `post-checkout` hook, so the add runs with `core.hooksPath` set to `/dev/null` through git's environment (`GIT_CONFIG_COUNT`), which keeps git's words of a failure opening `git worktree`. Judged against H3: no person works in the worktree.
- **A settle's branch taken with no account.** H5 puts the session's account in the body. A branch that already holds a settle of the tip with a judgment's commit (A12) was written by another daemon, or by this one before it restarted, and the daemon holds no account of it. `judgedBody` takes the account as `null` there and writes `NO_ACCOUNT_SAYS` under the heading in place of the fenced block. The readers are the person at the pull request and phase 4. Judged against H5 and A12.
- **The judged paragraph names the first commit.** Phase 2's paragraph said the session wrote "in the commit under the removal's". Where the removal at the judgment's commit removes nothing, the branch holds the judgment's commit alone (`release-settle-github.ts#pushSettle`), so the paragraph now says "in this pull request's first commit". Judged against H4 and H5.
- **The sentence while the session runs.** Phase 2 built none for it, and *Scope* item 5 names one judgment at a time. `judgmentSays.working(version, tip)` says that a settler's session works at the tip and that Owlery opens the pull request once it ends. `judgeSettle`, `SettleJudgments.begin`'s one caller, begins no judgment while one runs, and that caller is what holds one judgment at a time. Phase 4's sentences of A8 and A13 stand beside it.
- **The session begun for the repository in another folder.** `RoleSessionsSubject.beginForRepository` takes an optional role and folder. The folder's writable place is read by `writableOf`, as a work item's session's is. Without them it runs the orchestrator in the repository's folder, as before.

### Decisions of the build

- **H4's reading in one place.** `release-settle-github.ts#readSettleBranch` reads a settle's branch as `pushed`, `taken` or `other` by H4, with the commit the judgment's commit is where it holds one. It reads the judgment's commit through a `JudgmentShape` the daemon gives: which paths the judgment's commit takes, read with `judgmentPaths` of the tip's policy root and directories, and the removal at a commit. A diff from the tip that is empty reads as no judgment's commit. `pushSettle` takes the judged commit and pushes the removal's commit on it, or the judged commit alone where the removal removes nothing, and its read of a branch another daemon pushed first goes through the same shape, so A12's third sentence holds for a judged settle as for the removal alone. Judged against H4 and A12.
- **The paths a session changed.** `judgmentCommit` lists them in an index file of its own read from the tip, with `git add --all` over the worktree and `git diff --cached --no-renames`, so a moved file lists both its sides, as phase 2's record asked. It adds the paths it takes to a second index each as `:(literal)<path>`, so a policy root whose name holds a pattern's character takes no other path. Judged against H3 and A9.
- **A judgment that ended with no commit (A11).** The release keeps the judgment's end, and `startSettle` reads no judgment owed where that end is of the tip and holds no commit, so the settle is the removal alone on the tip, as before.
- **The world of the daemon's settle cases moved into a helper.** `test/daemon-release-settle.test.ts` and the new `test/daemon-release-settle-judgment.test.ts` share one world, so it moved, unchanged but for the exports and the options a case adds to its daemon, into `test/release-settle-world.ts`, as `test/merge-pull-request-cases.ts` and `test/ready-keeper.ts` hold worlds for several files.
- **A failed worktree add.** git removes what it made of a worktree whose add failed, so `makeSettleWorktree` throws git's words and runs no removal of its own (`90b027dca`).

### Row 22 of *Alternatives considered*

Phase 3 changed no place outside the policy root that states what the work changes.

### What the next phases need

- **A session that does not end well.** `SettleJudgments` drops the release's judgment where the session did not finish, could not begin, or git made no worktree or commit, and the daemon's log names the last three. The close's next timed read then begins a new session at the same tip, at every read. Phase 4's A7 and A8 hold a tip judged once and the sentence of the stop. The mutation that removes the check of the session's state survives for that reason, below.
- **Owlery's merge of a judged settle.** `openSettle` says that the judged settle's pull request waits for the person, and the body says Owlery does not merge it. `settleStep`'s arm `merge` does not yet tell a judged settle apart, so where the release's answer gives Owlery the merge, a later read would merge it. Phase 4's A10 holds it. The mutation of the sentence survives for that reason, below.
- **The daemon's close.** `SettleJudgments.close` stops waiting for the session and leaves its worktree where it stands, for phase 4's A13.
- **The grant's refusal names a work item.** `role-grants.ts`'s refusal of a write outside the settler's folder says "only inside the work item's worktree", which `role-grants.test.ts` and `daemon-role-sessions-grants.test.ts` pin. A settle's worktree is no work item's. Phase 3 leaves the sentence, since its prompt names the worktree by its path (`judgmentPrompt`), and a later phase or a follow-up may word it for a folder of no work item.
- **The memos after the session.** `memosLeftUnread`, built in phase 2, is not called yet. Phase 4's A6 reads the directories at the judgment's commit, which `removalAt` already reads in `daemon-release-settle.ts`.

### Each new case seen red, and each break

Every mutant below ran in `apps/desktop`, as one batch per file, with its output under `<scratch>/mutants-<name>`, `<scratch>` being this phase's scratch directory. Two batches ran at once more than once. Where both mutated files feed one test file, the verdicts of the second batch are clouded, and those mutants were run again alone, below.

`release-settle-worktree.ts`: the hooks turned off, the lock, `--no-renames`, the bound of no commit, the literal paths, the commit's parent and trailer, the double force of the removal, and the add's pathspec. The literal paths and the pathspec `.` survived. The pathspec `.` is equivalent: git runs in the worktree's top, where `.` and `:/` name the same paths:

```
agentic mutate src/daemon/release-settle-worktree.ts --replace 'env: { ...reach.cli.env, GIT_CONFIG_COUNT: "1", GIT_CONFIG_KEY_0: "core.hooksPath", GIT_CONFIG_VALUE_0: "/dev/null" } }' 'env: { ...reach.cli.env } }' --replace '"--lock", "--reason", SETTLE_WORKTREE_REASON, ' '' --replace '"--name-only", "--no-renames", "-z", given.tip' '"--name-only", "-z", given.tip' --replace 'if (takes.length === 0) return { commit: null, takes, leaves };' '' --replace '.map((path) => `:(literal)${path}`)' '' --replace '"commit-tree", tree, "-p", given.tip,' '"commit-tree", tree,' --replace ', "-m", SETTLE_TRAILER]' ']' --replace '["worktree", "remove", "--force", "--force", worktree]' '["worktree", "remove", "--force", worktree]' --replace 'await every(["add", "--all", "--", ":/"]);' 'await every(["add", "--all", "--", "."]);' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-worktree.test.ts" --timeout 1500 --out <scratch>/mutants-worktree
agentic mutate: 9 mutants, 7 red, 2 SURVIVED, 0 with no verdict (392.8s)
```

Commit `9d6fb6277` added the case opening "adds each path it takes as itself", whose policy root is `d*s`. The break of the literal paths is red against it:

```
agentic mutate src/daemon/release-settle-worktree.ts --replace '.map((path) => `:(literal)${path}`)' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-worktree.test.ts" --timeout 1500 --out <scratch>/mutants-worktree-2
red: the cases failed against the mutation (exit 1) (14.5s)
```

`release-settle.ts#settleStep`'s step `judge`, which the close and the daemon's cases read:

```
agentic mutate src/daemon/release-settle.ts --replace 'if (judge && found === null) return { does: "judge" };' 'if (judge) return { does: "judge" };' --replace 'if (judge && found === null) return { does: "judge" };' 'if (found === null) return { does: "judge" };' --replace 'if (judge && found === null) return { does: "judge" };' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle.test.ts" --timeout 1500 --out <scratch>/mutants-step
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.8s)
```

`release-settle-github.ts`: H4's empty diff, the one parent, the grandparent that is the tip, the judgment under the removal, the judgment on the tip, the judged commit pushed alone, and the judged commit of `taken` and `pushed`. The grandparent survived:

```
agentic mutate src/daemon/release-settle-github.ts --replace 'return paths.length > 0 && shape.takes(paths);' 'return shape.takes(paths);' --replace '  if (parents.length !== 1) return null;
  const parent' '  const parent' --replace 'if (grand.length !== 1 || grand[0] !== tip || !(await judgment(parent))) return null;' 'if (grand.length !== 1 || !(await judgment(parent))) return null;' --replace 'if (grand.length !== 1 || grand[0] !== tip || !(await judgment(parent))) return null;' 'if (grand.length !== 1 || grand[0] !== tip) return null;' --replace 'return (await judgment(commit)) ? { judged: commit } : null;' 'return { judged: commit };' --replace 'judged !== undefined && given.removes.length === 0 ? judged :' 'false ? judged :' --replace '{ stands: "taken", commit, judged: settle.judged }' '{ stands: "taken", commit, judged: null }' --replace 'return { stands: "pushed", commit, judged: judged ?? null };' 'return { stands: "pushed", commit, judged: null };' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-github.test.ts" --timeout 1500 --out <scratch>/mutants-github
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (384.1s)
```

Commit `9d6fb6277` added the form `under`, a removal on a judgment's commit that stands on another judgment's commit. The break is red against it:

```
agentic mutate src/daemon/release-settle-github.ts --replace 'if (grand.length !== 1 || grand[0] !== tip || !(await judgment(parent))) return null;' 'if (grand.length !== 1 || !(await judgment(parent))) return null;' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-github.test.ts" --timeout 1500 --out <scratch>/mutants-github-2
red: the cases failed against the mutation (exit 1) (23.6s)
```

`daemon-role-sessions.ts#beginForRepository`'s folder, role and writable place:

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace 'const folder = at?.folder ?? repository.folder;' 'const folder = repository.folder;' --replace 'const role = at?.role ?? ORCHESTRATOR;' 'const role = ORCHESTRATOR;' --replace 'const writable = this.writableOf(role, folder, null);' 'const writable = this.writableOf(role, repository.folder, null);' --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-role-sessions-repository.test.ts" --timeout 1500 --out <scratch>/mutants-roles
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (462.8s)
```

`release-settle-judgment.ts#judgedBody` with no account:

```
agentic mutate src/daemon/release-settle-judgment.ts --replace '  if (given.account === null) return [...head, NO_ACCOUNT_SAYS, ...(tail.length === 0 ? [] : ["", ...tail])].join("\n");' '' --replace '  if (given.account === null) return [...head, NO_ACCOUNT_SAYS, ...(tail.length === 0 ? [] : ["", ...tail])].join("\n");' '  if (given.account === null) return [...head, NO_ACCOUNT_SAYS, ...tail].join("\n");' --tests "node scripts/test-in-electron.mjs --bail=1 test/release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-body
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

`daemon-release-settle-judgment.ts`: the worktree's removal, the settler's role and folder, the account, the read again at the end, and the session's state. The batch printed `5 mutants, 5 red`, but its last two mutants ran while the batch above had `beginForRepository` mutated, and their cases failed on that. Its first three ran before that batch wrote any mutant:

```
agentic mutate src/daemon/daemon-release-settle-judgment.ts --replace '      if (!this.closing.signal.aborted) await removeSettleWorktree(reach, worktree);' '      if (false) await removeSettleWorktree(reach, worktree);' --replace '{ role: SETTLER, folder: worktree }' 'null' --replace 'account: session.info.answer };' 'account: "" };' --replace '} else if (!this.closing.signal.aborted) this.uses.reread(release.id);' '}' --replace '      if (session.info.state !== "finished") return;' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-judgments
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (271.9s)
```

Run again alone, both survived:

```
agentic mutate src/daemon/daemon-release-settle-judgment.ts --replace '} else if (!this.closing.signal.aborted) this.uses.reread(release.id);' '}' --replace '      if (session.info.state !== "finished") return;' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-judgments-2
agentic mutate: 2 mutants, 0 red, 2 SURVIVED, 0 with no verdict (29.2s)
```

Commit `de9b099be` gave the case opening "judges a tip whose every directory the close keeps" a daemon whose timed read does not come within the case, so only the read the judgment's end asks for pushes the settle. The break of that read is red against it:

```
agentic mutate src/daemon/daemon-release-settle-judgment.ts --replace '} else if (!this.closing.signal.aborted) this.uses.reread(release.id);' '}' --tests "node scripts/test-in-electron.mjs --bail=1 --testTimeout=20000 test/daemon-release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-judgments-3
red: the cases failed against the mutation (exit 1) (47.5s)
```

The check of the session's state still survives: a session the fake adapter ends finishes, and phase 4's A8 is the case of one that does not.

`daemon-release-settle.ts`: the judgment held off where a judgment of the tip ended with no commit, and owed never; the removal at a judged commit in the shape; the shape's paths; the account in the body; the branch taken before a session; the sentence while one works; the sentence of Owlery's merge; the branch of another commit; the body of a settle with no judgment; and the removal pushed on the judged commit:

```
agentic mutate src/daemon/daemon-release-settle.ts --replace 'const judge = judgmentOwed(atTip) && !(judged.judgment?.tip === facts.tip && judged.judgment.end?.commit === null);' 'const judge = judgmentOwed(atTip);' --replace 'const judge = judgmentOwed(atTip) && !(judged.judgment?.tip === facts.tip && judged.judgment.end?.commit === null);' 'const judge = false;' --replace 'removesAt: async (commit) => (commit === atTip.commit ? removal.removes : (await removalAt(facts, commit)).removes),' 'removesAt: async () => removal.removes,' --replace '.leaves.length === 0,' '.leaves.length >= 0,' --replace 'account: own?.account ?? null' 'account: null' --replace '    if (standing !== null) return openSettle(facts, standing);' '' --replace '  if (judgment !== undefined && judgment.end === null) return judgmentSays.working(release.version, judgment.tip);' '' --replace 'releaseMergeOf(release) === "owlery" && pushed.judged === null ?' 'releaseMergeOf(release) === "owlery" ?' --replace 'if (pushed.stands === "other") return' 'if (false) return' --replace '  if (judged === null) return settleBody(release, removal.removes, removal.keeps);' '' --replace 'removes: at.removes, judged: commit' 'removes: facts.removal.removes, judged: commit' --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-daemon-settle
agentic mutate: 11 mutants, 9 red, 2 SURVIVED, 0 with no verdict (545.0s)
```

The sentence while a session works survived: the fake adapter's session ended before the next read. Commit `41953090c` slows that session in the case opening "runs one settler's session" so that it spans several reads, and the break is red against it:

```
agentic mutate src/daemon/daemon-release-settle.ts --replace '  if (judgment !== undefined && judgment.end === null) return judgmentSays.working(release.version, judgment.tip);' '' --tests "node scripts/test-in-electron.mjs --bail=1 test/daemon-release-settle-judgment.test.ts" --timeout 1500 --out <scratch>/mutants-daemon-settle-2
red: the cases failed against the mutation (exit 1) (42.9s)
```

The sentence of Owlery's merge still survives, since no case gives Owlery the release's merge with a judged settle. That is phase 4's A10, above.

The seams the change touches: `settleStep`'s step and `startSettle`'s `judge` are broken above. `daemon-release-close.ts` gives the subject its `SettleJudgments` with the role sessions and the folder of worktrees, which every case of `daemon-release-settle-judgment.test.ts` crosses end to end, and `test/daemon-release-settle.test.ts` holds the settle with no judgment owed as before.

### The runs of the phase

- `pnpm run typecheck` in `apps/desktop` at `de9b099be`: exit 0 (executed).
- `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since `821c0f3dc` printed 211 test files, built-app files among them. `node scripts/test-in-electron.mjs <the 211 files>` in `apps/desktop` at `de9b099be` (executed) printed `Test Files  203 passed | 8 skipped (211)` and `Tests  1986 passed | 14 skipped (2000)`, and exit 0. The eight files skipped whole run only under a variable of their own (`docs/testing.md` *The layers*). The sandbox refused no file of the layers `daemon`, `pty` and `app`, so no row of `gaps.md` stands for one.
- No path of the change is one the `screenshots` entry of `Check inputs` selects, so no screenshot run is owed.
- `agentory/config.json` holds no `Fast checks` key, so no fast check ran over the tree.
- `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/test/role-bundle-texts.test.ts` alone, which this phase did not change.
