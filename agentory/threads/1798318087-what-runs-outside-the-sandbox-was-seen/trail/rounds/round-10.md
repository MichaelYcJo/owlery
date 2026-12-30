# Review round 10: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 1d68b2dab against origin/release/next
```

The round reads phase 7 alone (`44508ccc7..1d68b2dab`). Rounds 1 to 9 read phases 1 and 2. No earlier record was read again, and no fact of one was carried.

## Findings

### 1. A filter that opens the file by the name git gives it reads the main checkout's file: a person's edit is missing from the changes, or a commit holds the main checkout's text

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/git-programs.ts:186`, `apps/desktop/test/git-programs.test.ts:284`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:9`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md:48`
evidence: executed `node <scratch>/probe.cjs`, the rows "filter opens %f" and "committed from the main checkout" of `## Probes`
```

Why it matters: Git hands a filter the content on its input and the file's name as `%f`, a path from the worktree's top. `git-programs.ts:186` moves the program to the main checkout, so the name now means the main checkout's file. For a filter that opens it, the probe gave two results that nobody is told of.

- The main checkout holds the file as the index does. The Changes tab then lists no change of a file the person did edit, and "Stage" answers "Nothing was staged: the changes not staged no longer hold `a.md`." At `44508ccc7` the same edit is listed and staged.
- The main checkout holds another text, an edit there that nobody committed among them. The commit then holds that text under the work item's file, with exit 0.

Git's manual tells a filter not to open the file. A widely used store of large files does it all the same: `git-annex` sets `filter.annex.clean` to `git-annex smudge --clean -- %f`, and that command takes the content from the file in the working tree (`Command/Smudge.hs`, `lockDown cfg (fromRawFilePath file)`; `Config/Smudge.hs` sets no `required`). That was read in its published source of 10.20230626 and not run, since the program is not installed here. So S36, "a store of large files ... the content ... as at the commit read", and the release note's "a store of large files, give the same result as before" do not hold. The frame refused the main checkout to a merge program on this very ground, that a program can reach a file by its path, "which there is the person's own file" (*Scope* item 10). `gaps.md:48` names the limit, with no word that the person is shown a list with their edit missing, and no document or release note says it.

No rule reads from a command whether its program opens the file. A program that is known to can be named, as this one, and it loads no code from its working folder. The replaced line handles every command alike. This fix keeps it for each but the one named, and still fails git where that program fails. The case belongs in "a program outside the tree" (`git-programs.test.ts:284`): a stand-in named `git-annex` on `PATH` that prints the file its last argument names, with another text of that file in the main checkout.

```ts
/** The filters that take a file from the working tree by the name git gives them, and not from their input. In the main checkout they would read that checkout's file. Each is a program that loads no file of its working folder, so it starts where git starts it. */
const READS_THE_TREE = /^\s*git-annex\s/u;

