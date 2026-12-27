# Phase 2: 1798312222-a-settle-takes-only-what-its-release-finished

## What this phase found

### What phase 3 reads

`apps/desktop/src/daemon/memo-openings.ts#answererOpening` gives `{ kind: "laterPart" }` for the `answerer:` of a row of H6, whose spelling is `ANSWERER_OPENINGS.laterPart`. It reads no `state:`, so H2's reader takes the rows of `apps/desktop/src/daemon/closing-memo.ts#readClosingMemo` whose `state` is `open` first, as `memo-hold.ts#openRowsHeld` does.

`apps/desktop/test/chain-roles.ts#memoOf` writes a memo with such a row: `memoOf({ answerer: "a later part: <words>" })`.

### Departures and gaps filled

- **The skill names the kinds of an open row without a count.** R4 has "one of the five spellings below", "none of the four kinds above" and the sentence on the kinds that stand open at the inspection rewritten. They now read "one of the spellings below", "a row of no other kind of this list" and "A row under `before the inspection` does not stand open at the inspection, and a row of each other kind does", and the inspector's "with none of the five" reads "with no opening of the memo's form", so the next opening makes none of them false.
- **A part is named or not named one by one, a gap of the frame.** H2 gives when a plan names a part, and H6 owes the row where the plan names none. A work item can leave two parts of which one alone is a phase of its plan. The texts owe a row for each part that no open phase of such a plan brings, judged against S25, whose finding is on the part. The builder, the proofer and the inspector read it, and no program does.
- **An item of the issue that such a part brings is no reason of ground (a), a gap of the frame.** The inspector's definition freed only an item the person's answer took out. Where the issue itself leaves the item to a later pull request, the commit does not do it, and the one-line mend of the memo that S25 gives would not have cleared the work. The inspector reads it.
- **What went to an issue of its own owes no row, a gap of the frame.** The sentence keeps an item handed to another issue apart from a later part of this work item, whose directory has to stay. The builder reads it.
- **The finding on a part named nowhere is a `must` of the kind `acted-on record`, located at `gaps.md`, a gap of the frame.** The records' default is `should`, which the orchestrator may put off past the merge, and after the merge a settle can remove the directory. The proofer and the orchestrator read it.
- **`apps/desktop/role-bundle/templates/records/sdd-gaps.md` says the same of the block `unverified: none`**, and so do the skill's two sentences and the item of `docs/aicd.md` on a memo with nothing unverified. `agents/crafter.md` sends a builder to the memo's section before its first row, and one with nothing unverified would otherwise have filled in the template without meeting H6.
- **`apps/desktop/test/build-stages.test.ts` quotes the list of the openings too.** R4 has each line of the tests but two files' stand. The refusal that a held row gives names every opening, so its case that opens "stops a phase whose closing memo holds an open row" changed with it.

### The runs

The files `apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, those of the layers logic, process, daemon and pty, ran in one command at `0b00c7348`, the merge of the base. One case failed, the one of `apps/desktop/test/build-stages.test.ts` that the last item above names. It passed at `7308e0525`, which corrects its sentence, in a run of that file with `file-sizes.test.ts`, `citations.test.ts` and `dialog-headless-hold.test.ts`, the last of them a file the merge brought. The files of the layer app are row 2 of `gaps.md`.

The merge of the base met this work in `docs/architecture.md` and `docs/architecture.ko.md` alone, in other rules than phase 1's, and git resolved both.

### The cases shown able to fail

The new case of `role-bundle-frame.test.ts` that opens "tells the builder when the closing memo owes the row", seen red on the texts before the change. Each command ran in `apps/desktop`.

```
agentic red --from eac920574 --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts --testNamePattern='tells the builder when the closing memo owes'" --timeout 3600 role-bundle/skills/implement/SKILL.md role-bundle/templates/records/sdd-gaps.md
agentic red: red (exit 1 with the paths as eac920574 holds them, exit 0 at HEAD a0455b988; 0 of 2 paths did not stand at eac920574, and 0 files of HEAD's were taken out; 7.4s)
```

The new case of `role-bundle-review.test.ts` that opens "has the round write a finding, and the inspector withhold", seen red on the review skill before the change, and then with the three cases whose sentences the change rewrote on the inspector's definition before it, where each of the four failed.

```
agentic red --from eac920574 --tests "node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --testNamePattern='has the round write a finding, and the inspector withhold'" --timeout 3600 role-bundle/skills/code-review/SKILL.md
agentic red: red (exit 1 with the paths as eac920574 holds them, exit 0 at HEAD a0455b988; 0 of 1 paths did not stand at eac920574, and 0 files of HEAD's were taken out; 10.8s)
```

```
agentic red --from eac920574 --tests "node scripts/test-in-electron.mjs test/role-bundle-review.test.ts --testNamePattern='has the round write a finding, and the inspector withhold|tells the inspector which openings|six grounds|read the change against the issue'" --timeout 3600 role-bundle/agents/inspector.md
agentic red: red (exit 1 with the paths as eac920574 holds them, exit 0 at HEAD 9213b2d56; 0 of 1 paths did not stand at eac920574, and 0 files of HEAD's were taken out; 7.1s)
```

The breaks of `memo-openings.ts`: the spelling changed, and the kind left out of the ones `answererOpening` tries, under `memo-openings.test.ts`. `<scratch>` stands for the build's scratch folder.

```
agentic mutate src/daemon/memo-openings.ts --replace 'laterPart: "a later part"' 'laterPart: "a later piece"' --replace '["broadGate", "laterPart", "person", "beforeInspection"] as const' '["broadGate", "person", "beforeInspection"] as const' --tests "node scripts/test-in-electron.mjs test/memo-openings.test.ts --bail=1" --timeout 3600 --out <scratch>/mutants-openings
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.3s)
```

The second break again, under the case of `memo-hold.test.ts` that opens "holds no open row whose", and under the case of `chain-memo.test.ts` that opens "stops before the gate over an open row", where the daemon's chain stopped over row 3 of the memo, which no longer said its kind.

```
agentic mutate src/daemon/memo-openings.ts --replace '["broadGate", "laterPart", "person", "beforeInspection"] as const' '["broadGate", "person", "beforeInspection"] as const' --tests "node scripts/test-in-electron.mjs test/memo-hold.test.ts --bail=1 --testNamePattern='holds no open row whose'" --timeout 3600
red: the cases failed against the mutation (exit 1) (13.7s)
```

```
agentic mutate src/daemon/memo-openings.ts --replace '["broadGate", "laterPart", "person", "beforeInspection"] as const' '["broadGate", "person", "beforeInspection"] as const' --tests "node scripts/test-in-electron.mjs test/chain-memo.test.ts --bail=1 --testNamePattern='stops before the gate over an open row'" --timeout 3600
red: the cases failed against the mutation (exit 1) (184.1s)
```

Cases that drive another program:

- `apps/desktop/test/chain-memo.test.ts` "stops before the gate over an open row that says no kind": the reads of the chain's sentence, of its stages and of the head after each start stand on the daemon having stopped or rested the chain, shown reached by `started`, which drops the messages from before the start and waits through `c.chain` under the suite's bound for the state the case names; the memo and the commits the case writes between the starts stand on the chain having come to rest, shown reached by the same wait
- none in `apps/desktop/test/memo-openings.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle-review.test.ts`: values and texts the case reads itself; `apps/desktop/test/memo-hold.test.ts`, `apps/desktop/test/build-stages.test.ts`: git run to its end by the case or by the function it calls
