# Review round 1: 1798200998-what-a-cut-stage-left-is-told

```aicd
target: 00242235 against origin/release/next
```

## Findings

### 1. A pull request whose inspection is cleared cannot be merged from Owlery while the daemon keeps a cut stage's commit, and nothing Owlery offers ends that

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-stage-files.ts:163`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`
```

Why it matters: the daemon can end while it commits a stage's record, and then both the kept commit and the kept read stand. If the next start of the chain is refused, for example because the worktree stands on no branch, the person finishes in a pane, inspects and pushes. Every press of "Merge" and every read of the watch then answers "... and could not now: the work item's chain has the commit of a stage to finish first."

Only a run of the chain ends that state, since `cut-commit.ts#finishCut` is what finishes or removes the kept commit. At a cleared head no control starts such a run. The probe set up a kept commit and a kept read at a cleared head with an open pull request. It pressed "Merge" three times and got that sentence each time. The request behind "New inspection" answered "The work item's inspection is cleared at its branch's head, so there is nothing to inspect again.", and the one behind "Retry pull request" answered that there is no pull request stage to run again. What is left is a commit that lapses the inspection, line comments, or a merge on GitHub, and the sentence names none of them. A merge on GitHub leaves the files untold.

This is the case the issue names, a person who takes the work over in a pane. Before this work the merge went on. The frame's T9 lists another branch, a merge under way, a busy worktree and a pane's stage, and not a kept commit; `trail/phases/phase-1.md` added it.

The kept read is enough to tell from, and the act commits the record of decisions alone, so the kept commit need not hold it back. With the clause taken out, the same probe's first press recorded the decision and answered with the sentence of what it recorded, and removed the kept read. A chain that later finishes the kept commit may add its own decision about the same files in other words, which is true and costs one more line.

```ts
      // A stage's commit the daemon keeps holds no merge back: a run of the chain alone finishes it, and a work item whose inspection is cleared offers none.
      const why = this.uses.workItems.whyNoRun(item.id) ?? (this.uses.workItems.works(item.id) ? "a session of the work item works" : this.uses.workItems.paneStageOf(item) !== null ? "a pane of the work item runs a stage" : null);
```

The import of `readKept` goes, and so does "a stage's commit the daemon keeps" in the comment of `beforeMerge`. The row "a stage's commit is kept for the chain to finish" of T9 in `apps/desktop/test/cut-stage-files.test.ts` becomes this case:

```ts
  it("tells it before a merge also while the daemon keeps a stage's commit, which only a run of the chain finishes", async () => {
    const on = await cut();
    write(on.runDir, "stage-commits/1.json", "{");
    expect([await on.merge(), on.decided(), on.commits(), on.kept()]).toEqual([RECORDED, [MCP], [COMMIT], "none"]);
  });
```

```aicd
verdict: fixed 601c697a4066c8997cb620a05292ae9c0fa34eb8
answer: the round's fix: the clause that held a merge back while the daemon keeps a stage's commit is gone, with its import, and the round's case stands in place of the T9 row that held the opposite; the case is red with a clause put back. The clause handled one thing, a merge asked while a kept commit stands, and that is what the finding drops; each other state that holds a merge keeps its row of the T9 cases. A chain that finishes the kept commit later can name the same files a second time, and both decisions are true: run once from a case that is not committed, the record held "The fix pass of round 1 ended with `.vscode/tasks.json` made since Owlery read the worktree before it" and "What differs since Owlery read the worktree before a stage that the daemon's end cut: `.vscode/tasks.json` made", the chain finished the kept commit and went on to rest. Where the chain runs before the merge, the finished commit lets go of the kept read and the files are named once. The sentence of `trail/phases/phase-1.md` "A merge tells nothing while the daemon keeps a stage's commit" was true of its commit and is false of HEAD, which tells there; so is that record's paragraph on what the merge of #470 has to weigh, since HEAD asks #470's read before it writes. No mutant of the fix survived.
location: `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/test/cut-stage-files.test.ts`
```

