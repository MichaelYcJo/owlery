# Review round 81: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 8d8afb3a2fead888ce6232da15e18d45231f6f34 against 2ce41b963bf22c542c95710dcc24348bd8138af5
```

This is a finding round over phase 9, the last part of #2163. Rounds 58 to 80 stand on other branches of the work item. Every home named in the probes is made up. Each probe ran in a clone at the target, and the fixes of findings 1, 2 and 4 were tried in a second clone.

## Findings

### 1. A record the crafter merged and then edited or resolved stays changed on the disk, and the stage fails over a change nobody made

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/session-commits.ts:254`, `apps/desktop/src/daemon/session-commits.ts:247`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe3.test.ts`, the cases "a chain whose crafter resolves a conflict in a record with a published folder" and "a merged record edited"
```

Why it matters: S45 promises that the file on the disk holds H5's spelling after the stage and that `git status` lists no change. `diskAsCommitted` compares the disk with the head by the lines of `from`, the head the session started on (`:247`). The filter compares with the lines of git's index at the `git add` (`record-filter-main.ts#indexed`). The two differ in a merge:

- **A conflict.** The index holds no entry of stage 0 for the file, so the filter respells each line, also one that `from` holds. The disk's text is then read as a change no commit holds, and it stays.
- **A record that the merge brought in with a folder in it, and that the session edits.** The index holds the line and `from` does not, so the disk's text does not compare equal either.

In the first case the probe's fix pass ended as: "The fix pass of round 1 failed: the worktree holds a change no commit holds outside the work item's directory, at agentory/threads/1700000000-other/notes.md." The same crafter with no filter ended with the chain at rest. So a pass that worked at the base now fails, over a file that the person did not touch and that the agent committed. This is likely in a repository whose records an earlier Owlery committed, where old lines hold the home, and the chain hands a crafter each conflict with the base. The person has to find out that the file must be checked out.

The disk differs from the head by the rule alone where the two are equal once both are respelled. That holds for any index, and needs no text of `from`. With the lines below, both probes ended with the worktree clean and the chain at rest, and the nine cases of `test/session-folders.test.ts` passed. The fix owes a case for the conflict and one for the record that a merge brought in. The declaration of `stood` at `:247` is then read by `change` alone.

```ts
    const [stood, head] = [await textIn(worktree, was), await textIn(worktree, now)];
    if (head === null) continue;
    // ...
    // The filter went by what the index held, which a merge can part from `from`, so the two are compared with every line by the rule.
    const asHead = (bytes: Buffer): string | null => {
      const stands = text(bytes);
      if (stands === null || ends(stands) === ends(head) || ends(respell(stands)) !== ends(respell(head))) return null;
      const lines = stands.split("\n");
      return ends(head).split("\n").map((line, at) => (lines[at]?.endsWith("\r") ? `${line}\r` : line)).join("\n");
    };
```

```aicd
verdict: fixed bbe7c0446
answer: The stage's end now compares two texts alone, the disk's and the head's, line by line: a line of the disk is the head's, or becomes the head's by the rule, and where every line is so the disk takes the head's text with its own line ends. Any other line is a change no commit holds, and the file stays. In own words and not the proposed ones, for one state: with both sides respelled, a person who took a folder out of a line that the head still holds with it, while another line of the file still names one, would compare equal and lose that edit; here it stays. What the replaced comparison handled: a line published before with a folder in it stays as the head holds it (kept, the cases of S45); the line ends git turns (kept, the case "leave on the disk what no commit holds"); a text no commit holds stays (kept, the same case); the read again at the write (kept). The lines of the head the session started on are read no more, since the filter goes by git's index at each `git add`, which a merge fills or empties. The new case "leave the disk as the commit holds it after a merge" holds the conflict, the record the merge brought in and the session edited, and three edits of a person; it is red on the code of f0e94d75a. Breaks: of the four of `asHeadHolds` two survived, the comparison of the lines and of their count, and `7cb26292e` added a person's edit beside the session's lines and a cut last line end, over which both are red. Cases that drive another program: none in `apps/desktop/test/session-folders.test.ts`: git commands and the read at a stage's end, each waited for to its exit
location: `apps/desktop/src/daemon/session-commits.ts`, `apps/desktop/test/session-folders.test.ts`
```

### 2. A commit that passed the filter and that the person pushed while the agent worked is never named, and the chain does not stop

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/session-commits.ts:196`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe2.test.ts -t "a push during"`
```

Why it matters: S44 says that the chain stops when the stage ends and names each such commit, and `docs/architecture.md` says the same. `foldersCommitted` leaves out every commit that a branch of a remote holds (`--not --remotes`), to skip what came with a merge. The work item's own branch on the remote is one of them. The push of the Changes tab is not held while a stage runs (`hand-git-act.ts#actTurn`, which reads nothing of what runs for a push).

