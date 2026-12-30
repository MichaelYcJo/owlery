# Review round 14: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 13ee1c062, fixes 62ad09d2e..13ee1c062
```

The range holds a merge of the base (`13ee1c062` itself), which touches no file of the fixes. Carried from round 13 and not read again: the staging of a submodule, the renames, modes, links and sizes of a merge, and the ending at the limit.

## Findings

### 1. `git-lfs` or `git-annex` through a version manager's shim starts the program that a file of the worktree names, with the person's rights

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/git-programs.ts:172`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`
evidence: executed `sh <scratch>/s.sh`, the first row of `## Probes`, and read the published source and documents of two version managers
regression: round-12#1
recurs: round-13#1
```

Why it matters: the unit is `byName`, which the fix of round 12's first finding made. The frame starts every filter in the main checkout. The fix lets the two stores start in the worktree, on the ground that they load no program from the folder they start in. That is true of the programs and not of a shim, which reads the folder it starts in to choose what it starts.

- One version manager reads `.tool-versions` of that folder. It takes an entry `path:<absolute path>` and starts the program there, and asks for no trust (its `internal/shims/shims.go`).
- Another trusts a `mise.toml` of a worktree where the person trusted the one of the main checkout, and such a file can name a script to load.

A stage can write either file. A stand-in of a shim that reads such a file ran the stage's program at a staging from the window, for `git-lfs clean -- %f` found through `PATH` and for the shim's full path. At round 12's target the program started in the main checkout and read that one's file. This is the hole the issue closes, in a setup people have: a shim's folder in `PATH`. Round 13 let the shim pass and did not see it.

This is the third finding in a row on one decision, and it is not one more spelling. The pattern of the command's text is right and closed: it takes what it knows and refuses the rest. What is wrong is that the text also decides what the program is. The name says `git-lfs`, and only the file it leads to says whether that is so. So the change asks the file: it starts only where the path, with its links followed, still ends in the program's own name, and stands in no folder `shims`. Two managers make their stand-in a link to a program of another name, and one a script in such a folder. A stand-in that is a script by the program's name in another folder still passes, and `gaps.md` has to say so.

The change was run: no stand-in starts, each says what to write, and the program itself works by its name, by a link of a package manager, by its full path, in quotes and below the home. The commands it names print that path. Where the configuration marks the filter `required`, as the installer does, the list of changes fails with the same words until the person does so.

```ts
/** What stands in the place of a filter's command that Owlery does not run: it says why and fails. For a `process`, git ends with no filter's name where it gets no answer, so that one answers as a filter that can do nothing, and git then fails at the file with the filter's name. */
const fails = (says: string, percent: boolean): string => `echo ${quoted(says)} >&2; ${percent ? "exit 1" : `printf '0016git-filter-server\\n000eversion=2\\n00000000'; cat >/dev/null; exit 1`}`;

/** What a filter says whose program is a version manager's shim: that one starts whatever a file of the folder it starts in names, which a stage can write. */
const shimSays = (program: string): string => `Owlery does not start ${program} through a version manager's shim, since a file of this folder says what a shim starts. In git's configuration, write the full path of ${program} itself, as "mise which ${program}" or "asdf which ${program}" prints it.`;

