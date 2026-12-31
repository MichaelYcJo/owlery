# Review round 15: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 1dd52bfb5, fixes 13ee1c062..1dd52bfb5
```

The range holds two merges of the base. `d9ee0dd10` had conflicts, and its resolution was read. `0f7cbea8a` had none. Carried from rounds 13 and 14 and not read again: which spellings of a command are known, the staging of a submodule, and the merge programs.

No finding is a `must`. A person in an ordinary repository meets none of the four, and each says below how it stands beside the release branch.

## Findings

### 1. A list also passes over a `required` `git-lfs` that failed by itself, since git quotes the words the list looks for

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/failed-filters.ts:33`
evidence: executed `sh <scratch>/y.sh`, its rows on a `required` filter, of `## Probes`
regression: round-14#1
```

Why it matters: the unit is `strictHere`, which the fix of round 14's first finding changed. The frame has a list pass over the refusal of a shim whatever `required` says (S36), and S35 leaves every other `required` filter to fail as it does at git. The fix looks for "Owlery does not start git-" anywhere in git's words. For a `clean` filter git quotes the whole command that failed, and that sentence stands in the command of every `git-lfs` and `git-annex`, so it is found at each failure of theirs.

Round 14's close claims that "a `required` filter that fails for any other reason still fails the list". `failed-filters.ts:33` passes over it: a `git-lfs` that ended with 2 for its own reason gave the list, and git alone fails there.

Who meets it: a person whose configuration names `git-lfs` or `git-annex` by `clean` with no `process`. The installer of `git-lfs` writes `process`, and there the list fails as it should. The person loses little: the list names the changed files and shows git's words, where the release branch shows only the words. So it is no `must`.

The change was run: such a filter fails the list, and the four cases on a shim pass.

```ts
// in `strictHere`, before `const drivers`
// Git quotes the command of a filter that failed, and the words stand in it, so the filter said them only where they open a line.
const stopped = failed.split("\n").some((line) => line.startsWith(NOT_STARTED));
// and in its `return`
return sets === "required" || (stopped && given[`GIT_CONFIG_VALUE_${at}`]?.includes(NOT_STARTED) === true) ? [driver] : [];