// in `startedElsewhere`, in the place of the push at line 199. `filter.annex.process` holds no `%f` and opens the file too, so the test is on the program and not on `%f`.
if (command !== "") given.settings.push([`filter.${driver}.${name}`, READS_THE_TREE.test(command) ? command : there(command, name !== "process")]);
```

For every other such filter the documents say it. In `docs/architecture.md:168`, after "or in `/` where Owlery cannot tell which that is.":

```text
A filter is given a file's content on its input, and one that opens the file by the name git hands it instead reads the main checkout's file of that name, so Owlery's list of changes and its commits hold that file's text; `git-annex` alone, which does so and loads nothing from its working folder, starts in the worktree.
```

In `docs/architecture.ko.md:168`, after "`/`에서 시작합니다.":

```text
필터는 파일의 내용을 입력으로 받습니다. 입력 대신 git이 건넨 이름으로 파일을 직접 여는 필터는 메인 체크아웃에 있는 같은 이름의 파일을 읽으므로, Owlery의 변경 목록과 커밋에 그 파일의 내용이 담깁니다. 그렇게 하면서 작업 폴더에서 아무것도 불러오지 않는 `git-annex`만 워크트리에서 시작합니다.
```

The release note's sentence is in finding 5.

```aicd
verdict: fixed d67cd9192
answer: `git-annex` and `git-lfs` start in the worktree (`git-programs.ts#BY_NAME`), and every other filter starts in the main checkout and gets `%f` as before; the documents are `893d01517`. `git-lfs` is added to the record's one name, because the real 3.6.1 under the settings phase 7 gives stored a pointer of `size 1024` for a file of 5,000 bytes where the main checkout held one of 300: it asks the disk for the size by the name, in its `process` form too. So the sentence of `trail/phases/phase-7.md` that a real store of large files gives what git gives held only where both checkouts held the file alike; at HEAD the whole object is stored. The record's pattern was not taken: `/^\s*git-annex\s/` passes for `git-annex smudge; sh scripts/clean`, which would run the tree again. A command passes only where each word after the program is a name, an option or `%f`, and the program is named alone or by a full path; one under another program, by a relative path, beside a second command or with a variable before it starts in the main checkout, which the nine rows of "starts in the main checkout where a store that opens the file by its name is named" hold. A program named alone is looked up by `PATH` from the main checkout, so a relative folder of `PATH` finds nothing of the worktree, held under both kinds of `sh`. The real `git-annex` 10.20261216 showed one more thing: it puts a link in the place of the worktree's `.git` file, which Owlery then took for no linked worktree, so the hooks ran and its programs started in the worktree; `git-hooks.ts#standsAt` now reads such a link too. With both, the real program stores, lists and commits through the daemon's functions what it does at git by hand, in its `clean` and its `process` form. Four breaks of the fix each turned a case red. The branch that was added replaces no mechanism. Cases that drive another program: none in `apps/desktop/test/git-programs.test.ts`: units of the daemon called in the case's own process, on real git, each awaited
location: `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/git-hooks.ts`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
```

### 2. One filter that fails takes away the whole list of changes, where a mere read stores nothing

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-programs.ts:202`, `apps/desktop/src/daemon/diff-reads.ts:323`, `apps/desktop/src/daemon/commit-reads.ts:196`, `apps/desktop/src/daemon/worktree-loss.ts:181`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`
evidence: executed `node <scratch>/probe.cjs`, the rows "not installed, not required" and "only touched", and the git runs on `required` and `git apply --cached` of `## Probes`
```

Why it matters: With a filter that the configuration does not mark `required` and that is not installed, a person who changed `a.md` and `b.txt` saw both at `44508ccc7`. At the target the Changes tab shows neither, only git's words, though no filter is set for `b.txt`. The list fails even where `a.md` was only written again with the text it had. `git status` fails in that last state too. The daemon asks it for the list of a deletion, before a stage's session is judged and for a cut, so those stop as well.

A person comes to it without having done anything wrong. The reads and the staging run with the environment the app was started with (`main/daemon-client.ts:112`), and only the commit, the save and the push take the `PATH` of the login shell. So a filter named without its folder, which a package manager installed where the terminal finds it, is "not installed" to an app opened from the Finder. The release note's "install it" does not help there.

What the failure protects:

- A staging, a commit, a merge, a turn's snapshot and the writing of files. Each stores or writes what the filter gave. The rule stands there.
- The second read of a hunk's act (`index-acts.ts#sourceDiff`). Its text goes to `git apply --cached`, which runs no filter, so a hunk with unfiltered text would be stored as it stands. The rule has to stand there too.
- In a list, nothing is stored. The read compares the file as it stands. That can name a file the filter would have found equal, and hides no text that no commit holds. It is the list the person's own git gives, and it is true once the window says that the filter did not run.

So the list can be read as git has it, and told apart from a whole one. The read is made under the rule first, and only where that fails on a filter is it made again with `required` as the configuration has it, with git's words kept beside the list. Where the person's own configuration marks the filter `required`, the second read fails as it did before this work.

