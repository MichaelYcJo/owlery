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

```aicd
unverified: 6
item: In a real session of the orchestrator at a judgment, the commands that are let run still start, and its own files, its git and the role bundle are read, where macOS refuses it the person's home whole, as where the home is a repository Owlery keeps, and a file of the home is refused (S4, S5)
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, with pnpm run role:run:proposal, bounded at 20 minutes, whose first case refuses its second session the home
state: open
```

## Not done

- The head comment of `apps/desktop/src/daemon/worktree-starts.ts` still says that a git for a folder in no linked worktree starts in the folder itself. For a judgment's repository it starts in the main checkout that repository was made from. Issue #2290 rewrites that file. The orchestrator hands the sentence to #2290's builder where this work merges first, and otherwise has it rewritten here as the branch takes the base.
- A folder Owlery keeps whose own path holds `*`, `?` or `[` is read as a pattern by Claude Code's sandbox. Round 1 ran it: with `*` or `?` the folder is refused, and the session's own repository, whose path holds the repository's name, is refused too, so a command there reads nothing of its own. With `[ack]` the main checkout is read and the session's own files are refused. The session's file tools read its repository all the same, and its prompt asks for no command.
- A clone made with `git clone --shared`, or any other that borrows objects from a repository Owlery does not keep, is refused itself, and that other repository is not. Round 1 read the lender's stash by its own git folder. The daemon still refuses each command that asks.
