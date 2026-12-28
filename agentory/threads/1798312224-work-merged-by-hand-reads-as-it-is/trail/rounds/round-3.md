# Review round 3: 1798312224-work-merged-by-hand-reads-as-it-is

```aicd
target: bcf514d801295c09ee8b4df366d94a76dff7d54c, fixes cf8a70532..bcf514d801295c09ee8b4df366d94a76dff7d54c
```

The fixes answer the inspection, which found that a push to another remote's branch of the base's name hid the branch's commits. `<scratch>` is this round's scratch folder, and each command ran in `apps/desktop` of a clone there. The range also holds the merge of the base `43211a03a` (#2149), whose resolution was read. The probes of the count ran at `d348c5867`, before that merge, which left `since-merge.ts` as it was and took one option out of the log of `commitsOutside`, which each git of `log` is now given.

## Findings

### 1. A setting of how git shows a merge can hide the merge by hand of a work item whose branch is gone

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/merged-of-branch.ts:189`, `apps/desktop/test/merged-of-branch.test.ts:359`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts -t PROBE`; read `docs/aicd.md`, the rule opening "No setting of how the person's git shows commits and changes"
```

Why it matters: the unit is `merged-of-branch.ts#leftRecords`. The base brought the rule that no setting of how the person's git shows commits and changes alters what the daemon reads. `git log -m` shows a merge as `log.diffMerges` says, and `git-past-settings.ts` gives no option against that setting. With `off`, `combined` or `remerge` the log of a merge commit that brought the records prints no path.

The pull request is then told by its commits alone. A whole clone holds them once it holds the merge, so the answer stays. A clone of depth 2 does not, and there the look finds no merged pull request and the build that waits goes on waiting. That takes the setting, a shallow clone, a merge commit and a branch that is gone, and "Start without…" starts the build. A deferral is reasonable.

The mend names the form itself, as `branch-since-base.ts` and `release-settle-judgment-git.ts` do. It is the one `log` of the daemon that is given `-m`. In the clone the case below failed after a merge commit before the mend, and it passed with the others of #2013 in its file after it.

```ts
  return (mergeCommit !== null && (await changes(["--diff-merges=first-parent"], [mergeCommit]))) || changes([], commits);
```

```ts
    // How the person has `-m` show a merge changes no reading.
    git(on.repo, "config", "log.diffMerges", "off");
    on.view([A], on.merge);
```

```aicd
verdict: fixed 30203dce6
answer: By the record's mend, both parts. `merged-of-branch.test.ts` passes with `log.diffMerges` at `off`, and its case after a merge commit is red with `-m --first-parent` back in place.
```

## Confirmations

Round 2's finding stands deferred to #2006, and the fixes do not touch what it names.

What matched: the count takes the base from each remote whose address names the pull request's repository, and a push of the branch to the base's name on another remote then hides nothing. The probe read 10 forms as naming it: `https` with and without `.git`, a slash at the end or a login, `git@github.com:`, `ssh://` with and without a port, and other letter case. A repository whose name begins with the wanted one, another owner and another host were read as naming another.

What matched: where no address names the repository, every remote's branch of that name stands for the base, as the frame's row, the changelog and the comment say. That holds for a short form that `insteadOf` resolves, since the configuration's own words are read, for GitHub Enterprise and for a host alias. A clone with no remote counts by the stored base and the pull request alone.

What matched: an address that names the repository and that `insteadOf` sends to a host alias is still read as naming it. A push address decides nothing: the fetch address tells the remote.

What matched: a pass at rest starts one process of git, and the kept count starts none. A count starts three, a fourth where no address names the repository, and one more for a push that is not the merged head, as the comment and `trail/phases/phase-2.md` say.

What matched: the sentences the fixes changed in `changelog.md`, `gaps.md`, `frame/design.md` S11, the row of `frame/plan.md` *Alternatives considered* on what counts and `trail/phases/phase-2.md` agree with the code and with each other. `docs/product.md:133` says what the base holds is not counted, which stays true.

What matched: each seam of the fix has a claim that holds it. With the comparison of the address, its letter case or the reading of every remote taken out, `since-merge.test.ts` fails.

What matched: the merge's resolution keeps both sides. `commitsOutside` takes the list of commits left out and the base's `log`, and `leftRecords` names no option that `git-past-settings.ts` states. Each other git this work starts prints nothing that such a setting changes: `config`, `for-each-ref`, `cat-file`, `rev-parse`, `merge-base` and `rev-list`. `cat-file` starts beside `bounded-git.ts#start`, which would tell it nothing.

What matched: the options the rule gives change neither log of `leftRecords`. `--no-renames` and `--root` leave the paths the same for a record that moved out of the directory, one that moved in and a merge commit, and `--min-parents=1` still leaves out a commit with no parent.

What the count leaves, each a narrow state in which no commit is lost:

- Some addresses on GitHub are not read as naming the repository: `ssh://git@ssh.github.com:443/`, `org-<number>@github.com:`, `github.com:` with no user, `git@github.com:/`, `http://`, `git://`, `git+ssh://`, `https://www.github.com/` and `https://github.com:443/`. Every remote then stands for the base, as before the fix.
- A remote whose address changes while the head, the base and the pull request stay keeps its count until one of them moves or the daemon starts again.
- Where a remote fetches from the repository and pushes elsewhere, a push of the branch to its `main` hides the commits until the next fetch, since git moves the clone's copy of that remote's branch.

The file-size command names the four files round 1 judged, each of one subject still, and `case-candidates.mjs` printed no case.

Cases that drive another program:

- none in `apps/desktop/test/since-merge.test.ts`: git, run to its end; `apps/desktop/test/daemon-since-merge.test.ts`: the daemon in the case's own process, and the changed lines read the list of git commands after a pass that `readNow` awaited to its `done`

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target, which `gaps.md` labels as not run | `agentory/threads/1798312224-work-merged-by-hand-reads-as-it-is/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, one commit of code past a squash and `staging/main` holding the branch, the count under each address of `origin` | 1 for the 10 forms named above, 0 for the 9 forms on GitHub that are not read, for a short form of `insteadOf`, for three other repositories and for an enterprise host. 1 where `insteadOf` sends a named address to an alias, and with a remote that has no address beside |
| The same, with other states | `origin` fetching from the repository and pushing elsewhere: 1, then 0 after a push of the branch to its `main`, then 1 after a fetch. The base taken in: 1, and 2 once the clone holds no copy of that base. No remote: 1. An address set after the count: the kept 0 with no process of git, and 1 from a new subject |
| `agentic mutate src/daemon/since-merge.ts <3 pairs: every remote taken as named, no reading of every remote, the letter case kept> --tests "node scripts/test-in-electron.mjs test/since-merge.test.ts --bail 1" --out <scratch>/mut` | 3 mutants, 3 red, 0 survived |
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, at the target, the two logs of `leftRecords` with and without the rule's options, and `commitsOutside`, under nine settings | The same paths with and without in each. Under `log.diffMerges` as `off`, `combined` and `remerge`, none for the merge commit in either. `commitsOutside` gave 3 under each |
| The same file with `-t PROBE`, a merge commit whose branch is gone, by `mergedInRepository` | Whole clone: found under each setting. Depth 2: found by default, not found with `off` and `combined`, and found under each with the mend |