```ts
// git-programs.ts, `startedElsewhere`: one more argument, `failing: "stops" | "as configured" = "stops"`. Lines 200 and 202 hold only where it is "stops":
else if (!marked && failing === "stops") given.settings.push([`filter.${driver}.${name}`, "cat"]);
if (!marked && failing === "stops") given.settings.push([`filter.${driver}.required`, "true"]);

// git-hooks.ts `StartsAs`, bounded-git.ts `CommitBounds` and `ExecOptions` carry it as `filters?: "as configured"`.

// worktree-git.ts, for the reads that only list. `git` takes the option: NAME NOT IN TREE.
/** Why git failed at a filter, by its words. Git translates none of them where LC_ALL is C, which the read then sets. */
const FILTER_FAILED = /^fatal: .*: (?:clean|smudge) filter '?.*'? failed$/mu;
/** What `read` gives under the rule on filters, or, where a filter failed, what it gives as git's configuration has it, with git's words of the filter. */
export async function listed<T>(read: (filters?: "as configured") => Promise<T>): Promise<{ value: T; unfiltered: string | null }> {
  try {
    return { value: await read(), unfiltered: null };
  } catch (error) {
    const said = error instanceof Error ? error.message : String(error);
    if (!FILTER_FAILED.test(said)) throw error;
    return { value: await read("as configured"), unfiltered: said };
  }
}
```

`diff-reads.ts#sourceFiles` and `#sourceFile` read so where the window asks, and so do `commit-reads.ts#uncommittedPaths` and the `status` of `worktree-loss.ts`. `changeIndex` keeps the rule for `sourceDiff`, and its `git add` keeps it by itself. Above the list the Changes tab says:

```text
A filter of git's configuration did not run, so a file it changes is compared as it stands here and may be listed though nothing of it changed. Staging or committing such a file fails until the filter runs. Git says: <git's words>
```

The cases are a list with the two files and the words, red against `required` alone; a hunk of `a.md` still refused; and a list that fails where the configuration says `required`. `docs/architecture.md:168` then says "A filter that fails there fails each git that stores or writes a file, with git's words, whether or not the configuration marks it `required`, because git would otherwise store or write the file unchanged and go on. A list of changes is read again as the configuration has it, and says that the filter did not run." The Korean twin: "거기서 실패한 필터는, 설정이 `required`라고 적었든 아니든 파일을 저장하거나 써내는 git을 실패하게 하고 git의 말을 남깁니다. 그러지 않으면 git은 파일을 바꾸지 않은 채 저장하거나 써내고 그대로 나아가기 때문입니다. 변경 목록은 설정이 적은 대로 다시 읽고, 필터가 돌지 않았다고 말합니다." The `chosen` row of `frame/plan.md` on a filter's failure, S35, H6 and `gaps.md:46` state the old fact.

