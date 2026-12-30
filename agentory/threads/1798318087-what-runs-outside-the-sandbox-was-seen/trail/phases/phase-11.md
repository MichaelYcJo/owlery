# Phase 11: 1798318087-what-runs-outside-the-sandbox-was-seen

## What this phase found

**The frame holds on the tree the build started from**, commit `f8286f340`, with the points below, which the row of this phase left open. Each is judged against H6, S42, S48, S49 and R6 of `frame/design.md` and the findings that rounds 18 and 19 put off.

**A folder of `PATH` that opens with `~/`** (`git-programs.ts#leadingNowhere`).

- The home's folder is taken for `PATH` alone and not for `GIT_EXEC_PATH`. `bash` expands a `~` there as it looks for a program. Git reads `GIT_EXEC_PATH` itself and expands nothing.
- It is taken only where `HOME` is a full path. Anything else that is not a full path stays the main checkout's, so no name leads into the worktree.
- A role's launch gets the home it gives its session (`claude.ts`), not the daemon's own variable.

**A link on the way to an included file** (`role-grants.ts#waysTo`, `role-grants.ts#refusedSources`).

- The way is walked as the system walks it. Each link is refused by its own name in the folder it really stands in. Where the way ends, the file is refused, or the first name on it that does not stand.
- A place outside the worktree and the git folder is left out. No command of a role writes there, so a link in the main checkout is safe as it stands, and one there that leads back into the git folder has its far end refused.
- A way that ends at a folder gives its links alone. A refusal of the folder could take in what a commit writes. A case holds that nothing a commit writes is refused, in the worktree or in a submodule.
- At most 40 links are followed, so a cycle ends. A path the system finds too long gives no place, and stops no session from starting.
- **A gap filled beyond the frame**: git reads the include `team/../x` from where the link `team` leads. The listing settled the `..` in the text first and so named another file, for the refusal and for the watch on the kept configuration both. `git-hooks.ts#pathFrom` leaves the `..` to the system. `sourcesAt` asks each file once in each folder it is reached in, since files that include each other by a `..` could else give a new path at each turn.

**An include that git alone can read** is refused only where git reads a setting from its file in the session's worktree, since git then names the file. The policy says so, and a case holds it.

**A crafter's rules** ask for the omission of a file that likely holds a secret at the same place as the co-author line (`claude-roles.ts#COMMITS_NO_SECRET`). A crafter in a pane does not get it, where Claude Code's own direction still stands.

**What a refusal of a link does was probed before the build**, with `sandbox-exec` on macOS 26 and a profile of the build's own. With the link's name refused, `rm`, `ln -sfn` and `mv` of it failed, by another letter case of the name too, and a write behind the link passed.

**The run on the real path** is `pnpm --filter @owlery/desktop run role:refusal:crafter:build`. The build did not take it. It plants four included files behind links and has the stand-in command try to put a file of its own on the way (`apps/desktop/test/role-session-links.ts`).

- It should exit with 0, and `includeLinks` should read `told` and `after` as `as-it-stood` for `main`, `folder` and `chain`, and as `nothing` for `nothing`.
- With the refusal of the links taken out, each of the four reads `stage`, and the run fails at `expectLinksHeld`.
- Both were seen without a session, by a probe that was not kept. It ran the same command under `sandbox-exec` with the places `commandPlaces` gives, once by the code of this phase and once by that of the commit before it. A commit in the worktree still passed.

**Seen red and broken.** Each break is one changed place, in the file itself or in a copy of `src` beside a copy of the case's file. The breaks are:

- in the walk: the link's own name, a link that starts at the root, a folder at the end of the way, a name below a file, the real case of a folder's name, the path that is too long, and the worktree as a folder a command writes in
- in `PATH`: the home's folder, the bound to `PATH`, the full path of `HOME`, and the home that a role's launch gives
- in the listing: the `..` left to the system at an include and at git's own answer, and the asking of a file once
- in the making of a settle's worktree: its own limit, the daemon's close, and the limit passed on
- the sentence on files that hold a secret

