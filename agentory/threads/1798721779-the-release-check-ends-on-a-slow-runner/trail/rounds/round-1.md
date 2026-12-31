# Review round 1: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 6408e9df4 against release/next
```

The round judges phase 1 alone, the diff `f65ae1855..6408e9df4`. `<bin>` in the commands below is a folder of the round's scratch with a `git` that sleeps `SLOW_LIST` seconds before each `ls-tree -r -t` and `SLOW_TEXT` seconds before each `cat-file blob`, and then runs the real one. Each command ran in a clone, from `apps/desktop`.

## Findings

### 1. The case of the merge's failed read of the inspection fails, since the daemon no longer asks git for an inspection it has read

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/watch-merge-persons.test.ts:287`
evidence: executed `node scripts/test-in-electron.mjs --project daemon test/watch-merge-persons.test.ts -t "says that git failed where it fails at the inspection"`, exit 1 at 6408e9df4 and exit 0 at ae2677538
```

Why it matters: the broad gate and the pull request's check fail on this case at every run, on a fast machine too. The case reads the pull request once (`firstRead`) and then lets git fail each command that names `inspection.md`. That first read has kept the head's list and the inspection's text (`apps/desktop/src/daemon/commit-files.ts:94`), so `daemon-reads.ts#inspectionRead` finds them in memory and no command fails. The line then reads "The pull request is a draft, and Owlery merges none until it is marked ready for review." with no word of a failed read. The product is right there: it knows what the head holds. The case no longer brings about the state it names.

The build did not run this file. Its search in `trail/phases/phase-1.md` *The files run* looks for `failing\(`, and the helper is `failingGit(`. The round ran 61 further test files that put a git of their own on the path, damage a repository or start a chain, and all passed (`## Probes`), so this is the only one it found. That list is a sample and not the suite.

With the change below the whole file passes. The changed case fails with `await fileReadAt(at.folder, head, …)` taken out of `inspectionRead`, so it holds its fact again.

```ts
// The import of node:fs gains `utimesSync`.
import { mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";

// In place of line 287.
    // The first read kept what the head holds of the records (`commit-files.ts`). A `.git` file of another time is another worktree to it, so the reads below ask git for the list, which fails.
    utimesSync(join(w.first.worktree, ".git"), 1, 1);
    const end = failingGit(w.made.base, `[ "$1 $2 $3" = "ls-tree -r -t" ] && [ "$(pwd -P)" = '${w.first.worktree}' ] && fails`);
```

```aicd
verdict: fixed 6bbe5149b
answer: The paste-ready fix was changed: the stand-in refuses the list and, as at the base, each call that names the inspection, because with finding 4's fix a reader asks git its own way after a refused list. With the read of the file taken out of `daemon-reads.ts#inspectionRead` this case alone of the 13 fails. The search of `trail/phases/phase-1.md` *The files run* named helpers by remembered names; the fix pass listed them by definition, each unit under `apps/desktop/test` that writes a program called `git` or runs the real git from a stand-in's text, with every caller, and this was the only condition that no longer met a git. Cases that drive another program: `apps/desktop/test/watch-merge-persons.test.ts` "says that git failed where it fails at the inspection": the reads that git refuses stand on the first read of the pull request having ended, shown reached by the line `firstRead` waits for and the case then asserts; none in the file's other cases: one import changed
```

### 2. Two new cases fail where one git takes longer than 2 seconds

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/commit-files.test.ts:227`
evidence: executed `PATH=<bin>:$PATH SLOW_LIST=2.4 node scripts/test-in-electron.mjs --project process --project daemon <the eleven changed files>` and `PATH=<bin>:$PATH SLOW_TEXT=2.4 node scripts/test-in-electron.mjs --project process test/commit-files.test.ts -t "where it hung to its limit"`, each exit 1
```

Why it matters: this is the class of failure the issue is about, a release's check lost to a slow runner. The stand-in of `hanging-hook.ts#gitThat` runs the real git first, and notes that it hangs only after that. The first read has the short limit of 2 s. Where the real git alone takes that long, the limit ends it before it notes anything. The second read then notes the first hang, the wait at line 227 asks for two, and the case fails after 30 s with "timed out after 30000 ms waiting for the read that hangs". The build moved the list of the `cat-file` case out of the short limit for the same reason (`bd83860c1`), and left the git under test in it. Both forms of the case, `ls-tree` and `cat-file`, failed so.

