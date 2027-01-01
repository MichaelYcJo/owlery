# Phase 1: 1798721779-the-release-check-ends-on-a-slow-runner

## What this phase found

**The count.** One chain with a fix pass and a second round starts 322 git processes where it started 477, and one whose first round finds nothing 208 where it started 318. The frame's "about a third fewer" holds. How each was counted stands in `apps/desktop/measurements/daemon-git.md` *The records of a commit, issue #2073*.

**What the frame says and the build does otherwise.**

- S1 names `repositories.ts#traced` for the count. The case notes the calls through a stand-in for git instead, since the scenario counts for each folder git was asked in and `traced` gives no folder. The probe behind the figures counts by `traced`.
- S1's words "at most once" hold for the four readers of `commit-reads.ts`. `small-change.ts` reads `agentory/config.json` of a whole commit by its own `git show`, in a chain too, and the case leaves that one read out of its count. Scope item 1 names the four readers alone.
- R2 lists six statements. Eight more test files waited for, counted or refused the old commands, and their stand-ins or assertions name the new ones: `chain-route-left`, `daemon-ledger-export`, `daemon-line-comments`, `daemon-reads-record-file`, `daemon-reads-records`, `daemon-record-reads`, `daemon-wait-stop` and `daemon-wait-word`. One comment of `chain/standing.ts` said that one process of git lists the frame with the rounds, and is rewritten. The `hotfix-prefix.ts` statement stands, as its row says.

**Gaps of the frame filled.**

- *A path git reads otherwise than as it is spelt.* `git show <commit>:<path>` takes a path that the commit does not hold and that holds `*`, `?`, `[` or a backslash for a pathspec, and exits 0 with other text. Such a path, one with an empty part, `.` or `..`, one whose accent is not composed and one with a byte git's print gave no text for go to git itself, so S2 holds as it did at the base. Judged against S2.
- *A repository whose ids have 64 digits.* There a branch can be named by 40 digits, which looks like a whole id. A list is kept only where the ids in it are as long as the name asked by, and an empty list, which shows none, is never kept. So the readers of a commit that holds no records ask git each time, as at the base. Judged against S3.
- *A git that hangs.* A reader joins the git another reader started only within 2 s of its start (`commit-files.ts#JOIN_MS`), and starts its own after that. A reader that joined is cut at most 2 s before its own limit would cut it. Judged against S5 and the readers' own limits.
- *Which folder an answer belongs to.* The answer is kept under the folder and the `.git` that stood there: its device, inode and birth time, and for a linked worktree's file its modification time too, since a file written over in its place keeps the first three. A folder with no `.git` of its own, as one below a worktree's top or a bare repository, asks git at each read. The look at `.git` has a git's limit and ends at the daemon's close.
- *A failed list.* Where git ended the list by itself, each reader that shares it asks its own command of before, and is given what that gives (round 1, finding 4). Where the list was ended at its limit or by the daemon's close, each is given that end and starts no second git. Judged against S4 and S5.

**Choices from rows `left to the build`.**

- How `commit-files.ts` is called: each reader hands it the command it ran at the base as a function, which runs where memory cannot answer. An answer counts as its key, its text at one byte a character where all is ASCII and two otherwise, and 200 bytes beside them. A text larger than the bound is given and not kept, and empties nothing. A commit whose list alone is larger is marked, and its files are read one by one as at the base.
- The stand-ins for git match the new commands, and no case was removed. `daemon-line-comments` and `chain-route-left` start from another read that still reaches git each time, `rev-parse --verify HEAD^{commit}` and `rev-parse --path-format=absolute --git-dir`. `daemon-ledger-export` and one case of `daemon-record-reads` move the head first, so that its list is not kept yet.

**For the next phases.** A case that holds, counts or refuses a read of a commit's records names `ls-tree -r -t` for the first read of a commit in a folder and `cat-file blob` for the first read of a text. One that refuses a read refuses the reader's own command of before too, which follows a refused list or text. A read the daemon has made already starts no git, so a case that needs one moves the head first. A negative assertion over git's calls that looks for a record's path in them finds none now whatever the daemon does: two cases of that kind were rewritten here.

**The files run.** `git grep` over `apps/desktop/test` for the readers' names, for `traced` and `watchedGit`, and for `(heldGit|gitThat|standIn|closedDuring|hangingProgram|refusing|failing)\(.*(ls-tree|cat-file|show)`, each file read for whether it stands on a commit's records, and beside them the files of the chain, the settles and the reads that ask a reader through the daemon. Run at `615ae84e3` from `apps/desktop`: 74 files and 1,287 cases passed.

