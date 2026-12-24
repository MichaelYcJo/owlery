# Review round 7: 1798111408-a-hook-that-does-not-end-holds-one-change

```aicd
target: 882eef4e008add872148983d7ea1d7af0272bfd7, fixes 41a5d1a04..882eef4e0
```

A verifying round on the close of round 6's one finding. The close is confirmed, and nothing is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-6#1
```
What holds: both editions of `docs/architecture.md`, the changelog, D5 and the two `to:` copies of `frame/design.md` say that no branch goes which gained another's commit after it was made. In the state of round 6's probe V1 the commit stood before the branch was made, so the sentence is true there. The takings back in `apps/desktop/src/daemon/branch-making.ts`, `apps/desktop/src/daemon/worktrees.ts`, `apps/desktop/src/daemon/worktree-archive.ts` and `apps/desktop/src/daemon/daemon-creation.ts` compare where the branch stands with where it was made, or read what it holds, before they remove it.

What matched: the sentences beside it still read true. What git cannot remove stays and is said. The refusal or the log names a branch that gained such a commit, with the commit, and one git cannot say this of stays. What the undo of a creation from an issue reads as another's is defined right after, and the sentence takes that meaning there.

What matched: the two editions say one thing, and each `to:` text of the design stands word for word in its document. The nit of round 6 in `frame/plan.md` is rewritten. The fix touches nothing under `apps/`.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` as round 5 judged it, since nothing touched it since.

One subject: `apps/desktop/src/daemon/daemon-word.ts` as round 5 judged it, since nothing touched it since.

Carried from round 6: the result of probe V1, which was not run again since no code changed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes at the target | `apps/desktop/test` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/documents-check.mjs` | passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | two files, named above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
