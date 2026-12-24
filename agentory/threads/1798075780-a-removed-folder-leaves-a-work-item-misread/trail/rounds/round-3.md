# Review round 3: 1798075780-a-removed-folder-leaves-a-work-item-misread

```aicd
target: 2630dc0f4, fixes 29b4a199f..2630dc0f4
```

## Findings

### 1. No case fails where a call that comes during a request's turn, or one for another request, is dropped

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-start.ts:554`, `apps/desktop/test/daemon-request-without-folder.test.ts:226`
evidence: executed the probes M1, M2 and M3 of `## Probes`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is the set `turnsQueued` in `startRequest`, which `25a395530` added. The frame's Q4 promises that each act that ends a wait starts the resting chains with no press. The fix now drops a call while a turn waits, which round 2 did not ask for, so that promise rests on two properties of the set. The code has both, and no case holds either.

- **The entry goes before the turn's first read.** A call that comes while the turn reads or starts a chain then queues a turn of its own. With the entry taken out only at the turn's end, such a call is lost, and every case of `daemon-request-without-folder.test.ts` and `chain-handover.test.ts` still passed (M1).
- **The entry is the request's own.** With one waiting turn for all requests, a call for a second request is lost, and the same cases passed (M2). The probe R of `## Probes` then read only the first request's records.

The new case makes its later call after the turn has ended, and all its calls name request 1, so it cannot tell either break. A later edit that moves the line or simplifies the set would lose a start. At an archive or a delete with no window connected, no pass takes the turn again.

The case below belongs beside the new one. It passed at the target and failed under each break (M3).

```ts
  it("takes a turn of its own for a call made once the waiting turn began its reads, and for each of two requests called while the queue is held", async () => {
    const s = await request(NO_BATCH);
    const { d } = await s.start(NO_PASS);
    await d["readingCommits"];
    const { chainStart } = d["parts"];
    const read = chainStart.batchItemOf.bind(chainStart);
    const reads = vi.spyOn(chainStart, "batchItemOf").mockImplementationOnce((held) => {
      d["startRequest"](1);
      return read(held);
    });
    d["startRequest"](1);
    // The first wait ends with the turn that made the call, and the second with the turn the call queued.
    await d["changing"];
    await d["changing"];
    expect(reads.mock.calls.map(([{ item }]) => item.id)).toEqual([s.a.id, s.b.id, s.a.id, s.b.id]);
    reads.mockClear();
    chainStart["store"].setWorkItem(s.b.id, { request: 2 });
    for (const each of [1, 2, 1]) d["startRequest"](each);
    await d["changing"];
    expect(reads.mock.calls.map(([{ item }]) => item.id)).toEqual([s.a.id, s.b.id]);
  });
```

```aicd
verdict: deferred #1074
answer: the code holds and the missing case is written into that issue, since this is the chain's third finding.
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a turn whose batch still holds reads each record once, however many chains rest (`apps/desktop/src/daemon/daemon-chain-start.ts:571`). The others it names are those of the batch it read, without the work item itself, which are the members `othersOfRequest` gives, so the sentence is the same. The new case counts the reads with two chains resting. The time was measured in round 2 with this same line and is not measured again.

What matched: a dropped call costs no start, by each way the prompt names.

- **What the call carried.** `startRequest` takes the request's number and nothing else, and each caller has stored what it did before it calls: the answers, the archive, the delete, the end of a run and the pass's reads. The waiting turn reads all of it from the store and the disk when it begins, so it sees at least what the dropped call's own turn would have.
- **A step queued between.** An act that waits behind the turn in the queue makes its own call when it ends. The turn has begun by then, so that call queues a new one.
- **A turn that throws.** The entry is gone before the first read, so nothing stays behind. In probe T the next call took its turn.
- **Another repository or request.** The daemon has one queue for all of them, and request numbers are the store's, so two repositories share none. In probe R two requests each took one turn.
- **The daemon's end.** A turn that waits at the close never runs, and the set ends with the daemon. In probe E the next daemon started the chain at its start.

What matched: the merge of #1955 needed nothing by hand, and nothing of it works against this change. Its new readers, `judgment-left.ts`, `record-judgment.ts` and `chain/inspector-ruling.ts`, run only inside a chain's run, whose turn ends first where the folder is gone, so none needs the place on the branch. A judgment a daemon left uncommitted lies in the work item's own directory, which a start does not refuse, so a resting chain that the daemon's start now goes on with takes it up as any start does. The calls of `startRequest` in `daemon-chain-run.ts` stand as they were. The paragraph it adds to `docs/architecture.md` says nothing of a request or of a folder that is gone, and the six items of `## Rule changes` still quote the merged base and this tree.

What matched: the amended rows of `frame/plan.md`. The chosen row says what `readCommits` does and names its cost, one more read of the records at each pass, as measured. *Operational impact* names both kinds of chain the daemon's start goes on with, as `branchesReadAtStart` takes them.

What matched: the new row of `gaps.md`. `chain-start-refusal.ts#whyNoStart` refuses while a session of the work item works, the turn stores that refusal as `stopped`, and no turn takes a stopped chain. The base's turn did the same.

What matched: the first pair of `case-candidates.mjs`, `daemon-branch-record.test.ts:252` and `:331`, stands. One holds the write of a single word and the other the write of a request's batch.

What matched: the second pair, `daemon-archived-record.test.ts:275` and `daemon-branch-record.test.ts:331`, stands. An archive removes the one folder and a hand the other, and each gets another refusal.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds one subject, which chain of a work item starts, when, and what holds it back; this round's fix adds which requests have a turn waiting.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the watch of a work item's pull request, and is unchanged since round 2, at 994 of 1000 lines.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` still holds the cases of that watch, and is unchanged since round 2, at 991 of 1000 lines.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target, the merge's among them | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| T, `node scripts/test-in-electron.mjs test/test_tmp_1922.test.ts` in a clone at the target: the first read of a turn made to throw, then a second call | no request was left in `turnsQueued`; the second call's turn read both records. The throw itself ended as a rejection nobody handles, since the base's `startRequest` does not catch one either |
| R, the same file: two work items in requests 1 and 2, the queue held, and calls for 1, 2, 1, 2 | one turn for each request |
| D, the same file: a second chain of the request comes to rest while the turn starts the first, and a call is made then | both chains were started. They were under M1 too, since the end of the first chain's run takes a turn as well |
| E, the same file: the queue held, a chain set to rest, two calls, and the daemon closed; then another daemon | the chain was stored resting, and ran its round in the next daemon |
| M1, the entry of `turnsQueued` deleted at the turn's end in place of its beginning, with `daemon-request-without-folder` and `chain-handover` | green: every case passed |
| M2, `if (this.turnsQueued.size > 0) return;` in place of the test of the one request, with the same two files | green: every case passed; R then read the records of the first request alone |
| M3, finding 1's case alone, at the target and under M1 and M2 | at the target: passed; under M1: `expected [ 1, 2 ] to deeply equal [ 1, 2, 1, 2 ]`; under M2: `expected [ 1 ] to deeply equal [ 1, 2 ]` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the three files of the `One subject:` lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | the two `paired` lines judged above |
