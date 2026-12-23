# Phase 2: 1798017252-a-decision-reversed-after-the-merge-reaches-a-settle

## What this phase found

The frame held against the tree. What follows is what a reader acts on beyond the plan's cells.

**What one read of H1 costs.** `LateReversalsSubject.read` runs at each look of the daemon, for each work item the store holds. The first read of a merged work item with a decision that stands `reversed` makes three calls of git: one names the commit, one lists the record at it, one reads the record. It makes two where the commit holds no record, and one where the clone does not hold the commit. While the stored head and the directory stay as they are, each later look makes none. A commit the clone lacks costs one call at each look, since a fetch can bring it, and none for an archived work item once one read ended. A work item that did not merge, and one with no reversed decision, cost none. The case "asks git three times for a merged work item" in `apps/desktop/test/daemon-late-reversals.test.ts` counts the calls.

**Choices taken from a `left to the build` row of `frame/plan.md` *Alternatives considered*.**

- The words of each refusal and of the draft's text are the build's. The draft of a late reversal says that the commit that merged does not hold the reversal, and not that the person reversed the decision after the merge, since a reversal made before the merge and never pushed reads the same.
- H1 is composed at each send of the lists from the record as last read and the merged commit's reading kept in memory. Nothing is stored, so a daemon that starts reads it again.

**Gaps of the frame, filled**, each for the round to read.

- S7 against S8: where a word waits for Owlery's own commit and a session works too, the sentence on the word is given first, since S7 names that very state. Judged against `frame/design.md` S7.
- S8: the sentence is `hand-git-act.ts#handHeldWhy`'s, which the lists send as `handHeld`, since `frame/design.md` S8 asks for the one the Changes tab holds a press with.
- What holds a hand act is read before the issue is opened and not again after it. An issue cannot be taken back, so a session that starts meanwhile does not keep the carry from its commit. Judged against `docs/architecture.md` *Records are committed to the repository*.
- S11, the daemon's close: no `gh` starts once the daemon closed. A carry whose issue was opened by then still makes its commit until the close's signal ends it.
- The carry holds the order the person's words are written in for that worktree, so a reversal asked for meanwhile in that work item waits until the carry's `gh` answered, and is then written on top. Without that order a word written between the carry's read and its commit would be lost or go into the carry's commit.
- H2 without a draft: a work item the repository does not hold, one with no branch, one whose pull request does not read merged, one nothing runs in, another directory and a reversal the merged commit holds are answered with an `error`. S7, S8 and S9, and a worktree on another branch, come as the draft's `blocked`.
- A draft of a decision that no commit of the worktree holds has an empty title and body with its `blocked`, since the draft reads the block at the commit.

- A detached worktree on a settled base holds no directory of the work item, so the refusal there is an `error` that names the branch, and not a draft's `blocked`.

**Places that still say a carry stands in the main checkout or opens from the settle's dialog alone.** A search of `apps/desktop/src`, `docs/*.md` and `README.md` for the carry beside "main checkout" and "settle" gave `docs/architecture.md`, `docs/design.md` and their Korean twins, which `## Rule changes` holds for phase 3, and `apps/desktop/src/renderer/carry.ts` and `apps/desktop/src/renderer/view/carry.ts`, whose window phase 3 changes. `docs/roadmap.md`'s row of 0.18.0 states what that release did.

**For phase 3.** `WorkItem.lateReversals` holds `directory`, `decisions` and `known`, and is absent where nothing is late. The dialog sends `workItemId` beside `directory` on both messages. A settled draft gives its reason in `blocked`; an `error` to a `draftCarry` is a place where no carry can be made. A look keeps no `lateReversals`. The items of `## Rule changes` that phase 1 left are not written: `docs/architecture.md` still says that a carry is made in the main checkout alone.

**Seen red.** What the new cases call is new too, so no run before the code could show a case fail, and the mutations below stand in place of a `seen red` run.

