# Review round 34: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 7b098a4970eedac5885c08e33802e14384eb0661, fixes 696bf2259..7b098a497
```

The round reads one commit, which changes words alone: what becomes of a ring while branches are not read. It opens no finding. Round 33 closed none, so there is no close to confirm.

## Findings

None.

## Confirmations

**The sentence, held against random states.** The round gave `RingsSubject` 37,175 random states that hold a ring, each once at a start that makes its lists before it read some or all of the branches, and once over reads that git failed. They held up to seven work items, several of one issue in two thirds of the draws, two repositories, two bases, and archived and merged ones.

| The open work items of the issues on a ring | States | What became of a ring |
|---|---|---|
| all stood on one ring | 35,096 | none ended and none was told again |
| some stood on different rings | 2,057 | changed in 3,294 of the 4,114 tries, and was told again in 1,342 |
| some stood on a ring and some on none | 22 | ended in 36 of the 44 tries, and was told again in each of the 36 |

What matched: the sentence covers every state in which a ring was told again. "Change" is the second row and "end" is the third. In each of the states the rings were the ones from before once every branch was read, and no ring was told twice at one start. No notification named a ring that did not stand.

In one state of the first row the order of a ring's four issues changed for one work item, and the ring was told no second time. A ring is known by its issues (`rings.ts#ringKey`), so it is the same ring.

What matched: the header of `daemon-rings.ts`. Every work item that stood on a ring and whose plan was not known kept exactly the issue after its own on each ring of its repository and base, those of the other work items of its issue among them. Every one that stood on none kept none.

What matched: the two editions of `docs/architecture.md:738` say the same, each changed sentence reads on from the one before it, and the limit in `gaps.md` names the same states.

**No other sentence says the old thing.** The round read each sentence this part wrote on a ring told once, kept or ended, in `docs/`, `apps/desktop/src` and the work item's records. `repositories.ts:54` says that no later daemon tells of a ring again "while it stands", and `changelog.md:14` that you hear of a ring again "if it ended and came back". Both hold with the new words, by which the ring ends or changes in the lists until the branches are read. What is left stands in the record of the phase, and is the first nit.

Cases that drive another program: none. The range changes no test file.

## Nits

| What differs | Location |
|---|---|
| "a work item whose branch is not read yet does not end it" holds only where the work items of one issue all stood on one ring, which `gaps.md` and both editions now say | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/trail/phases/phase-8.md:22` |
| "and it is then told once more": a ring that changed is told once more in some of these states and not in each, which "can be told once more" of both editions says | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:125` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop`, which the phase hands over as `unverified` | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:86` | the orchestrator, by the broad run |

## Probes

The probe file stood in the round's clone, in `apps/desktop/test`, and ran alone by `node scripts/test-in-electron.mjs`.

| Command | Result |
|---|---|
| `test_tmp_ring_limit.test.ts` L1: 150,000 draws of work items, of which 37,175 hold a ring, with the lists made before the branches were read and over failed reads, and then with each branch read | the table above; no work item kept another wait than the header says |
