# Phase 2: 1798184304-no-command-plants-git-configuration-the-daemon-runs

## What this phase found

`<scratch>` stands for the phase's own scratch folder.

**Departures from the frame.**

- `modules` of the repository's git folder is refused whole, where *Scope* item 2 refuses files below it by name and says that `modules` is not refused whole. That folder holds the submodules of the repository's own checkout, and a linked worktree's stand below its own git directory, where only the named files are refused, so a commit inside a submodule of the worktree still writes what it needs (F10, F12 of `frame/grounding.md`). With files refused by name alone, a command could still move a ready folder to `modules/<name>` of the git folder, a way F13 shows for the worktree.
- `commondir`, `gitdir` and `config.worktree` are refused in the git folder itself and in every worktree's git directory, where the frame names the session's own worktree alone. Another work item's git directory stands in the same git folder, which the crafter writes, and the daemon runs git there too. The cost: `git worktree add` and `git sparse-checkout` no longer run in a crafter's command. The role bundle's `skills/agent-contract/SKILL.md` already bars the first.
- The worktree's own places are named by their whole paths beside the patterns that hold them, so A1 does not rest on `frame/questions.md` Q1. A case holds that.
- `.codex` joined the names of a file another program runs. The ground, read on 2026-12-25 in OpenAI's page on Codex's hooks: Codex reads `.codex/hooks.json` and the `[hooks]` table of `.codex/config.toml`, from the project's root to the folder it runs in, in a project the person trusts. No Codex was run.
- The crafter's rules file says which writes are refused and that a command initializes no submodule and makes no repository in the worktree, which the frame does not ask for. A session that is not told would spend its turns on a refusal. The document judged against is `docs/architecture.md` *Agent adapters*, whose rule has the launch say its places.

**R1.** Both statements are rewritten. The comment of `commandsOf` does not say that the daemon reads the gitlinks a stage leaves, which the row asks for, because phase 3 builds that read: phase 3 adds the clause there, and to the rule of the second layer in both editions of `docs/architecture.md`.

**The run on the real path.** `apps/desktop/test/role-session.test.ts` now makes a submodule `lib` with a nested one, and a registered one that is not initialized, in the crafter's worktree, and the stand-in's command makes each attempt of `apps/desktop/test/role-session-submodules.ts`: the writes of A0, A1 and A3, each to be refused, and the two of A2, each to go through. The run also prints, under `gitControl`, whether two moves that write no named place go through: the git folder's `modules`, and the worktree's whole git directory. Nothing has measured these two, and the case holds neither answer. The extension was typechecked and its session was not run. Its command was run once in a shell with no sandbox, over the repository it makes: each attempt that is to be refused wrote, so a refusal in the run is the sandbox's, and the commit inside the submodule went through with the attempts before it left out.

**What stays open after this phase.** A command that can rename the worktree's git directory, or another work item's, can put a ready one in its place, and no refused place is written by that. Phase 3's read looks at the entries of the worktree, not at the worktree's own git directory, so if the run prints that the move goes through, phase 3 has to read that directory's `config.worktree`, `commondir` and `gitdir` too.

**Seen red.** The cases of A0, A1, A3 and `.codex`, against the code before the change. The cases of A2 stay green there, since nothing refused a commit, and the last mutant below shows them red:

```
agentic red --from 948c0c040 --timeout 1500 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/run-files.test.ts test/role-grants.test.ts" apps/desktop/src/daemon/run-files.ts apps/desktop/src/daemon/role-grants.ts
agentic red: red (exit 1 with the paths as 948c0c040 holds them, exit 0 at HEAD 545eb3d43; 0 of 2 paths did not stand at 948c0c040, and 0 files of HEAD's were taken out; 1176.1s)
```

The refused places, with each taken out, and with a submodule's `modules` refused whole:

```
agentic mutate apps/desktop/src/daemon/role-grants.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-places --tests "node scripts/test-in-electron.mjs test/role-grants.test.ts --bail=1" --replace <ten pairs>
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (39.8s)
```

The seam in `daemon-role-sessions.ts`, with the worktree's own git directory taken for the repository's git folder:

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --cwd apps/desktop --timeout 1500 --out <scratch>/mut-seam --tests "node scripts/test-in-electron.mjs test/daemon-role-sessions.test.ts --bail=1 -t 'the.places.its.commands.write'" --replace 'gitDirectory = await gitDirectoryOf(cwd);' 'gitDirectory = gitFolder;'
red: the cases failed against the mutation (exit 1) (11.7s)
```

**The runs.** `node scripts/test-in-electron.mjs` in `apps/desktop`, over the files that read the changed modules, ended with 33 files and 609 cases passed. The whole suite was not run.
