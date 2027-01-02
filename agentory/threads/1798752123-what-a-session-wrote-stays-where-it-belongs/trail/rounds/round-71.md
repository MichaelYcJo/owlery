# Review round 71: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 8e7d685439dcfe8eb0925e246e953f48cf1e95fd against origin/release/next
```

## Findings

### 1. A commit by Owlery's git deletes the old history that a person joined by a graft, and their own git can then no longer read the log

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/as-made.ts:17`, `apps/desktop/src/daemon/git-hooks.ts:313`, `apps/desktop/src/daemon/git-hooks.ts:328`, `apps/desktop/src/daemon/adapters/claude.ts:673`, `apps/desktop/test/as-made.test.ts`
evidence: executed `node test_tmp_auto.mjs`, with no argument, with `gc` and with `geometric`, and `node test_tmp_made.mjs` (both under `## Probes`)
recurs: round-5#1
```

Why it matters: the person loses commits, and nothing tells them. Git cleans a repository by itself after a commit, a merge or a fetch. It then removes each object that no branch leads to and that is older than two weeks. A graft counts as a way to an object, so the person's own git keeps a history that only a line of `info/grafts` joins. With `GIT_GRAFT_FILE` at a path where no file stands, git does not see that way, and the cleaning takes the history out.

The probe made such a repository, with objects a month old and a cleaning that was due, and made one commit with the start that `gitStart` gives. At the base the person's log was whole after it. At the target their own `git log` ended with `fatal: Failed to traverse parents of commit`, because the graft names a commit that is gone. This came under git 2.54.0 with each of the three strategies of its cleaning tried: the default, `gc` and `geometric`.

A crafter's session commits with the same two variables, so its commits should do the same (read, not run with Claude Code). A replacement is not touched: a ref below `refs/replace` holds its commit and what is behind it, and the probe found the old commit in its place after `git gc`.

It takes a history that a graft alone joins, with no branch or tag on it. The comment of `as-made.ts` and S54 say that the person's own git shows what it showed, which is false there.

`ruled` is the unit that finding 1 of round 5 named too.

The snippet was applied in the round's clone. The probe then kept the history, and `as-made.test.ts` and `role-grants.test.ts` passed (44 cases). It covers the starts by `ruled`. The fix pass owes three more places:

- `offAt` and `apartAt` of `git-hooks.ts`. A branch that is taken back and a push start there. Neither is known to clean, and one rule for all of them is easier to hold.
- The environment of a role's session in `claude.ts`, which takes its settings from `signingOff()` with a count of its own, so the two settings are added to that count.
- A case in `as-made.test.ts` that commits by `gitStart` in a repository as the probe made it, and reads the log by a git of the person's.

An explicit `git gc` that a session types still removes that history. Say so in `gaps.md` *Not done* and in `changelog.md` *What to know*, or keep the graft in force for a session where such a file stood before the session started.

```ts
// apps/desktop/src/daemon/git-hooks.ts, above `ruled`
/** The settings by which git cleans nothing away by itself, where a graft joins a history in the repository: git does not see that history there (`as-made.ts`), and would remove what no branch holds. */
function* graftsKept(stands: Stands): Steps<[string, string][]> {
  const common = stands.shares ?? stands.repository?.common ?? join(stands.folder, ".git");
  const [grafts = null] = yield* take(statsOf([join(common, "info", "grafts")]));
  return grafts === null ? [] : [["maintenance.auto", "false"], ["gc.auto", "0"]];
}

// in `ruled`, in the place of its first `if` and of `const off`
  const kept = yield* graftsKept(stands);
  if (stands.shares === null && !makesWorktree(args)) {
    const env = asMade(yield* outsideWorktrees(before, folder));
    return { ...startFor(folder, null), env: kept.length === 0 ? env : given(env, kept) };
  }
  // ...
  const off = [...kept, ...(stands.shares === null || hooks === "kept" ? [] : noHooks(named.names))];
