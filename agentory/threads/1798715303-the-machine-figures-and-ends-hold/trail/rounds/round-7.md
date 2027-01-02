# Review round 7: 1798715303-the-machine-figures-and-ends-hold

```aicd
target: 82a0f992dc7442077961e7ee0a8324a4e3e5a7d1, fixes 98945491f9d53d83c48b759566e6f8d68b9f8ae0..82a0f992dc7442077961e7ee0a8324a4e3e5a7d1
```

A verifying round over d9bd1fef1, which mends one sentence in four places, and over the merge of the base, 82a0f992d. Round 6 left no finding, so no earlier close is answered here. The round read and ran no case: no code of the branch changed.

## Findings

None.

## Confirmations

What matched: the mended sentence. Before phase 5 the limit counted the wait of the suite's launcher, which comes before vitest starts, and the gate's documents' leg, its check of the records and its typecheck come before that wait (`scripts/gate.mjs`, `scripts/gate-course.mjs`). So a gate stopped in the wait had run those and no test, which is what both editions of `docs/architecture.md` and the changelog now say. The header of `gate-limit.ts` says that a gate could be stopped while it only waited, which is true of any command. The two editions say the same. No other statement of phase 5 in the code, the tests or the policy documents says that nothing ran.

What matched: the merge drops nothing of either side. Git made it with no resolution by hand. In each file both sides changed, which are `daemon.ts`, `gate.ts`, `gate.test.ts`, both editions of `docs/architecture.md` and of `docs/testing.md`, and `scripts/suite-reads.mjs`, the merged file holds each side's changed lines as that side had them.

What matched: the two sides hold together.

- `gate.ts`: the base starts the login shell in the person's home, and the branch took `GATE_LIMIT_MS` out to `gate-limit.ts`. The base brought no new reader of that constant, and none of its old place is left.
- `daemon.ts`: the base moved the import of `checkoutsFrom`, and the branch changed the comment of `gateLimitMs`.
- `daemon-gate.ts`, `chain-command-stages.ts`, `gate-folder.ts` and `repository-file.ts` are as the branch left them.
- The base's rule on where Owlery starts `git` and `gh` leaves a check's command in the work item's worktree, as the gate starts it. The gate's folder and its variables stand outside that rule.
- The base's `stand-ins.ts` changes a stand-in named `git` alone. The one `chain-command-gate-waits.test.ts` makes is `ioreg`.
- The base's line of `suite-reads.mjs` and the branch's name different files, and the base changed no module the launcher loads.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the merged tree passes the typecheck and the whole suite | `gaps.md` *Not verified*, row 4 | the orchestrator, by the broad gate |
| Whether the first item of the issue's *Done when*, one turn for a set of breaks, is still to be built | `frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff --name-only 82a0f992d` | no file |
| for each file both sides changed, the changed lines of `git diff -U0` from the merge base to one parent, against those from the other parent to the merge, compared by their hash | the same, for both sides of all eight |
| `git grep -nE "GATE_LIMIT_MS\|gate\.limit\b\|with nothing run" 82a0f992d -- apps scripts docs` | the constant in `gate-limit.ts`, its case and two comments that name its new place; no statement of a gate stopped with nothing run |
