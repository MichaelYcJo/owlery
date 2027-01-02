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
state: closed
closure: ran `OWLERY_NUMBER_BRANCH=release/next OWLERY_NUMBER_PLANNED=0.24.1 pnpm run role:run:release-number` at `59ce30b33`: exit 0 in 32 s, with the number 0.24.1 and its grounds over 9 changes
```

```aicd
unverified: 3
item: A real session of the orchestrator proposes a release in a repository of its own, whose store holds the main checkout's one commit, and its folder is gone afterwards (S1, S2, S6, S12)
answerer: before the preflight: the orchestrator, once after phase 2, with pnpm run role:run:proposal, which asserts the same of its folder and that a file git ignores stays unread
state: closed
closure: ran `OWLERY_PROPOSAL_ISSUES=2273,2272,2250,2249,2216 pnpm run role:run:proposal` at `59ce30b33`: exit 0 in 74 s, its second case with a proposal for the five issues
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
state: closed
closure: ran `OWLERY_PROPOSAL_ISSUES=2273,2272,2250,2249,2216 pnpm run role:run:proposal` at `59ce30b33`: exit 0 in 74 s, its first case with both sessions
```

```aicd
unverified: 6
item: In a real session of the orchestrator at a judgment, the commands that are let run still start, and its own files, its git and the role bundle are read, where macOS refuses it the person's home whole, as where the home is a repository Owlery keeps, and a file of the home is refused (S4, S5)
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, with pnpm run role:run:proposal, bounded at 20 minutes, whose first case refuses its second session the home
state: closed
closure: ran `OWLERY_PROPOSAL_ISSUES=2273,2272,2250,2249,2216 pnpm run role:run:proposal` at `59ce30b33`: exit 0 in 74 s, its first case, whose second session was refused the home whole
```

## Not done

- macOS opens a folder and locks it in two steps. A third process that looks between the two can take the still empty folder of a judgment away, and the judgment's repository is then made in a folder nobody holds. Round 2 met it in 60 of 2,626 makings beside three processes that never stopped looking. For a person it takes a second Owlery's one look in that moment and a third one's start while the agent works.
- The head comment of `apps/desktop/src/daemon/worktree-starts.ts` still says that a git for a folder in no linked worktree starts in the folder itself. For a judgment's repository it starts in the main checkout that repository was made from. Issue #2290 rewrites that file. The orchestrator hands the sentence to #2290's builder where this work merges first, and otherwise has it rewritten here as the branch takes the base.
- Of the letters `*`, `?`, `[` and `]` in a folder's path, a real session met the brackets alone. On 2027-01-02 the first case of `pnpm run role:run:proposal` passed for a repository in `[일] 앱`, whose two sessions were refused each read and read their own files, and the case keeps that name. Claude Code's sandbox reads an entry with such a letter as a pattern and also as the name it spells where that stands, so what is refused is refused there and the session's own repository is read. Commands ran under the profiles that the published sandbox `@anthropic-ai/sandbox-runtime` writes, at 0.0.84 and at 0.0.80, for folders so named. Claude Code 2.1.329, the oldest that Owlery supports, carries a text of that sandbox which 0.0.80 was the first to hold. What round 1 and `trail/phases/phase-2.md` say against this came from the cases' own profile, which left the name out.
- What a session of any role reads again of its own `.env` files is a pattern too, so under a path with such a letter it reaches one more worktree. For the repositories `[a] x` and `a x` with a work item on a branch of the same name in each, a command of the first one's session reads the `.env` files of the second one's worktree. It is so at the base as well. An entry that names the letter exactly, as `[[]`, would lose the session its own files where Owlery's folder of worktrees holds the letter.
- A clone made with `git clone --shared`, or any other that borrows objects from a repository Owlery does not keep, is refused itself, and that other repository is not. Round 1 read the lender's stash by its own git folder. The daemon still refuses each command that asks.