```
node scripts/test-in-electron.mjs --project logic --project process --project daemon --project pty test/agenticseal-changes.test.ts test/archived-record.test.ts test/branch-follow.test.ts test/branch-record.test.ts test/branch-since-base.test.ts test/chain-branch-name.test.ts test/chain-command.test.ts test/chain-route-left.test.ts test/chain-start.test.ts test/chain-test-runner.test.ts test/chain-word-during-build.test.ts test/citations.test.ts test/closing-commits.test.ts test/commit-files.test.ts test/commit-ids.test.ts test/commit-reads.test.ts test/daemon-archived-issue.test.ts test/daemon-branch-facts.test.ts test/daemon-branch-follow.test.ts test/daemon-branch-name.test.ts test/daemon-branch-record.test.ts test/daemon-bring-up.test.ts test/daemon-commit-files.test.ts test/daemon-diffs.test.ts test/daemon-failing-cases.test.ts test/daemon-gone-reads.test.ts test/daemon-inbox-reads.test.ts test/daemon-late-reversals.test.ts test/daemon-ledger-export.test.ts test/daemon-line-comments.test.ts test/daemon-merge-leaves.test.ts test/daemon-merge-pass-left.test.ts test/daemon-prerequisites.test.ts test/daemon-reads-branches.test.ts test/daemon-reads-build-commits.test.ts test/daemon-reads-order.test.ts test/daemon-reads-record-file.test.ts test/daemon-reads-records.test.ts test/daemon-record-reads.test.ts test/daemon-release-close.test.ts test/daemon-release-left-out.test.ts test/daemon-release-settle.test.ts test/daemon-repositories-records-place.test.ts test/daemon-role-sessions-end.test.ts test/daemon-settle.test.ts test/daemon-since-merge.test.ts test/daemon-stop-hangs.test.ts test/daemon-wait-stop.test.ts test/daemon-wait-word.test.ts test/daemon-word-panes.test.ts test/daemon-word.test.ts test/daemon-workflow-drafts.test.ts test/diff-reads.test.ts test/env-files.test.ts test/file-sizes.test.ts test/frame-batch.test.ts test/git-hooks.test.ts test/git-past-settings.test.ts test/git-programs.test.ts test/git-remote-programs.test.ts test/inspection-state.test.ts test/loose-records.test.ts test/merge-pass-stages.test.ts test/merge-resolution.test.ts test/prerequisites-turn.test.ts test/pull-request-send-head.test.ts test/read-limits.test.ts test/remove-folder.test.ts test/settle-removal.test.ts test/settle.test.ts test/shared-state.test.ts test/since-merge.test.ts test/version-files-git.test.ts test/worktree-stands.test.ts test/worktrees.test.ts
exit 0
```

After it, `4aaa564b0` changed a comment and `a13110a87` two cases. Those two files, `commit-files`, `citations`, `file-sizes` and `decisions-and-questions` (`--project app`) passed there.

**S1 seen red** at the base:

```
agentic red --from ae2677538 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project daemon test/daemon-commit-files.test.ts'" apps/desktop/src/daemon/commit-files.ts apps/desktop/src/daemon/commit-reads.ts
agentic red: red (exit 1 with the paths as ae2677538 holds them, exit 0 at HEAD 80fea4a32; 1 of 2 paths did not stand at ae2677538, and 1 files of HEAD's were taken out; 20.4s): a file HEAD holds under the paths did not stand at ae2677538, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The failing line is the case's own: the list of all records of the head was not among the calls noted.

**Mutations.** Each break of `commit-files.ts`, at `9a47449eb`:

```
agentic mutate apps/desktop/src/daemon/commit-files.ts \
 --replace '  if (!WHOLE_ID.test(commit)) return null;' '' \
 --replace '?.length === commit.length;' '?.length !== -1;' \
 --replace '  if (there === null) return null;' '' \
 --replace '[is.dev, is.ino, is.birthtimeNs, ...(is.isFile() ? [is.mtimeNs] : [])]' '[0]' \
 --replace '...(is.isFile() ? [is.mtimeNs] : [])' '' \
 --replace 'performance.now() - under.began < JOIN_MS' 'true' \
 --replace 'under !== undefined && performance.now() - under.began < JOIN_MS' 'false' \
 --replace '      keeps(said);' '' \
 --replace '    .finally(() => asked.delete(key));' ';' \
 --replace '? text.length : 2 * text.length' '? text.length : text.length' \
 --replace '    this.#texts.delete(key);
    this.#texts.set(key, kept);' '' \
 --replace '    if (bytes > this.bound) return false;' '' \
 --replace '\0\uFFFD*' '\0*' \
 --replace 'uFFFD*?[\\]' 'uFFFD]' \
 --replace ' && path === path.normalize("NFC")' '' \
 --replace 'part !== "" && part !== "." && part !== ".."' 'part !== ".."' \
 --replace '([a-z]+) ([0-9a-f]+)$/u' '([a-z]+) ([0-9a-f]+)/u' \
 --replace '  if (entry.type !== "blob") return ask();' '' \
 --replace '(holder !== null && holder.type !== "tree") || ' '' \
 --replace ' || others.some(({ entry }) => entry !== null && entry.type !== "blob")' '' \
 --replace 'found.sort((one, other) => one.at - other.at)' 'found' \
 --replace 'return [...new Set(found.sort((one, other) => one.at - other.at).map(({ path }) => path))];' 'return found.sort((one, other) => one.at - other.at).map(({ path }) => path);' \
 --replace 'if (!path.includes("/", inside.length + 1)) ' '' \
 --replace 'Promise.race([cut, ' 'Promise.race([' \
 --replace '    bound.over();' '' \
 --replace 'if (!own || !kept.keep(key, said)) kept.keep(key, UNLISTED);' 'if (own) kept.keep(key, said);' \
 --tests "node scripts/test-in-electron.mjs --project process test/commit-files.test.ts --bail 1" --cwd apps/desktop --out "<scratch>/mutants-1"
agentic mutate: 26 mutants, 26 red, 0 SURVIVED, 0 with no verdict (727.2s)
```

An empty list that is kept, at `194ede6fb`:

```
agentic mutate apps/desktop/src/daemon/commit-files.ts \
 --replace 'const own = /^' 'const own = said === "" || /^' --tests "node scripts/test-in-electron.mjs --project process test/commit-files.test.ts --bail 1" --cwd apps/desktop --out "<scratch>/mutants-2/a"