```aicd
verdict: fixed 9bf314aa1
answer: a list is read under the rule first, and once more only where git ended with 128 and named a driver whose `required` Owlery alone set. The second read gives git `-c filter.<driver>.required=false` for those drivers and nothing else, so the filter still starts in the main checkout and only its failure is passed over; the case of the list asserts that the main checkout's script ran and the stage's did not. This is not the record's code, which hands a new option through three modules, two of which another work item changes, and which knows a failed filter by git's English words; the driver's name stands in git's words in every language. It gives way at the lists of the Changes tab with the file a list shows, `uncommittedPaths`, the status of a deletion's loss, and the marks of the Files tab, which failed in the same way and which the finding did not name. A staging, whole or by a hunk, a commit, a snapshot, a merge and the making of a worktree keep the rule, and so do a comment on a line and the other reads that `gaps.md` names. A filter that the configuration or the daemon's own environment marks `required` fails the list as before. The Changes tab says it in its bar, in shorter words than the record's and with what to do, and the screenshot run draws it in a view of its own, `filter-failed`. The policy is `893d01517`. Twelve breaks of the fix, nine in the daemon's reads, two in the answer to the window and one in the sentence, each turned a case red. `trail/phases/phase-7.md` holds no sentence this made false. Cases that drive another program: none in `apps/desktop/test/failed-filters.test.ts`, `apps/desktop/test/view-diff.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: units called in the case's own process, on real git, each awaited; none in `apps/desktop/test/daemon-diffs.test.ts`: each request to the daemon is awaited by its answer before the next act; `apps/desktop/test/screenshots-filter.ts` `filter-failed`: the choice of the source stands on the drawn tab, shown reached by the wait for its chooser, and the shot on the sentence and the file's lines, shown reached by the wait for both
location: `apps/desktop/src/daemon/failed-filters.ts`, `apps/desktop/src/daemon/diff-reads.ts`, `apps/desktop/src/daemon/daemon-diffs.ts`, `apps/desktop/src/daemon/commit-reads.ts`, `apps/desktop/src/daemon/worktree-loss.ts`, `apps/desktop/src/daemon/file-reads.ts`, `apps/desktop/src/renderer/view/diff.ts`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`, `docs/design.md`, `docs/design.ko.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
```

### 3. A filter that only the new worktree's configuration names still runs the stage's script when Owlery makes the worktree

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/git-hooks.ts:373`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`
evidence: executed `node <scratch>/add-run.cjs add <repo> <folder> stage`, the row on an include of `## Probes`
```

Why it matters: Before a `git worktree add` the daemon reads the configuration in the main checkout. Git writes the new worktree's files with the configuration of that worktree, and an include can hold there alone: `includeIf.onbranch:<the new branch>`, or `includeIf.gitdir:**/worktrees/**`. The listing then names no filter, git is given no setting, and `addWorktree` ran the filter's script as the stage had committed it. So S39 and the policy's "and at the making of a worktree too" do not hold there. It takes a person who names a filter by such an include, a script of the tree, and a worktree made from a branch a stage wrote, as at a restore. S45 of phase 8 is about another case of `onbranch:`, a `HEAD` whose ref names another ref.

Phase 8 rewrites how an include is read, so the repair belongs there: where the listing holds an `includeif.` key, the add is made with `--no-checkout`, and the files are written by a `git reset --hard` that starts in the new worktree, whose configuration is then its own. A repository's `post-checkout` then runs before the files stand, so the phase says what becomes of it. Until then the sentence of the policy has to name the case. After "and at the making of a worktree too,":

```text
but for a filter that an include of the configuration names for the new worktree alone, by its branch or its git directory, which starts there,
```

And in the Korean twin, after the sentence that ends "메인 체크아웃의 경로를 줍니다.":

```text
새 워크트리의 브랜치나 git 디렉터리를 조건으로 거는 include로만 이름을 댄 필터는 예외여서, 워크트리를 만들 때 그 워크트리에서 시작합니다.
```

```aicd
verdict: deferred phase 8 of `frame/plan.md`
answer: the repair goes into phase 8, which rewrites how an include is read, as the coordinator decided. What stands until then is named since `893d01517` in `docs/architecture.md:168` with its Korean twin, in `gaps.md` *Not done* and in the last paragraph but one of `changelog.md`: a filter that an include names for the new worktree alone starts there
```

### 4. In a repository whose git directory stands apart, a filter that is a script of the repository fails at every git of Owlery's in a worktree, and no advice helps

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-hooks.ts:215`
evidence: executed `node <scratch>/sep-run.cjs <worktree> <repo>`, the row on `--separate-git-dir` of `## Probes`
```

Why it matters: Owlery takes a repository made with `git init --separate-git-dir` (`worktree-repository.ts#repositoryOf`). The shared git directory is then not named `.git`, so `mainOf` gives `/`, and the filter starts there: `sh: clean.sh: No such file or directory`. The main checkout holds the script, so the release note's "Bring the script to the main checkout first" is done already and changes nothing. At `44508ccc7` the same staging works. The daemon knows the main checkout: it is the folder the repository was added by. The build's line handles three kinds of place, a `core.worktree`, a git directory named `.git` and neither. This keeps the first two and asks for the third.

```ts
// git-hooks.ts. The daemon hands it the folders it keeps, as `main.ts` hands `startersIn` its own. NAME NOT IN TREE: `keptCheckouts`.
/** The main checkouts Owlery keeps, for a repository whose git directory names none. */
let keptCheckouts: () => readonly string[] = () => [];
export const checkoutsFrom = (folders: () => readonly string[]): void => void (keptCheckouts = folders);