// in git-programs.test.ts, before the case on a version manager's shim
it("fails a list where a required store of large files fails by itself, as git alone does (S35)", async () => {
  const on = await item({ "filter.f.required": "true", "filter.f.clean": "git-lfs clean -- %f" });
  onPath(join(on.base, "stores"), "git-lfs", "echo 'its own trouble' >&2; exit 2");
  put(on.worktree, "README.md", "plain and more\n");
  await expect(sourceFiles(place(on), { kind: "unstaged" })).rejects.toThrow("its own trouble");
});
```

```aicd
verdict: deferred #2006
answer: A `should` past the chain's third finding, so it takes no fix. The list then says git's words, and only a configuration with `clean` and no `process` meets it. The change stands in this record.
```

### 2. Where the program at a full path is gone, the words a person reads speak of a version manager's shim

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-programs.ts:195`
evidence: executed `sh <scratch>/y.sh`, its rows on a program that is gone, of `## Probes`
regression: round-14#1
recurs: round-14#1
```

Why it matters: the unit is `byName`, the one of round 14's first finding. The frame says that a command which leads to a shim fails and says how to write it (S36). The fix puts the test for that into the command itself, and a shell that cannot start the program opens its complaint with the whole command.

The person has written the full path that `mise which git-lfs` printed, as Owlery told them to. That path holds the version. After an upgrade nothing stands there. The words then begin with `owlery_at=/...; owlery_is=$(/usr/bin/readlink ...` and hold "Owlery does not start git-lfs through a version manager's shim". The real reason, "No such file or directory", stands at the end of that line. The person did what the sentence asks, and is told it again.

Who meets it: a person with a version manager who followed the advice and upgraded. The release branch says `<path> clean -- 'a.x': <path>: No such file or directory`. Nothing is lost in either, so it is no `must`.

The change was run: the first line then says that no program stands there. Git still quotes the command below it for a `clean` or a `smudge`.

```ts
// in the last line of `byName`, in the place of `/*/${program}) exec "$owlery_at"${words};;`
/*/${program}) [ -x "$owlery_at" ] && exec "$owlery_at"${words}; echo "${program}: no program stands at $owlery_at" >&2; exit 127;;
```

```aicd
verdict: deferred #2006
answer: A `should` past the chain's third finding, so it takes no fix. The missing path stands at the message's end, and the changelog says so. The change stands in this record.
```

### 3. The case that a link and a submodule are not asked no longer can fail

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/git-programs.test.ts:730`
evidence: executed `python3 <scratch>/mutants.py`, its row on links and submodules, and `python3 <scratch>/after.py`, of `## Probes`
regression: round-14#2
```

Why it matters: the unit is the case's `brought`. The frame has a merge begin once each filter has written one of the files (S35), and the fix leaves out a link and a submodule, since git cannot give a submodule's content and the merge would never begin. The case names them `a-link.owl` and `a-sub.owl`, so that each comes first. `c853c24a3` then had `failingFilter` keep the last file of each filter in the place of the first, so neither is asked whatever the code does. With the condition taken out, all nine cases of the two groups pass.

The code is right today, so no person meets anything. A later change that drops the condition would stop each merge of the base in a repository whose submodule stands under a filter's pattern, and no case would say so.

The change was run: with the condition taken out, five cases then fail.

```ts
symlinkSync("nowhere", join(on.repo, "z-link.owl"));
mkdirSync(join(on.repo, "z-sub.owl"));
git(on.repo, "update-index", "--add", "--cacheinfo", `160000,${git(on.repo, "rev-parse", "HEAD").trim()},z-sub.owl`);
```

```aicd
verdict: deferred #2006
answer: A `should` past the chain's third finding, so it takes no fix. No person meets it: the code is right, as the round ran it. The change stands in this record.
```

### 4. A merge is refused for a filter that the base itself takes away

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/take-base.ts:110`
evidence: executed `sh <scratch>/v.sh`, its first four rows, of `## Probes`
regression: round-14#2
```

Why it matters: the unit is `failingFilter`. The frame has each filter write one of the files the merge brings (S35), and does not say by whose `.gitattributes` a file has a filter. The fix reads the worktree's, and git's merge uses those of the merged tree. Where the base took a pattern out of `.gitattributes` and the filter's program is gone, git merges with no filter at all, on the release branch too, `required` or not. Here the merge is refused at each start, and the sentence says that a filter "cannot write a file the merge brings", which is not so.

Who meets it: a person whose configuration still names a filter whose program is gone, in a worktree that was made while the program worked, where the base drops the filter. It is a harm the release branch does not have, and a rare one. The way out is in the release note: "Remove a filter that you no longer use from the configuration". Nothing is lost, so it is no `must`.

It is the other side of the limit that `gaps.md` names for a filter that only the base brings, and one row can hold both. Asking git by the base's attributes (`git check-attr --source`) would close both, but a git before 2.40 does not know the option.

```text
The choice left open: a limit, or attributes read from the base's commit where git is new enough. As a limit, in `gaps.md`, after the sentence "A filter that only the base's own `.gitattributes` names is not asked before either.":

The other way round, a filter whose program is gone stops the merge also where the base's `.gitattributes` no longer names it, though git would merge without it. The person takes that filter out of git's configuration.
```

```aicd
verdict: deferred #2006
answer: A `should` past the chain's third finding, so it takes no fix. `gaps.md` says it and the way out, which the changelog gives too. The change stands in this record.
```

## Confirmations

```aicd
confirms: round-14#1
```
What holds: a stand-in of a shim ran the stage's program on the release branch, by its name and by its full path, and starts nothing at the target, for `clean` and for `process`. With the folder `shims` left out of the test three cases fail, and with the links not followed one does.

Is there another way by which a file of the worktree picks what starts? None was found among installs that people have. Version managers were judged by where they put what stands for a program. One kind is a link to the manager, under another name, in whatever folder, and the links followed show it. The other is a script or a copy by the program's own name, and stands in a folder `shims`. What passes is a script by the program's name elsewhere, which a person writes themselves, and `gaps.md` names it.

Is an ordinary install refused? None was found. A package manager's link into its folder ends in the program's own name, a copy in `/opt/local/bin` or `/usr/local/bin` is a plain file, and the programs inside an app keep the name. Where a login shell puts a version manager's install folder into `PATH`, and not its shims, the program starts as before. A person whose `PATH` holds the shims is refused with a sentence that says what to write.

```aicd
confirms: round-14#2
```
What holds: a filter that is refused or not installed, `required` or not, leaves the worktree as it was with nothing merged, and the merge is made once the filter works. A filter that hangs is ended at the limit and leaves nothing, where the release branch leaves the worktree half written. A merge ended meanwhile says so.

The two limits of `gaps.md` stand as limits. Where the configuration marks the filter `required`, as the installer of `git-lfs` does, the release branch leaves the same half-written state in both. Where it does not, the release branch merges and writes the file unchanged, and this work leaves the state: a new harm, for a filter that works for one file, fails at another and has no `required`. The person sees git's words with the filter's name, and at the next merge "Your local changes ... would be overwritten". `git restore .` with the removal of the added files was run, and the merge was then made. No commit is lost.

The time added to a merge is one run of each filter that a brought file has. With a filter that takes one second for each of three files, the merge took 4.4 s in the place of 3.3 s. With no filter the difference is below what two runs differ by. A large file is written once more for one file of each filter.

What matched: whether the resolution of `d9ee0dd10` keeps both sides. A git with `none` takes the base's bound and one with `given` starts nothing (`bounded-git.ts:122`); the rule on programs is read inside the base's one bound (`git-hooks.ts#waited`); a run that takes back or puts back what Owlery made still turns the hooks off, and the programs start by the rule in a linked worktree.

What matched: whether the changelog, read whole, and both editions of the policy say what the tree does. They do. The sentence on a merge that does not begin leaves out finding 4's narrow state and says nothing false of the others.

What matched: whether S35, S36 and the plan's row on the chain say what the tree and round 14's record hold. They do.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed seven lines:

- `paired bodies` of `git-programs.test.ts:785` with four files: tables whose bodies share a form and hold different facts. It stands.
- `paired titles` of `git-programs.test.ts:799` with `chain-start-refusal.test.ts:132`: a table titled `%s`, whose rows name different facts. It stands.
- The same with `cut-files-merge.test.ts:208`. It stands.
- The same with `left-steps.test.ts:180`. It stands.
- The same with `left-steps.test.ts:285`. It stands.
- The same with `stay.test.ts:20`. It stands.
- `unreached export` of `VIEWS` in `screenshots.ts:13`: the run of the screenshots reads it. It stands.

One subject: `apps/desktop/test/git-programs.test.ts` it holds the cases of one module, on where a program of git's configuration starts and what comes of its failure.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` prints four files. `commit-reads.ts` grew by two lines, `github.ts` by one and `screenshots-views.ts` by one, none of them in this range's own commits.

Cases that drive another program: `apps/desktop/test/git-programs.test.ts` "is ended with the merge while it is asked, and the worktree stays as it was": the abort at line 768 stands on the filter having started, shown reached by the wait at line 767 on the note the filter writes, and the look at the worktree on the merge's end, which the case awaits; none in its other cases of this range, each of which awaits its git.

## Nits

| What differs | Location |
|---|---|
| Two rows of *Not done* say what the merge of the base ended. A reading of the configuration before a git, with the files it reads, now ends at that git's own limit (`read-bound.ts`, `git-hooks.ts#waited` and `#withoutHooks`). The first row, "Before a git in a worktree, the daemon reads a few of the worktree's own files itself, and that read has no limit", goes. Of the second, "The `git config` before a git that Owlery starts in a main checkout with no hook ... has no limit of its own", this stays: "**Where git cannot read the configuration before a git that Owlery starts with no hook in a main checkout, or the daemon's close ends that reading, the git turns off the hooks folder, and neither a hook the configuration names nor its other programs** (`git-hooks.ts#withoutHooks`)." | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:114`, `:115` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the built-app files at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |
| A real install of the package managers and version managers that are not on this machine. They were judged from the layouts they document. | `apps/desktop/src/daemon/git-programs.ts:195` | nobody before the pull request; a person who has one |

## Probes

`<scratch>` is the round's own folder with a clone at the target. `base.cjs` bundles the daemon's functions of the release branch, `target.cjs` those of the target, and later those with the changes of findings 1 and 2.

| Command | Result |
|---|---|
| `sh <scratch>/s.sh`: a staging where a shim on `PATH`, or named by its full path, reads a file a stage wrote | the release branch ran the stage's program for both; the target for neither, with the sentence that says what to write |
| `sh <scratch>/u.sh`: twelve ways to name the program | six start it in the worktree, a package manager's link among them; a folder `shims` and a link to a program of another name are refused, on `PATH` and by a full path; two that lead to nothing fail |
| `sh <scratch>/q.sh` and `sh <scratch>/p.sh`: a merge at a filter that is refused or not installed; a refused filter at a merge, `git worktree add`, a staging and two lists | the worktree clean, nothing merged, and the merge made after the repair; nothing ran, and the lists came with the sentence |
| `sh <scratch>/a.sh`: a filter that fails at a file that is not asked, and one that only the base's `.gitattributes` names, `required` true and false, on the release branch and the target | `required`: both leave ` M a0.txt`, ` D b.psd` and no merge; not `required`: the release branch merges, the target leaves that state; after `git restore .`, `git clean` and the repair, all merged |
| `sh <scratch>/v.sh`: the base takes the filter away and its program is gone, `required` true and false; a filter that hangs; a filter of 1.5 s under a limit of 2 s | the release branch merges and the target refuses, for both; ended at the limit, the worktree clean, where the release branch leaves it half written; merged |
| `sh <scratch>/slow.sh`: a merge of 403 files, three with a filter of one second each, and the same with no filter | 3.32 s on the release branch and 4.40 s at the target; 0.35 s and 0.32 s |
| `sh <scratch>/y.sh`: a `required` `git-lfs` that fails by itself or is gone, in the list; `git` itself as a shim in the worktree | the target gives the list for `clean` and fails for `process`, and the release branch fails for each; for a program that is gone the words open with `owlery_at=`; with the changes the list fails for both, and the words open with "git-lfs: no program stands at"; `git` as a shim ran the stage's program on the release branch and at the target |
| `python3 <scratch>/mutants.py`: the cases on a shim and on a merge's filter over five breaks | the folder `shims` left out: 3 failed; links not followed: 1; the list strict for `required`: 4; no question before the merge: 3; links and submodules asked: 0 failed |
| `python3 <scratch>/after.py`: the changes of findings 1 and 3 with their cases, and two breaks | 133 passed in `git-programs.test.ts` and `failed-filters.test.ts`; links and submodules asked: 5 failed; the words looked for anywhere: 1 failed |
| `node scripts/test-in-electron.mjs test/git-programs.test.ts test/failed-filters.test.ts` with finding 2's change too, and `tsc --noEmit` | 133 passed; `tsc` prints nothing |
| `node scripts/documents-check.mjs` | exit 0 |
