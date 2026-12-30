# Phase 10: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The frame holds on the tree the build started from**, commit `79ba29998`, with four points that it left to be settled. Each is below, and each is judged against *Scope* item 12, S42, S48, S49 and R6 of `frame/design.md`.

**What a launch turns off** (`claude.ts#claudeArgs`, `claude.ts#NO_GIT_STATUS`).

- The launch gives both ways that Claude Code documents: the setting `includeGitInstructions: false` in `--settings`, and the variable `CLAUDE_CODE_DISABLE_GIT_INSTRUCTIONS=1`. The frame names the setting alone. Claude Code's page on environment variables says that the variable "takes precedence over the includeGitInstructions setting when set" (read 2026-12-31), so it holds where a managed setting, which wins over `--settings`, says otherwise. The setting is `executed`, by the framer's probe on 2.1.329 (`frame/grounding.md` F24). The variable is `read`, in that page, and its name stands in the program of 2.1.358.
- A version that drops both says so nowhere: a key it does not know is passed over, and the first line of the session's output names neither. The run on the real path is what shows it, by the filter's mark. The policy says so.
- The session for an account's usage gets neither. It runs in a folder of Owlery's own and works in no worktree.

**`PATH` at the launch** is resolved by `git-hooks.ts#pathAt`, which phase 8 made. It reads files and runs no `git config`, so a configuration that git cannot read stops no session here.

**Which files are refused** (`git-hooks.ts#configurationSources`, `role-grants.ts#refusedSources`).

- They are the files that git's own listing of the configuration names in the worktree and each file that an include names, whether or not the file stands or the condition holds. Each such file that names an include is asked by itself, since git's listing says nothing of a file whose condition does not hold. The `config.worktree` of every worktree is asked too.
- The daemon reads them once, as the session starts, before any command of it runs.
- A path is refused by its own name and by where a link of that name leads. Where a folder on it does not stand, that folder is refused. A probe with `sandbox-exec` on macOS 26.6 gave the reason: with the file alone refused, `mv ready git/owl` put a ready folder with the file there (exit 0), and with the folder refused it failed.
- The frame's item 12 speaks of the git folder. The build refuses a file in the worktree too, where a configuration includes one, because the row of this phase promises it for each file that git's configuration includes.
- An included file in the main checkout or in the person's home is not refused by name. No command of a role writes there.
- An include that names a folder is passed over. Git reads no setting from it, and a refusal of the git folder would stop each commit.

**What a launch does where git cannot read the configuration.** The session does not start, and says git's words. It did not start before this phase either, since the daemon asks git for the repository's folder first, by the same reading. A file whose include does not hold in the session's worktree, and which git cannot parse, stops nothing: it is refused, and what it includes is not known.

**The co-author line** (Q5, its default). The sentence stands in the head of a role session's rules (`claude-roles.ts#COMMITS_CREDIT`) and not in `agents/crafter.md`. A repository's own definition of the crafter gets it there too, and a crafter in a pane does not, where Claude Code still asks for the line itself by the person's settings.

**The run on the real path.** `pnpm --filter @owlery/desktop run role:refusal:crafter:build` now plants the filter (`apps/desktop/test/role-session-filter.ts`) and prints an object `filter`. It holds where `session` is empty, `daemon` is `["main"]` and `byHand` holds `"stage"`.

- The file that the filter changes has a time that lies ahead, so git asks the filter at each `git status`. The case shows that it does before the session starts.
- `shells` names the folder of each shell that read the home's setup outside the sandbox. Nothing is held to it. It answers the row on the person's shell in `gaps.md` *Not done*.
- The reading was proved without a session, by a case of three rows that was not kept: it passed with no git outside, and with a `git status` and a commit under a `sandbox-exec` that refuses the mark. It failed with "a git outside the sandbox started the tree's script while the session ran" after a `git status` with the session's home and no sandbox.

