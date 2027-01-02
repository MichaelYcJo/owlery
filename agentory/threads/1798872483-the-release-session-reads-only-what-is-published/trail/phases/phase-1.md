# Phase 1: 1798872483-the-release-session-reads-only-what-is-published

## What this phase found

### What phase 2 stands on

- `apps/desktop/src/daemon/commit-repository.ts` makes and removes the repository. `apps/desktop/src/daemon/made-from.ts#madeFrom` gives the main checkout that a place in such a repository was made from, or null. Owlery's process keeps that from the start of the making until the removal, by the folder's real path. `claude-program.ts#lookedFrom` gives the same main checkout for the session's folder.
- **The session's `git` still enters the main checkout.** The script of `session-path.ts#gitScript` runs `cd <main checkout> || cd /` and then starts `git -C <folder>`. Phase 1 leaves that as it was. The sandbox may let the `cd` through or refuse it, which nobody has run. Where it is refused the script goes on from `/`. A `git` of the system then works, and a version manager's shim picks no version there. `namesIn` keeps one folder of names for each main checkout, which the sessions of that repository's work items use too. So a script for a judgment alone needs a folder of its own. One way is to have the daemon find the main checkout's `git` before the launch, and have the script start that file without entering the main checkout.
- `apps/desktop/src/daemon/judgment-worktree.ts` begins the session with `{ role, folder }`, so phase 2 can ask `madeFrom(folder)` where it writes the launch.

### Choices taken from a `left to the build` row

- **How the daemon tells a judgment's folder**: by `made-from.ts`, which Owlery's process alone writes. No file of the folder is asked, since a session can write there and the name would be a claim. Judged against S12 and `docs/architecture.md`, the rule that opens "A `git` or a `gh` that Owlery starts for a linked worktree".
- **How the repository is made**: `git init`, then one `git fetch --depth=1` of the commit by its id from the main checkout's path, then `git checkout --detach`. `git clone` writes a remote and its refs, which would then have to be taken out. Judged against H1 and S1.
- **How the filters are turned off**: by the repository's own `.git/info/attributes`, which turns off the filter, the line ends, the encoding and `$Id$` for every file. Git reads that file before each other one, so it holds for a later git of the session too, and a file whose time moved is not cleaned by the person's filter. The case "runs no hook and no filter …" holds it with a filter that fills a committed file from the ignored `.env`, and shows that the same filter does run where git makes a linked worktree. Judged against S9.
- **What the fetch is told**: that it may read a folder, whatever `protocol.allow` or `GIT_ALLOW_PROTOCOL` of the person say; the protocol that takes a commit by its id where the clone hides its refs; and not to refuse a commit that the clone already holds for its form. `GIT_NO_LAZY_FETCH=0` lets the clone fetch what a filter left out of it. Judged against S10 and S11.
- **The words**: the prompts' first line, the two lines of the log and the reason for a checkout with no commit. They stand in the cases that hold them.

### Gaps of the frame filled

- A clone that the person keeps inside a linked worktree of another repository has its git start in that other repository's main checkout, as `git-hooks.ts#mainFor` already had it for every other folder. The frame does not name the case. Judged against the same rule of `docs/architecture.md`.
- The start's look reads the folder below Owlery's folder of worktrees whether or not the daemon keeps a repository of that name, and leaves a link that bears a judgment's name. S6 does not say either.
- Statements of R1 and R4 that the frame's searches did not print were rewritten: `docs/architecture.md` *Agent adapters* on the worktrees made with no hook, and *Code runs the order, the orchestrator judges* on the reads that wait "while git makes its worktree", both with their Korean edition; the comments on the run in `release-number.ts`, `release-proposal.ts` and `daemon-release-proposal.ts`; the head of `session-path.ts`; and one comment of `adapters/claude.ts`.

### Where the frame did not hold

- **One statement of R4 was not rewritten.** The head comment of `worktree-starts.ts` still says "For a folder in no linked worktree `git-hooks.ts#gitStart` gives the folder itself". Issue #2290 changes that file now, so the orchestrator asked for it to be left. `gaps.md` *Not done* says who rewrites it.
- The other coordinates the frame names stand in the tree after the merges of #2107 and #2201. R3's statements are phase 2's and were not read.

### What was seen red

Each new unit and seam was broken by `agentic mutate`, and the last line of each call follows it. Three breaks survived at first. One showed that the fetch needed no `--no-tags`, which was taken out. One showed that no case held a clone inside another repository's worktree, and one that none held a folder whose name only ends as a judgment's does. Cases hold both now, and another holds a file's encoding.

