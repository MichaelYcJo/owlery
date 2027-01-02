# Review round 72: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: b52733190c6570901c98ee45111f7a65d2e11b85, fixes 6c211b6bd..e199b67bc
```

## Findings

None.

## Confirmations

```aicd
confirms: round-71#1
```
What holds: no git that Owlery starts takes away a history that a graft alone joins, by a commit or by a `git gc` that a hook types. `git-hooks.ts#madeIn` adds `KEEPS_JOINED` where a grafts file stands, and `ruled`, `offAt`, `readAt` and `apartAt` all take their environment from it, as the fallback of `startWithoutHooks` takes the settings in any case. The probe that lost the history in round 71 kept it at the target with each of four strategies of git's cleaning. The settings came at a checkout, a folder below it, git's own folder, a linked worktree and a folder below that, a submodule and a bare repository. They came at the first start after the file was written, and were gone at the first one after it was removed. So the ways that #2290 keeps between starts hide no grafts file: `madeIn` looks for it at each start.

A role's session loses none either. A crafter's git reads the grafts and keeps what they join, and every other role is refused git's folder. A command that types `git gc --prune=now` in a hook or a filter of Owlery's act still takes the history away, and `gaps.md` says so.

Of the breaks tried, one stayed green. `madeIn` looks above the folder where that folder names no repository. With that look taken out, the cases of `as-made.test.ts`, `git-hooks.test.ts` and `crafter-sandbox.test.ts` all passed. It is no finding. The probe above shows that the look works, and no act of Owlery's that cleans was found to start below a checkout's top: those read take the repository's or the worktree's own folder.

What a graft can make a review read: nothing. Each round, each inspection and each read of Owlery's gets both variables. A crafter was refused each write of `info/grafts` tried: an append, other letters, a move over it, a link in its place, a removal, a move of `info`, and a new `info` where none stood. A graft of the person's shows in a crafter's session alone, as the changelog says, and the crafter's work is judged by sessions that do not read it. A graft that cuts a history off hides nothing from Owlery, and its push now goes, which failed at the base.

```aicd
confirms: round-71#2
```
What holds: each commit under the five aliases of the finding went at the target, and so did the tag, the branch, `git pack-refs` and `git gc`. They went too with eight more aliases, among them `.git/{HEAD,index}`, `$EDITOR .git/info/exclude` and three names of lock files. They went as well with the settings that `git-lfs`, a signing key, a hook manager, a remote, a branch and git-flow write. `role-grants.ts#waysTo` drops a name for the shell to fill in, and `WRITTEN_BY_GIT` leaves out what git writes itself. An included file keeps its place in both cases, and the case for that turned red when the condition was taken out. One alias still refuses a commit, and it is under `## Nits`.

```aicd
confirms: round-71#3
```
What holds: with the setting by `/System/Volumes/Data`, the append and the new folder were both refused (`role-grants.ts#inOneOf`). Twelve spellings of a filter's program were tried, by `$HOME`, `${HOME}`, `~`, quotes, `sh -c`, `.` and `..`. Eleven were refused. The twelfth, `sh -c '$HOME/...'`, is a path that a second shell puts together, which the changelog leaves out.

```aicd
confirms: round-71#4
```
What holds: the case "writes a program of its worktree that the configuration names by the worktree's full path, and none in git's folder that it names from the home" of `crafter-sandbox.test.ts` reads both through the launch's own call. Read, with the builder's two breaks taken as claimed.

What matched, the merge b52733190: git's own merge of the two parents differs from the commit in `git-hooks.ts`, `read-steps.ts` and the records alone. The import lines name what both sides use. `together` takes its bound as `most`, and its two callers pass it by place. Both editions of `docs/architecture.md` hold every line that either side added. In meaning, #2290 keeps the ways to folders and nothing of `info/grafts`, and #2163 writes its records through `commitPaths`, whose git starts by the same rule. The records hold each side's rows once, with the numbers of `gaps.md` and the rounds all different.

What matched, the limits of `gaps.md` beside the changelog: a person with a graft, with `git-lfs` or with an alias reads the same in both, but for the first three rows under `## Nits`.

What matched, the cost: with 2,000 branches `refusedSources` held the daemon's thread for 2 ms, against 711 ms in round 71. With 30 more worktrees the reading took 235 ms under load.

Carried from round 71 and not run again: the hooks of a tree that stay writable, the partial clone, and the version of the sandbox's published source.

The line of `case-candidates.mjs --new origin/release/next` on `apps/desktop/test/role-session-git.test.ts:35`, `gated`: the case stands. It starts Claude Code, so `pnpm run role:git` runs it.

The line on `apps/desktop/test/configured-files.test.ts:16`, `paired` with `apps/desktop/test/held-stop.test.ts:227`: the case stands. The two share the shape of a table and read two different functions.

The line on `apps/desktop/test/launch-sandbox.ts:67`, `unreached`, the export `readsIn`: it stands. The file is the one of the branch of #2247, byte for byte, where `unread-checkouts.test.ts` uses it, so the two branches merge without a conflict there.

One subject: `apps/desktop/src/daemon/adapters/claude.ts` holds the adapter of Claude Code, and the change chooses two names of a launch's environment.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds the roles' sessions, and the change keeps one list on a session.

One subject: `apps/desktop/test/git-programs.test.ts` holds the cases of `git-programs.ts`, and the change adapts one of them.

Cases that drive another program:

- none in `apps/desktop/test/as-made.test.ts`, `apps/desktop/test/crafter-sandbox.test.ts`, `apps/desktop/test/git-hooks.test.ts`: git, a shell and `sandbox-exec`, each waited for to its end; `apps/desktop/test/read-steps.test.ts`, `apps/desktop/test/role-grants.test.ts`, `apps/desktop/test/configured-files.test.ts`, `apps/desktop/test/launch-sandbox.ts`: values, files of their own, and a helper
- `apps/desktop/test/claude-role-launch.test.ts` "gives each role's launch the settings": the read of the environment stands on the stand-in's end, shown reached by the run's own end
- `apps/desktop/test/role-session-filter.ts`, the setup of a run of Claude Code: the alias is written before the session starts, shown reached by the end of the `git config` that writes it; not run in this round

## Nits

| What differs | Location |
|---|---|
| The changelog says that an alias which lists or removes what git writes itself "refuses a crafter nothing". One that names a file of a work item's own folder of git, such as `rm -f .git/worktrees/<name>/index.lock`, refuses that work item's commits (run). Replace the sentence: "An alias that lists or removes what git writes itself, such as `du -sh .git/*`, refuses a crafter nothing, unless it names a file in the folder that git keeps for that work item below `.git/worktrees`." | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md` *What to know* |
| The changelog says "The old history stays in your repository." `gaps.md` says that a hook or a filter of Owlery's act that itself types `git prune`, `git gc --prune=now` or `git repack -a -d` removes it. Add after the sentence on Owlery's cleaning: "If a hook or a filter of yours runs `git prune` or `git gc --prune=now` itself, a commit of Owlery's would remove that history, so give it a branch or a tag first." | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md` *What to know* |
| No limit names git's `shallow` file, a third way to give a commit other parents, here none. A crafter's command can write it, as at the base. Owlery's log of the branch then lacks the commits before the one it names, while a diff of two commits stays whole (run). Add: "**A crafter's command can write git's `shallow` file, and Owlery's git then shows the commit named there with no parent.** The list of the branch's commits is then shorter than what is sent. The diff of two commits stays whole." | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not done*, Phase 12 |
| The close of finding 2 names row 16 of `gaps.md` for the run with Claude Code. The merge made it row 18. | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/rounds/round-71.md` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck, labelled `unverified` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified*, row 16 | the orchestrator, by the broad run |
| Whether a session of Claude Code still reads a replaced commit as it was made | the same, row 17 | the orchestrator, by `pnpm run role:git` |
| Whether a crafter of Claude Code commits under its own sandbox with the alias in place | the same, row 18 | the orchestrator, by `pnpm run role:refusal:crafter:build` |

## Probes

Each probe stands in the round's scratch folder and called the daemon's own modules, bundled at the target and, where a row says so, at the base f1585f8ac, with the system's git on macOS 27.3. The sandbox's profile is the one its published source 0.0.84 writes.

| Command | Result |
|---|---|
| `node test_tmp_auto.mjs`, with no argument, `gc`, `geometric` and `incremental`: a commit by `gitStart` where a cleaning is due and a graft alone joins the old history | `at the base:` the person's log is whole, `at the target:` the person's log is whole, with each |
| `node test_tmp_made.mjs`: `git -c gc.pruneExpire=now gc` by Owlery's git, and a replacement, a shallow clone and a partial clone | the graft's old commit is gone, as the limit says of a typed cleaning; the replacement's stands; both clones work |
| `node test_tmp_folders.mjs`: `gc.pruneExpire` as a start gives it in seven kinds of folder, before a grafts file is written, after, and once it is removed | `never` in each folder of the repository whose file stands, and unset in every other |
| `node test_tmp_history2.mjs`: a person's graft that cuts a history off | `at the base:` the log ends at the cut and the push fails, `at the target:` the log goes on and the push goes |
| `node test_tmp_shallow.mjs` and `node test_tmp_history.mjs`: a `shallow` file that names a commit of the branch | the log lacks the commits before it; the diff of two commits is whole; `main...feat/item` has no merge base unless the base was merged later; the push goes where that commit was pushed before, and is refused where it was not |
| `node test_tmp_ways.mjs shallow`, then `shallow refused`, with that one name added to what is refused | written as it is; refused with the name, and a commit, a fetch and `gc` still went |
| `node test_tmp_ways.mjs` with its rows `plain`, `letters`, `hard`, `patterns`, `usual`, `written` and `many` | every way round a refused place was refused; each commit went but under the alias of the first nit |
| `node test_tmp_ways.mjs grafts` | each write of `info/grafts` was refused; an exclude, `gc` and a commit went. Where the person's grafts file is itself a link, a command writes the file it leads to |
| `node test_tmp_ways.mjs spelt` | eleven of twelve spellings refused, each commit went |
| `node test_tmp_graph.mjs`: a commit graph that gives the tip other parents | as in round 71: `merge-base --is-ancestor` alone gave the other answer, and the push was refused |
| Break: `command &&` taken out before `WRITTEN_BY_GIT` in `role-grants.ts`, over `role-grants.test.ts` and `as-made.test.ts` | one case of `role-grants.test.ts` failed, as it should |
| Break: `madeIn` looks in the folder's own `.git` and in `/.git` alone, in the same run and over `git-hooks.test.ts` and `crafter-sandbox.test.ts` | no case of `as-made.test.ts` failed, and all 58 of the other two passed |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | three lines, each judged above |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | three files, each judged above |