red: the cases failed against the mutation (exit 1) (26.9s)
```

The seams in `commit-reads.ts`, at `194ede6fb`. The survivor is the slash cut off a folder's end: git gives the same answer either way, so what it changes is whether memory answers. A case holds that since `23da3e549`, and the second block is the same break there:

```
agentic mutate apps/desktop/src/daemon/commit-reads.ts \
 --replace 'return await textAt(worktree, commit, path, () => git(worktree, ["show"' 'return await textAt(worktree, "", path, () => git(worktree, ["show"' \
 --replace 'return textAt(worktree, commit, path, async' 'return textAt(worktree, "", path, async' \
 --replace 'return await textAt(worktree, commit, path, () => git(worktree, ["cat-file"' 'return await textAt(worktree, "", path, () => git(worktree, ["cat-file"' \
 --replace 'return namesAt(worktree, commit, inside' 'return namesAt(worktree, "", inside' \
 --replace 'const inside = folder.replace(/\/+$/u, "");' 'const inside = folder;' \
 --replace '() => git(worktree, ["cat-file", "blob",' '() => git(worktree, ["show", "blob",' \
 --replace '=== "" ? null : git(worktree, ["show"' '=== "x" ? null : git(worktree, ["show"' \
 --tests "node scripts/test-in-electron.mjs --project process test/commit-files.test.ts --bail 1" --cwd apps/desktop --out "<scratch>/mutants-2/b"
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (73.7s)
```

```
agentic mutate apps/desktop/src/daemon/commit-reads.ts --replace 'const inside = folder.replace(/\/+$/u, "");' 'const inside = folder;' --tests "node scripts/test-in-electron.mjs --project process test/commit-files.test.ts --bail 1" --cwd apps/desktop --out "<scratch>/mutants-3"
red: the cases failed against the mutation (exit 1) (24.4s)
```

The two rewritten negative assertions, each with the check of the daemon's close taken out, at `615ae84e3`:

```
agentic mutate apps/desktop/src/daemon/daemon-ledger-export.ts --replace '  if (isClosed()) return null;' '' --replace '      if (this.isClosed()) return null;' '' --tests "node scripts/test-in-electron.mjs --project daemon test/daemon-ledger-export.test.ts -t closes" --cwd apps/desktop --out "<scratch>/mutants-4"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (19.9s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --replace '          if (this.closed) return null;
          const read = await blobAt(' '          const read = await blobAt(' --tests "node scripts/test-in-electron.mjs --project daemon test/daemon-reads-record-file.test.ts" --cwd apps/desktop --out "<scratch>/mutants-5"
red: the cases failed against the mutation (exit 1) (10.2s)
```

**Limits of the build.**

- A commit a person replaces with `git replace` after its first read is read as it was until the daemon starts again.
- While a linked worktree's `.git` file stands, what was read there before is answered even where the repository it names is gone. A read of anything else there fails as at the base.
- The first read of a text at a new commit takes two gits, the list and the text, where the base took one or two.
- S1's case holds that no list is read twice in a folder. A machine on which one git takes longer than 2 s while a second reader comes would run two, by the join's bound, and the case would then fail. No run here showed it.

Cases that drive another program:

- `apps/desktop/test/commit-files.test.ts` "is no answer where it hung to its limit, and none where the daemon's close ended it": the daemon's close, at line 228, stands on the second git hanging, shown reached by the `until` over the calls noted at line 227; the limit of 2 s at line 223 stands on the list being kept in the case of `cat-file`, shown reached by the read awaited at line 222
- `apps/desktop/test/commit-files.test.ts` "is told of a folder that does not answer at the limit of a git": the close at line 263 stands on the read of the folder being under way, shown reached by the `until` at line 262
- `apps/desktop/test/commit-files.test.ts` "wait for no git that another reader started a while before": the later read stands on the first git hanging, shown reached by the `until` at line 296
- `apps/desktop/test/daemon-commit-files.test.ts` "lists the records of each commit once": the read of the noted calls at line 40 stands on every git of the chain having ended, shown reached by the chain's rest awaited at line 35 and the daemon's close at line 37
- `apps/desktop/test/chain-route-left.test.ts` "is not committed by the chain until that act ends": the push stands on the chain waiting at its read, shown reached by the `until` at line 196; the release stands on the push holding the turn, shown reached by the `until` at line 198
- `apps/desktop/test/daemon-ledger-export.test.ts` "answers two exports asked at once": the second entry stands on the first export's read being held, shown reached by the `until` at line 214
- `apps/desktop/test/daemon-ledger-export.test.ts` the two cases of `closedDuring`: the close stands on the export's git being held, shown reached by the `until` at line 240; the calls are read once the close is awaited at line 250
- `apps/desktop/test/daemon-ledger-export.test.ts` "sends no answer once the daemon closed during the export": the close stands on the held read, shown reached by the `until` at line 281
- `apps/desktop/test/daemon-line-comments.test.ts` the send behind a word's commit, and "reads what runs again in the worktree's turn": the chain's start stands on the send waiting at its read of the head, shown reached by the `until` at lines 400 and 430; the word's release stands on the send having queued, shown reached by the `until` at line 405
- `apps/desktop/test/daemon-reads-record-file.test.ts` "reads no record's text for a `readRecordFile`": the close stands on the read of the head being held, shown reached by the `until` at line 63; the calls are read after the close and a pause that measures time on purpose
- `apps/desktop/test/daemon-reads-records.test.ts` "sends the inspection at the next read where the worktree's folder went or came back": the folder's removal stands on the list of the head's records being held in that folder, shown reached by the `until` at line 396
- `apps/desktop/test/daemon-record-reads.test.ts` the two cases of the frame's word: each reads the calls or the log once the answer to its `readLists` is awaited
- `apps/desktop/test/daemon-repositories-records-place.test.ts` "names, in a plan that moves the check, a work item whose records git could not read": the link breaks once the daemon's lists name the head, shown reached by the `until` at line 268
- `apps/desktop/test/daemon-wait-stop.test.ts` "is judged behind the hold's turn": the word set in the worktree stands on the read after the word's commit being held, shown reached by the `until` at line 106; the stop stands on the start waiting, shown reached by the `until` at line 114
- `apps/desktop/test/daemon-wait-word.test.ts` "starts the chain at the next daemon's start": the close stands on the read after the word's commit being held, shown reached by the `until` at line 241
- `apps/desktop/test/decisions-and-questions.test.ts` "opens on the summary with the lists that changed since the look": the summary without the inspection stands on the daemon's read being held, shown reached by the `until` at line 201; the summary with it, by the wait for its sentence after the release at line 208
- none in `apps/desktop/test/inspection-state.test.ts`: one comment changed and no case
