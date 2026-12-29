# Closing memo: 1798314457-the-bounds-hold-the-file-they-name

## Not verified

```aicd
unverified: 1
item: The full suite, the repository-wide lint and the typecheck over the work item's tree
answerer: the broad run: the broad gate, after the review rounds
state: closed
closure: recorded in `trail/gate.md`: the last run there, at `c576cc7a09ad`, passed
```

```aicd
unverified: 2
item: S11 for the places of H1 and H2: on the installed Claude Code, the system refuses a role session's command the read of a stand-in in a place of each group of H1 and in the folder a name of the login shell gives, in a folder whose name holds [1], and reads a file of the home outside the places
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, with the run phase 3's Verified by cell gives: from apps/desktop, pnpm run role:refusal, then pnpm run role:refusal:crafter:build, then the first again with OWLERY_ROLE_CLI naming the oldest installed version from 2.1.329 on, once phase 3 has planted the stand-ins; bound 40 minutes
state: closed
closure: ran `bash <scratch>/run.sh` at `069f3fb5e6c2420bd9a027f489cb19aa22b5c3a0`: exit 0: the proofer's run and the crafter's build on 2.1.341, then the proofer's on 2.1.333, each 1 case passed, in 3 minutes of the bound of 40. A first try waited 40 minutes for the machine's slots and read nothing
```

```aicd
unverified: 3
item: S9, S11 and S12 for .env files: on the installed Claude Code, in folders whose names hold [1], the system refuses a role session's command the .env of the main checkout, one of another folder of the home, and the main checkout's through a link in the worktree, and lets it read the worktree's own and make, read, move and remove such files where the role writes
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, by the run that closes row 2 as well, bound 40 minutes, from apps/desktop, one after another: pnpm run role:refusal; then pnpm run role:refusal:crafter:build; then OWLERY_ROLE_CLI="$HOME/.local/share/claude/versions/2.1.333" pnpm run role:refusal, 2.1.333 being the oldest version installed on 2026-12-27
state: closed
closure: ran `bash <scratch>/run.sh` at `069f3fb5e6c2420bd9a027f489cb19aa22b5c3a0`: exit 0, in the same three runs
```

```aicd
unverified: 4
item: H4 for the example files: on the installed Claude Code, a role session's command reads the .env.example of the main checkout, whose .env the system refuses it
answerer: before the preflight: the orchestrator, as skills/implement/before-the-preflight.md *Orchestrator: the runs on the real path* states, by the runs that close rows 2 and 3, which now plant and read that file, bound 40 minutes with them, from apps/desktop: pnpm run role:refusal, then pnpm run role:refusal:crafter:build
state: closed
closure: ran `bash <scratch>/run.sh` at `069f3fb5e6c2420bd9a027f489cb19aa22b5c3a0`: exit 0, in the same three runs
```

## Not done

- **A script the approved command calls that changed since the approval** (#2012). The command runs, and nothing says that the script changed. `frame/design.md` *Cases left out* defers it with nothing owed: the issue takes the ask that says what it does not cover, and a command such as `pnpm install` names no file a notice could follow.
- **A login in a file or a folder that neither the list nor a name gives** (#2011). A command reads it. `frame/design.md` *Cases left out* defers it with nothing owed, and `docs/architecture.md` *Agent adapters* says which kinds stay readable and why.
- **A secret in a settings file that a build reads its settings from, such as `gradle.properties` or `pip.conf`** (#2011). A command reads it. The same section defers it with nothing owed, and the same rule says it.
- **A name set after the daemon asked the login shell, or set by a tool in some folders alone** (#2011). The place it gives stays readable, the first until the daemon starts again. The same section defers it to #2006, and the same rule says it.
- **The `.env` file of a repository that stands outside the home and that Owlery does not keep, and that of a repository or a worktree outside the home that Owlery took in after the session started** (#2011). A command reads it. The daemon names the folders it keeps as the session starts, and knows no other. `frame/design.md` H4 draws that bound, and `docs/architecture.md` *Agent adapters* says the first and that the folders are those of the session's start.
- **A secret in a file of another name, such as `.envrc`** (#2011). A command reads it, since the name is neither `.env` nor one that opens with `.env.`. H4 takes the two forms `apps/desktop/src/daemon/commit-reads.ts#isEnvFile` takes.
- **The `.env` files of the main checkout, to the session that proposes a release's issues and number** (#2011). It works in that folder, so a command that Claude Code runs without asking reads them, and so does `Read`. `frame/design.md` *Cases left out* defers it to #2107, and `docs/architecture.md` *Agent adapters* says it.