### 2. The field `runFilesChanged` of a stored chain stays in `repositories.json`, and the chain is written back as the earlier build held it

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/repositories.ts:300`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_store.test.ts`
```

Why it matters: release 0.20.0 wrote this field on a stage. `apps/desktop/src/daemon/unknown-fields.ts` says that a field an earlier build wrote and this one no longer uses is declared `"gone"` and is not written back, and `CHAIN_FIELDS` declares `reviewedAt` so. `runFilesChanged` is not declared, so the store reads it as a later build's field. T14 says the field is dropped. That holds for the chain in memory, and the case in `apps/desktop/test/chain-store.test.ts` asks only that.

The probe stored a stopped chain with the field and had the store write its file. The file still held `runFilesChanged`, and it also held `headlessId` 4 where the store's own chain holds null, because such a chain is written back whole. A chain stored `running` lost the field, since its state changes at the read. No person sees this today: the next read drops the field again. It is `should` for the store's own rule and for the frame's promise.

```ts
const CHAIN_FIELDS: Known<Chain> & { reviewedAt: Gone; stages: { runFilesChanged: Gone } } = {
```

In `stages`, `runFilesChanged: "gone"` follows `runFiles: true`. The case that holds it stands beside the one of `reviewedAt`: a stopped chain with the field, one write of the store, and a file without the field.

```aicd
verdict: fixed 93bcfbb42f9dea4408808edddf94386f05679612
answer: the round's fix: `runFilesChanged` is declared gone beside `reviewedAt`. The case beside the one of `reviewedAt` stores a stopped chain with the field, once with a field of a later build and once alone (the second in c50c4351b), and the file written next holds the field in neither and keeps the later build's. It is red with the field declared as known.
location: `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/test/repositories-file.test.ts`
```

## Confirmations

What matched: every step of the chain waits until what a cut stage left is told. `daemon-chain-run.ts:424` calls the act before the step is read, whichever step it is, and a refusal to write stops the chain with its reason and keeps the read for the next start (`cut-stage-files.ts:140-146`).

What matched: neither merge of Owlery's goes out with something untold. The watch asks at `daemon-pull-request.ts:748` and the press at `daemon-merge-pull-request.ts:236`, each before `askMerge`. A chain that began meanwhile gives "nothing" there, and `askMerge` or `runnable` then refuses.

What matched: each other state that holds a merge or a chain has a sentence and an act of the person that ends it. A record that cannot be written gives the reason and is tried again. A kept read that does not read is told once as not read and is let go. A worktree with no directory of records gets one from a start of the chain, and the press says that the directory is missing. A deleted worktree is refused by the sentence that stood before this work, and the merge is then the person's on GitHub.

What matched: it is told once. Two restarts read the same kept read and find the same words in the record. A restart between the write and the commit commits what stands, and one between the commit and the removal of the read commits nothing (`cut-stage-files.ts:193-206`). A stage finished from its kept commit removes the read (`cut-commit.ts:160`). A frame, a build and a fix pass are named from the newest cut stage, and any other is "a stage that the daemon's end cut".

What matched: a change the person made between the daemon's end and its next start is told truly. The sentence says what differs since Owlery read the worktree before the stage, and its grounds say that the reads do not name a writer.

What matched: the act's commit cannot leave a pull request that needs another round. The commit moves the head, which lapses the inspection, and a new inspection is offered once the daemon has read the branch again, which it does every 3 seconds while a window is open. The subject is one of Owlery's record commits, so no round is owed for it.

What matched: the words "A file that runs changed" and their field are gone from the window, from the protocol and from both editions of `docs/architecture.md`, whose texts say one thing and stand as `## Rule changes` designed them. An older window finds the field absent, and a newer window shows no such words for an older daemon. What the store keeps of the field is finding 2.

What matched: the second case of `role:run:run-files`, as code, fails where the change is out, because round 1 is then listed with no commit of the subject it looks for. It can end by itself: each wait has a bound, and it closes both daemons in its cleanups.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the loop of one run of the chain, and the change adds one call to it, whose judgment stands in `cut-stage-files.ts`.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it holds the watch's work on a pull request, and the change adds one call before the merge it already asked.

One subject: `apps/desktop/src/daemon/daemon-word.ts` it holds the turns of a worktree and the person's words committed in them, and the change passes one parameter through.

## Nits

| What differs | Location |
|---|---|
| The first row of the table is empty | `frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The second case of `role:run:run-files` with real sessions, and the screenshot run | `gaps.md` rows 1 and 2 | the orchestrator, who kept both |
| The whole suite, the lint of the repository and the typecheck, which are `unverified` as `gaps.md` says | `gaps.md` row 3 | the broad run |
| Whether #470's read stands before this act's git and its write once both are merged | `cut-stage-files.ts:188`, before `whyNoCommit` | the orchestrator, at the merge of the two |
| Whether a kept read of a build that knew fewer names, as #470 adds `.codex`, says that an untouched file of the new name was made | `run-files.ts#runFileEdits`, `run-files-kept.ts#keepRunFiles` | the orchestrator, at the merge of the two |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`: a kept commit and a kept read at a cleared head with an open pull request | three presses refused with the kept commit's sentence, both ways back refused, no merge asked, the read still kept |
| `node scripts/test-in-electron.mjs test/test_tmp_store.test.ts`: a stored chain with `runFilesChanged`, and one write of the store | stored `running`: gone from the file; stored `stopped`: still in the file, with the stored `headlessId` |
| the first probe with the clause of finding 1 taken out | the first press recorded the decision and let go of the kept read, the second said that the inspection lapsed |
| `node scripts/test-in-electron.mjs test/chain-cut-files.test.ts` with the `continue` after `beforeStage` taken out of `daemon-chain-run.ts` | 1 of 6 failed, T2, whose chain stopped |
| `node scripts/test-in-electron.mjs test/cut-files-merge.test.ts` and `test/cut-stage-files.test.ts` with `stagesRecord` no longer passed on in `daemon-word.ts#inFreeWorktree`, and with the press's `runnable` before `beforeMerge` taken out | no case failed by either: no case of these two files holds that a word the person writes during the act before a merge waits for its commit, and the act and `askMerge` ask again what `runnable` asks |
| `tsc --noEmit`, `test/cut-stage-files.test.ts` and the store probe with the two fixes above applied in the clone | exit 0; 19 of 19 passed; the field was gone from the file of a stopped chain |
