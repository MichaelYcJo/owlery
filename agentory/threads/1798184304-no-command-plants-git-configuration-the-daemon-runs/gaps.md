# Closing memo: 1798184304-no-command-plants-git-configuration-the-daemon-runs

## Not verified

```aicd
unverified: 1
item: the whole suite, the repository-wide lint and the typecheck over the tree of this work item
answerer: the broad run
state: open
```

```aicd
unverified: 2
item: that the sandbox refuses each write of A0, A1 and A3 and lets those of A2 through, in a crafter's session of the built app
answerer: before the preflight: the orchestrator, in `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path*: build the desktop app and run `pnpm --filter @owlery/desktop run role:refusal:crafter`, within 20 minutes
state: closed
closure: ran `pnpm --filter @owlery/desktop run role:refusal:crafter` at `c4a6903ab`: passed on 2026-12-25, within the bound, with the installed Claude Code against the stand-in model. The sandbox refused each write of A0, A1 and A3 and let those of A2 through
```

## Not done

- The merge of the base (`take-base.ts#mergeBase`) enters a submodule through the `git stash create` git starts for it, and `git merge` takes no `--ignore-submodules`; only `submodule.<name>.ignore=dirty`, given for each submodule by name, kept it out. It is left as it is: it runs between stages, where phase 3's read stands before each git that enters a submodule, and `trail/phases/phase-1.md` names it for that phase.
- Two fetches of the repository's own folder, `daemon-releases.ts` in its case `fetch` and `release-close-github.ts`, pass no `--no-recurse-submodules`, so git may fetch inside a submodule of that checkout and run the `core.sshCommand` its configuration names. This was read and not run. The folder is no worktree a role session writes, and phase 2 refuses a command that folder's `modules`.
