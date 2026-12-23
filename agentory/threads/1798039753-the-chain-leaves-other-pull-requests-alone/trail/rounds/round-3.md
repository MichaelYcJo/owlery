# Review round 3: 1798039753-the-chain-leaves-other-pull-requests-alone

```aicd
target: 45d2c8baa, fixes 260a244be..45d2c8baa
```

The round reads the closes of round 2, the merge of the base at 3703de544, `pr.md` and the sentences that changed. It opens no finding.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the first item of *What changes* in `changelog.md`, line 469 of both editions of the architecture document, the two items of *Rule changes* that quote it and *Scope*, Out 3 of `frame/design.md` now say that a stage the chain has listed and that waits for its turn on the machine still runs. The probe of round 2 showed that behaviour, and the range changes no line of `merged-meanwhile.ts`, `daemon-chain-stage.ts` or `daemon-gate.ts`, so the sentences are true of the target.

```aicd
confirms: round-2#2
```
What holds: `apps/desktop/src/daemon/daemon-pull-request.ts:142` names the chain's run, its stage, its gate and the sending, which are the callers of the reads.

What matched: the merge of the base. `git show 574580d25` prints no resolution. The base brought code to `accounts.ts`, `repositories.ts` and `unknown-fields.ts` alone, which this work's diff does not touch. The one meeting point is the stored pull request, inside which the store now keeps the fields its build does not know while it holds the value it read (`docs/architecture.md:343`).

- A read that finds no merge stores nothing (`merged-meanwhile.ts`, `read`), so those fields stay.
- A read that finds a merge puts a new object in the store through `storeRead` and changes none in place, as `unknown-fields.ts#UnknownFields.keepValue` asks. The old value's unknown fields go with it, as that rule states of a value the daemon replaces.
- This work adds no field to a stored value, so the lists of known fields that the base brought need no new name.

What matched: each item of *Rule changes* quotes the merged tree. Each `from:` stands once in its document at `origin/release/next`, and each `to:` once at the target.

What matched: each sentence of `pr.md` holds against the code. The read before each stage, the read of a pull request stored closed, the read before another one opens, the stage that already waits, the read that fails and #1899 are stated as the code has them. The second pull request that can open in the moment between the last read and the create stands in `changelog.md` and not in `pr.md`, which claims no such cover.

The three files that `node scripts/file-sizes-notice.mjs --grew origin/release/next` names are those of round 1, and none has another line since. `case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the repository-wide lint and the typecheck on the merged tree | the whole tree | the broad run |

## Probes

| Command | Result |
|---|---|
| A script over `frame/design.md` *Rule changes* that counts each `from:` in its document at `origin/release/next` and each `to:` at the target | Each of the 10 items gave 1 and 1. |