The probe's crafter committed the home past the filter and the window sent `pushWorkItem` before the session ended. The answer was `pushed`. The chain then went on to its rest, with no stop, no sentence and nothing kept. So the account's name is public, and no one is told at any time, though that is when a person could still take the branch off GitHub. The state is narrow: the filter was passed by, and the person pushed in the same stage. But nothing else says it, and the reason that phase 9 gives, that such a commit "is none of the session's", does not hold here.

With the lines below the same probe stopped and named the commit, and the case over what the base and a remote's branch hold still passed. The sentence "Once it is pushed" then reaches a commit that is out already. A word for that state is the builder's.

```ts
  // The work item's own branch on a remote holds what the person pushed while the session worked, which is the session's all the same.
  const branch = (await git(worktree, ["branch", "--show-current"])).trim();
  const listed = await git(worktree, ["rev-list", "--reverse", "--full-history", `${from}..${to}`, "--not", ...(branch === "" ? [] : [`--exclude=*/${branch}`]), "--remotes", "--ignore-missing", ...(base === null ? [] : [`refs/heads/${base}`]), "--", records], BRANCH_OUTPUT_BYTES);
```

`endsCommits` holds the branch's name as `of.branch`, so handing it over is better than asking git. A branch that the push names otherwise, by its upstream, is still missed.

```aicd
verdict: fixed bbe7c0446
answer: The commits the branch itself went through, each the first parent of the next, are read whatever remote holds them, but for those of the base here and as each remote holds it. Every other commit is read where no remote holds it, as before. The stop says of a commit that a remote holds that it is on the remote already. In own words and not the proposed ones: leaving the branch's own name out of `--remotes` misses a push under another name and reads a glob character in a name as a pattern. What the replaced query handled: a commit of the base that came by a merge (kept, "name none over a file outside the records root"), one of another remote branch that came by a merge (kept, the same case), one of a branch the session made and merged (kept, the new case "name one of a branch that the session made and merged"), and the base's commits after a fast-forward (kept, the same case). Two cases stay out or come in, and `gaps.md` says both: a merged branch of the session's own that was pushed before the stage's end is not named, and a commit of another branch than the base to which the session moved its branch is. The new case "name one that the person pushed meanwhile" is red on the code of f0e94d75a, under the branch's name and under another. Breaks: three of the query and two of the sentence, all red. `trail/phases/phase-9.md:30` says that the stop has named the commit by then, and `trail/phases/phase-9.md:31` that a commit a remote's branch holds is not read; at HEAD the first holds only once the chain stopped, and the second only for a commit that a merge brought. Cases that drive another program: none in `apps/desktop/test/session-folders.test.ts`: git commands and the read at a stage's end, each waited for to its exit
location: `apps/desktop/src/daemon/session-commits.ts`, `apps/desktop/src/daemon/session-commits-kept.ts`, `apps/desktop/test/session-folders.test.ts`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. A press or a merge that reads a cut stage's commits writes the worktree and its index beside an act of the person's that has the turn

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-stage-files.ts:278`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe2.test.ts -t "outside the turn"`
```

Why it matters: where a daemon ended during a crafter's stage, `beforeTaking` calls `whyCommitsHold`, which calls `endsCommits`. That writes records on the disk and the worktree's index (`diskAsCommitted`). Everything else that `beforeTaking` writes runs in the worktree's turn (`:288`), and the comment of `endsCommits` says "in the worktree's turn". This call is made before any turn is taken. None of the callers holds it: `openAtRequest` has let it go, and the merge, the marks and the rewrite of a body never take it.

The probe held the turn with another act and asked for the merge. The record on the disk was written meanwhile, and `beforeMerge` gave null, where it says "something is under way in the worktree, such as a commit" for everything else. A person who stages or commits in the Changes tab at that moment can meet git's "index.lock" error. A change staged between `stagedChanges` and `writesIndex` is taken out of the index again, though it stays on the disk.

```ts
    // Its read of the commits writes records and the index, so it takes the worktree's turn as what follows does.
    const read = async (): Promise<{ says: string | null }> => ({ says: await whyCommitsHold(this.options.runDir, { ...item, branch: chainBranch(item) }, false) });
    const { word: turns } = this.uses;
    const folders = this.uses.sessions.runs(item) || !holdsHead(this.options.runDir, item.id) ? { says: null } : await (act.queues ? turns.inWorktree(item.worktree, read, true) : turns.inFreeWorktree(item.worktree, read, true));
    if (folders === null) return `Owlery does not ${act.does}, since it first reads what a stage's session committed, and could not now: something is under way in the worktree, such as a commit.`;
    if (folders.says !== null) return `Owlery does not ${act.does}. ${folders.says}`;
