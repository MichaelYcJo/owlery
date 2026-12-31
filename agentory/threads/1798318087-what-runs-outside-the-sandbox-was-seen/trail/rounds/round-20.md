# Review round 20: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 42d1b0b24 against origin/release/next
```

The round reads phase 11, `37578610d..42d1b0b24`, which is #2207. Carried from rounds 18 and 19: what `leadingNowhere` does with a relative folder, and which files the reading of a configuration gives.

## Findings

None.

## Confirmations

The four findings that rounds 18 and 19 closed `deferred #2207` are repaired at the target. Their evidence was run again, but for `round-18#4` and `round-19#2`, which were read: two rows of a case hold the limit and the end of a settle's making, and both editions of the policy name Claude Code's directions on git.

What matched: whether a person's commit still stops where it was made at v0.22.0. A commit was made with `~/bin` and with `~` in `PATH`, for a hook in `bash` and in `sh`, as git alone makes it, and was refused before the phase. Where `HOME` is no full path, git alone refuses too. The one that still stops is a tool that a relative folder of `PATH`, as `./node_modules/.bin`, holds in the worktree alone. S42 asks for it, and the release note and *Operational impact* say it. Where the main checkout holds the tool too, its copy runs and the commit is made. A save, a push and a role's launch take the same unit, `git-programs.ts#leadingNowhere`, and were read.

What matched: whether the refusal of links stops a session or a build. In 14 layouts no start fails but where `git status` fails too, a cycle of includes and an include that names a folder. `waysTo` gives a place or none, and no path makes it throw. Only a link that an include's path goes through is refused, so an installer's links are free unless the configuration names the linked worktree by its path. `gaps.md` says that. A way that ends at a folder does not refuse the folder.

What matched: whether each caller of `git-hooks.ts#pathFrom` still reads the file git reads. The watch was run with five kinds of include, in a worktree with an absolute and with a relative link to its repository. Each reading is kept from the third git on, as before, and each sees a change of the included file. An include by `..` after a link was missed before the phase and is seen now. The main checkout is found as before in each. The other callers, the look for an include on the branch and the files refused at a launch, take the same listing.

What matched: whether the limit on `parts/../x` is right to leave. A line of code would refuse the folder `parts`, and with it all that is written there, a commit's own writes among them where the folder is one git writes. No installer is known to write such an include, and the policy says that the refusal reaches these places alone. The row in `gaps.md` is enough, and no issue is owed.

What matched: whether the texts are true. `docs/architecture.md:168`, `:177` and `:313` and their Korean twins say the same, and what the code does. The release note was read whole: no sentence of it is made false by the phase. The crafter's rule on a file with secrets says what Claude Code's own direction said, and adds the report. A file left out so stays uncommitted, and a chain stops at an uncommitted change (`apps/desktop/src/daemon/build-stages.ts:325`), which is right for such a file.

What matched: whether the tests protect the phase. The round breaks no seam of its own. Each place where the diff hands one unit's answer to another has a break in `trail/phases/phase-11.md` that a case failed on: the home a launch gives, the limit and the close of a settle's making, the listing's paths and the sentence in the rules. They are read as claims.

Cases that drive another program:
- `apps/desktop/test/release-settle-worktree.test.ts` "leaves no worktree where $by ends the git that makes it": the abort at line 116 stands on the stand-in's git hanging, shown reached by the wait at line 115; the reads at lines 120 and 121 stand on the end of the making and of that git, shown reached by the waits at lines 118 and 119
- `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": the read of what git finds behind each link, at line 893, stands on the session's end, shown reached by the wait at line 331
- none in `apps/desktop/test/role-session-links.ts`, `apps/desktop/test/role-session-cases.ts`: what the case above plants, and the command it hands the stand-in; `apps/desktop/test/git-remote-programs.test.ts`, `apps/desktop/test/git-hooks.test.ts`: a git whose exit each case awaits; `apps/desktop/test/claude-role-launch.test.ts`: a stand-in program whose exit the case awaits; `apps/desktop/test/role-grants.test.ts`, `apps/desktop/test/claude-roles.test.ts`: units called in the case's own process

One subject: `apps/desktop/test/role-session.test.ts` the runs of the real CLI; the change is two calls, with their unit in a file of its own.

What matched: the one line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`.

- `gated`, `role-session.test.ts:767`: the case starts the real Claude Code, so a flag keeps it out of the suite. It alone can show whether Claude Code refuses a link itself.

## Nits

| What differs | Location |
|---|---|
| `Part of #314` alone: the pull request finishes #2207, and its body does not name it. To add as the first line: "Closes #2207". | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/pr.md:1` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the real Claude Code refuses a link at its own place. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, item 17 | the orchestrator |
| The whole suite, the lint and the built-app files at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, item 16 | the broad run |

## Probes

`<scratch>` is the round's own folder, `<scratch>/target.cjs` a bundle of the daemon's units at the target and `<scratch>/base.cjs` one of `e004a0fe7`, whose daemon is the base's. Git alone stands for v0.22.0, which handed `PATH` on unchanged. The round started no session of Claude Code and no run of the suite.

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_path.mjs <scratch>`: a commit that keeps the hooks, whose `pre-commit` in `bash`, `sh` and `zsh` calls a tool of a folder of `PATH` | `at the base:` refused for `~/bin` and `~` in all three; `at the target:` made in all three with the home's tool, where git alone makes it in `bash` and `sh`. With `HOME` relative refused by all. `./node_modules/.bin` in both checkouts: made, with the main checkout's tool; in the worktree alone: refused at both, made by git alone |
| `node <scratch>/test_tmp_kept.mjs <scratch>`: four readings of `hookEnvironment` and one after a change of the included file, for `inc`, `a/../inc`, `team/../inc` with `team` a link, `~/x/../inc` and `../inc` | one `git config` at each of the first two readings and none at the next two, at both; the change seen in all, but `at the base:` not for `team/../inc`, `at the target:` seen; the main checkout named the same |
| `node <scratch>/test_tmp_includes.mjs <scratch> target.cjs`: the 14 layouts of round 19 | a folder that is a link: `team` and `real/x`; a link to nothing: `l` and `target`; a link to a link: `a`, `b` and `c`; the others as in round 19 |
| `node <scratch>/test_tmp_links.mjs <scratch>`: under `sandbox-exec`, with a profile that refuses what `commandPlaces` gives, four commands that put a file behind a link, a commit, and links made and made again in `node_modules` of the worktree | `at the base:` the four passed, `at the target:` the four were refused; the commit and the links passed at both |
| `node scripts/documents-check.mjs` | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, the file of the `One subject:` line |