With the change below both pass with each `ls-tree -r -t` and each `cat-file blob` slowed by 2.4 s.

```ts
    expect(await gave(fileReadAt(repo, commit, PLAN))).toEqual({ threw: notEnded(command) });
    setGitLimit();
    // A git that took the whole limit was ended before it noted that it hangs.
    const before = hung().length;
    const reading = gave(fileReadAt(repo, commit, PLAN));
    await until(() => (hung().length > before ? true : undefined), "the read that hangs");
```

```aicd
verdict: fixed 2d65e70d4
answer: Applied as given in 55cd1e220. With 2.4 s and with 5 s put before each `ls-tree -r -t`, each `cat-file blob` and each `show`, two more cases failed, and are fixed: S1 of `daemon-commit-files.test.ts` waits for each stage by `chain-stages.ts#chainPasses`, with a limit that encloses those waits (6bbe5149b), and the comparison of the readers with git asks git once for each folder and eight at once (3cb4c94e9) and is a case for each folder with a limit of 240 s (2d65e70d4). Cases that drive another program: `apps/desktop/test/commit-files.test.ts` "is no answer where it hung to its limit": the close stands on the last git hanging, shown reached by the `until` over `hung`, which counts from the notes that stood before it; `apps/desktop/test/daemon-commit-files.test.ts` "lists the records of each commit once": the read of the noted calls stands on every git of the chain having ended, shown reached by `chainPasses` and the daemon's close; none in the other cases of `apps/desktop/test/commit-files.test.ts`: each awaits its own reads
location: `apps/desktop/test/commit-files.test.ts`, `apps/desktop/test/daemon-commit-files.test.ts`
```

### 3. A file's id named as a commit is answered from the file's text, as if that text were the commit's list

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/commit-files.ts:163`, `apps/desktop/src/daemon/commit-files.ts:136`, `apps/desktop/test/commit-files.test.ts`
evidence: executed a probe file over `fileReadAt` and `filesAt`, `## Probes` row "a file's id named as a commit"
```

Why it matters: the text of an object is kept under the folder and the object's id, and the list of a commit under the folder and the commit's id, so the two share one set of keys. Once a record's text is kept, a read that names that record's id as its commit takes the text for a list. For an ordinary record `fileReadAt` then gives `null`, which its callers read as "the commit holds nothing there", and `filesAt` gives `[]`, where git says `fatal: not a tree object` at the base and at the first read here. For a record whose text has the form of a list, the reader gives the text of whatever object that record names.

The readers take ids that records name, such as a round's target in `chain/standing.ts#failuresSince`. A chain writes those ids itself and no path was found on which a stage's own records reach this, so the finding is a wrong answer of the unit and not a wrong stage seen in a chain. What keeps it from a chain today stands in other files.

The change below was run: the new case is red without the change of `commit-files.ts` and green with it.

```ts
// commit-files.ts, in place of line 163.
  // The text of an object and the list of a commit stand under keys of their own, so a file's id named as a commit is asked of git, which refuses it.
  const key = `${listed.place}blob\0${entry.id}`;

// commit-files.test.ts, in "a git that gave no answer".
  it("is given for the id of a file named as a commit, also where the file's text is kept (S4)", async () => {
    const { repo } = repository();
    const other = spawnSync("git", ["hash-object", "-w", "--stdin"], { cwd: repo, encoding: "utf8", input: "Another plan.\n" }).stdout.trim();
    const commit = committed(repo, { "agentory/listed": `100644 blob ${other}\t${PLAN}\0` });
    const file = git(repo, "rev-parse", "HEAD:agentory/listed").trim();
    expect(await fileAt(repo, commit, "agentory/listed")).toContain(PLAN);
    const said = byGit(repo, file);
    expect([await fileAt(repo, file, PLAN), await gave(fileReadAt(repo, file, PLAN)), await gave(filesAt(repo, file, `${ITEM}/frame`))]).toEqual([null, said.fileReadAt(PLAN), said.filesAt(`${ITEM}/frame`)]);
  });
```

```aicd
verdict: fixed 55cd1e220
answer: Applied as given, with the case. The case fails where the two keys are one again. Cases that drive another program: none in `apps/desktop/test/commit-files.test.ts`: the new case awaits its own reads
```

### 4. A record git can read is told as missing where the list of all records fails on another work item's