// in `mainOf`, where `main` is null: the kept folder whose own `.git` file names `common`.
if (main === null) {
  const kept = keptCheckouts();
  const at = (yield* take(textsOf(kept.map((folder) => join(folder, ".git"))))).findIndex((text, index) => {
    const named = /^gitdir: (.*?)[\r\n]*$/su.exec(text ?? "")?.[1];
    return named !== undefined && resolve(kept[index] ?? "", named) === common;
  });
  if (at === -1) return "/";
  return yield* mainOf(common, kept[at] ?? null, left - 1);
}
```

Where the orchestrator puts it off, the release note says that such a repository has to name the script by its full path.

```aicd
verdict: fixed 30e6c52b3
answer: where a git directory names no main checkout, `git-hooks.ts#mainOf` asks each repository a person added and takes the one whose git directory it is, by the reading that says what a folder is to git (`standsAt`) in the place of the record's second reading of a `.git` file. The two other kinds of place, a `core.worktree` and a git directory named `.git`, are decided first and as before. The chain command's process keeps no repositories, so there such a program still starts in `/`; the policy and `gaps.md` say so. The case of the unit gives a folder that is gone, another repository's and the right one, and the case of the daemon lists and shows a file through a window's requests; three breaks each turned one red. Cases that drive another program: none in `apps/desktop/test/git-programs.test.ts` and `apps/desktop/test/daemon-diffs.test.ts`: each git and each request is awaited before the next act
location: `apps/desktop/src/daemon/git-hooks.ts`, `apps/desktop/src/daemon/daemon.ts`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`
```

