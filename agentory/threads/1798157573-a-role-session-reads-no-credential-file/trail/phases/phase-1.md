# Phase 1: 1798157573-a-role-session-reads-no-credential-file

## What this phase found

**Departure from H2: `commands` of `apps/desktop/src/daemon/adapters/adapter.ts#RoleStart` gained a field, `own`.** It holds the session's worktree and its repository's git folder, by their real paths. H2 has the launch give the two back where a place holds them, and only the Claude adapter knows whether one of Claude Code's own places holds them, while `write` and `refuse` do not say which folder is the git folder. Giving back every folder of `refuse` would also give back a credential place that #469 may add there. `daemon-role-sessions.ts#RoleSessionsSubject.commandsOf` fills `own`, and `commandPlaces` of `apps/desktop/src/daemon/role-grants.ts` is unchanged but for its comment. #469's frame reads this shape.

**Departure from H2: a place that does not stand is named inside the real path of the nearest folder above it that stands.** H2 names it by its path under the home's real path. The two are one path unless a folder between them, such as `.config`, is a link. There the path H2 gives is not where a command's file would land, so the refusal of C3 would not hold. The home itself is still named as it is written where it has no real path (C10). Judged against `frame/design.md` C3.

**Choices taken from the row of `frame/plan.md` *Alternatives considered* on how the units are cut and how the home reaches the roles' subject.**

- `apps/desktop/src/daemon/credential-places.ts` holds the list `CREDENTIAL_PLACES`, `homeOf`, `realPlace`, `credentialPlaces` and `heldIn`. `apps/desktop/src/daemon/adapters/claude-login-places.ts` holds one function, `commandReads`, which gives a launch's `denyRead` and `allowRead`.
- The home reaches the subject by the daemon's option `homeFolder`, which stood already for the failing cases, and by `HOME` of the daemon's environment where the option is absent. A `HOME` that is empty counts as none, and the system's own home for the user is read through `userInfo`, since `homedir` gives an empty text there.

**What phase 2 needs.**

- `apps/desktop/test/role-session.test.ts` makes its own `Daemon`, which resolves the places under the home of the suite's environment unless it is given `homeFolder`. The run gives the daemon `homeFolder` and the adapter's environment `HOME`, both the case's own home, or the launch names the places of the machine's home.
- Shell snapshots that are a link are given back by the link's own path and by where it leads. The target can stand in the home's `.claude`, which is refused now, and no run has yet started a command from such a link under these refusals (C5).
- `CREDENTIAL_PLACES` is what the case over both editions of the document reads. The two files of the home and the config folder are the adapter's, and are not in it.

**What H1 leaves readable.** Under an account, the config folder the login shell names is no place of H1 where it is not the home's `.claude`, and neither is another account's handed-over folder. The build keeps to H1. The first `to:` text of `## Rule changes` says "as every config folder is wherever it stands, by the places below", which holds for the session's config folder and the home's alone. Phase 2 writes that sentence, and rewrites the item with it.

**The statements of R1 and R2 in `apps/desktop/src` and in the launch's cases** stand as the frame's tables sort them. The search found one more: `apps/desktop/test/role-bundle-app.test.ts` states the whole launch of the built daemon, and its expected reads are rewritten.

The rewritten cases were seen red against the code before the phase, each with the one source file it reads put back:

```
agentic red --from 255103986 --tests "node scripts/test-in-electron.mjs --bail 1 test/claude-role-launch.test.ts" src/daemon/adapters/claude.ts
agentic red: red (exit 1 with the paths as 255103986 holds them, exit 0 at HEAD 5d7a981eb; 0 of 1 paths did not stand at 255103986, and 0 files of HEAD's were taken out; 6.8s)
```

```
agentic red --from 255103986 --tests "node scripts/test-in-electron.mjs --bail 1 test/claude-roles.test.ts" src/daemon/adapters/claude-roles.ts
agentic red: red (exit 1 with the paths as 255103986 holds them, exit 0 at HEAD 5d7a981eb; 0 of 1 paths did not stand at 255103986, and 0 files of HEAD's were taken out; 4.0s)
```

```
agentic red --from 255103986 --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-role-sessions.test.ts" src/daemon/daemon-role-sessions.ts
agentic red: red (exit 1 with the paths as 255103986 holds them, exit 0 at HEAD 5d7a981eb; 0 of 1 paths did not stand at 255103986, and 0 files of HEAD's were taken out; 17.5s)
```

The units the phase adds were broken in `apps/desktop/test/credential-places.test.ts`:

```
agentic mutate src/daemon/credential-places.ts --replace 'return env.HOME || userInfo().homedir;' 'return env.HOME ?? userInfo().homedir;' --replace 'return realpathSync.native(path);' 'return realpathSync.native(dirname(path)) && path;' --replace 'join(realPlace(parent, top), basename(path))' 'path' --replace 'path === top || parent === path ? path' 'parent === path ? path' --replace 'realPlace(join(home, place), home)' 'join(home, place)' --replace 'folder === place || ' '' --replace '`${place}${sep}`' 'place' --replace '  ".netrc",' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/credential-places.test.ts"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (11.8s)
```

```
agentic mutate src/daemon/adapters/claude-login-places.ts --replace 'realPlace(join(home, STATE_FILE), home), ' '' --replace '...(folder ? [realPlace(folder)] : [])' '...(folder ? [folder] : [])' --replace '[realPlace(join(home, ".claude"), home), ' '[' --replace '[each, realPlace(each)]' '[each]' --replace '.flatMap((each) => [each, realPlace(each)])' '.map((each) => realPlace(each))' --replace ', ...heldIn(denyRead, own)' '' --replace 'heldIn(denyRead, own)' 'heldIn(given.denyRead, own)' --replace 'heldIn(denyRead, own)' 'own' --tests "node scripts/test-in-electron.mjs --bail 1 test/credential-places.test.ts"
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (10.8s)
```

The seams were broken at the call of `commandReads` in `claude.ts`, at the places and `own` of `daemon-role-sessions.ts#RoleSessionsSubject.commandsOf`, and at the head's sentence in `claude-roles.ts#rulesHead`:

```
agentic mutate src/daemon/adapters/claude.ts --replace ', ...commandReads(made.sandbox, homeOf(env), folder, commands?.own ?? [])' '' --replace 'homeOf(env), folder,' 'homeOf(env), null,' --replace 'homeOf(env), folder,' 'homeOf({}), folder,' --replace 'commands?.own ?? []' '[]' --tests "node scripts/test-in-electron.mjs --bail 1 test/claude-role-launch.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (57.2s)
```

```
agentic mutate src/daemon/daemon-role-sessions.ts --replace ', ...credentialPlaces(this.options.homeFolder ?? homeOf(process.env))]' ']' --replace 'this.options.homeFolder ?? homeOf(process.env)' 'homeOf({ HOME: "/nowhere" })' --replace 'own: [worktree, gitFolder]' 'own: [worktree]' --replace 'own: [worktree, gitFolder]' 'own: [gitFolder]' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-role-sessions.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (60.3s)
```

```
agentic mutate src/daemon/adapters/claude-roles.ts --replace ' ${COMMANDS_READ} Where' ' Where' --tests "node scripts/test-in-electron.mjs --bail 1 test/claude-roles.test.ts"
red: the cases failed against the mutation (exit 1) (34.8s)
```