**Mutation claims**, run in `apps/desktop`, `<scratch>` being the phase's scratch directory. The seams broken are the calls from `daemon-carry.ts` to `carry-place.ts` and `decision-carry-checkout.ts`, from `carry-place.ts` to the worktree's turn, and from `daemon-reads.ts` to `late-reversals.ts`.

The read of what came late. Mutant 1 waited for the machine past its limit, and mutant 2 survived:

```
agentic mutate src/daemon/late-reversals.ts --replace 'item.pullRequest?.state !== "merged" || reading?.head' 'reading?.head' --replace 'reading?.head !== item.pullRequest.head) return null;' 'reading === undefined) return null;' --replace 'if (item.pullRequest?.state !== "merged" || this.reversed(item.id).length === 0) return false;' 'if (this.reversed(item.id).length === 0) return false;' --replace 'if (item.pullRequest?.state !== "merged" || this.reversed(item.id).length === 0) return false;' 'if (item.pullRequest?.state !== "merged") return false;' --replace 'kept.reversed !== null && ' '' --replace 'if (item.archivedAt !== null && this' 'if (false && this' --replace 'return JSON.stringify(this.of(item)) !== before;' 'return false;' --replace '.get(commit) ?? null) === null) return null;' '.get(commit) ?? null) === null) return new Set();' --replace 'known: reading.reversed !== null' 'known: true' --replace '    this.readings.delete(workItemId);' '' --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts" --out <scratch>/m-late
agentic mutate: 10 mutants, 8 red, 1 SURVIVED, 1 with no verdict (516.8s)
```

After an assertion on another head was added, the second is red, and the first, in a form that compiles, survived:

```
agentic mutate src/daemon/late-reversals.ts --replace 'item.pullRequest?.state !== "merged" || reading?.head' 'item.pullRequest === null || reading?.head' --replace 'reading?.head !== item.pullRequest.head) return null;' 'reading === undefined) return null;' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts" --out <scratch>/m-late2
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (1060.6s)
```

After an assertion on a pull request that reads open at the same head was added:

```
agentic mutate src/daemon/late-reversals.ts --replace 'item.pullRequest?.state !== "merged" || reading?.head' 'item.pullRequest === null || reading?.head' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts" --out <scratch>/m-late3
red: the cases failed against the mutation (exit 1) (277.5s)
```

The place of a carry and its turn. Mutant 2 is a second check of the daemon's close, which the carry's own check made needless, so it was removed. Mutants 5, 13 and 14 are held by the claim after it:

```
agentic mutate src/daemon/carry-place.ts --replace 'return this.uses.queueChange(carry);' 'return carry();' --replace '(this.uses.isClosed() ? Promise.resolve() : carry())' 'carry()' --replace 'this.uses.inWorktree(held.item.worktree, step, true)' 'this.uses.inWorktree(held.item.worktree, step, false)' --replace 'this.uses.inWorktree(held.item.worktree, step, true)' 'this.uses.queueChange(step)' --replace 'held?.repository.id !== id' 'held === undefined' --replace 'if (item.pullRequest?.state !== "merged") throw' 'if (false) throw' --replace 'if (gone !== null) throw' 'if (false) throw' --replace 'own === null || own !== directory' 'own === null' --replace 'if (why !== null) throw new Error(sentenceOf(why));' '' --replace 'reversed?.has(decision) === true' 'false' --replace '() => this.uses.whatRuns(item));' '() => ({ chain: false, works: false, paneStage: null }));' --replace 'reversed === null ? "unknown" : "without"' '"without"' --replace '    this.uses.record.readRecord(held);' '' --replace '    this.uses.broadcastInbox();' '' --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts test/daemon-carry.test.ts" --out <scratch>/m-place
agentic mutate: 14 mutants, 10 red, 4 SURVIVED, 0 with no verdict (720.8s)
```

After the case on the lists at the carry's end and the refusal of another repository's work item were added:

```
agentic mutate src/daemon/carry-place.ts --replace 'held?.repository.id !== id' 'held === undefined' --replace '    this.uses.record.readRecord(held);' '' --replace '    this.uses.broadcastInbox();' '' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts" --out <scratch>/m-place2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (397.1s)
```

The carry's subject:

```
agentic mutate src/daemon/daemon-carry.ts --replace '    this.stillOpen();
    // The remote' '    // The remote' --replace '    this.stillOpen();
    const { number' '    const { number' --replace 'if (carried.unwritten === null) this.uses.places.carried(message);' '' --replace 'writeCarried(folder, carry, number, bounds, worktree)' 'writeCarried(folder, carry, number, bounds)' --replace 'readCarryDraft(folder, directory, decision, worktree)' 'readCarryDraft(folder, directory, decision)' --replace '    await checkCarry(folder, carry, worktree);
    this.stillOpen();
    // The remote' '    await checkCarry(folder, carry);
    this.stillOpen();
    // The remote' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts" --out <scratch>/m-carry
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (87.5s)
```

The checks, the draft and the commit in a worktree:

```
agentic mutate src/daemon/decision-carry-checkout.ts --replace '(worktree !== null && owesWord(folder, path, held) ? WORD_OWED_SAYS : null) ?? worktree?.held()' 'worktree?.held() ?? (worktree !== null && owesWord(folder, path, held) ? WORD_OWED_SAYS : null)' --replace '(worktree !== null && owesWord(folder, path, text) ? WORD_OWED_SAYS : null)' 'null' --replace ' ?? worktree?.held() ?? null;
  if (waits' ';
  if (waits' --replace 'whyNotHere(stands, null, worktree?.branch)' 'whyNotHere(stands, null)' --replace 'whyNotHere(stands, carry.commit, worktree?.branch)' 'whyNotHere(stands, carry.commit)' --replace 'worktree?.trailer ?? SETTLE_TRAILER' 'SETTLE_TRAILER' --replace 'merged: worktree?.merged ?? null' 'merged: null' --replace 'if (worktree !== null && waits !== null && (held' 'if (false && (held' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts" --out <scratch>/m-checkout
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (167.4s)
```

The daemon's look:

```
agentic mutate src/daemon/daemon-reads.ts --replace ' || late.includes(true)' '' --replace 'this.store.workItems().map((each) => this.lateReversals.read(each))' 'open.map((each) => this.lateReversals.read(each))' --timeout 3000 --tests "node scripts/test-in-electron.mjs test/daemon-late-reversals.test.ts" --out <scratch>/m-reads
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (60.1s)
```

**The real run.** A daemon built from `e415b9c7b` ran as its own process with the machine's `gh`, on a temporary repository with `origin` at `https://github.com/cli/cli.git`, whose `main` took the branch by squash and then removed the work item's directory. After a `reverseDecision` the lists named decision 1 late, the draft named `https://github.com/cli/cli` and nothing blocked it, and `carryDecision` with `workItemId` to the open issue 15430 answered `carried` with that issue's title and address. The worktree's branch then ended in `chore: carry a reversed decision to #15430` with the trailer `AICD-Routing: 1-merged` and the record as its one path, `main` had not moved, and the lists named nothing late. The run did not record the daemon's calls of `gh`. The case of S1, S2 and S6 takes the same path with a stand-in for `gh`, and holds that the calls are two of `repo view` and one of `issue view`, which read.

**The set run.** The 244 test files `tests-reading.mjs` prints for the phase's changed paths, run in `apps/desktop` at `f6ca0eebd` as `node scripts/test-in-electron.mjs --bail=0 <the files>`, exit 1:

```
 Test Files  1 failed | 229 passed | 14 skipped (244)
      Tests  2437 passed | 46 skipped (2483)
```

The failed file is `test/korean-input.test.ts`, whose app opened no window at its launch, before any of its cases ran. The file run alone at the same commit gave `19 passed | 1 skipped (20)`, exit 0. Why the window did not open was not found.