```aicd
severity: should
kind: decision changed
location: `apps/desktop/src/daemon/commit-files.ts:137`, `apps/desktop/test/commit-files.test.ts:211`, `apps/desktop/test/commit-files.test.ts:284`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md`
evidence: executed a probe file over `fileAt` and `fileReadAt`, `## Probes` row "a tree of another work item is lost"
```

Why it matters: a reader of one file now stands on the list of everything under `agentory/`. In a repository that lost the tree object of another work item's folder, `git show <commit>:<path>` still prints the record asked for. `fileAt` gives `null` for it, which a chain reads as "the commit holds no such file", and `fileReadAt` and `filesAt` throw `error: Could not read <the other tree>`. At the base each of these reads succeeded. One failed list also takes every fact of a new head with it, the inspection, the route and the roles, and `daemon-reads.ts#readBranch` reads a head's facts again only once the head moves. At the base each fact had its own git.

Only a damaged repository, or a git that fails once by itself, comes to this, so few people will meet it. The frame's row "A failed read is given to those who asked together and is never kept" (`frame/plan.md` *Alternatives considered*) chose the shared failure, and the change below departs from it for a git that failed by itself. A git that was ended at its limit or by the daemon's close is told as it is now, since a second one would take the reader's time twice.

The change was run: both readers give the record in the probe, and the two cases at lines 211 and 284 then need the base's own results. With a refused `ls-tree`, `fileAt` and `blobAt` give the plan's text there in place of `null`, and the count at line 285 is the shared list and the readers' own `ls-tree`.

```ts
// commit-files.ts, the end of the call of `printed` in `listOf`.
  }).catch((error: Error) => {
    // A git that was ended has used the reader's time. One that failed may have met a record this reader does not ask for, so the reader asks git for its own.
    if ((error.cause as { ended?: true } | undefined)?.ended === true) throw error;
    return UNLISTED;
  });
```

```aicd
verdict: fixed 55cd1e220
answer: The fix stands in `commit-files.ts#printed` and not in `listOf`, so it holds for a text too: where the repository lost a file's text, git's words name the path again and not an object's id. Any git that was not ended at its limit or by the daemon's close counts as one that failed by itself, one that could not start or printed past the bound among them. S4, S5 and the `chosen` row are corrected, with a row in *Judgments of the run*. The decision "A failed list." of `trail/phases/phase-1.md` was true at 6408e9df4; now each reader asks its own command after such a failure. Two cases beyond the two named changed, since a reader's own command follows a refused list: the refusal of `daemon-record-reads.test.ts` meets both, and `daemon-repositories-records-place.test.ts` compares with the command it named at the base. Cases that drive another program: `apps/desktop/test/daemon-record-reads.test.ts` "keeps what the worktree says of the frame": the log stands on the daemon's read having ended, shown reached by the answer to `readLists` the case awaits; `apps/desktop/test/daemon-repositories-records-place.test.ts` "names, in a plan that moves the check, a work item whose records git could not read": the broken link stands on the daemon knowing the head, shown reached by the `until` before it; none in `apps/desktop/test/commit-files.test.ts`: the new cases await their own reads
location: `apps/desktop/src/daemon/commit-files.ts`, `apps/desktop/test/commit-files.test.ts`, `apps/desktop/test/daemon-record-reads.test.ts`, `apps/desktop/test/daemon-repositories-records-place.test.ts`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md`, `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md`
```

## Confirmations

What matched: whether the change does what the issue asks. Phase 1 lowers what a chain costs and closes nothing: `changelog.md` reads "Part of #2073", and phases 2 to 4 hold the rest of the *Done when* item. Read for a chain with and without a fix pass in `apps/desktop/measurements/daemon-git.md`. The round did not count the processes again.

What matched: whether what worked before still works, but for findings 3 and 4. The cases it was answered in, run or read:

- A name taken for a whole id. A branch named by 40 digits loses to the commit of that id, and one named by an id nothing holds is refused in git's words. An annotated tag's id and a tree's id each name one content. `merged-rounds.ts#recordAt` reads by a tree's id.
- Grafts change a commit's parents and nothing it holds. `git replace` after the first read leaves the old answer, as the module's header says.
- Borrowed objects. Where the lender's folder is gone, a kept text is still given and any other read fails in git's words. The kept text is the commit's, since an id names one content in every repository.
- A folder made again at its path. The key holds the device, the inode and the birth time of `.git`, and for a worktree's file its modification time. A mistaken match could only answer for a commit the new repository lacks, and never with another commit's text.
- A git that prints a part and is killed keeps nothing, and the next read gives the whole text.
- Clones made with `--filter=blob:none` and `--filter=tree:0` give the same answers and fetch as many packs as the base's commands.

