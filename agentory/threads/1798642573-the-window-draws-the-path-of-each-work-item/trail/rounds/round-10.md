# Review round 10: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 5f403676274f75bd48b3805241328deab8a9f24e, fixes a601d3588..5f4036762
```

The round reads the merge of the base at `cdda80125` and the plainer sentences on the files git ignores. Nothing is open.

## Findings

None.

## Confirmations

Round 9 left no finding, so no close is confirmed here.

**The merge.** What matched: the merge differs from git's own join of its parents in the five files that conflicted and in no other. In each of the twelve files both sides changed, every word either side added stands and every word either side took out is gone, but for the numbers of the shots, which were worked out anew. The base held 114 views, each side 116, the merge 118, in both sides' order. Six runs of 118 are 708 shots, the last 18 are the release's proposal, and place 689 is "daemon-silent", the last before them. The type check passes.

What the merge joined without a conflict: `index.html`, `docs/architecture`, `docs/design` and `docs/testing` in both editions hold both sides whole. The settle of 0.23.0 took away the records of #2028, and the one row that quotes them, in `frame/plan.md`, now names the commit that holds them.

**The sentences.** What matched: all three against `ignored-reads.ts` and `gate-where.ts`. The builder's correction is right. The reads stand around the frame, the build and the fixes alone (`WRITING`), so "every stage" would have counted reviews among the stages Owlery missed. The third sentence is true too: "those files" are the ones the sentence before it names, and "others" are files beyond the ones the record lists. Each is plain without the code. Both editions of `docs/architecture` say one thing, and so do H2, `phase-1.md` and the cases.

The lines of `case-candidates.mjs --new origin/release/next` and the files of `file-sizes-notice.mjs --grew origin/release/next` are the eight and the four of round 9, and stand for the same reasons.

Cases that drive another program: `apps/desktop/test/chain-ignored-files.test.ts`, the three cases that read the path, as round 9 lists them, with other words asked for; none in `apps/desktop/test/path-words.test.ts` and `apps/desktop/test/screenshot-command.test.ts`' case of the shots' places: calls and texts in the case's own process.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| The drawing after the merge | `screenshots/` | the orchestrator's screenshot run |

## Probes

| Command | Result |
|---|---|
| the merge against its two parents and their base, word by word in each file both changed | as said above |
| `node scripts/test-in-electron.mjs test/path-words.test.ts test/gate-lines.test.ts test/work-path.test.ts test/file-sizes.test.ts` | 152 passed |
| `node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/chain-ignored-files.test.ts` | 26 passed |
| `tsc --noEmit` in `apps/desktop`, `node scripts/documents-check.mjs` | exit 0 |
