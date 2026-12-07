# Review round 4: 1796628173-a-framer-frames-the-fix-of-a-symptom-without-reading-what-produces-it

```iadd
target: c735132a, fixes 5ea2de0a..c735132a
```

This is the verifying round. It reads the range from round 3's target `5ea2de0a`: round 3's record, the fix `6f9a3cef` (one clause in `CLAUDE.md:29` and one in `apps/desktop/role-bundle/agents/framer.md:207`) and the close `c735132a`. The work item has no frame (`routing.md`, Planning: none). From round 3 this round carried coordinates only: where the two rules stand. It reached each verdict again at the target.

## Findings

None new. The fixed clause was read inside its paragraph, at `framer.md:193-212` and `CLAUDE.md:29`, for a failure a framer would meet.

- Cases the three conditions cover: a source in the repository or one a run of the repository's own adds to frames the change and may offer the narrowing; a source outside the repository with no such run frames the symptom and offers nothing, since the frame already keeps to the symptom; a frame that chooses a wait in place of the change owes the reason sentence and offers no narrowing, since it frames no change of the source. No case falls between the sentences. Read.
- The narrowing's condition now reads the result of the sentence before it, so it cannot drift from that sentence's condition. Read.

## Confirmations

```iadd
confirms: round-3#1
```
What holds: round 3 asked that a framer know whether it may offer the narrowing where a run of the repository's own made the symptom, as in #1011. `framer.md:207` and `CLAUDE.md:29` now open the narrowing sentence "Where the frame frames the change of what produces the symptom", the paste-ready text of round 3, and both of the first sentence's clauses lead to that outcome. The search `git grep -n -F "symptom stands in the repository" -- . ':!agentory'` printed nothing, so no statement of the old condition remains outside the records. The two texts agree clause for clause. Executed and read.

What matched: the fix diff changes only those two lines, and no file other than the record is uncommitted (`git status --short`). The bundle line runs past the paragraph's wrap width, which the prompt names as no finding.

File length: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file is to judge. Executed.

Chains: round 3's finding 1 is closed `fixed` and this round has no finding, so no chain reaches a third finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The five test files that read the two texts and the broad gate at `c735132a`. The orchestrator's claim is 74 passed and a suite that passed, with one built-app file that failed in the whole run and passed alone; this round ran no test | `apps/desktop/test/role-bundle-frame.test.ts`, `node scripts/gate.mjs` | the orchestrator |
| Which step of Owlery's chain writes a person's answer to an `a person` row into a committed frame. Carried from rounds 2 and 3 | `docs/architecture.md:271`, `apps/desktop/role-bundle/agents/framer.md:211-212` | the orchestrator |

This round leaves nothing open. What comes due is the orchestrator's runs on the real path, then its broad run, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; named no file |
| `git grep -n -F "symptom stands in the repository" -- . ':!agentory'` | printed nothing |
| `git grep -n -F "frames the change of what produces the symptom" -- . ':!agentory'` | printed `CLAUDE.md:29` and `framer.md:207` |
