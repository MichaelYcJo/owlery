# Review round 23: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: bff16c597, fixes b973cbfc1..bff16c597
```

The round reads the words the inspector asked for, in phase 7 (#2107), against the code and each other. Round 22 left no finding to answer, and the range holds no merge. It changes no code but one docstring, and no case.

## Findings

None.

## Confirmations

What matched: whether each changed sentence says what the code does.

- The release note says that the agent's reason can reach a milestone or a pull request. The grounds go into the milestone's description (`apps/desktop/src/daemon/release-opening-proposal.ts`, `apps/desktop/src/daemon/release-number.ts`) and into the body of the release's pull request (`numberParagraph`). The tag's message is `Release <version>` alone (`apps/desktop/src/daemon/release-close.ts` `releaseTagOf`), so leaving the tag out is right, and F12 of `frame/grounding.md` names the same two places.
- Line 165 of `docs/architecture.md` says that the making of a worktree keeps the hooks but for a settle's and a judgment's. Those two are the kinds `apps/desktop/src/daemon/session-worktrees.ts` makes with `hooks: "none"`. A creation, a restore and a ready worktree name no such thing and keep them. The head comment of `apps/desktop/src/daemon/git-hooks.ts` says the same.
- Line 748 says that the reads of other releases do not wait for the session, and wait while git makes its worktree. `ReleaseNumberSubject.step` awaits the making inside the read and follows the session outside it, and the reads of a close run one after another (`apps/desktop/src/daemon/daemon-release-close.ts` `queue`).
- The Korean edition says the same as the English one in both places.
- The docstring of `withoutHooks` names the making and the removal of a worktree for one session, and both call it so (`apps/desktop/src/daemon/session-worktrees.ts`).

What matched: whether what worked before still works, and whether the tests protect the change. The range changes no behaviour, and touches no seam, so no break is owed.

The two edits of the frame hold: no phase but 4, 5 and 6 changes a flow that *User flow* lists, and the row on the orchestrator's judgment is the one phase 7 wrote, in both editions.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The proposal's views of the screenshot run | `gaps.md` row 3 | the orchestrator |
| The suite, the lint and the typecheck | `gaps.md` row 4 | the orchestrator, by the broad run |

## Probes

| Command | Result |
|---|---|