What matched: whether each reader's answer is right where it joins another's git. Every reader calls `worktree-git.ts#git` with the limit of the process and the environment `bounded-git.ts#environmentOf` gives for the folder, and the key holds the folder, so two that share a git differ in neither. A failure comes in git's words for the `ls-tree` or the `cat-file` that ran, not for the reader's own command. A reader that comes while the daemon's close is ending a git is told that git's end, where at the base it had 2 s of its own.

What matched: whether the tests protect the change, but for findings 1 to 3. The build's mutation runs break each unit of `commit-files.ts` and the seam of each of the four readers in `commit-reads.ts`, and no other seam is touched. For the re-pointed assertions the round broke three more guards at once, and each case failed on its own fact: "reads what runs again in the worktree's turn", "is not committed by the chain until that act ends" and "sends the inspection at the next read where the worktree's folder went or came back".

What matched: whether the bound of 8 MB is true of what V8 holds. Texts of ASCII counted as 8.4 MB took 8.1 MB, and of 2 MB each 8.0 MB as counted. Texts with accents took half of what is counted. The paths a caller holds keep no list alive that has left. What gits under way have printed is not in the 8 MB, and neither the rule nor the module says it is.

One subject: `apps/desktop/src/daemon/commit-reads.ts` holds the reads of commits and paths a chain makes in a worktree, and grew by one line, the import of the module that took the new subject.

