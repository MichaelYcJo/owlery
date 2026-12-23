# Review round 6: 1798039753-the-chain-leaves-other-pull-requests-alone

```aicd
target: 818bcf1a1, fixes 67fd52ad2..818bcf1a1
```

The round reads the three file headers that `c8def8b0e` rewrote. The range changes comments alone in the code.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: the searches of the finding, run again at the target, agree with each header.

- `apps/desktop/src/daemon/daemon-pull-request.ts:17` names the stage, the watch and the look as the stores the comments reads are told of. The calls stand at `:326` (stage), `:526` (watch) and `:809` (look).
- The same header, from `:19`, names the watch's and the look's reads, the stage's sending and the reads of a failure's output, and no longer claims the reads of a person's press, of a press of "Merge" and of a release's close.
- `apps/desktop/src/daemon/daemon-pull-request-comments.ts:9` names the same three.
- `apps/desktop/src/daemon/merged-meanwhile.ts:3` says what the daemon looks for a merge with, and no longer that a merge arrives by these reads and no other way.

What matched: each file `node scripts/file-sizes-notice.mjs --grew origin/release/next` names still holds one subject.

- `apps/desktop/src/daemon/daemon-chain-run.ts`: the loop of a chain's run and what starts and ends it.
- `apps/desktop/src/daemon/daemon-pull-request.ts`: the stored pull request, with its stage, its watch and its look. The new reads stand in `merged-meanwhile.ts`.
- `apps/desktop/test/chain-pull-request.test.ts`: the cases of the pull request stage.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The lint and the typecheck after the changed comments | the changed files | the broad run |

## Probes

| Command | Result |
|---|---|