```

```aicd
verdict: fixed 8dda47d9f
answer: Owlery's gits read past a graft as before, and clean nothing where a grafts file stands: `madeIn` of `git-hooks.ts` adds `maintenance.auto=false`, `gc.auto=0` and `gc.pruneExpire=never` there, the last for a `git gc` that a hook of the act types. The crafter's session, whose commands can type `git gc --prune=now`, gets `GIT_NO_REPLACE_OBJECTS` alone, so its git sees the join and keeps it, and `info/grafts` is refused to its commands. The other roles' commands cannot write git's folder and keep both variables. Giving the variables to the reads alone was weighed and not taken: one start serves reads and writes, and a commit or a push that reads a graft sends by another history than the one judged. The ways into and out of `ruled`: a main checkout by its first return, a linked worktree, one with the hooks kept, a `git worktree add`, a `gh`, and the start with no turn of the event loop, each ending with settings or without; beside it `offAt` in a worktree and in a main checkout, `apartAt`, and the fallback of `startWithoutHooks`. The first ten are rows of `STARTS`, each of which commits in a repository whose cleaning is due, in the case `stays whole after a commit by each start of Owlery's` of `as-made.test.ts`, where a git with the two variables alone loses the history; the fallback, a grafts file that `GIT_GRAFT_FILE` names and a main checkout that the configuration names are its third case, and a typed `git gc` of an act and of a crafter's session its second. Each use of `madeIn`, its settings, the file that `GIT_GRAFT_FILE` names, the fallback and the crafter's variable is red when broken by `agentic mutate`. What stays: a crafter's session reads a graft of the person's, and a hook that itself types `git prune` removes the history, as `gaps.md` and `changelog.md` say. In `trail/phases/phase-12.md` the sentence that every role's session gets both variables held until this fix. Cases that drive another program: none in `apps/desktop/test/as-made.test.ts`, `apps/desktop/test/crafter-sandbox.test.ts` and `apps/desktop/test/git-hooks.test.ts`: git, a shell and `sandbox-exec`, each waited for to its end; `apps/desktop/test/claude-role-launch.test.ts` "gives each role's launch the settings": the read of the environment stands on the stand-in's end, shown reached by the run's own end; `apps/desktop/test/role-session-filter.ts`, whose setup gives a run of Claude Code an alias before the session starts, not run here; none in `apps/desktop/test/read-steps.test.ts`, `apps/desktop/test/role-grants.test.ts`, `apps/desktop/test/configured-files.test.ts` and `apps/desktop/test/launch-sandbox.ts`: values, files of their own, and a helper
```

### 2. One alias such as `du -sh .git/*` in the person's git settings has every commit of a crafter refused

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/role-grants.ts:331`, `apps/desktop/src/daemon/configured-files.ts:53`, `apps/desktop/test/crafter-sandbox.test.ts:47`, `apps/desktop/test/role-grants.test.ts`
evidence: executed `node test_tmp_ways.mjs patterns`, at the base and at the target (under `## Probes`)
```

Why it matters: a commit that worked before is refused now, in every repository where the setting holds, and S42 promises that a commit the session makes goes through. Each value of the configuration is read for the paths in it, an alias among them. In `!du -sh .git/*` the shell's pattern is read as the name of a file, `*`, in git's folder. No file has that name, so `waysTo` gives it as the first name that does not stand, and the launch refuses `<git folder>/*`. Claude Code's sandbox reads an entry with `*`, `?` or `[` as a pattern, so this one covers all of git's folder.

Under the profile that the published source of that sandbox writes (`@anthropic-ai/sandbox-runtime` 0.0.84), with the launch's own lists:

| The setting | What is refused at the target, and went at the base |
|---|---|
| `alias.x = !du -sh .git/*` | the commit, a tag, a branch, `git pack-refs`, `git gc` |
| `alias.x = !ls .git/refs/heads/*` | the commit, a branch |
| `alias.x = !cat .git/refs/heads/feat/*` | the commit on `feat/item` |
| an alias that lists `.git/objects/??` | the commit |
| `alias.x = !rm -f .git/*.lock` | the deletion of a branch, `git pack-refs`, `git gc` |

An alias in the person's own `~/.gitconfig` does this to all their repositories. The crafter reads `Unable to create '.../index.lock': Operation not permitted`. Neither it nor the person is told that an alias is the cause. The same holds for a pattern in any other value, such as a filter's command.

No case could show it: `matched` of `crafter-sandbox.test.ts` writes a place with `*` as a name and not as a pattern, unlike the sandbox.

The snippet drops a name that does not stand and holds a letter of a pattern. What it gives up is the refusal of files that a pattern of a command matches. `docs/architecture.md` already names those as a path that a command puts together as it runs. A file that stands under such a name is refused as before. With the snippet every commit of the table went through. The fix pass also owes a row for it in `role-grants.test.ts`, and a case in `crafter-sandbox.test.ts` that commits under such an alias, with `matched` reading `*`, `?` and `[...]` as the sandbox does.

```ts
// apps/desktop/src/daemon/role-grants.ts, the `catch` of `waysTo`
      // No file can stand at a path longer than the system reads. A name that stands nowhere and holds a pattern's letter is a shell's pattern, as in `.git/*`: the sandbox would read it as one too, and refuse every file it matches.
      const { code } = error as NodeJS.ErrnoException;
      if (code !== "ENAMETOOLONG" && !(code === "ENOENT" && /[*?[]/u.test(name))) places.push(place);
      return places;
```

```aicd
verdict: fixed 8dda47d9f
answer: A name that does not stand names no file where it, or a part after it, holds what a shell fills in: a pattern, a variable or the output of a command. A place that git writes itself, such as a branch, an object or `packed-refs`, is left out too, since an alias can name one plainly and refuse the same commits. An included file keeps its place in both cases, since no shell reads its path. No entry with a `*` or a `?` reaches the sandbox; the file that stands at such a name is refused to the file tools. An entry with brackets stays, since the sandbox also reads it as the name it spells: it refuses besides that file one whose name holds a letter of the brackets in their place. `launch-sandbox.ts` is byte for byte the helper of the branch of #2247, and `crafter-sandbox.test.ts` takes its refused writes from it. Ten aliases, the five of this finding among them, each commit, tag, make and delete a branch, pack the refs and clean under that profile, and each was red against the code of `8e7d68543` (`agentic red`). The run with Claude Code is row 18 of `gaps.md`, and its repository now holds such an alias. The values of `branch.*` and of a remote's `fetch` and `push` are no longer read, and the places are worked out once at a start. With 2,000 branches that step took about 1 ms, where it took 920 to 950 ms at `8e7d68543` in the same run, for both of its turns. The files of other worktrees are asked eight together: 30 worktrees with settings of their own took 110 ms, where they took 480 to 510 ms
```

### 3. A program that a setting names by `/System/Volumes/Data/...` is not refused to a crafter

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/role-grants.ts:327`, `apps/desktop/test/role-grants.test.ts`
evidence: executed `node test_tmp_ways.mjs hard` (under `## Probes`)
```

Why it matters: macOS shows each folder of the person's volume by two paths, `/Users/x/...` and `/System/Volumes/Data/Users/x/...`. The system's own `realpath` keeps the second as it is. So a place that the configuration names by the second path does not open with the path of git's folder, and `refusedSources` leaves it out. In the probe the command appended to the filter's program, and made one that did not stand yet. The file tools are answered by the same list. An included file has had the same gap since before this work.

A person seldom writes such a path, and no installer is known to. That is why this is a `should`. With the snippet both writes were refused.

```ts
// apps/desktop/src/daemon/role-grants.ts, above `waysTo`
/** Where macOS also shows the volume that holds the person's files. `realpath` leaves a path there as it is, and the sandbox names the file by the other one. */
const DATA_VOLUME = "/System/Volumes/Data";