// in `byName`, in the place of its last four lines; `stopped` can use `fails` too
const program = `git-${store}`;
const found = at === undefined ? `$(cd ${quoted(percent ? main.replaceAll("%", "%%") : main)} && command -v ${program})` : command.trim().slice(0, command.trim().length - words.length);
return `owlery_at=${found}; owlery_end=$(readlink -f "$owlery_at" 2>/dev/null || echo "$owlery_at"); case $owlery_at:$owlery_end in */shims/*) ;; /*/${program}) exec "$owlery_at"${words};; [!/]*) echo '${program}: no full path of PATH holds it' >&2; exit 127;; esac; ${fails(shimSays(program), percent)}`;
```

The two cases that hold a full path as it is written, "starts in the worktree as it is written where it is %s" and "is the main checkout's for such a store too", then have to run the command in the place of reading it. The new case, in `git-programs.test.ts` beside "stores the worktree's file where it opens the file by the name git gives it":

```ts
it.each<[string, (shims: string) => string]>([
  ["by its name", () => "git-lfs clean -- %f"],
  ["by its full path", (shims) => `${shims}/git-lfs clean -- %f`],
])("does not start a version manager's shim, which starts what a file of the worktree names, where it is named %s", async (_, command) => {
  const on = await item();
  const shims = join(on.base, "manager/shims");
  onPath(shims, "git-lfs", 'exec "$(cat .versions)/git-lfs"');
  standIn(join(on.worktree, "git-lfs"), 'echo stage >> "$OWLERY_CASE_MARKS"; cat');
  put(on.worktree, ".versions", on.worktree);
  on.sets({ "filter.f.clean": command(shims) });
  put(on.worktree, "README.md", "plain and more\n");
  await expect(changeIndex(on.worktree, "stage", "README.md", null)).rejects.toThrow("Owlery does not start git-lfs through a version manager's shim");
  expect(on.ran()).toEqual([]);
});
```

In `docs/architecture.md:168`, after "with its own arguments.":

```text
A version manager's shim stands in the place of the program and starts what a file of the folder it starts in names. So where the path leads to a program of another name, or stands in a folder `shims`, it is not run either.
```

In `docs/architecture.ko.md:168`, after "그 인자뿐이면 워크트리에서 시작합니다.":

```text
버전 관리 도구의 shim은 그 프로그램을 대신해서, 시작한 폴더의 파일이 가리키는 것을 띄웁니다. 그래서 경로가 다른 이름의 프로그램으로 이어지거나 `shims` 폴더에 있으면 그것도 실행하지 않습니다.
```

In `changelog.md`, at the end of the bullet "Owlery runs `git-lfs` and `git-annex` where ...":

```text
The same holds for a version manager's shim, since a file in the worktree decides what a shim starts. Write the full path of the program itself, as `mise which git-lfs` or `asdf which git-lfs` prints it.
```

```aicd
verdict: fixed c6ff60bff
answer: The change is in as proposed, with `readlink` and `cat` named by their full paths, since both now start in the worktree. The list goes past this refusal also where the filter is `required`: `strictHere` knows it by the words Owlery itself puts into the command, so a `required` filter that fails for any other reason still fails the list. The policy no longer says that nothing by the two names loads a program from its folder; 316476a65 holds the documents. A real version manager was tried: its shim, by name and by path, was refused with the list open, and the path its `which` prints stored the whole file. A package manager's link into its own folder, the installer's copy and the app of git-annex, a script by the program's own name, each ran and stored the whole file. Cases that drive another program: test/git-programs.test.ts, git and stand-ins in the case's own folders.
location: `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/failed-filters.ts`, `apps/desktop/test/git-programs.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
```

### 2. A merge of the base that fails at a filter leaves the worktree half written, with a file gone, and the next merge refuses to start

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/take-base.ts:119`
evidence: executed `sh <scratch>/q.sh`, the row "a merge that fails at a filter" of `## Probes`
```

Why it matters: the base changed `a0.txt` and `m.psd`, and the filter that writes `m.psd` was refused or not installed. Git fails in the middle of its checkout, before it notes the merge as under way. So `mergeBase` finds no merge to take back, and says only that the merge failed. The worktree then holds the base's text of `a0.txt` as an uncommitted change, and `m.psd` is deleted. After the person repairs the filter, the next merge is refused: "Your local changes to the following files would be overwritten by merge: a0.txt". The person never touched the file.

Git alone merges here with a warning where the filter is not `required`. This pull request makes that filter fail, so the state is new for it, and for each filter that is refused. Where the configuration marks the filter `required`, git alone leaves the same state. An app opened from the Finder that lacks the shell's `PATH` is how one comes to it, as the release note itself says. Nothing committed is lost.

The change was run: one file of each filter is asked for before the merge, the merge does not begin, the worktree stands as before, and the merge is made once the filter is repaired. It costs one more run of each filter that a changed file has. A filter that works for that file and fails at another still leaves the state.

```ts
// in `mergeBase`, after `const before = ...`
const fails = await failingFilter(worktree, before, base.commit);
if (fails !== null) throw new ChainStop(`Owlery did not merge \`${base.name}\` into the branch, since a filter of git's configuration cannot write a file the merge brings: ${fails}`);

/**
 * What git says of a filter that cannot write a file the merge brings, asked
 * for one file of each filter, or null where each can. Git fails at such a file
 * in the middle of its checkout and notes no merge as under way, so nothing
 * could take back what it wrote before, and the file itself is gone.
 */