One break passed in the first run over the copies: the path under which git's own listing names a file. The case on included paths was extended and fails with it now. The last command broke the bound on a cycle, which no case can take, since a cycle without it does not end: the walk ran in a process of its own and was ended after 5 s.

```
agentic mutate apps/desktop/src/daemon/role-grants.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-grants.test.ts --bail 1" --replace … (seven)
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (42.2s)
agentic mutate apps/desktop/src/daemon/adapters/claude-roles.ts --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/claude-roles.test.ts --bail 1" --replace '${COMMITS_CREDIT}${COMMITS_NO_SECRET}' '${COMMITS_CREDIT}'
red: the cases failed against the mutation (exit 1) (136.3s)
node scripts/test-in-electron.mjs <the cases against the code, and against eleven copies> -t "2207|round-18" --reporter=default
      Tests  14 failed | 20 passed | 431 skipped (465)
node scripts/test-in-electron.mjs test/git-hooks.test.ts test/test_tmp_b6_git-hooks.test.ts -t "S48|2207" --reporter=default
      Tests  1 failed | 7 passed | 58 skipped (66)
node <scratch>/test_tmp_cycle.cjs <scratch>
without it: no answer in 5 s (ETIMEDOUT)
```

**The set the phase ran**, at `024b40eaa`: the test files that a search for `role-grants`, `git-hooks`, `git-programs`, `adapters/claude` and `claude-roles` prints, but for those of the layer `app`, with `release-settle-worktree`, `daemon-release-settle-judgment`, `daemon-worktree-making`, `worktrees`, `worktree-archive`, `citations`, `file-sizes`, `import-closure`, `tests-reading`, `layers`, `load-rule`, `waits-calls` and `case-candidates`. The four files skipped need a flag of their own. The files of the layer `app` wait for the broad run.

```
node scripts/test-in-electron.mjs <the 44 files>
 Test Files  40 passed | 4 skipped (44)
      Tests  805 passed | 12 skipped (817)
```

**The search for the facts the phase changed**, over `docs`, the source, the role bundle and the README.

```
git grep -n -o -iE ".{0,110}(relative (path|folder)|relatively).{0,110}" -- docs apps/desktop/src/daemon README.md
git grep -n -o -iE ".{0,120}(refusedSources|waysTo|file.{0,20}configuration includes|which an include|files? an include|configurationSources).{0,120}" -- docs apps/desktop/src apps/desktop/role-bundle
git grep -n -o -iE ".{0,110}(co-author|includeGitInstructions|GIT_INSTRUCTIONS|COMMITS_(CREDIT|NO_SECRET)).{0,110}" -- docs apps/desktop/src apps/desktop/role-bundle
git grep -n -o -iE ".{0,100}(likely holds? (a )?secret|\.env\b).{0,100}" -- docs apps/desktop/src apps/desktop/role-bundle
```

- The comment in `worktree-archive.ts#measured` called each relative folder of `PATH` the main checkout's. It now names the unit that settles it.
- "finds none of the tree" at `git-programs.ts#byName` stands: the home's folder is none of the tree.
- `submodule-look.ts` says that nothing is read of a file a submodule's configuration includes. It stands, and `gaps.md` names the limit.
- The release note's lines on `PATH`, on included files and on the co-author line were made true of this phase. Its other lines state nothing the phase changed.

Cases that drive another program:
- `apps/desktop/test/release-settle-worktree.test.ts` "leaves no worktree where": the abort at line 116 stands on a git that hangs in the making, shown reached by the wait at line 115; the reads at lines 120 and 121 stand on the end of the making and of the git, shown reached by the waits at lines 118 and 119
- `apps/desktop/test/role-session.test.ts` "runs the real CLI against a stand-in model": the read at line 893 stands on the session's end, shown reached by the wait at line 331
- none in `apps/desktop/test/role-session-links.ts` and `apps/desktop/test/role-session-cases.ts`, which plant files and give the stand-in's command to that case
- none in the other changed cases: units called in the case's own process, a git and a stand-in program whose exit the case awaits