```

This one was not run.

```aicd
verdict: deferred #2298
answer: the chain that round 53 ended stops the fixes of a `should` in this work item. The issue holds both states in which the stage's end writes the index, and `gaps.md` names them
```

### 4. In a sparse checkout, the end of a stage lists as deleted each record that a merge changed outside the checkout's folders

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/session-commits.ts:260`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe3.test.ts -t sparse`
```

Why it matters: `diskAsCommitted` writes the index entry of every record below `agentory/` that the session's commits changed, those that came with a merge among them. `git update-index --index-info` drops git's mark for a file that a sparse checkout leaves out. In the probe git listed nothing before the stage's end, and ` D agentory/threads/b/x.md` after it. The chain reads that as a change no commit holds and stops, and a person who commits all would delete another work item's records. It needs a sparse checkout that leaves out part of `agentory/`, which is rare.

An entry needs the write only where its file stands on the disk. With the condition below the probe listed nothing.

```ts
  await writesIndex(worktree, changes.flatMap(({ path, now }) => (now !== null && isFileEntry(now) && !staged.has(path) && lstatSync(join(worktree, path), { throwIfNoEntry: false }) !== undefined ? [{ path, entry: now }] : [])));
```

```aicd
verdict: deferred #2298
answer: as finding 3
```

### 5. No case holds that the daemon gives its crafters the filter

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/main.ts:113`
evidence: executed `git grep -n "recordFilter\|record-filter" -- apps/desktop/test apps/desktop/scripts scripts`; `node scripts/test-in-electron.mjs test/daemon-files.test.ts test/record-filter.test.ts` with `recordFilter` taken out of `main.ts`
```

Why it matters: `main.ts` is the one place that hands the program to the adapter, and an adapter given none starts a crafter without a filter and says nothing. With that argument taken out, 47 of 47 cases of the nearest files passed. The search finds no case that reads it: `claude-role-launch.test.ts` and `role-session-records.test.ts` each make an adapter of their own. `daemon-files.test.ts` and `run-app.test.ts` hold that the file is built and copied. So a later change of that line takes S43 out of the app with every check green, and the person meets a stop at each commit in its place. The missing case belongs beside the cases that start the daemon's own program, or in `apps/desktop/test/claude-role-launch.test.ts` over a function that gives the options.

```ts
// A function `main.ts` calls and a case reads, in `src/daemon/session-commits.ts`:
/** The filter's program beside the daemon's own script, or none where the daemon has no folder of its own. */
export const filterBeside = (beside: string | undefined): { recordFilter?: FilterProgram } => (beside === undefined ? {} : { recordFilter: { node: process.execPath, script: join(beside, "record-filter.js") } });
// NAME NOT IN TREE: `filterBeside`. The case also has to hold that `main.ts` passes it, by a start of the built daemon or by a read of the built script.
```

```aicd
verdict: deferred #2006
answer: it is a case that is missing and no defect: the daemon gives the filter today, and the run with Claude Code shows it. A line there asks for the case
```

### 6. Three sentences on what the stop reaches say more than the tree holds

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:190`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md:192`, `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/changelog.md:84`
evidence: executed `git grep -n -F "sentence of the stop has named"`, `git grep -n -F "puts a folder into such a file"`, `git grep -n "goes out also while" -- docs agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs`, and the cases "lfs-like" and "a push during the session" of `test/test_tmp_probe2.test.ts`
```

Why it matters: the orchestrator sorts the limits by these rows, and a person decides by the changelog whether to press Push.

- `gaps.md:190` says that the chain "then stops at each commit that puts a folder into such a file", and gives "a large file kept elsewhere" as its example. With such a filter the commit holds a pointer, so the stop finds nothing. The record with the home in it goes to the store of large files at the push. The probe's stop gave null. The row of phase 8 on such a store says it for the look over the directory.
- `gaps.md:192` says that the stop "has named the commit by then". A push made while the agent works goes before any stop, by finding 2.
- `changelog.md:84` names the push during the stop alone.

`trail/phases/phase-9.md:30` says what `gaps.md:192` does, and no later step acts on it. The searches print no other statement in these words. The sentence of both editions of `docs/architecture.md` on a push the person asks for is true in each state.

```text
gaps.md:190, in place of "The chain then stops at each commit that puts a folder into such a file.":
The chain then stops at each commit that puts a folder into such a file. Where that filter keeps the file elsewhere, as one for large files does, the commit holds a pointer alone: the chain does not stop, and the file goes to that store with the folder in it at the push.