/** A folder's path without `DATA_VOLUME` before it, where the same folder stands there. */
function usualName(path: string): string {
  if (!path.startsWith(`${DATA_VOLUME}${sep}`)) return path;
  const usual = path.slice(DATA_VOLUME.length);
  const [is, other] = [path, usual].map((each) => lstatSync(each, { throwIfNoEntry: false }));
  return is !== undefined && is.ino === other?.ino && is.dev === other.dev ? usual : path;
}

// in `waysTo`
      } else if (is === null || is.isDirectory() || left.length > 0) at = usualName(realLocation(place) ?? place);
```

```aicd
verdict: fixed 8dda47d9f
answer: Not by the name of the volume: a folder above a place is compared with the worktree and with git's folder by the file the system has there (its device and number), so any second path of either is told. The case `writes no file that the configuration names by the other path of the person's volume` holds it for a program that stands, one that does not and an included file, and was red at `8e7d68543`
```

### 4. No case fails where the reading of the files named is handed neither the linked worktrees nor the home

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/git-hooks.ts:437`, `apps/desktop/test/crafter-sandbox.test.ts`, `apps/desktop/test/git-hooks.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/git-hooks.test.ts test/crafter-sandbox.test.ts` and `node scripts/test-in-electron.mjs test/daemon-role-sessions-grants.test.ts test/daemon-role-sessions.test.ts`, each with the break under `## Probes`
```

Why it matters: `configured-files.test.ts` hands `filesNamed` its worktrees and its home itself, so it does not hold the one call that gives them in the daemon. With that call changed to `{ main, worktrees: [] }` and `undefined`, all 81 cases of the four files that read through it passed. Without the worktrees, a program that an installer wrote by the worktree's full path, as in a `.venv`, is refused to the crafter whose work is to change it. Without the home, a program under `~/<repository>/.git/` is no longer refused. Both are behaviour the changelog or the rule states.

```ts
// apps/desktop/test/crafter-sandbox.test.ts, a case beside the one of the commit
  it("writes a program of its worktree that the configuration names by the worktree's full path, and none in git's folder that it names from the home (S42)", async () => {
    const { went } = await launched(({ repo, common, worktree }) => {
      writeFileSync(join(common, "tools", "clean"), "");
      git(repo, "config", "filter.f.clean", `${worktree}/tools/own`);
      git(repo, "config", "filter.g.clean", "~/repo/.git/tools/clean"); // NAME NOT IN TREE: the folder's name below `base`, as `temporaryRepository` gives it
    }); // `launched` has to hand `configurationSources` an environment whose HOME is `base`
    expect(went("echo x > tools/own")).toBe(true);
    expect(went('echo x >> "$common/tools/clean"')).toBe(false);
  });
