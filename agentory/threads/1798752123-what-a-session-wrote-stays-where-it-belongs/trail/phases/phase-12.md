# Phase 12: 1798752123-what-a-session-wrote-stays-where-it-belongs

## What this phase found

**Where replacements and grafts are off (row 38 of `frame/plan.md` *Alternatives considered*, `left to the build`).** At `git-hooks.ts`, in the environment each of its starts gives, so each git and each `gh` of Owlery's has both, the acts that keep the hooks among them. And in `adapters/claude.ts`, in the environment of each session with a role. Every `spawn` and `execFile` of git in `apps/desktop/src` takes its start from `git-hooks.ts`, so no reader sets it by itself, and `base-adds-nothing.ts` no longer does. `GIT_GRAFT_FILE` names a path below `/dev/null`, which can hold no file. With `/dev/null` itself git 2.54.0 prints at each read that grafts are deprecated, which Owlery would show as git's words. Judged against S54.

**Departures from the frame, and what was decided.**

- A program that the configuration names by the full path of a linked worktree is not refused, while one that comes there by a link or a `..` is. S42 names the second alone. Owlery's git for a worktree starts the main checkout's file for the first (`git-programs.ts`), and the work can be to change it, as with a tool installed in a `.venv`. A setting that Owlery does not move, such as `core.attributesFile`, is refused by any path into the worktree, as *Scope* 7 has it.
- A name inside a folder holds that folder, in place of a refusal of the folder. The sandbox of Claude Code refuses a move of each folder above a refused place, so the name `.owlery-holds-this-folder`, which never stands, keeps the folder there and leaves its files writable. Judged against S13. Where the folder is the worktree's top or git's folder, no name is added, since the places refused in any case hold it.
- The places the configuration is read from are asked anew at the start of a session and not kept, because they now come with each setting, and a setting can hold a login. The refusal names a setting to the agent without the login of an address in its key (`configured-files.ts#settingShown`).
- The refusal of a file tool has the rule `outside-worktree`, as the one of a `.git` there has, since the rule's name is what a row of the work item's refusals carries.
- The limits are in `gaps.md` *Not done* under `Phase 12:`, and the three that a reader of the rule needs are in `docs/architecture.md`.

**What the launch's lists gain, for #2247, which changes how each refused place is written.** In `commandPlaces`, through `gitControl` and `refusedSources` alone: each standing link and the end of the path of a file that the configuration names, a folder of hooks as a whole, and `<folder>/.owlery-holds-this-folder` for each folder a `..` of such a path leaves. Each is a plain path with no pattern and no escape.

**The rule row on what a session can write into git's folder** is written for its part on replacements, grafts and objects. Its part on a hook's run is phase 4's, which changes those reads.

**Each new case fails with the change taken out.** Each with `--cwd apps/desktop`, `--tests "node scripts/test-in-electron.mjs <file> --bail 1"`, the pairs left out:

```
agentic mutate apps/desktop/src/daemon/as-made.ts <3 pairs: each variable, and the path> --tests test/as-made.test.ts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (11.4s)
```

```
agentic mutate apps/desktop/src/daemon/git-hooks.ts <3 pairs: each place that adds them> --tests test/as-made.test.ts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (13.1s)
```

```
agentic mutate apps/desktop/src/daemon/adapters/claude.ts --replace '...AS_MADE, ' '' --tests test/claude-role-launch.test.ts
red: the cases failed against the mutation (exit 1) (10.0s)
```

```
agentic mutate apps/desktop/src/daemon/git-hooks.ts <5 pairs: the files asked, their settings, their keys, the key as shown, the files named> --tests test/git-hooks.test.ts
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (94.9s)
```

```
agentic mutate apps/desktop/src/daemon/configured-files.ts <9 pairs: each condition> --tests test/configured-files.test.ts
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (17.1s)
```

```
agentic mutate apps/desktop/src/daemon/role-grants.ts <6 pairs: the hold, its exception, a whole folder, the folders, the refusal, the fold> --tests test/role-grants.test.ts
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (47.5s)
```

```
agentic mutate apps/desktop/src/daemon/role-grants.ts <2 pairs: the hold, and the places handed to the launch> --tests test/crafter-sandbox.test.ts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (11.6s)
```

```
agentic mutate apps/desktop/src/daemon/configured-files.ts <2 pairs: every file named, and the stores left out> --tests test/crafter-sandbox.test.ts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (13.0s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts <2 pairs: the places kept, and handed to the answer> --tests test/daemon-role-sessions-grants.test.ts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (27.1s)
```

A first run of the third `git-hooks.ts` pair and of the sixth `role-grants.ts` pair survived: no case held the key of an include below another, or a place that does not stand in another case of its name. Both cases were widened, and the counts above are of the runs after that.

**Cases narrowed (row 34).** None was removed. In `apps/desktop/test/git-hooks.test.ts` the cases of the files a configuration comes from read those alone, and a new one reads the files its values name. In `git-apart.test.ts`, `git-programs.test.ts` and `worktree-starts.test.ts` the environment that stays as it was given is one that holds the two variables already.

**The search for what the change made false.**

```
git grep -n -i -E "config(uration)? (comes from|includes)|would include" -- apps docs
git grep -n -i -E "graft|replacement ref|NO_REPLACE|refs/replace" -- apps docs scripts
git grep -n "signingOff" -- apps docs
git grep -n "#2086" -- docs apps/desktop/src
git grep -n "configurationSources" -- apps/desktop/src
git grep -n -i -E "git folder.*(crafter|command)" -- apps/desktop/src docs
```

- `apps/desktop/src/daemon/submodule-look.ts`: what a submodule's configuration includes, which no session's launch reads.
- `apps/desktop/test/role-session-links.ts` and `apps/desktop/test/role-session.test.ts`: their runs try the links of an included file, and name that alone.
- `docs/architecture.md`, the rule on the sandbox of a role's commands: it names the places by "the places the launch names", which still holds.
- `docs/roadmap.md`, the row of 0.24.0: a dated account of that release.

Cases that drive another program:

- none in `apps/desktop/test/as-made.test.ts`, `apps/desktop/test/crafter-sandbox.test.ts`, `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/git-apart.test.ts`, `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/worktree-starts.test.ts`: git, a shell and `/usr/bin/sandbox-exec`, each waited for to its end; `apps/desktop/test/configured-files.test.ts`, `apps/desktop/test/claude-roles.test.ts`: values and texts; `apps/desktop/test/role-grants.test.ts`: files of its own
- `apps/desktop/test/claude-role-launch.test.ts` "gives each role's launch the settings": the read of the environment stands on the stand-in's end, shown reached by the run's own end
- `apps/desktop/test/daemon-role-sessions-grants.test.ts` "refuses a crafter's file tool a file": the read of the answers stands on the session's end, shown reached by `answersOf`
- `apps/desktop/test/role-session-git.test.ts` "is Owlery's own": the read of the command's output stands on the session's end, shown reached by the wait for its state that stood there; not run in this phase