gaps.md:190, its last words, in place of "such as a large file kept elsewhere":
such as keeping a large file out of the history

gaps.md:192, in place of "The sentence of the stop has named the commit by then.":
Once the chain stopped, its sentence has named the commit. A push while the agent still works goes out before anyone has read the agent's commits.

changelog.md:84:
- A push you ask for in the window goes out also while the chain is stopped so, and while the agent still works, before Owlery has read its commits. So does a file that the repository keeps in a store for large files: its commit holds only a pointer, over which the chain does not stop.
```

```aicd
verdict: deferred #2299
answer: the issue holds the state the sentences leave out, a record in a store for large files. The fix of finding 2 changes what the three sentences tell, so its pass writes them anew, this state among them
```

## Confirmations

What matched, whether the change does what the issue asks: yes, in the cases the words cover. No commit of the records that Owlery makes holds one of the folders, and a crafter's own commit holds none by `git add`, `git add -A`, `git add -p`, `git commit -a`, a path, `--amend`, a `git add` from a folder below the top, another index by `GIT_INDEX_FILE`, and a `pre-commit` hook that writes a record and adds it. The crafter's reading of S44's "before any push" as Owlery's own push meets the issue, whose *Done when* names the commits that Owlery makes. A push that the person presses after the stop is their own act. What is wrong is the time before the stop, in finding 2.

What matched, the bytes of a record: a record with CRLF and no newline at its end, and one with a byte order mark, changed by the rule alone. One with a byte that is no UTF-8, and a link, kept each byte. So did `/Users/<name>2`, `/Users/<name>-b` and a home inside a longer path. A record of 16 MB took 0.3 s with the rest of its `git add`.

What matched, git beside the filter: after a partly staged commit the staged hunk alone was in it. `git stash` and its return, a rebase, a cherry-pick and a rebase over a record whose disk still held the home all went, and git listed no change. A hook that fails on `git diff`, `git diff-files` or `git status` let the commit through. The attributes `text=auto eol=crlf`, `binary` and `ident` changed nothing of the rule. With `working-tree-encoding=UTF-16LE` the commit held the home, and the stop reads that commit.

What matched, a filter that fails: where the program ends after its greeting, in the middle of a file, or its whole folder is gone, `git add` and `git commit` went with the record as it stood, which the stop then names.

What matched, whether what worked still works: yes but for findings 1 and 4. "Continue" went on from the stop with no change of git's history, and the sentence says so.

What matched, whether the tests protect the change: the phase's claims name a break for the filter, the settings, the look, the disk, the stop, the start, the act outside the chain and the two texts on GitHub. Finding 5 is the wiring that none names, and findings 1, 2 and 4 are states that no case reaches.

What matched, phase 12 beside this one: `origin/fix/2086-a-session-replaces-no-file-git-names` at 618aa4e28 was merged in a clone. Three files conflict. In `apps/desktop/src/daemon/adapters/claude.ts` the two lines of the environment join as `...signingOff(filter?.settings), ...(role && grantOf(role).commands === "worktree" ? NOT_REPLACED : AS_MADE), ...NO_GIT_STATUS`, with both imports and both halves of the comment of `claudeEnv`. `gaps.md` and `routing.md` conflict as records. With the two joined, the four settings stand under one `GIT_CONFIG_COUNT` beside `GIT_NO_REPLACE_OBJECTS`. Under a sandbox of the launch's own lists a commit held the rule's spelling, ran the repository's hook and was not signed. A write into each file of the filter's folder, a new file there and a move of the folder were each refused.

What matched, both editions of `docs/architecture.md`: they say one thing, and each new sentence holds but in the state of finding 2, where the code is to follow them.

The line of `case-candidates.mjs --new origin/release/next` on `apps/desktop/test/daemon-files-starts.test.ts:128`, `gated`: the case stands. It reads an attribute that macOS alone has, and the change adds one file to what it lays out.

The line on `apps/desktop/test/role-session-records.test.ts:37`, `gated`: the case stands. It starts the person's own Claude Code, so `pnpm run role:records` runs it, and row 16 of `gaps.md` holds that run.

Cases that drive another program:

- `apps/desktop/test/session-folders.test.ts` "leaves the record on the disk as its commit holds it": the reads at lines 84 to 87 stand on the chain at rest, shown reached by `ended` at line 83
- `apps/desktop/test/session-folders.test.ts` "stops the chain before its next stage with the commit": the reads at lines 95 and 97 stand on the chain stopped, shown reached by `ended` at line 94; the read at line 101 stands on the chain at rest after one more stage, shown reached by the count of stages at line 99 and `ended` at line 100
- `apps/desktop/test/session-folders.test.ts` "stops over such a commit also where the usage limit": the read at line 110 stands on the chain stopped, shown reached by `ended` at line 109
- `apps/desktop/test/session-folders.test.ts` "is read at the next daemon's start of the chain": the read at line 120 stands on the first daemon closed, shown reached by its `close()` awaited at line 119; the read at line 126 stands on the next daemon's sentence, shown reached by the wait before it; the read at line 128 stands on the chain at rest, shown reached by `ended` in it
- `apps/desktop/test/chain-machine-paths.test.ts` "name no folder of the machine once the stage": the reads after the chain's end stand on the chain that runs no more, shown reached by `ended`
- `apps/desktop/test/role-session-records.test.ts` "holds the home as `~`": the reads at its end stand on the session that works no more, shown reached by the wait for its `headless` message, whose 90 s is the longest the session may take
- none in `apps/desktop/test/record-filter.test.ts`, `apps/desktop/test/record-filter-program.ts`: git commands that end before the case reads on; `apps/desktop/test/claude-role-launch.test.ts`: a stand-in for the CLI whose end the case awaits; `apps/desktop/test/daemon-files.test.ts`, `apps/desktop/test/daemon-files-starts.test.ts`, `apps/desktop/test/run-app.test.ts`: one file more in a list; `apps/desktop/test/release-close-github.test.ts`, `apps/desktop/test/daemon-release-number.test.ts`: a stand-in for `gh` whose answer the call awaits

One subject: `apps/desktop/src/daemon/adapters/claude.ts` holds the adapter of Claude Code, and the change adds one setting and one folder to a launch.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the change adds one reason why a start waits for the person.

## Nits

| What differs | Location |
|---|---|
| S44's "before any push" does not say whose push. The build reads it as Owlery's, which the issue allows. Better: "before any push of Owlery's" | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md:97` |
| S45 writes the disk "When the stage's record is committed". The build writes it once the session ended, before that commit | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/frame/design.md:98` |
| The body speaks of phases 8 and 11 and says "Part of #2163", while this branch holds the issue's last part | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/pr.md:2` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at this tree, row 15 of `gaps.md` | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` | the orchestrator |
| The filter inside Claude Code's own sandbox, row 16 of `gaps.md`, which 35eb45e54 closed after this target. This round started no Claude session | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` | the orchestrator |

