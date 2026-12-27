# Review round 9: 1798184517-a-role-sessions-findings-reach-the-person

```aicd
target: 46c442f54, fixes e0dd0b32c..46c442f54
```

The verifying round over `713437a10`, which closes round 8's finding and mends its nits, and over `46c442f54`, which records the close and mends the second sentence of S15. Both change text alone. The close holds, and the round leaves nothing open.

## Findings

## Confirmations

```aicd
confirms: round-8#1
```
What holds: `docs/architecture.md:589`, `docs/architecture.ko.md:589` and the two `to:` lines of `frame/design.md` say that one step files an issue for each finding sent on but those the orchestrator said cost a `convenience`, and that one step keeps those. `apps/desktop/src/daemon/chain/settlement.ts:421-422` splits the findings so, and `docs/aicd.md:135` and its Korean edition say the same. An `unsettled` finding, and one whose cost nobody said, is filed by each of them. Each `to:` line holds the text its document has.

What matched: the sentences that mend round 8's nits. *Scope* item 7, the opening of R3 and the row of phase 5 in `frame/plan.md` give the same split. S15 says that no filing step is written where each finding costs a `convenience`, and no kept step where none does, which is where `putOffSteps` gives null for each.

What matched: the class, by a listing in place of a word search for the old text. The listing took each sentence of the files git tracks under `docs/` and `apps/desktop/role-bundle/`, of `changelog.md` and of `user-flow.md` that holds `follow-up`, `convenience`, `unsettled` or "Kept findings", in any case and in the singular too, and in the Korean editions 불편, 후속 이슈 and the wordings of 목록에 두다 as well. I read each sentence it gave against the code. None says that a finding is kept whose word is not `convenience`, that a line counts a kept finding, or that a step that files is on no line. The listing cannot give a sentence that states the fact with none of those words. `changelog.md` and `user-flow.md` were read whole in round 8 for that, and neither changed since.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole and the lint, since this round ran no case | `gaps.md` row 1 | the broad run |

## Probes

| Command | Result |
|---|---|