### 5. The release note says more than the tree holds, gives advice that does not work, and names things its reader has not met

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:9`
evidence: executed `git grep -n -F -e "same result as before" -e "make the worktree in a terminal" -e "Where the program is not installed" -- agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen docs`, and the rows of findings 1, 2 and 4 of `## Probes`
```

Why it matters: The search printed `changelog.md` alone. It is a sample of the words. Each point is a sentence a person acts on.

- Line 9: "Programs that stand outside the repository ... give the same result as before" is false of a filter that opens the file by its name (finding 1).
- Line 9 names "a filter" and "the main checkout" and says what neither is. Lines 21 to 25 stand on both.
- Line 24: "at the list of changed files, a staging, a commit or a merge" leaves out what the probe or the code shows beside them: the writing of a new worktree, the list before a deletion and a turn's snapshot. "Where the program is not installed, install it" does not help a person whose terminal finds it and whose app does not (finding 2). A filter that fails on purpose to leave a file alone, which git allows, now blocks that file, and nothing says what to write in its place.
- Line 25: "or make the worktree in a terminal" is no way forward. Owlery takes no worktree made there into a work item: a new work item on that branch is refused as checked out elsewhere (`worktrees.ts:242`). Who meets line 25 is a person whose main checkout stands behind the branch they start from, or on an older one. Updating it, or copying the script there, is what helps, and both were run to work by the build's case of S35.

In the place of line 9:

```text
- **A filter, and the program that signs your commits, now start in your main checkout.** A filter is a program that git runs on a file's content when it stores the file or writes it out. A tool that encrypts some files, or that keeps large files outside git, sets one up in git's configuration. The main checkout is the repository's folder that you added to Owlery. Where a filter or the signing program is a script of the repository, Owlery's git ran the copy in the work item's worktree, as an agent had left it. It now runs the copy in the main checkout, also at your own commit, save and push from the window, and where Owlery makes a worktree. `gpg`, `ssh` signing, and a filter that stands outside the repository and changes what git hands it, give the same result as before. A filter that opens the file by its name, which git's manual advises against, reads the main checkout's file of that name in Owlery, so do not use such a filter with Owlery; `git-annex` works as before.
```

In the place of lines 24 and 25, where findings 1 and 2 are fixed as given:

```text
- A filter that fails now stops Owlery's git where it would store or write a file: a staging, a commit, a merge, the making of a worktree. You see git's words, which name the filter. Before, git stored or wrote the file unchanged where the configuration does not mark the filter `required`. The list of changes is still shown, and says that the filter did not run. If your terminal finds the filter's program and Owlery does not, write the program's full path in git's configuration: Owlery's background process has the `PATH` the app was opened with. If you no longer use the filter, remove it from the configuration. A filter that fails on purpose, to leave a file as it is, has to print the file unchanged and succeed instead.
- Owlery makes no worktree from a branch whose filter is a script that the main checkout does not hold, and shows git's words. This happens where the main checkout stands on an older commit than that branch. Update the main checkout, or copy the script to the same place in it, and try again.
```

"`git-annex` works as before" goes out of the first text where the fix of finding 1 names no program.

```aicd
verdict: fixed 893d01517
answer: line 9 and the two lines on a failed filter and on a worktree that is not made are written again. A filter and the main checkout are explained where they first stand, `git-lfs` and `git-annex` are named as working, each other filter that opens a file by its name has a line of its own with what it costs and what to do, and the advice that did not work is gone. The nit's text on a `process` filter stands in `gaps.md`. The finding's search, run again after the last commit, prints in `changelog.md` only the line that says "same result as before", which holds now that it leaves out a filter that asks for a file by its name, and otherwise `trail/rounds/round-10.md`, which quotes the old text
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
```

## Confirmations

What matched: whether what worked before still works, in the cases the round ran: a real `ssh-keygen` with a key named by its full path signs as before; a filter in a worktree that asks git for its top gets the main checkout's script; a `process` filter that offers one direction lists and stages as before, and only the writing of files is limit 47 of `gaps.md`. The cases that did not are findings 1, 2 and 4.

What matched: whether the change does what the issue asks, in its named cases: a filter, a signing program and a command of `core.fsmonitor`, each a script of the tree, at the commit of a record, the merge of the base, a read of the changes, a snapshot and the removal of a worktree. The round read each key that git 2.54 lists and that names a program. Those that this phase leaves are the ones phases 8 and 9 hold; an editor, a pager, a merge tool, a `trailer.<name>.cmd` and a `submodule.<name>.update` are asked for by no git the daemon starts. What does not hold is finding 3.

What matched: whether the tests protect the change, at three seams the build's record names no break for. The signing script without its step to the main checkout turned five cases red. The removal without the worktree's rule turned one case red and one of `git-hooks.test.ts`. The start with no turn of the event loop, given back the environment without the programs' settings, turned none red in `git-programs`, `git-hooks`, `worktree-loss` and `settle`. That is no finding: each git started there (`rev-parse`, `ls-tree`, `cat-file`, `log`, `tag`, `merge-base`) starts no program of this rule.

The script that starts the signing program: the daemon's stands in the run folder, which it makes for the person alone and where a role's commands have no place to write but their scratch folder. The other process keeps it below the person's own temporary folder with the mode 0700, takes no folder of another owner or mode, and reads the script's text again before each git. No way to change it that does not already run as the person was found.

The cost, medians of 200 through `hookEnvironment` with a kept reading: 1.3 ms with one worktree, and 2.4 ms with 41, since each worktree's place is read at each git where a setting holds a path. Where the configuration cannot be read, or its reading does not end, no git starts and the caller gets git's words or the limit, as rounds 5 to 9 read for the hooks. The two gits that gained the reading are bounded by their act.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed six lines, and each case stands:

- `git-programs.test.ts:422` beside `background`, `package`, `view-hand-git` and `view-pane`: the bodies share the form of a table with one `expect`, and no fact.
- `git-programs.test.ts:436` beside `chain-start-refusal.test.ts:132`, beside `cut-files-merge.test.ts:208`, beside `left-steps.test.ts:180`, beside `left-steps.test.ts:285` and beside `stay.test.ts:20`, five lines: the titles are equal because each is the `%s` of a table, and each table tests another unit.

One subject: `apps/desktop/src/daemon/github.ts` its one line more passes the arguments and the hooks to the same start of a program; the file still holds the start of `gh` and git for GitHub and what is read of them.

Cases that drive another program: `apps/desktop/test/daemon-hand-save.test.ts` "refuses a save that arrives while a chain's start reads": the save stands on the held `git status`, shown reached by `until`, and its release on the daemon having taken the save, shown reached by `asked`; `apps/desktop/test/daemon-worktree-removal.test.ts` "is refused with the command and the limit": the second delete stands on the end of the filter, shown reached by `ended`; `apps/desktop/test/stop-reads.test.ts` "goes on where it removes a worktree": the signal stands on the started making, shown reached by `until`; none in `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/git-hooks.test.ts`, `apps/desktop/test/git-past-settings.test.ts`, `apps/desktop/test/bounded-git.test.ts`, `apps/desktop/test/hand-save.test.ts`, `apps/desktop/test/worktree-loss.test.ts`, `apps/desktop/test/hanging-hook.ts` and `apps/desktop/test/signing-program.ts`: units called in the case's own process on real git, each awaited

## Nits

| What differs | Location |
|---|---|
| The limit on a `process` filter names one that offers one direction. A `process` filter not marked `required` that answers `status=error` for a single file, which git's protocol allows, fails git in the same way, in the list and the staging too. In its place: "A filter of the long-running kind (`process`) that the configuration does not mark `required`, and that offers one direction alone or answers `status=error` for a file, now fails git there". | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`:47 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the type check and the documents' check at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |
| `git-annex`, `gpg` and a store of large files at the target: none is installed on this machine. | `apps/desktop/src/daemon/git-programs.ts` | the crafter of the fix of finding 1, for `git-annex`, where it can be installed; the build's record for the store of large files |
| A signing key on hardware. The script changes the folder and hands over every variable, argument and input, so nothing read stands against it. | `apps/desktop/src/daemon/git-programs.ts` | a person who has one |