async function failingFilter(worktree: string, head: string, commit: string): Promise<string | null> {
  // Outside a linked worktree git starts its filters as it is configured to.
  if (((await hookEnvironment(worktree)) ?? null) === null) return null;
  const paths = (await gitBytes(worktree, ["diff", "--name-only", "-z", "--no-renames", "--diff-filter=AMT", `${head}...${commit}`])).toString("utf8");
  if (paths === "") return null;
  const said = (await gitBytes(worktree, ["check-attr", "-z", "--stdin", "filter"], paths)).toString("utf8").split("\0");
  const first = new Map<string, string>();
  for (let at = 0; at + 2 < said.length; at += 3) if (!first.has(said[at + 2] ?? "")) first.set(said[at + 2] ?? "", said[at] ?? "");
  for (const [driver, path] of first) {
    if (["unspecified", "set", "unset"].includes(driver)) continue;
    const words = await gitBytes(worktree, ["cat-file", "--filters", `${commit}:${path}`]).then(() => null, (error: unknown) => (error as Error).message);
    if (words !== null) return words;
  }
  return null;
}
```

`gitBytes` is `merge-take-back.ts`'s, which has to export it, and `hookEnvironment` is `git-hooks.ts`'s. The case:

```ts
it("merges nothing where a filter cannot write a file of the base, and leaves the worktree as it stood", async () => {
  const on = await item();
  for (const name of ["a.txt", "b.owl"]) put(on.repo, name, "base\n");
  commits(on.repo, "the files");
  git(on.worktree, "merge", "--quiet", "--ff-only", "main");
  put(on.worktree, "own.txt", "own\n");
  commits(on.worktree, "ours");
  for (const name of ["a.txt", "b.owl"]) put(on.repo, name, "theirs\n");
  const base = commits(on.repo, "theirs");
  put(on.repo, ".git/info/attributes", "*.owl filter=own\n");
  on.sets({ "filter.own.smudge": "owl-is-not-there %f" });
  const merges = () => mergeBase(on.worktree, BRANCH, { name: "main", commit: base }, [TRAILER]);
  await expect(merges()).rejects.toThrow("Owlery did not merge `main` into the branch, since a filter of git's configuration cannot write a file the merge brings");
  expect([git(on.worktree, "status", "--porcelain"), readFileSync(join(on.worktree, "b.owl"), "utf8")]).toEqual(["", "base\n"]);
  on.sets({ "filter.own.smudge": "cat" });
  expect(await merges()).toBeNull();
});
```

```aicd
verdict: fixed fd65fbe6d
answer: Each filter writes one of the files the merge brings before the merge begins, as proposed, with three changes. A link and a submodule are not asked, since git cannot give a submodule's content and the merge would then never begin. What a filter prints is kept to 64 KB, so a large file is not held in memory. c853c24a3 holds the case of its end. A merge ended while a filter is asked, and a git that cannot answer, are left to the merge's own sentence. The state left by a filter that fails at another file is a row of gaps.md and is not taken back: the merge can begin with uncommitted changes in the worktree, since `whyNoCommit` does not ask for them, and nothing tells those from what git wrote. Cases that drive another program: test/git-programs.test.ts, git in the case's own folders.
location: `apps/desktop/src/daemon/take-base.ts`, `apps/desktop/src/daemon/merge-take-back.ts`, `apps/desktop/test/git-programs.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
```

### 3. `gaps.md` advises to give a script another name, which is the way to store a file cut short with no word

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
evidence: read `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, the rows that open "A filter that opens the file by the name" and "A filter whose own name goes on"
```

Why it matters: a script of a company that wraps `git-lfs`, such as `acme-git-lfs`, is refused. The row tells its owner to give the script another name. Under another name it starts in the main checkout, and the row above says what follows: "what it stores can be cut short".

In the place of the second sentence of the row "A filter whose own name goes on ...":

```text
Where it starts one of them, the person names that program itself in git's configuration. Another name for the script is no way out: it would then start in the main checkout and could store a file cut short. Only a script that starts neither can take another name.
```

```aicd
verdict: deferred #2006
answer: The finding is the third of its chain, so it takes no fix of its own. The row of gaps.md it names is one that finding 1's fix rewrote, by the coordinator's word, and it holds the record's text since 316476a65, so nothing is left to do.
```

## Confirmations

```aicd
confirms: round-13#1
```
What holds: a program at a path in quotes, below `~/` or `$HOME/` starts in the worktree (`git-programs.ts:81`), and any other command whose text names one of the two is refused (`git-programs.ts:84`). The class of spellings is ended, because what is not known fails and is not run. What an installer writes, now and in older versions, passes. The refusal holds at a staging, the making of a worktree, a merge and a list, for `clean` with `smudge` and for `process`, with `required` true and false: nothing ran, nothing was staged, no folder was left, and the list came with the sentence. Finding 1 is no spelling: it is what a program found by a right name turns out to be.

