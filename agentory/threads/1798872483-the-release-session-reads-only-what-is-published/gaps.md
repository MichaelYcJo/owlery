# Closing memo: 1798872483-the-release-session-reads-only-what-is-published

## Not verified

```aicd
unverified: 1
item: The whole suite, the lint and the typecheck of the repository at phase 1's tree
answerer: the broad run: the orchestrator, at the broad gate
state: open
```

```aicd
unverified: 2
item: A real session of the orchestrator judges a release's number in a repository of its own, whose store holds the main checkout's one commit, and its folder is gone afterwards (S1, S2, S6, S12)
answerer: before the preflight: the orchestrator, once after phase 2, with pnpm run role:run:release-number, bounded at 20 minutes, which asserts the folder, its commits and its removal
state: open
```

```aicd
unverified: 3
item: A real session of the orchestrator proposes a release in a repository of its own, whose store holds the main checkout's one commit, and its folder is gone afterwards (S1, S2, S6, S12)
answerer: before the preflight: the orchestrator, once after phase 2, with pnpm run role:run:proposal, which asserts the same of its folder and that a file git ignores stays unread
state: open
```

```aicd
unverified: 4
item: The whole suite, the lint and the typecheck of the repository at phase 2's tree
answerer: the broad run
state: open
```

```aicd
unverified: 5
item: In a real session of the orchestrator at a judgment, whose commands are let run, macOS refuses the main checkout's ignored file, the clone's stash and another repository's file, and lets through the session's own files, its git and the role bundle (S3, S4, S5)
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, once after phase 2, with pnpm run role:run:proposal, bounded at 20 minutes, whose first case starts two sessions and asserts each of these, and that no process and no folder of it stays
state: open
```

## Not done

- The head comment of `apps/desktop/src/daemon/worktree-starts.ts` still says "For a folder in no linked worktree `git-hooks.ts#gitStart` gives the folder itself". That is not so for a judgment's repository, whose git starts in the main checkout. `frame/design.md` R4 lists the sentence as `rewritten`. Issue #2290 changes that file at the same time, so phase 1 left it. The builder of phase 2 rewrites it, once #2290 has merged into the release branch and the branch has taken the base.