```

```aicd
verdict: fixed 8dda47d9f
answer: The case `writes a program of its worktree that the configuration names by the worktree's full path, and none in git's folder that it names from the home` of `crafter-sandbox.test.ts` holds both. It is red with `worktrees: []` and red with `undefined` in the place of the home, each broken by itself in `git-hooks.ts`
```

## Confirmations

What matched, whether the change does what the issue asks, for its last part: a crafter's command was refused an append, a replacement, a move of the folder above, a swap of the file and of the folder by `renamex_np`, a change of the mode, a hard link made in git's folder or in the scratch folder, a write by the other path of the volume, another case of the letters, and a name composed otherwise. All of it ran under the profile of the sandbox's published source. Nested includes, an `includeIf` that does not hold here, and a `config.worktree` of another worktree were read in `git-hooks.ts#sourcesAt`, with the cases of `git-hooks.test.ts`. Findings 2 and 3 are the exceptions.

What matched, whether what worked before still works: a commit went through with `core.hooksPath` at a folder of the tree whose hook writes a log and a cache in git's folder, with the settings that `git-lfs`, a signing key, a remote, a branch and git-flow write, and with hooks named by the worktree's full path. The hooks of the tree stayed writable. A shallow clone reads and deepens, and a partial clone fetches what it lacks. A repository with a replacement keeps its objects through Owlery's cleaning. Findings 1 and 2 are the exceptions.

What matched, replacements and grafts: each start of git and of `gh` in `apps/desktop/src/daemon` takes its environment from `git-hooks.ts`, read at each `spawn` and `execFile` that `git grep` lists. The command of a check at the gate does not, and the changelog and the rule say so. A commit graph that gives the tip other parents changed the answer of `git merge-base --is-ancestor` alone among the reads tried, and the push of that branch was refused. So the choice to leave git's objects to the push holds.

What matched, the cost at a session's start: one more `git config` for each start of a crafter, and one for each other worktree that has settings of its own. On a loaded machine the reading took 28 ms with a plain repository, against 12 ms at the base, and 558 ms with 30 such worktrees, against 37 ms. What the daemon's thread pays with many branches is in the hand-back.

What matched, the seams: the build's mutation runs hold the two variables at each start and at the launch, the places handed to the launch and to the file tools' answer, and the files and settings read. The one seam they do not hold is finding 4.

The line of `case-candidates.mjs --new origin/release/next` on `apps/desktop/test/role-session-git.test.ts:35`, `gated`: the case stands. It starts Claude Code, so `pnpm run role:git` runs it and the orchestrator owes that run.