## Probes

Each ran in `apps/desktop` of a clone at the target unless the row says otherwise.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, the harness of `record-filter.test.ts` over records of each kind, the acts of git, a hook, five attributes and four failures of the program | the answers under `## Confirmations` |
| `node scripts/test-in-electron.mjs test/test_tmp_probe2.test.ts`, "a push during the session" | `pushed`, then the chain `rested`, no stop, nothing kept |
| the same file, "the kept stop after the commit was rewritten" | the merge still waits with the sentence of the commit that no longer stands, until "Continue" |
| the same file, "outside the turn" | the disk was written while another act held the worktree's turn |
| the same file, "lfs-like": a filter that stores a pointer | no stop |
| `node scripts/test-in-electron.mjs test/test_tmp_probe3.test.ts`, a conflict in another work item's record, whose published line holds the home | with the filter the fix pass failed and git listed ` M`; with no filter the chain rested |
| the same file, "a merged record edited" | ` M agentory/theirs.md` after the stage's end |
| the same file, "sparse" | nothing listed before, ` D agentory/threads/b/x.md` after |
| `node scripts/test-in-electron.mjs test/test_tmp_probe3.test.ts test/session-folders.test.ts` in a second clone with the fixes of findings 1, 2 and 4 | each probe clean and the chain at rest; the 9 cases passed; "a push during the session" then stopped with the commit named |
| `node scripts/test-in-electron.mjs test/daemon-files.test.ts test/record-filter.test.ts` with `recordFilter` taken out of `src/daemon/main.ts` | 47 passed, none failed |
| `node scripts/test-in-electron.mjs test/test_tmp_both.test.ts test/claude-role-launch.test.ts` in a clone with phase 12 merged | 34 passed; the writes into the filter's folder each refused |
| `node scripts/test-in-electron.mjs test/crafter-sandbox.test.ts test/record-filter.test.ts` in the same clone | 38 passed |
