# Inspection: 1797934797-a-sentence-about-the-code-is-read-before-the-inspection

`<case>` stands for `node scripts/test-in-electron.mjs test/added-sentences.test.ts --bail=1`, and `<spread>` for the spread in `inspect` that holds `repair`. Each mutation and each red run was taken in a clone at the audited commit, `agentic mutate` with `--cwd apps/desktop`. The clone's `git status --porcelain` printed nothing before the first run and after the last.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Three breaks of the paragraph and of the repair's bound fail a case | `trail/phases/phase-1.md`, the first `agentic mutate` | `agentic mutate apps/desktop/src/daemon/chain/added-sentences.ts --tests "<case>"` with the record's three pairs | holds: 3 mutants, 3 red |
| The two calls in `prompts.ts` taken out, and the build's commit replaced by the head, fail a case | `trail/phases/phase-1.md`, the second `agentic mutate` | `agentic mutate apps/desktop/src/daemon/chain/prompts.ts --tests "<case>"` with the record's three pairs | holds: 3 mutants, 3 red |
| The call in the prompt of a pass on line comments taken out fails a case | `trail/phases/phase-1.md`, the third `agentic mutate` | `agentic mutate apps/desktop/src/daemon/chain/comments-prompt.ts --tests "<case>"` | holds: red, on the case of S3, which names `line comments` |
| The call in the prompt of a pass on a failed check taken out fails a case | `trail/phases/phase-1.md`, the fourth `agentic mutate` | `agentic mutate apps/desktop/src/daemon/gate-failure-stages.ts --tests "<case>"` | holds: red, on the case of S3, which names `failed check` |
| `repair` taken out, and `repair` printed for an undecided verdict, fail a case | `trail/phases/phase-1.md`, the fifth `agentic mutate` | `agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --tests "<case>"` with `<spread>` emptied, then with `verdict.is !== "cleared"` | holds: 2 mutants, 2 red |
| `repair` printed for a cleared verdict fails a case | `trail/phases/phase-1.md`, the sixth `agentic mutate` | `agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --tests 'node scripts/test-in-electron.mjs test/chain-command-stages.test.ts --bail=1 -t "in the order"'` with `verdict.is !== "undecided"` | holds: red, on the case that opens "runs a chain to an inspection in the order" |
| The cases on the definition, the skill's row and the rewritten sentence were seen red | `trail/phases/phase-1.md`, `agentic red` | `agentic red --from 0788e8f4b` over `apps/desktop/role-bundle/agents/crafter.md` and `apps/desktop/role-bundle/skills/inspection/SKILL.md`, running `test/added-sentences.test.ts` and `test/role-bundle-review.test.ts` | holds: exit 1 with the paths as `0788e8f4b` holds them, exit 0 at HEAD; three cases failed, one for each text |
| The cases on an earlier session's commits of a pass were seen red | `trail/rounds/round-1.md`, the close of finding 3 | `agentic red --from 896201046` over `apps/desktop/src/daemon/chain/added-sentences.ts` and `apps/desktop/role-bundle/agents/crafter.md`, running `test/added-sentences.test.ts` | holds: exit 1 with the paths as `896201046` holds them, exit 0 at HEAD; the case on the three prompts and the case on the definition failed |
| Both prompts of the real crafter's run held the paragraph above the heavy runs | `gaps.md`, the closed row | a read of the prompts in the run's kept `sessions.json` | holds: both hold it directly above "Heavy runs since". The run itself was not taken again, and what the session did after its last commit was not opened here |
| No phase is told any more that it reads nothing of its range | `frame/design.md` `## Removes`, both rows | `git grep -n -i -E "no read of its range\|phase('s)? (range\|diff)\|reads? (nothing\|none) of its" -- . ':!agentory/threads'`, a sample | holds: the definition and the case that pins it hold the rewritten sentence alone |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Narrowed on 2026-12-22*, item 1: the prompt of each crafter stage named there names the stage's commits and the places, and has the crafter read each sentence against the code before it hands back | `apps/desktop/src/daemon/chain/added-sentences.ts#addedSentencesLine`, called in `prompts.ts#buildPrompt`, `prompts.ts#fixPassPrompt`, `comments-prompt.ts#commentsPrompt` and `gate-failure-stages.ts#failurePrompt`; the rule in `apps/desktop/role-bundle/agents/crafter.md` | holds: the four prompts name the commits of the phase or the pass, `changelog.md`, documents, docstrings, comments, definitions and messages |
| *Narrowed on 2026-12-22*, item 2: after a `withheld` verdict in a pane, the chain command hands the session the reason whole, with a sentence that the repair changes only what the reason names | `apps/desktop/src/daemon/chain-command-stages.ts#inspect`, `apps/desktop/src/daemon/inspection-records.ts#verdictOf`, the row `inspection` of `apps/desktop/role-bundle/skills/inspection/SKILL.md` | holds: `says` is the reason uncut, and `repair` states the bound |
| *Cut*: no list of each sentence, no marks on four words, no naming of a repair's added words, and no repair in the daemon's own chain | the diff outside the work item's directory | holds: it adds none of them |

## Notes

No note.

```aicd
target: 495ad0728b19da46f37e2ca74c5f610254bd947b against f8fd15c39f4b2c592ebf1259f2cfa018ef12a760
Verdict: cleared
```