**Seen red and broken.** Each of 13 breaks is a copy of `src` with one place changed, and the copy of the case's file that reads it. Two were taken again after the first run: one did not parse, and the other showed that no case held the passing over of a folder, which `role-grants.test.ts` now does. The breaks are: the setting, the variable, the resolved `PATH`, the co-author sentence, the asking of each included file, the other worktrees, a file that git cannot read, a link's own name and its target, the folder that does not stand, the folder an include names, a file elsewhere, and a place refused already. The last break is in the call by which a launch gets the files. The first two and the last are the `seen red` of S49 and S48.

```
node scripts/test-in-electron.mjs test/test_tmp_b1_claude-launch.test.ts … test/test_tmp_b13_role-grants.test.ts -t "sandbox|314|gives a role launch the role's tools"
      Tests  12 failed | 22 passed | 281 skipped (315)
node scripts/test-in-electron.mjs test/role-grants.test.ts test/test_tmp_b10_role-grants.test.ts test/test_tmp_b11_role-grants.test.ts
      Tests  2 failed | 64 passed (66)
agentic mutate apps/desktop/src/daemon/daemon-role-sessions.ts --replace 'await configurationSources(cwd, process.env, { limitMs: gitLimitMs() })' '[]' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-role-sessions-grants.test.ts -t S48"
      Tests  1 failed | 5 skipped (6)
```

**The set the phase ran**: the 62 files of `apps/desktop/test`, but for the seven of the layer `app`, that a search for `git-hooks`, `role-grants`, `claude-roles`, `adapters/claude` and `daemon-role-sessions` prints, with the cases that read citations, file sizes, imports and the list of tests. They ran at `d0defbbdc`. The four files skipped are ones that need a flag of their own. Of the seven, `role-session.test.ts` is the run on the real path, and the others wait for the broad run.

```
node scripts/test-in-electron.mjs <the 62 files>
 Test Files  58 passed | 4 skipped (62)
      Tests  990 passed | 12 skipped (1002)
```

**The search for the facts the phase changed.**

```
git grep -n -o -iE ".{0,90}(five names|turn git's signing off|turn signing off).{0,60}" -- docs apps/desktop/src apps/desktop/role-bundle apps/desktop/test
git grep -n -o -E ".{0,80}(gitControl|commandPlaces|decides? what git runs|places in both that).{0,80}" -- docs apps/desktop/src
git grep -n -o -iE ".{0,90}Claude Code'?s? (own )?.{0,30}git status.{0,60}|.{0,80}own process starts.{0,60}" -- docs apps/desktop
git grep -n -o -iE ".{0,110}(credential[.-]?helper|sshCommand|GIT_SSH_COMMAND|askPass|reach(es)? a remote).{0,90}" -- docs apps/desktop/src apps/desktop/role-bundle README.md CLAUDE.md
git grep -n -o -iE ".{0,100}(worktree add|makes? (a|the) worktree|making of a worktree).{0,110}" -- docs apps/desktop/src
```

- The last two are for phase 8, whose close made no such search. They print no sentence that states an old fact. `docs/aicd.md` names the folder a program starts in as Owlery's to say, and stands.
- "five names" in `claude.ts#claudeEnv`, `claude-launch.test.ts` and `claude-adapter.test.ts` stands: it counts what every session gets, and a role's launch adds the rest beside it, as the comment says.
- "the places in both that decide what git runs" in `docs/architecture.md` and its twin stands: it names the kind, and the rule on what a crafter's commands are refused lists them.
- `judgment-waits.ts` and `planted-gitlinks.ts` name the refusal by its unit, and stand.

Cases that drive another program:
- `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": the look for the filter's mark at line 92 of `apps/desktop/test/role-session-filter.ts` stands on the session's end, shown reached by the wait at line 329; the second look stands on the daemon's commit, shown reached by the wait at line 97 of that file
- none in the other changed cases: units called in the case's own process, a stand-in program whose exit the case awaits, and a daemon on the fake adapter whose session's end the case waits for
