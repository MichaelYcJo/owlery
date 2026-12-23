# Review round 4: 1798039751-an-archived-work-item-keeps-its-record-and-its-merge

```aicd
target: 47552c00a, fixes 6e7a09abf..47552c00a
```

## Findings

### 1. After a batch cut between two of its writes, the refusal asks to send "this" again, and the same answers are refused

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-wiring-word.ts:75`
evidence: executed the second and third probes of `## Probes`, in `apps/desktop` of the round's clone
```

Why it matters: where an archive of the batch's second work item begins after the first one's answer was written, the batch is refused with "Once the archive has ended, restore the work item if it is archived, then send this again." The first answer stands, so the same answers sent again are refused with "Work item 1 holds no open question 1 of the batch of request 1.", after a restore and after an archive that failed alike. The second work item's answer sent alone is `done`.

A person meets this only seldom. After an archive that ended well, the daemon sends the lists, and the questions' screen then draws the open questions alone. After an archive that failed with nothing removed it sends none: the probe's client had no new lists when the archive ended, and had them, with the first question answered, when it looked six seconds later. Until they come the screen still holds both answers, and its "Send answers" sends the same ones. No word is lost and none is falsely answered `done`, so this is no third finding of the chain of round 1's finding 1 and round 2's.

The wording below holds at each end of an archive for a reversal, an answer to a park, a step and an answer to a batch, and for the cut batch. The two test files that hold the sentence as `ARCHIVE_UNDER_WAY_SAYS` take it too.

```ts
"Nothing was written into the work item, since it is being archived. Once the archive has ended, restore the work item if it is archived, then send again what was not written."
```

The last sentence of the comment above it, at `apps/desktop/src/daemon/daemon-wiring-word.ts:74`:

```ts
It names the work item alone, and asks for what was not written, since a batch cut between two of its writes keeps the answers written before and takes none of them a second time.
```

```aicd
verdict: fixed c02030ae5
answer: the round's sentence and comment were pasted as they stand, with both test files that hold the sentence
```

## Confirmations

What matched: at the other ends of an archive the sentence holds. After an archive that kept the folder, a reversal, an answer to a park and a step were each `done` without a restore, and an answer to a batch is taken once the work item is restored. After an archive that failed with nothing removed, a batch that names the work item was `done` whole. Where the folder was removed, whole or in part, the work item is archived, and the restore the sentence asks for is what each word needs.

What matched: the new case of `apps/desktop/test/daemon-work-items-archive-panes.test.ts` can fail for the reason it names. With archived work items left in a request's batch it is red at the answer sent after the archive, and with no refusal during an archive it is red at the first answer.

What matched: the comments, the `answerBatch` message of `apps/desktop/src/shared/protocol.ts`, R8 and the rest of `changelog.md` and `pr.md` were read against the code, and hold but for the rows of `## Nits`.

## Nits

| What differs | Location |
|---|---|
| "Before, one sent while the folder was being copied could be lost at the restore." now follows a sentence on batches, so "one" reads as an answer to a batch alone. What holds: "Before this change, a reversal, an answer or a step sent while the folder was being copied could be lost at the restore." | `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/pr.md:5` |
| "After an archive that failed and removed nothing, every word is taken." says more than holds: a word can still be refused for another reason, as during a rebase, and an answer a cut batch already wrote is not taken twice. What holds: "An archive that failed and removed nothing no longer holds a word back." | `agentory/threads/1798039751-an-archived-work-item-keeps-its-record-and-its-merge/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the built-app files, the repository-wide lint and the typecheck | the tree at the target | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-archived-record.test.ts` with probes added: a reversal, an answer to a park and a step after an archive that kept the folder | each `done` |
| the same: a batch cut between its writes by an archive that removes the folder, then the restore, then the same answers, then the second one alone | the refusal; the lists hold the first question answered and the second open; the same answers refused; the second alone `done` |
| the same, with an archive that git then refuses | the refusal; no lists sent up to the archive's end; the same answers refused; six seconds later the lists hold the first question answered |
| the same: a batch that names both work items after an archive git refused | `done` |
| `agentic mutate src/shared/batch.ts` over `test/daemon-work-items-archive-panes.test.ts`: archived work items stay in a request's batch | red on the new case |
| `agentic mutate src/daemon/daemon-wiring-word.ts` over the same file: no refusal during an archive | red on the new case and the one before it |
| a script that applies each item of `## Rule changes` to the base's documents | both equal to the target's |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | no file past the guide grew |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/documents-check.mjs` | passed |
