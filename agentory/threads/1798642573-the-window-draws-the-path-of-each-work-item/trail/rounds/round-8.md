# Review round 8: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: bdc854b5e69cc068f5f7dd8b711e30e637c0c763, fixes 80b59e658..bdc854b5e
```

The round answers round 7. The close holds, the builder's departure from the round's text is right, and nothing is open. Phase 3 is ready for the merge of the base, the broad run and the inspection.

## Findings

None.

## Confirmations

```aicd
confirms: round-7#1
```
What holds: composed again with the target's code, none of the 417 merged works says "yet". 86 questions say "(no answer)" and 113 name their default. The sections are the ones round 7 saw with its own change, text for text. With "yet" put back, `path-section.test.ts` fails.

**The departure.** Round 7's text said that the record gives the default a name in bold. That was false of a question of `decisions.md`, whose default is the label on its `default:` line (`apps/desktop/src/daemon/decision-record-text.ts:246`). Bold is what a row of the frame's table needs (`apps/desktop/src/daemon/work-path.ts:177`). Both editions of `docs/architecture` now say that the default is named where the record gives it a name, and give bold as the table's way alone. Both say one thing, and both are true of the two readers.

What matched: H2, H4, `changelog.md` and the new row of `frame/plan.md` against the code.

What matched: HEAD joins without a conflict both with `origin/release/next` and with the branch of phases 1 and 2, as each stands at this round. After either, `chain-command-stages.test.ts` holds 999 lines and `github.ts` 990.

Cases that drive another program: none in `apps/desktop/test/path-section.test.ts`: calls and texts in the case's own process.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |

## Probes

| Command | Result |
|---|---|
| the section composed for the 417 merged works, at the target | 417 sections, 0 bad lines, "yet" 0 times, "(no answer)" 86 times, a default 113 times |
| `node scripts/test-in-electron.mjs test/path-section.test.ts test/file-sizes.test.ts` | 40 passed |
| `node scripts/test-in-electron.mjs test/path-section.test.ts`, with "yet" put back | red |
| `node scripts/documents-check.mjs` | exit 0 |
