# Review round 4: 1798872483-the-release-session-reads-only-what-is-published

```aicd
target: 5922dd207, fixes 7fe0427f2..5922dd207
```

## Findings

### 1. The merge broke the line of checks of one rule in two, so no check reads it

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:180`, `docs/architecture.ko.md:180`
evidence: executed `agentic rules --check`: it names both lines as "not read" and reads 838 check lines; with each written on one line it names none and reads 840
```

Why it matters: the rule on where Owlery starts a `git` and a `gh` (#2201) now has a line `check:` with nothing after it, and its four test files stand as a paragraph below. Both parents held one line. So the rule names no test to who reads it by `agentic rules`, and a later change that removes or renames one of the four files is not refused. The command exits 0 and `scripts/documents-check.mjs` passes, so nothing else stops this.

In both editions, lines 180 and 181 become one line:

```
check: apps/desktop/test/worktree-starts.test.ts apps/desktop/test/path-ways.test.ts apps/desktop/test/git-remote-programs.test.ts apps/desktop/test/commit-repository.test.ts
```

```aicd
verdict: fixed 3eb07352a
answer: the line is whole again in both editions, and `agentic rules --check` holds all 840 check lines and names none as not read
```

## Confirmations

Round 3 left no finding to answer. This round judges the merge of the base.

What matched: the rest of what was settled by hand. The list of checks holds the files of both parents. The head comment of `apps/desktop/src/daemon/worktree-starts.ts` now says what `git-hooks.ts#mainFor` does for a repository made for a judgment, so the row of `gaps.md` that told of that debt is rightly gone. No other sentence of the files that both works changed is new, lost or back.

What matched: a git for a judgment's repository through #2290's kept answers. Two things keep them apart. What is kept is the way to a folder alone, and it is given again only where each folder on it has the time and the disk it had. Which main checkout a repository was made from is not kept with it: `mainFor` asks `made-from.ts`, and the disk for that checkout, at each start. `startOf`, `gitStart` and `gitStartSync` gave one answer in each state below, twice in a row, and so did a start in a folder inside the repository.

| State | Where a git for the folder starts |
|---|---|
| before the making, and after the removal | in the folder itself, as for any folder Owlery does not know |
| just made, and once its way is kept | in the main checkout, told the folder |
| made again at the same path from another main checkout, before and after its way is kept | in that other one, and the repository holds that one's commit |
| the main checkout moved away or gone | in `/`, told the folder, at the next start |
| a link to where it went in its place | where the link leads |
| a linked worktree of another repository in its place | in that repository's main checkout |
| the main checkout back | in it, at the next start |
| the folder removed by another's hand | `startOf` names the main checkout, and `gitStart` and `gitStartSync` throw git's own "cannot change to", so no git starts |
| a linked worktree at the path, once the repository was removed by Owlery | in that worktree's main checkout |

What matched: `gitStartSync` takes the steps of `gitStart` with no turn of the event loop and shares the kept ways with it, so neither can be given what the other would not.

What matched: what #2163 writes of a judgment's folder. Owlery commits no record in that folder, since such a session writes nowhere. Where a record of another checkout names it, the path becomes `~/` and what follows where Owlery's folder of worktrees stands in the home, and `$OWLERY_WORKTREES/` and what follows where it stands elsewhere. So the folder is still told, and the person is not. #2163 does not take it for a path of the repository, which is right, since it is gone by then.

What matched: #2163's own git calls go through `bounded-git.ts` and `worktree-git.ts`, and none of them is for a judgment's repository. `release-settle-worktree.ts` and `worktree-stands.ts` came from the base as they are.

Cases that drive another program: none in `apps/desktop/test/release-settle-worktree.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`, the two test files both works changed. The merge settled no case by hand.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The works #2163, #2075 and #2290 themselves, beyond where they meet this one | their own work items | their own rounds and inspections |
| The whole suite, the lint and the typecheck at the merge, labelled `unverified` | `gaps.md` rows 1 and 4 | the broad run |

## Probes

| Command | Result |
|---|---|
| `agentic rules --check` at the target, and in the clone with both lines joined | as finding 1 says |
| `node scripts/test-in-electron.mjs test/test_tmp_ways.test.ts` in `<clone>/apps/desktop`: each state of the table, asked of the three starts, with a wait until the ways are ones that are kept | as the table says |
| The same file: `machine-paths.ts#respelling` on a text that names a judgment's folder, with the folder of worktrees in the home and on another disk | `~/Owlery/worktrees/app/.owlery-judgment-0123abcd` and `$OWLERY_WORKTREES/app/.owlery-judgment-0123abcd` |
| `node scripts/test-in-electron.mjs` over `path-ways` and `commit-repository`, `worktree-starts` and `session-path`, `release-settle-worktree` and `judgment-worktree`, `respelled-records` and `claude-program`, as the prompt asked | each run exit 0: 58, 46, 21 and 32 cases |
| A comparison of each sentence and line of the files both parents changed with those of the parents | the two lines of finding 1 and the two of the head comment are the merge's own; nothing else is lost or back |
