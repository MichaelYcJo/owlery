# Review round 7: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: fe4b7b6f5, fixes 78a867fd8..fe4b7b6f5
```

A verifying round of phase 2 (#1651), by the proofer of the rounds before. The range holds round 6's texts and its close, and no merge of the base. No suite command was run.

## Findings

None.

## Confirmations

```aicd
confirms: round-6#1
```
What holds: `docs/architecture.md:73` and its twin give as the reason that the suite would run for a change of any document the case opens, which is what `SUITE_READERS` and `ownFile` do. `docs/roadmap.md:178` and its twin no longer say how the gate runs a settle, and the sentences on each side still follow each other. The comments of `apps/desktop/scripts/citations.mjs` and `apps/desktop/scripts/citing.mjs` say what `CASE_READS` holds. The searches of that finding print none of its places. A search by meaning, for each sentence that names a document, a settle or a record beside the suite, the gate, a test file or the typecheck, over both editions of the documents, the workflows, the scripts and the cases' helpers, printed one more that says it without the exception: the row of release 0.2.2 at `docs/roadmap.md:68` and its twin. It tells what that release did, and stands. The search is a sample.

What matched: whether what worked before still works. The range changes documents, two comments and two sentences of the frame, and no code. The frame's *Scope* item 4 and S13 now name a document the suite reads, as `--decide` does.

What matched: whether the tests protect the change. The range touches no seam.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| S10 and S11 on GitHub's runner | `gaps.md`, the open row of S10 and S11 | the orchestrator's run, before the preflight |

## Probes

| Command | Result |
|---|---|
| `node scripts/documents-check.mjs` | exit 0 |
