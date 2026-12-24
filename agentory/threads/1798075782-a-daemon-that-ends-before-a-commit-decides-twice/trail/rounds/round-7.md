# Review round 7: 1798075782-a-daemon-that-ends-before-a-commit-decides-twice

```aicd
target: 317df392f, fixes 4e7ac5044..317df392f
```

## Findings

None.

## Confirmations

```aicd
confirms: round-6#1
```
What holds: the sentence is true for a settlement, a weighing and a ruling on an inspector's question. Where the commit fails, the decision and the step that run wrote leave `decisions.md`, and the ones it found stay, with the person's word on them. A run that wrote one of the two takes out that one alone. Both editions say so, and both `to:` texts are their paragraphs. The sentence speaks of `decisions.md` alone and claims nothing of the round's record, which is chosen and true.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite whole, with the lint and the typecheck | `gaps.md` `## Not verified` | the broad run: the orchestrator, once the rounds end |

## Probes

`<run>` is `node scripts/test-in-electron.mjs test/chain-judgment-cut.test.ts -t "PROBE|S8"` in `apps/desktop` of a clone at the target, with round 6's probe added to the file. The range changes no code. The clone is gone.

| Command | Result |
|---|---|
| `<run>`: the first run of each case, whose commit a hook refuses, for a settlement, a weighing and a ruling | `decisions.md` holds no decision and no step once the chain stopped |
| `<run>`: the next run, whose commit is refused too | the settlement's decision and step it found stay; for the weighing the step it wrote is gone and the decision it found stays, reversed as the person left it; the ruling's step it found stays, `taken` |
