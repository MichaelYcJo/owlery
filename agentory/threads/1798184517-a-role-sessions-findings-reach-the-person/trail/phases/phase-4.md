# Phase 4: 1798184517-a-role-sessions-findings-reach-the-person

## What this phase found

### Departures and gaps filled

- **The rule says how a kept directory ends.** The rows of `## Rule changes` said that the step keeps the directory and not what the person does who files the issue after the merge. That mark stands in the work item's own worktree, and the settle reads the released record (S25). So the sentence of `docs/architecture.md` on a stage's question with no ruling, and its Korean twin, now cover the step, and `## Rule changes` holds the pair.
- **A step the reader returns carries the line of its block**, as a decision and a question do, since a row of the settle's plan names one. `records-sent.ts` gives the window each field of a step by name, so what the window is sent does not change. Where a case's subject is what a step says, its expectation now lets the line pass, and `decision-record-text.test.ts` holds the line.

### What was read of the ways a finding could leave, or a release stay open

- A step an earlier build left for a round's follow-up issues keeps its directory, by `filing-step.ts`, whatever that build wrote after the opening.
- A step whose block the reader refuses keeps its directory by the refusal, and the steps beside it that read are named too.
- The settle of a release waits for the directories `readSettledAt` names, and a directory with a row is none of them. So a directory kept for a step is named in the settle's plan and in the body of its pull request where it opens one, and the close goes on.
- This repository settles with the plugin's own command, which this phase does not change. `docs/roadmap.md` *Releases and the tracker* names the settle command of Owlery, which prints the row and exits 1, as the read before it.

### The cases shown able to fail

The breaks of `settle.ts` are, in order: no step keeps, a taken step keeps, every step that stands `left` keeps, and only the step for a finding outside the work keeps. The first two were made again under the cases of the removal.

```
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/settle.test.ts" <4 --replace pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (20.4s)
```

```
agentic mutate apps/desktop/src/daemon/settle.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/settle-removal.test.ts" <the first 2 of them>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.8s)
```

```
agentic mutate apps/desktop/src/daemon/decision-record-text.ts --cwd apps/desktop --timeout 1500 --tests "node scripts/test-in-electron.mjs --bail 1 test/decision-record-text.test.ts" <the block's end in place of its line>
red: the cases failed against the mutation (exit 1) (5.4s)
```

### What was run

The files that name the settle, the release's settle or the reader of the record: 80 files at `38b1f0663`, of which 2 failed, each on the line of a block in the expectation of a case. Both cases were corrected in `12122ecda`, where the 4 files that hold them or the changed units passed, 157 cases. `settle-dialog.test.ts` of the layer `app` was run alone there.