The two lines `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, both `paired`:

- `apps/desktop/test/daemon-ledger-export.test.ts:257` and `:264` stand. The first holds the close during the read of a head and that no records are read after it, and the second the close during the read of the records and that no further work item is read. Each stands on another check of the close.
- `apps/desktop/test/daemon-repositories-records-place.test.ts:262` and `:303` stand. The first gives git's words where git fails at a head the daemon knows, and the second the sentence for a branch whose head it does not know.

Cases that drive another program:

- `apps/desktop/test/commit-files.test.ts` "is no answer where it hung to its limit": the close, at line 228, stands on the second git hanging, shown reached by nothing: finding 2
- `apps/desktop/test/commit-files.test.ts` "is told of a folder that does not answer": the close stands on the read of the folder being under way, shown reached by the `until` over `namesUnderWay`
- `apps/desktop/test/commit-files.test.ts` "wait for no git that another reader started a while before": the later read stands on the first git hanging, shown reached by the `until` over `hung`
- `apps/desktop/test/daemon-commit-files.test.ts` "lists the records of each commit once": the read of the noted calls stands on every git of the chain having ended, shown reached by the chain's rest at line 35 and the daemon's close at line 37
- `apps/desktop/test/chain-route-left.test.ts` "is not committed by the chain until that act ends": the push stands on the chain waiting at its read, shown reached by the `until` at line 196
- `apps/desktop/test/daemon-ledger-export.test.ts` "answers two exports asked at once", the cases of `closedDuring` and "sends no answer once the daemon closed": the second entry and each close stand on the export's git being held, shown reached by the `until` at lines 214, 240 and 281
- `apps/desktop/test/daemon-line-comments.test.ts` "commits a send that waits in the worktree's turn" and "reads what runs again in the worktree's turn": the start of the chain stands on the send waiting at its read of the head, shown reached by the `until` at lines 400 and 430
- `apps/desktop/test/daemon-reads-record-file.test.ts` "reads no record's text for a `readRecordFile`": the close stands on the read of the head being held, shown reached by the `until` at line 63
- `apps/desktop/test/daemon-reads-records.test.ts` "sends the inspection at the next read": the folder's removal stands on the list being held in that folder, shown reached by the `until` at line 396
- `apps/desktop/test/daemon-record-reads.test.ts` "says Framed at the framer's place" and "keeps what the worktree says of the frame": the calls and the log stand on the daemon's read having ended, shown reached by the answer to `readLists` each awaits
- `apps/desktop/test/daemon-repositories-records-place.test.ts` "names, in a plan that moves the check, a work item whose records git could not read": the broken link stands on the daemon knowing the head, shown reached by the `until` at line 268
- `apps/desktop/test/daemon-wait-stop.test.ts` "is judged behind the hold's turn": the word set in the worktree stands on the read after the word's commit being held, shown reached by the `until` at line 106
- `apps/desktop/test/daemon-wait-word.test.ts` "starts the chain at the next daemon's start": the close stands on the same read being held, shown reached by the `until` at line 241
- `apps/desktop/test/decisions-and-questions.test.ts` "opens on the summary with the lists that changed since the look": the summary without the inspection stands on the daemon's read being held, shown reached by the `until` at line 201
- none in `apps/desktop/test/inspection-state.test.ts`: one comment changed

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every other test file passes. Finding 1 shows that a file outside the build's run failed, and the files the round ran are a sample | `apps/desktop/test` | the broad run of the orchestrator, already an open row of `gaps.md` |
| The figures of `apps/desktop/measurements/daemon-git.md`, 477 against 322 processes, whose probe is not committed | `apps/desktop/measurements/daemon-git.md` | the orchestrator, by phase 4's run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs --project daemon test/watch-merge-persons.test.ts -t "says that git failed where it fails at the inspection"` | `at the base:` passed, `at the target:` failed at line 289, the line held no word of the failed read. With finding 1's change the file's 13 cases passed, and without the `fileReadAt` of `inspectionRead` the changed case failed |
| 35 files the build did not run, of the layers `logic`, `process` and `daemon`: the chain's gate, pull request, route and standing, the archive, the acts by hand, the watch of a merge | 523 cases passed |
| 26 files more, of the layers `process`, `daemon` and `pty`: the making of a work item, the releases, the archive's store, the records' place, submodules, the inspection | 468 cases passed |
| `node scripts/test-in-electron.mjs --project app test/daemon-stop-hangs.test.ts`, which the build's command left out, since it named no `app` project | 7 cases passed |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs --project process --project daemon <the eleven changed files>` | 138 cases passed |
| `PATH=<bin>:$PATH SLOW_LIST=2.4 node scripts/test-in-electron.mjs --project process --project daemon <the eleven changed files>` | 137 passed, and `commit-files.test.ts` "is no answer where it hung to its limit … ls-tree" failed: finding 2 |
| `PATH=<bin>:$PATH SLOW_TEXT=2.4 node scripts/test-in-electron.mjs --project process test/commit-files.test.ts -t "where it hung to its limit"` | the `cat-file` case failed the same way |
| The case S1 of `daemon-commit-files.test.ts` with each list slowed by 2.4 s, and with `JOIN_MS` at 200 and each list slowed by 0.3, 0.6 and 0.7 s | passed each time: the chain's readers of one commit start together, so none comes after the join's bound. With each list slowed by 5 s the case fails at the 30 s wait for the chain, and not at its count |
| A file's id named as a commit, before and after the file's text is kept | before: both readers throw `fatal: not a tree object`. After: `fileReadAt` gives `null` and `filesAt` gives `[]`, and for a text in the form of a list `fileReadAt` gives the text it names |
| A tree of another work item is lost: its loose object removed, then `fileAt` and `fileReadAt` of the plan of the first | `null` and `error: Could not read 62ba73d…`, where `git show` prints the plan |
| Names: a branch named by a commit's 40 digits, a branch named by 40 digits nothing holds, a tag's id, a tree's id, `git replace` after a read | the commit's own text, git's refusal, the text, the text, the text from before the replacement |
| A clone with `--shared` whose lender is moved away | a kept text is given, any other read fails in git's words |
| Clones with `--filter=blob:none` and `--filter=tree:0`, each against the base's commands | `at the base:` 2 and 3 packs, `at the target:` 2 and 3 packs, the same answers |
| A `cat-file` killed after it printed a part | the read throws, and the next gives the whole text |
| A reader that comes 50 ms after `endReads`, while the first reader's git ignores SIGTERM | both are told "git ls-tree was ended as Owlery's daemon closed" |
| Memory after a collection, with `KeptTexts` filled twice over | counted 8.39 MB: 8.08 MB for ASCII texts of 2 KB, 4.24 MB for accents, 5.07 MB for empty texts. 12 lists of 857 KB with one path of each held took 8.14 MB |
| A commit with 400 work items' records: its list, and 200 kept reads | 0.2 s once for 498 KB, then 0.07 ms a read |
| Three guards broken together: the second look at what runs in `commitBatch`, the turn of `commitLeftRoute`, and `placeStood` in `readBranch` | the three re-pointed cases named under *Confirmations* failed, each on its own fact |
| The calls of `daemon-merge-pass-left.test.ts` "leaves no copy of a work item deleted", whose stand-in holds any `cat-file blob <id>` | the one such call is the copy's own read, so the new reads do not trip it |