The line on `apps/desktop/test/configured-files.test.ts:16`, `paired` with `apps/desktop/test/held-stop.test.ts:227`: the case stands. The two share the shape of a table and read two different functions.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` holds the adapter of Claude Code, and the change adds two names to the environment of a launch.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds the roles' sessions, and the change keeps one list on a session.

One subject: `apps/desktop/test/git-programs.test.ts` holds the cases of `git-programs.ts`, and the change adapts one of them.

Cases that drive another program:

- none in `apps/desktop/test/as-made.test.ts`, `apps/desktop/test/crafter-sandbox.test.ts`, `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/git-apart.test.ts`, `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/worktree-starts.test.ts`: git, a shell and `sandbox-exec`, each waited for to its end; `apps/desktop/test/configured-files.test.ts`, `apps/desktop/test/claude-roles.test.ts`: values and texts; `apps/desktop/test/role-grants.test.ts`: files of its own
- `apps/desktop/test/claude-role-launch.test.ts` "gives each role's launch the settings": the read of the environment stands on the stand-in's end, shown reached by the run's own end
- `apps/desktop/test/daemon-role-sessions-grants.test.ts` "refuses a crafter's file tool a file": the read of the answers stands on the session's end, shown reached by `answersOf`
- `apps/desktop/test/role-session-git.test.ts` "is Owlery's own": the read of the command's output stands on the session's end, shown reached by the wait for its state; not run in this round

## Nits

| What differs | Location |
|---|---|
| The changelog says that a file in a worktree is refused "where the setting reaches it by a link or by `..`". A file of attributes that a setting names by the worktree's full path is refused too. Add: "or where the setting names a file that git reads, such as a file of attributes". | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md` *What is different* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a session of Claude Code reads a replaced commit as it was made | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 13 | the orchestrator, by `pnpm run role:git` |
| The whole suite, the lint and the typecheck, labelled `unverified` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 14 | the orchestrator, by the broad run |
| Whether the version of the sandbox that Claude Code 2.1.358 carries writes the same profile as its published source 0.0.84. Its handling of `*` as a pattern is the one `gitControl` already stands on | `apps/desktop/test/crafter-sandbox.test.ts` | the orchestrator, by `pnpm run role:refusal:crafter:build` with an alias of finding 2 in the repository |

## Probes

Each probe stands in the round's scratch folder and called the daemon's own modules, bundled at the target and at the base f1585f8ac, with git 2.54.0 on macOS 27.3.

| Command | Result |
|---|---|
| `node test_tmp_auto.mjs`: old history joined by `info/grafts` alone, objects a month old, `gc.autoPackLimit=1`, then `git commit` with the start `gitStart` gives; with the strategies default, `gc` and `geometric` | `at the base:` the person's log is whole, `at the target:` `error: Could not read <commit>`, `fatal: Failed to traverse parents of commit <commit>`, with each strategy |
| The same with the snippet of finding 1, and with `maintenance.auto=false` alone | the log is whole |
| `node test_tmp_made.mjs`: `git gc` by the person's git and by Owlery's over a graft and a replacement, a commit graph with another tree, a shallow clone and a partial clone | the graft's old commit is gone after Owlery's alone; the replacement's stands; the other tree showed in no read; both clones work, and git prints nothing |
| `node test_tmp_graph.mjs`: a commit graph that gives the tip other parents | `log`, `log -p` and `rev-list` gave the history as made; `merge-base --is-ancestor` gave the other answer; the push was refused |
| `node test_tmp_ways.mjs patterns`: a commit, a tag, a branch, `pack-refs` and `gc` under the sandbox with each alias of finding 2 | `at the base:` each commit went, `at the target:` refused as the table of finding 2 has it |
| `node test_tmp_ways.mjs letters`, `hard`, `usual`, `written` | every way round a refused place was refused but the setting by `/System/Volumes/Data`; each commit went |
| `node test_tmp_ways.mjs many`: the reading of the configuration, then `refusedSources` once, which blocks the daemon's thread | `at the base:` 10 to 45 ms and no such call, `at the target:` 112 ms and 87 ms with 300 branches, 252 ms and 711 ms with 2000 |
| Break: `filesNamed(settings, { main, worktrees: [] }, undefined)` at `git-hooks.ts:437`, over `git-hooks.test.ts` and `crafter-sandbox.test.ts` (45 cases), then `daemon-role-sessions-grants.test.ts` and `daemon-role-sessions.test.ts` (36 cases) | no case failed |
| The snippets of findings 1 to 3 applied in the clone, over `as-made.test.ts` and `role-grants.test.ts` | 44 cases passed |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | two lines, each judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three files, each judged above |
