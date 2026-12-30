# Review round 13: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 62ad09d2e, fixes 1d68b2dab..62ad09d2e
```

The round answers the findings of round 12 and reads phase 9 (`ea6e5e00b`, `e91c7cc9f`) for the first time. The range holds a merge of the base (`a7f4442be`): its resolution was read, and nothing the merge brought in. Carried from round 12 and not read again: the starts of the signing program, `core.fsmonitor`, the removal of a worktree, and the search of the callers of git.

## Findings

### 1. `git-lfs` named by a path in quotes still starts in the main checkout, and a file is stored cut short with no word

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/git-programs.ts:79`, `apps/desktop/src/daemon/git-programs.ts:168`
evidence: executed `sh <scratch>/l.sh` and `sh <scratch>/f.sh`, the first two rows of `## Probes`
reopens: round-12#1
```

Why it matters: `BY_NAME` takes a program named alone or by a bare path of the letters `\w./+@-`. A path with a space has to stand in quotes or with a `\`, and a path below the home is written `~/...` or `"$HOME/..."`. None of these passes, so the program starts in the main checkout, where it reads the size of another file. With a stand-in that asks the disk for the size by the name, as the real one did in the fix's own run, a file of 692 bytes was stored as 6 and the staging said nothing. Such a filter is `required`, and it ended with 0, so no list and no act fails. Once the worktree is deleted the text is gone.

`docs/architecture.md:168` says that each of the two starts in the worktree, and `gaps.md` says the same "where the command is theirs alone", which `"/Applications/My Tools/git-lfs" clean -- %f` is. The installer writes `git-lfs clean -- %f`, and wrote `git lfs clean %f` before, and both pass. Who meets this is a person who wrote the path by hand, and the release note tells them to: "write the program's full path in git's configuration".

What the pattern lets through was tried too, and nothing that runs the tree was found. `git lfs` becomes the `git-lfs` of `PATH`, looked up from the main checkout; a shim of a version manager, `/x/../x/git-lfs`, `-- %f` and `filter-process --skip` pass and start in the worktree; a path into a worktree is given the main checkout's file first.

The change below was run: the quoted path, `~/` and `$HOME/` start in the worktree, and the file is stored whole. It adds no letter that a shell reads inside a double quote but the one `$HOME`.

```ts
const BY_NAME = /^[ \t]*(?:(?<at>(?:~|\$HOME)?\/[\w./+@-]+\/git-|(?<quote>["'])(?:\$HOME)?\/[\p{L}\p{N}_ ./+@()-]+\/git-)|git[- ])(?<store>annex|lfs)\k<quote>(?<words>(?:[ \t]+(?:%f|[\w-]+))+)[ \t]*$/u;

// in `byName`, in the place of its first line
const { at, store = "", words = "" } = BY_NAME.exec(command)?.groups ?? {};
```

A row for the case "stores the worktree's file where it opens the file by the name git gives it":

```ts
["git-lfs, by its full path in quotes", "git-lfs", (bin) => `"${bin}/git-lfs" clean -- %f`],
```

What still starts in the main checkout is a path with `\ ` in it, `env git-lfs`, a variable before the command, `/usr/bin/git lfs` and `git-lfs ... || cat`. In `gaps.md`, in the place of "Under another program, as in `sh -c 'git-lfs clean %f'`, they start in the main checkout as each other filter does.":

```text
Under another program, as in `sh -c 'git-lfs clean %f'` or `/usr/bin/git lfs clean %f`, after a variable, beside a second command or by a path with `\` in it, they start in the main checkout as each other filter does.
```

```aicd
verdict: fixed b4f3297cb
answer: The wider pattern is in as proposed. The class ends at `stopped`: a command that names git-lfs, git lfs or git-annex in any way the pattern does not take, by the letters a shell reads, does not run and says how to write it. The lists pass over that failure also where the configuration marks the filter `required`, and a `process` answers as a filter that can do nothing, because git otherwise ends with no filter's name and the list fails. A name that is only a folder on the program's path is left alone; a program named `git-lfs-own` is refused, since it most likely starts git-lfs. A script that names neither and starts one inside is a row of gaps.md. With the real git-lfs 3.6.1, a quoted path with a space stored the whole size, and `env git-lfs` and `git-lfs ... || cat` stored nothing. The words on the picture and git's words without Owlery's `cd` are in, with both shots taken anew. The test file of this commit alone does not parse, since its hunks were split wrongly; eb3352a3e holds it whole. Cases that drive another program: test/git-programs.test.ts, git and stand-ins in the case's own folders; test/failed-filters.test.ts, git.
location: `apps/desktop/src/daemon/git-programs.ts`, `apps/desktop/src/daemon/failed-filters.ts`, `apps/desktop/src/renderer/view/diff.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md`
```

### 2. A merge program of the tree that the command asks for first loses the base's side of the file, with no conflict and no word

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/git-programs.ts:244`, `docs/architecture.md:168`, `docs/architecture.ko.md:168`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
evidence: executed `sh <scratch>/m1.sh` and `sh <scratch>/m3.sh`, the rows "asked for first" and "against the base" of `## Probes`
```

Why it matters: for `[ -f scripts/merge ] && sh scripts/merge %O %A %B || true` git merged both sides. At the target the program finds nothing in `/`, prints nothing and ends with 0, and `mergedApart` takes the branch's side. The merge commit is made, `git merge` ended with 0, and the pull request takes the base's change of that file back out. `2>/dev/null || true` ends the same way. S38 says of a program that is a file of the tree: "the path is left in conflict", with no exception. `gaps.md` and the policy name the loss as a limit, on the ground that "nothing of what it leaves tells it from a program that meant to keep one side". What it leaves does not, but the command does: it names a file that stands in the worktree. How often: only a command that hides its script's absence in silence, which is rare. What it costs is somebody else's merged work, found by nobody.

The change was run. Each word of the command that is a file of the worktree marks it as one that needs the tree, and its result that leaves one side is then no merge, as where it warned. `true`, `cp %B %A` and a program of `PATH` name none and are taken at their word as before. The script starts at the worktree's top, so the look needs no path.

```ts
// in `mergedApart`, after the line of `program, own, said`
const words = [...new Set(command.split(/[\s'"`;|&()<>=$]+/u))].filter((word) => /^[\w./@][\w./+@-]*$/u.test(word));

// the script's first line, in the place of `owlery_ran=`
owlery_ran= owlery_tree=
for owlery_word in ${words.join(" ")}; do [ ! -f "./$owlery_word" ] || owlery_tree=yes; done

// in `owlery_ends`, in the place of `{ [ -s ${said} ] && {`, with the rest of the line as it is
{ { [ -s ${said} ] || [ -n "$owlery_tree" ]; } && {
```

Rows for "leaves a conflict with both sides marked where it %s":

```ts
["is a script of the tree, whose failure the command hides with no word", "sh scripts/merge %O %A %B 2>/dev/null || true"],
["is a script of the tree that the command asks for first", "[ -f scripts/merge ] && sh scripts/merge %O %A %B || true"],
["is a script of the tree found by the top git gives, whose failure the command hides with no word", 'sh "$(git rev-parse --show-toplevel)/scripts/merge" %O %A %B 2>/dev/null || true'],
```

In `docs/architecture.md:168`, in the place of "The same holds where the program ends as if it had merged, writes to its error output ... as git takes it.", with finding 3 in it:

```text
The same holds where the program ends as if it had merged and leaves one side as it was or an empty file, and either wrote to its error output or is started by a command that names a file of the tree, because the command can hide that its script was not found. Where git's own merge of the text comes out the same, it is taken, since nothing was lost. A program that leaves one side, prints nothing and is named by a command with no file of the tree in it is taken at its word, as git takes it.
```

In `docs/architecture.ko.md:168`, in the place of "머지한 것처럼 끝났지만 ... 그대로 받습니다.":

```text
머지한 것처럼 끝났지만 한쪽을 그대로 두었거나 파일을 비운 경우도, 오류 출력에 무언가를 썼거나 명령에 트리의 파일 이름이 들어 있으면 같습니다. 명령이 스크립트를 찾지 못한 것을 감출 수 있기 때문입니다. git이 스스로 한 텍스트 머지도 같은 결과면 잃은 것이 없으므로 그대로 받습니다. 한쪽을 남기면서 아무것도 찍지 않고 명령에 트리의 파일 이름도 없는 프로그램의 결과는 git이 그러듯 그대로 받습니다.
```

The row of `gaps.md` that opens "A merge program that finds nothing of the tree, prints nothing and ends with 0" then holds only for a command that names its script in no word of its own, as through a variable.

```aicd
verdict: fixed eb3352a3e
answer: As proposed, and wider in two ways: a folder of the tree counts as well as a file, for `cd scripts && sh merge`, and so does a path between quotes that holds a space. What is left is a command that names its script through a variable, by a path with a backslash or as a module, and hides the failure in silence, which gaps.md names. Cases that drive another program: test/git-programs.test.ts, git and stand-ins in the case's own folders.
location: `apps/desktop/src/daemon/git-programs.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md`
```

### 3. A merge program that prints a notice leaves a conflict where nothing clashes and git's own merge gives the very same file

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/git-programs.ts:251`
evidence: executed `sh <scratch>/m1.sh`, the row "superset with a notice" of `## Probes`
```

Why it matters: git asks a merge program only where both sides changed the file and differ. The right merge then equals one side where that side holds the other's change as well: a fix that stands on both branches, a branch that took a part of the base by hand. A program that says "merged" on its error output, as the well-known ones for a lock file and for syntax do, is then not believed. The fallback writes git's own merge, which is the same bytes, and leaves the path in conflict. The person or a session of the merge pass is called to a file with no mark in it, both sides of which are there. `gaps.md` names the limit for a program that "means to keep one side". This case needs no hand at all, because the two merges agree.

The change was run. The conflict is gone, and a program that took the base's side with a notice where git's merge differs still leaves one.

```ts
// in `owlery_ends`, in the place of the four lines from the `printf` to `[ $? -ne 128 ] || owlery_ran=129`
git merge-file --marker-size=%L -L "$owlery_ours" -L "$owlery_base" -L "$owlery_theirs" ${own} %O %B >&2
case $? in
  0) [ "$owlery_ran" = 0 ] && cmp -s ${program} ${own} || owlery_ran=1;;
  128) owlery_ran=129;;
  *) owlery_ran=1;;
esac
[ "$owlery_ran" = 0 ] || printf '\\n%%s%%s\\n' ${quoted(UNMERGED)} %P >&2
```

A case beside "leaves the conflict it marked itself":

```ts
it("is taken at its word where it warns and leaves one side, and git's own merge of the text is that side too (S38)", async () => {
  const on = await meeting("echo merged >&2; git merge-file %A %O %B", { shared: "1\n2\n3\n4\n5\n", ours: "one\n2\n3\n4\n5\n", theirs: "one\n2\n3\n4\nfive\n" });
  expect([await on.tests(), await on.merges(), on.reads(), on.left()]).toEqual([{ merges: true }, null, "one\n2\n3\n4\nfive\n", NOTHING_LEFT]);
});
```

```aicd
verdict: fixed eb3352a3e
answer: As proposed. Two more cases hold the other side: a program that crashed, and one that warned and left either side, are not believed where git's own merge is clean and differs. Cases that drive another program: test/git-programs.test.ts, git and stand-ins in the case's own folders.
```

### 4. The release note names a lock file as what a merge program is for, and does not say that the usual program for one now ends in conflict each time

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md`
evidence: read `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/changelog.md:11`, its lines 30 and 31, and `apps/desktop/src/daemon/git-programs.ts:228`, and the published source of the best-known merge program for a lock file, which writes the file by its path in the repository and runs the package manager in that folder
```

Why it matters: that program is installed on the machine, so its reader finds themselves in "A program that is installed on your machine and needs only those versions merges as before". It needs the repository, which the note does not say and the reader cannot know. The list below speaks only of "a script of the repository", and its advice, the full path of a copy, does not help. The reader then meets a conflict in the lock file at every merge of the base and has no line that explains it.

In the place of the last sentence of the bullet "A program that merges a file ...":

```text
A program that is installed on your machine and needs only those versions merges as before. One that also reads or writes other files of the repository cannot do so there. An example is a program that settles a lock file by running the package manager again.
```

In the place of the bullet "A file whose merge program is a script of the repository ..." and of the one after it, with findings 2 and 3 fixed:

```text
- A file whose merge program is a script of the repository, or needs other files of it, now ends in conflict each time both sides changed it and Owlery merges the base branch. The file then holds git's own merge of its lines, and it is settled like any other conflict. Where git's merge found no clash, the file holds no conflict marks. To let a script merge again, name it in git's configuration by the full path of a copy that you trust, such as the one in your main checkout. For a program that needs other files, merge the base branch in a terminal.
- A merge program that writes a warning and leaves one side as it was, or an empty file, now counts as failed, unless git's own merge gives the same. The file ends in conflict in the same way. Before, git took what the program left as the merge.
```

```aicd
verdict: fixed e63c13c82
answer: The three texts are in as proposed, with the second bullet also naming a command that names a file of the repository, as finding 2 has it.
```

### 5. No case holds that a merge program which warns and leaves the base's side is not believed

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/test/git-programs.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/git-programs.test.ts test/failed-filters.test.ts test/index-acts.test.ts test/daemon-diffs.test.ts` in the clone with breaks, and `sh <scratch>/m4.sh`
```

Why it matters: `git-programs.ts:244` refuses a program's word for either side. With `|| cmp -s ${program} %B` taken out, every case passed. That half guards the work item's own changes: `cp %B %A; sh scripts/merge %O %A %B || true` then commits the base's side and drops the branch's. The near case, "took the base's side and then needed the tree", ends with another code than 0 and does not reach the line. Each side is one fact of S38, and finding 2 rewrites the line.

A row for "leaves a conflict with both sides marked where it %s". The probe ran its command: a conflict at the target, and the base's side committed with the break.

```ts
["took the base's side and then needed the tree, whose failure the command hides", "cp %B %A; sh scripts/merge %O %A %B || true"],
```

```aicd
verdict: fixed eb3352a3e
answer: The row is in. With the look at the base's side taken out it failed alone. Cases that drive another program: test/git-programs.test.ts, git and stand-ins in the case's own folders.
```

## Confirmations

```aicd
confirms: round-12#2
```
What holds: `failed-filters.ts#pastFailedFilters` gives the whole list, with git's words, where a filter that the configuration does not mark `required` failed, and a staging, whole or by a hunk, still fails. The list was asked again at the target with a filter that is not installed. The second read goes to every list the finding named and to the Files tab, and each act that stores reads without it: `index-acts.ts` calls `sourceFile` with no `shows`. It is made only where git ended with 128 and named a driver that Owlery alone made strict. The second list can show a file that did not change, which the bar says. It leaves a changed file out in one state: the file on disk holds, byte for byte, what git stores for it, as a file whose content was never written out. No text of a person's is lost to sight there. `uncommittedPaths` says nothing of the filter, which `gaps.md` states; it can only name too much.

```aicd
confirms: round-12#4
```
What holds: `git-hooks.ts#mainOf` finds the repository a person added, by the same reading of a folder as every other place, and a stage writes none of the list it asks. A `.git` that is a link counts only where a `commondir` stands behind it, so a link to the main checkout's own git directory names no linked worktree. A place that Owlery keeps and that is itself a linked worktree ends at `/` after `NESTED` steps.

```aicd
confirms: round-12#5
```
What holds: the finding's search prints no old sentence in `changelog.md`, and each rewritten line holds against the code. The two lines on merge programs are phase 9's and are finding 4.

What matched: whether staging a submodule stores what `git add` would. A submodule that moved, one with changes of its own, one staged and moved back, one whose folder is gone, one replaced by a file, one with `submodule.<name>.ignore` set to `all`, one whose folder is empty and one added in the index: the index is the same after both, or both leave it as it was. A repository nobody registered is refused, as before the change.

What matched: whether a merge keeps both sides beyond finding 2. A rename on one side to a name with a quote, a space and Korean letters, a rename to two names, a changed mode, a file that one side made a link, links on both sides, a file that is no text, two merge bases with a program that works and with one that fails, and a file of 100 MB (3.7 s): each merged, or ended in conflict with both sides in the index.

What matched: whether a merge that ends early leaves nothing behind. At a limit of 3 s the program is ended, and no file stands in the worktree or in the temporary folder. A program that takes no signal leaves its folder and git's three `.merge_file_*` in the worktree, the latter as git alone does. The folder has the mode 0700, so the person alone reads it, and `gaps.md` names what stays. On a full disk a program's merge that cannot be copied back fails git, and the branch stands as before. Where the program failed and git's own merge cannot be written either, the pass on the merge is handed a file of 0 bytes that is in conflict, with both sides in the index, so nothing is committed in silence.

What matched: whether the two pictures say what happened. Both show the changed file listed, and a bar that names the filter, says what the list then holds and what to do. A person understands it. Two places slow them down, and no finding is made of either: "one may be listed unchanged" can be read as "listed as unchanged", and "Git says: cd '...' || exit 1;" shows a command that Owlery added and that stands in nobody's configuration.

What matched: whether the policy, its Korean twin and `docs/design.md` say the same and what the tree does, but for the sentences of findings 1 and 2.

What matched: whether the resolution of the merge of the base keeps both parts' records. Every row of `gaps.md`, `changelog.md`, `frame/plan.md` and `frame/questions.md` of the two parts stands, with new numbers where two rows carried one.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed eight lines, and each case stands:

- `git-programs.test.ts:666` beside `background`, `package`, `view-hand-git` and `view-pane`: the bodies share the form of a table with one `expect`, and no fact.
- `git-programs.test.ts:680` beside `git-programs.test.ts:693`: the first holds how a path in a command is rewritten, the second that a store's command with anything beside it keeps the start in the main checkout.
- `git-programs.test.ts:680` beside `chain-start-refusal.test.ts:132`, `cut-files-merge.test.ts:208`, `left-steps.test.ts:180`, `left-steps.test.ts:285` and `stay.test.ts:20`, five lines: each title is the `%s` of a table, and each table tests another unit.
- `screenshots.ts:13` `VIEWS`: the change adds one name to the list. The run of the screenshots reads it through `screenshots.ts:60`, and that run is no case of the suite.

One subject: `apps/desktop/src/daemon/commit-reads.ts` its two lines more hand the same read of uncommitted paths through `failed-filters.ts`; the file still holds the reads of a work item's commits.

One subject: `apps/desktop/src/daemon/github.ts` its one line more passes the arguments and the hooks to the same start of a program; the file still holds the start of `gh` and git for GitHub and what is read of them.

One subject: `apps/desktop/test/screenshots-views.ts` its one line more names the new view, whose steps stand in a file of their own; the file still holds the steps to each view.

Cases that drive another program:

- `apps/desktop/test/screenshots-filter.ts` "filter-failed": the press on the Changes tab stands on the work item's view, shown reached by `until` on its title; the choice of the source stands on the tab's chooser, shown reached by `until` on it; the shot stands on the list, shown reached by `until` on git's words and on an added line; the leave's press on the sheet stands on the tab strip, which the view already drew.
- none in `apps/desktop/test/git-programs.test.ts`, `apps/desktop/test/failed-filters.test.ts`, `apps/desktop/test/index-acts.test.ts` and `apps/desktop/test/merge-pass-stages.test.ts`: units of the daemon in the case's own process, each git awaited, and the one merge that is ended waits by `until` for the program to start; `apps/desktop/test/daemon-diffs.test.ts`: requests to a daemon of the case's own, each answer awaited; `apps/desktop/test/view-diff.test.ts` and `apps/desktop/test/screenshot-command.test.ts`: text alone; `apps/desktop/test/screenshots.test.ts`, `apps/desktop/test/screenshots-views.ts` and `apps/desktop/test/screenshots.ts`: a name in a list.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the documents' check and the built-app files at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |
| `git-lfs`, `git-annex` and a merge program for syntax, a notebook or a lock file at the target: none is installed on this machine. The round used stand-ins that ask the disk by the name, print a notice or take one side, and read the published source of one program for a lock file. | `apps/desktop/src/daemon/git-programs.ts` | the crafter of the fix of finding 1, who ran the first two |

## Probes

`<scratch>` is the round's own folder. It holds a clone at the target and one with breaks. `target.cjs` bundles the daemon's functions of the target, and each script calls them on real git 2.54 in repositories of its own.

| Command | Result |
|---|---|
| `sh <scratch>/l.sh`: a stand-in at a path with a space, in quotes, that keeps as many bytes as the file of the name holds | git alone stores 692 bytes, the target 6 with no word, the change of finding 1 692 |
| `sh <scratch>/f.sh`: 20 spellings of a filter's command | in the worktree: `git-lfs`, `git lfs`, `git-annex`, `git annex` and a bare full path, one with `..` among them; in the main checkout: a path in quotes or with `\ `, `~/`, `$HOME/`, `env`, `command`, a variable before it, `\|\| cat`, `/usr/bin/git lfs`, `git -C . lfs`; with the change the quoted path, `~/` and `$HOME/` go to the worktree |
| `sh <scratch>/m1.sh`: seven merge programs, each at git alone and through `take-base.ts#mergeBase` | asked for first, and hidden with no word: git alone merges both sides, the target commits the branch's side; superset with a notice: git alone merges, the target leaves a conflict over the same bytes; `true` and `git merge-file` as at git alone; with the changes of findings 2 and 3 the first two are conflicts and the third is merged |
| `sh <scratch>/m3.sh`: against the base | after the target's merge commit the diff against the base takes the base's line back out; with the change the merge stops in conflict |
| `sh <scratch>/m2.sh`: renames, modes, links, no text, two merge bases, 100 MB | as *Confirmations* says |
| `sh <scratch>/h.sh`: a limit of 3 s, a program that takes no signal, the environment of a program, the second list | as *Confirmations* says; the program has `GIT_DIR` of the worktree |
| `sh <scratch>/d.sh`: a disk image of 60 MB that the program fills | as *Confirmations* says |
| `sh <scratch>/g.sh`: nine states of a submodule, each staged by Owlery and by `git add --all` | as *Confirmations* says |
| `node scripts/test-in-electron.mjs test/git-programs.test.ts test/failed-filters.test.ts test/index-acts.test.ts test/merge-pass-stages.test.ts test/daemon-diffs.test.ts test/view-diff.test.ts` in the clone with the code and the cases of findings 1 to 3 | exit 0, 164 passed; `tsc --noEmit` prints nothing |
| `node scripts/test-in-electron.mjs test/git-programs.test.ts test/failed-filters.test.ts test/index-acts.test.ts test/daemon-diffs.test.ts` in a second clone at the target with five breaks: the base's side out of `git-programs.ts:244`, the second read's options out of `worktree-loss.ts`, the daemon's own environment counted as Owlery's in `failed-filters.ts`, `git add` in the place of `update-index`, and no repository from `standsAt` | 5 failed, 113 passed: one case for each of the second, third and fourth break, two for the fifth, none for the first, which is finding 5 |
| `sh <scratch>/m4.sh`: a program that took the base's side and hides that it then needed the tree | the target leaves a conflict with both sides, the code with the first break commits the base's side |
| `node scripts/documents-check.mjs` in the clone | exit 0, 8 documents, each with its Korean twin |
