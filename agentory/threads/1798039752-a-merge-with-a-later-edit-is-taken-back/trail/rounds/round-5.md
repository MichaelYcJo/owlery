# Review round 5: 1798039752-a-merge-with-a-later-edit-is-taken-back

```aicd
target: cfc11ecce, fixes 467e644f7..cfc11ecce
```

The range holds one fix, `8a9c0b5d3`, and the commit of round 4's record. The fix changes sentences of the documents, the changelog, `pr.md` and the frame, and two comments of the code. No line of code that runs changed.

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: each new sentence of round 4's snippet stands once in each file the snippet names, and no old one stands there. That covers both editions of `docs/architecture.md` and `docs/product.md`, the changelog, `pr.md`, the frame's *Scope* 6, A11 and *Rule changes*, and the comments at `apps/desktop/src/daemon/daemon-chain-start.ts:305` and of `apps/desktop/src/daemon/taken-back-copies.ts#keptTexts`. The round read each new sentence with the ones around it, in both editions, and found none that contradicts it: "those files" follows the sentence that names the untracked files and the 500 the list holds, and the sentence on a merge that was taken back follows the one that now names a start whose take-back failed too.

What matched: each `to:` text of the frame's *Rule changes* stands in its document at the target, and each `from:` text in the base's.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the run of a work item's chain, and the change adds three lines that hand the folder of copies to the merge pass.

One subject: `apps/desktop/test/chain.test.ts` it holds the cases of the chain's order from its records, and the change adds the expectations on `failedPass`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target | `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/trail/gate.md` | the orchestrator, with the broad run |

## Probes

| Command | Result |
|---|---|
| a script that counts each old and each new sentence of round 4's snippet in each file it names | every old one 0 times, every new one once |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named the two files the `One subject:` lines answer |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
| `node scripts/documents-check.mjs` | passed |
