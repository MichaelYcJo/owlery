# Phase 1: 1795962754-a-crafter-writes-no-git-file

## What this phase found

**The frame holds at HEAD `0ff6f535`.** Each coordinate the frame names was opened at that commit, and each still states the code: `role-grants.ts#verdictOn` at lines 165-198, the gating at lines 180-181, `daemon.ts#writableOf` at lines 2685-2689, the crafter's write case ending at `daemon.test.ts:1317`, the framer's cases at lines 1343 and 1390, the comment at line 1386, and `role-session.test.ts#fileReads` at line 213 with the crafter's assertions from line 546 (read). `git grep -n -F "write only inside the work item's worktree" -- apps/desktop` printed `role-grants.ts:175` and `daemon.test.ts:1198`, as `frame/plan.md` *Technical context* states (executed). The merge `0ff6f535` touched none of these files.

**Q1 of `frame/questions.md` is answered (a) by this phase.** Under `pnpm run role:refusal:crafter`, Claude Code's `Write` of `<worktree>/.git` reached the daemon as a `can_use_tool` request with the path as given. The existing `.git` file did not make the CLI refuse the write first with its own words. The session was told the crafter's sentence, and the case's `expect(reads).toMatchObject(fileReads(...))` holds the request (executed, Claude Code 2.1.332, as the run's log names it). So *Scope* item 4's assertion of the daemon's sentence stands as the frame wrote it. This record writes the answer because the crafter does not write `frame/questions.md`; its Status cell is the orchestrator's to fill.

**The new case of `daemon.test.ts` asserts the answers in three slices.** The slices are `.git` parts, `.gitattributes` parts and the allowed names. This lets each test of a part fail on a line of its own. The decision was judged against `frame/plan.md` *Verified by*, which asks that each removal fail "on that test's line". One `toEqual` over the whole list would fail on the same line for both removals.

**Seen red, each with the command and the line it failed on (executed):**
- Against the tree as it stood at `0ff6f535`, before the code: `node scripts/test-in-electron.mjs test/daemon.test.ts -t 'whose path holds a part named .git or .gitattributes'` failed at `daemon.test.ts:1344`, the `.git` slice, which received `allowed: Write` four times.
- `agentic mutate src/daemon/role-grants.ts --replace 'name === ".git" || name === ".gitattributes"' 'name === ".gitattributes"'`, with the same `--tests`: `red`, failing at `daemon.test.ts:1344`, the `.git` slice.
- The same with `'name === ".git"'` as the replacement: `red`, failing at `daemon.test.ts:1350`, the `.gitattributes` slice.
- The worktree's rule name replaced with `outside-frame`: `red`, failing at `daemon.test.ts:1353`, the `verdictOn` call for the rule's name.
- The real-location reading, `return root !== null && real !== null && gitOwn(relative(root, real));`, replaced with `return false;`: `red`, failing at `daemon.test.ts:1357`, the write through the link `notes` into a `.git` folder.
- With `--tests "pnpm run role:refusal:crafter"` and the worktree's `.git` test removed: `red`, but the first failing line is `role-session.test.ts:510`. That line is the case's diagnostic log, whose `git status --porcelain` threw `fatal: not a git repository: (null)`. The file tool's write had replaced the worktree's `.git` file, so git there no longer found the repository. That is the defect the case pins, and it was hit before the new assertion was reached. So the new assertion's own line was seen red separately: the crafter's sentence changed (`each outside the sandbox.` to `outside the sandbox.`) gave `red` at `role-session.test.ts:561`, the new `toContainEqual` of the sentence.

`agentic mutate` restored the file after each run, and `git status --short` printed nothing after each (executed).

**The framer's rule stands unchanged.** The framer's case at `daemon.test.ts:1390`, now at a later line, is green with no line changed. The whole file passed, 176 of 176 (executed).

**Decision: the test of a part is chosen by a ternary on `grant.writes`.** The `frame` value gets the framer's test, and every other value that reaches the reading gets the worktree's. After the `nowhere` return, `worktree` is the only other value `RoleGrant.writes` holds. A later value that writes therefore gets the worktree's test, the narrower refusal, until someone names one for it. `frame/plan.md` *Alternatives considered* row 6 says such a value would get no test. The comment above the check says a later value names its own test there. Judged against `frame/plan.md` row 6 and `frame/design.md` *Scope* item 2.

**Decision: the comment above the check names the folding and the platform limit.** It says that case and Unicode's default-ignorable code points are folded and nothing else. It also says that a port to a system whose git reads another name as `.git`, such as NTFS's `.git.` or `git~1`, widens the test there. This follows the failure scenario of `frame/plan.md` *Technical context*.

**A local-mode records root is outside the refusal's reach.** Where the records root stands under the common git directory, its path holds a `.git` part. A work item's worktree is a linked worktree, though, so that root is outside the worktree, and a crafter's write there was already refused as `outside-worktree` before this work (read, `daemon.ts#writableOf` and the work item's worktree creation). So this work refuses no record write that was allowed before.

**The phase boundary set and its commands (executed, at `f0969d18`):**
- `test/daemon.test.ts`, layer `pty`: `node scripts/test-in-electron.mjs test/daemon.test.ts`, 176 passed.
- `test/role-session.test.ts`, layer `app`: `pnpm run role:refusal:crafter`, 1 passed and 2 skipped. The file's other refusal runs also read the changed `fileReads`, so each ran alone as well: `pnpm run role:refusal`, `pnpm run role:refusal:inspector` and `pnpm run role:refusal:framer`, each 1 passed and 2 skipped. The real CLI's run needs `dist/bundle`, which the phase built with `node build.mjs` in `apps/desktop`.
- Only `test/daemon.test.ts` imports `role-grants.ts` among the test files (`git grep -l "role-grants" -- test src`, executed), and no helper file of `test/` imports it. The repository's contribution guide names no tree-wide test file. A `git grep` for test files that list `src/` or `test/` with `readdirSync` found none. That search is a sample.
- `OWLERY_BACKGROUND=1 pnpm run test:app` was not run, by the spawn's order. It is left to the broad gate, as `gaps.md` *Not verified* says.

**A run that did not run alone.** The first `pnpm run role:refusal:crafter` started while `test/pr-check.test.ts` of another worktree ran: the check for other runs printed it, and the command did not stop on it. That run passed, and it is not counted. The runs counted above each started after the check printed nothing. The baselines of the two `agentic mutate` runs over `role:refusal:crafter` are among them, and so is a second standalone run at `f0969d18`.

**The old spellings are gone from the code.** `git grep -n -F "is refused none of the frame's"` and `git grep -n -F 'grant.writes === "frame" &&'` print lines of this work item's frame and of #52's round 1 alone, which quote them. `git grep -n -F "Inside the frame, a part whose name opens"` prints nothing (executed).