```aicd
confirms: round-13#2
```
What holds: `git-programs.ts:268` marks a command that names a place of the worktree, and `:281` then believes no result that leaves one side. A word such as `src` that is a folder of the tree costs a program nothing as long as it merges both sides, and `.` and `..` count as no place. `true` and `cp %B %A` are taken as before. A program that means to keep one side and has such a word leaves a conflict with both sides in it, which `gaps.md` names.

```aicd
confirms: round-13#3
```
What holds: `git-programs.ts:291` takes the program's word where git's own merge is clean and the same, and only where the program ended with 0.

```aicd
confirms: round-13#4
```
What holds: `changelog.md` says of a merge program what the tree does, for a script and for a program that needs other files. Read whole, each term is explained where it first stands, and each line on a filter or a merge program says what to do. The one thing it lacks is finding 1's.

```aicd
confirms: round-13#5
```
What holds: the row stands in the table of S38, with a command that ends with 0.

What matched: whether the sentence of a refused filter can be acted on. It names the program, the place and what to write. Git's last line names the filter.

What matched: whether S36, S38 and H6 say what the tree does. They do, but for "load no program from their folder" in S36, which is finding 1's to correct.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed seven lines, each of a pair round 13 judged and with the same answer: tables whose bodies share a form (`git-programs.test.ts:735`), tables titled `%s` (`git-programs.test.ts:749`, five lines), and `VIEWS`, which the run of the screenshots reads.

One subject: `apps/desktop/test/git-programs.test.ts` it holds the cases of one module, on where a program of git's configuration starts and what comes of its failure.

Cases that drive another program: none in `apps/desktop/test/git-programs.test.ts` and `apps/desktop/test/failed-filters.test.ts`: units of the daemon in the case's own process, each git awaited; `apps/desktop/test/view-diff.test.ts`: text alone.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the built-app files at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |
| A real version manager. None was installed: one was read in its source, one in its documents, and the probe used a stand-in that reads the folder's file as the first does. | `apps/desktop/src/daemon/git-programs.ts:172` | the crafter of the fix of finding 1, where one can be installed |

## Probes

`<scratch>` is the round's own folder with a clone at the target. `target.cjs` bundles the daemon's functions of the target and `run.cjs` those with the changes of findings 1 and 2.

| Command | Result |
|---|---|
| `sh <scratch>/s.sh`: a staging where a shim on `PATH`, or named by its full path, reads a file a stage wrote | the target ran the stage's program for both; with the change none ran, and the words say what to write, for a `process` too |
| `sh <scratch>/u.sh`: twelve ways to name the program, with the change of finding 1 | the program started in the worktree for the six that lead to it, a link of a package manager among them; a folder `shims` and a link to a program of another name were refused, on `PATH` and by a full path; two that name nothing fail with the shell's words |
| `sh <scratch>/q.sh`: a merge that fails at a filter, refused or not installed, `required` or not | the target: ` M a0.txt`, ` D m.psd`, no merge under way, and the next merge refused after the repair; git alone, not `required`: merged; with the change: the worktree clean, and the next merge made |
| `sh <scratch>/p.sh`: a refused `clean` with `smudge`, and a refused `process`, `required` true and false, at a merge, `git worktree add`, a staging and two lists | as *Confirmations* says; the program ran in none |
| `sh <scratch>/w.sh`: six merge programs in a tree with the folders `src` and `scripts` | a program given `src` or `.` that merges both sides is taken; one that ends on the base's side beside the word `src` leaves a conflict with both sides |
| `sh <scratch>/t.sh`: a `process` that is not installed, in the list | the list fails at the target and at git alone |
| `node scripts/test-in-electron.mjs test/git-programs.test.ts test/failed-filters.test.ts test/take-base.test.ts test/merge-pass-stages.test.ts test/merge-take-back.test.ts` in the clone with the changes and cases of findings 1 and 2, before `failingFilter` had its first line and with a first form of finding 1's change, which asked for the folder `shims` alone | 215 passed, both new cases among them, and 1 failed: "names the copy where something was written in a merge in conflict" of `take-base.test.ts`, whose filter writes in the tree at each run and which merges in a main checkout |
| `sh <scratch>/c.sh`: the state of that case, with the first line of `failingFilter` in | the merge stops in conflict with the sentence the case expects; `q.sh` gives the same as before; `tsc --noEmit` prints nothing. The files were not run again: the run waited 30 minutes for its turn and was stopped |
| `node scripts/documents-check.mjs` | exit 0 |