```
agentic mutate apps/desktop/src/daemon/commit-repository.ts <19 pairs> --tests "pnpm --dir apps/desktop run test test/commit-repository.test.ts --bail 1"
agentic mutate: 19 mutants, 18 red, 1 SURVIVED, 0 with no verdict (562.3s)
agentic mutate apps/desktop/src/daemon/commit-repository.ts --replace ' !working-tree-encoding' '' --tests "pnpm --dir apps/desktop run test test/commit-repository.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (18.3s)
agentic mutate apps/desktop/src/daemon/git-hooks.ts <9 pairs: each place that asks inItself, and mainFor> --tests "pnpm --dir apps/desktop run test test/commit-repository.test.ts --bail 1"
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (140.6s)
agentic mutate apps/desktop/src/daemon/git-hooks.ts --replace 'yield* mainFor(yield* standsAt(made), null)' 'made' --tests "pnpm --dir apps/desktop run test test/commit-repository.test.ts -t S12 --bail 1"
red: the cases failed against the mutation (exit 1) (80.6s)
agentic mutate apps/desktop/src/daemon/made-from.ts --replace ' || place.startsWith(folder + sep)' '' --tests "pnpm --dir apps/desktop run test test/commit-repository.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (31.5s)
agentic mutate apps/desktop/src/daemon/judgment-worktree.ts <12 pairs> --tests "pnpm --dir apps/desktop run test test/judgment-worktree.test.ts test/daemon-release-proposal.test.ts"
agentic mutate: 12 mutants, 11 red, 1 SURVIVED, 0 with no verdict (695.5s)
agentic mutate apps/desktop/src/daemon/judgment-worktree.ts --replace 'name.startsWith(JUDGMENT_PREFIX) && ' '' --tests "pnpm --dir apps/desktop run test test/judgment-worktree.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (24.9s)
agentic mutate apps/desktop/src/daemon/claude-program.ts --replace 'if (start.first.length === 0) return null;' 'if (start.first.length === 0 || cwd.endsWith("/made")) return null;' --tests "pnpm --dir apps/desktop run test test/claude-program.test.ts -t S12 --bail 1"
red: the cases failed against the mutation (exit 1) (10.4s)
agentic mutate apps/desktop/src/daemon/git-hooks.ts --replace 'shares === null && madeFrom(folder) === null;' 'shares === null;' --tests "pnpm --dir apps/desktop run test test/claude-program.test.ts -t S12 --bail 1"
red: the cases failed against the mutation (exit 1) (9.4s)
agentic mutate apps/desktop/src/daemon/session-worktrees.ts --replace 'hooks: "none" })(repo, ["worktree", "remove"' '})(repo, ["worktree", "remove"' --tests "pnpm --dir apps/desktop run test test/release-settle-worktree.test.ts"
red: the cases failed against the mutation (exit 1) (18.9s)
```

### What ran

At `ef270e176`, two files at a time by `pnpm --dir apps/desktop run test`, each run exited 0. The files the phase changed: `commit-repository`, `judgment-worktree`, `claude-program`, `release-settle-worktree`, `release-number`, `release-proposal`, `role-bundle-texts`, `daemon-release-number`, `daemon-release-proposal` and `daemon-role-sessions-repository`. `role-session-proposal` and `role-session-release-number` start Claude Code and were only type-checked. The files that hold what a changed unit does: `git-hooks`, `git-programs`, `git-remote-programs`, `worktree-starts`, `session-path`, `claude-role-launch`, `claude-adapter`, `read-limits`, `stop-reads`, `planted-gitlinks`, `daemon-release-close`, `daemon-release-settle-judgment`, `daemon-release-removal`, `daemon-machine-queue`, `daemon-worktree-removal`, `daemon-branch-facts`, `role-shims`, `role-session-git` and `role-bundle-app`. The files that read the tree as text: `layers`, `citations`, `file-sizes`, `documents-check` and `tests-reading`.

`node apps/desktop/scripts/tests-reading.mjs` names nearly every file of the suite for these paths, since the daemon's entry reaches `git-hooks.ts`. The rest is the broad gate's, by row 1 of `gaps.md`. No view changed, so no built-app file ran.

Cases that drive another program:

- `apps/desktop/test/commit-repository.test.ts` "is not made from a checkout with no commit": the abort at line 253 stands on a `git fetch` that hangs, shown reached by the wait at line 252; the read that nothing stays, at line 246, stands on the making's end, shown reached by the awaited making; the one `git init` held to the limit of 2 seconds hangs until it is ended.
- `apps/desktop/test/commit-repository.test.ts`, every other case: each read stands on a git that ended, shown reached by the awaited making.
- `apps/desktop/test/claude-program.test.ts` "is the main checkout's pick in a repository that Owlery made from it": the reads at lines 163 to 171 stand on the session's end, shown reached by the awaited `session` at line 162.
- `apps/desktop/test/judgment-worktree.test.ts` "is a repository of its own that holds": the read at line 79 stands on the session's work in the folder, shown reached by the wait for the session's end at line 78; the folder's removal is waited for at line 85.
- `apps/desktop/test/judgment-worktree.test.ts` "goes once the session failed", "stands until the process" and "is gone once the daemon has closed": each read of a folder that went stands on its removal, shown reached by `gone`, by the wait at line 102 or by the awaited close.
- `apps/desktop/test/judgment-worktree.test.ts` "is removed at the next daemon's start", "is not taken for an earlier daemon's" and "is taken back where the daemon closes": each read stands on the end of the start's look or of the making, shown reached by the awaited close at lines 200, 209 and 246 and by the wait at line 226.
- `apps/desktop/test/judgment-worktree.test.ts` "begins no session where the repository cannot be made": the reads stand on the refused making, shown reached by the awaited rejection at line 262.
- `apps/desktop/test/daemon-release-proposal.test.ts` "begins no session for an ask withdrawn": the withdrawal at line 330 stands on the `git fetch` of the making, shown reached by the wait at line 329; the read of the folder stands on the removal, shown reached by the awaited close.
- `apps/desktop/test/release-settle-worktree.test.ts` "is removed also where the daemon's close ends its reads": the end of the reads at line 132 stands on the read of the configuration, shown under way at line 131; the last read stands on the removal, shown reached by the awaited removal at line 133.
- `apps/desktop/test/role-session-judged.ts`: each git it asks at a session's start runs to its end before the session starts, and `removed` waits until no folder of a session stands.
- `apps/desktop/test/role-session-proposal.test.ts` and `apps/desktop/test/role-session-release-number.test.ts`, their runs with a real session: each read of a start stands on the session's end and on the removal, shown reached by the awaited `removed`.
- none in `apps/desktop/test/daemon-release-number.test.ts`, `apps/desktop/test/daemon-role-sessions-repository.test.ts`: words of comments and titles, and the name of a constant; `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-proposal.test.ts`, `apps/desktop/test/role-bundle-texts.test.ts`: the text a case expects
