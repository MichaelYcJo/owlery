# Closing memo: 1796198833-a-role-sessions-file-tool-read-waits-for-a-real-run

## Not verified

| Item | Who must answer |
|---|---|
| scenario 5 of `frame/design.md`: the case on an older supported Claude Code, `OWLERY_ROLE_CLI=<path> pnpm run role:refusal`, where a worktree read may differ from 2.1.334; no older CLI stands on the build's machine | the orchestrator, where an older CLI stands on its machine (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| the broad gate, `node scripts/gate.mjs`: the whole suite, the typecheck and the lint over the tree | the orchestrator (contract rule 2) |

## Not done

The two `## Rule changes` operations of `frame/design.md` are not applied: they go with the settle, as `frame/plan.md` *Phases* says. The run shows Claude Code does not ask the daemon at all for a read inside the session's folders, which is more than the `to` sentence says (that the daemon does not refuse it); the sentence is true as written.