## Probes

`<scratch>` is the round's own folder and holds a clone at the target. `probe.cjs` is `test_tmp_programs.test.ts`, bundled with the daemon's sources of `44508ccc7` and of the target, and calls the daemon's functions of both on real git. The launcher ran the same file once as well, with the same results but for the times.

| Command | Result |
|---|---|
| `node <scratch>/probe.cjs`, not installed, not required | `at the base:` the list holds `a.md` and `b.txt`, and `a.md` is staged unfiltered with no word, `at the target:` the list and the snapshot fail with `fatal: a.md: clean filter 'f' failed`, `b.txt` alone is read, staged and committed, `a.md` is refused |
| the same, `a.md` only written again | `at the base:` an empty list, `at the target:` the list fails |
| the same, filter opens %f | `at the base:` the edit is listed and staged, `at the target:` the list lacks `a.md`, and the staging says the changes no longer hold it |
| `git add` and `git commit` under the settings the target gives, the main checkout holding an edit nobody committed | exit 0, and the work item's commit holds the main checkout's edit |
| `node <scratch>/probe.cjs`, `process` filters not marked `required` | one direction: the list and the staging as before, the making of a worktree fails with `smudge filter f failed`; `status=error`: the list, the staging and the making fail. All of them passed at the base |
| the same, a filter that asks git for the worktree's top | at a staging the main checkout's script ran; the look inside a submodule ran none of the stage's; a git started with the submodule as its folder ran the stage's, and no start of the daemon's with a filter in it does that |
| the same, the main checkout lacks the script | `at the base:` the worktree is made and its files are written unfiltered with no word, `at the target:` it is not made, git's words name the script and the main checkout's folder, and a branch that `git worktree add -b` made stays after this function alone, which a creation removes |
| the same, `ssh` signing with a real key | signed at both; a key named by a path of the tree that the main checkout lacks fails with `Couldn't load public key keys/k.pub` at the target |
| `node <scratch>/add-run.cjs add <repo> <folder> stage`, the filter named by `includeIf.onbranch:item` | the stage's committed script ran and its text stands in the file |
| `node <scratch>/sep-run.cjs <worktree> <repo>`, a repository of `git init --separate-git-dir` | Owlery names the main checkout, and the staging fails with `cd '/' || exit 1; sh clean.sh`; git alone stages |
| `git status` and `git diff --raw --numstat` with `required` on and off, the filter not installed | on: exit 128 and nothing of the list where a file has to be read; off: exit 0, the whole list, and `external filter ... failed` on the error output |
| `git apply --cached` of a patch with a filter marked `required` | the text goes into the index as the patch has it, and no filter runs |
| `node scripts/test-in-electron.mjs test/git-programs.test.ts test/git-hooks.test.ts test/worktree-loss.test.ts test/settle.test.ts` in the clone with three breaks: the signing script's `cd` out, the removal's `hooks` out, the programs' settings out of `hookEnvironmentSync` | 7 failed, 126 passed: five cases by the first break, two by the second, none by the third |
