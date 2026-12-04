# Closing memo: 1796339493-a-person-cannot-run-a-workflow-of-their-own

## Not verified

| Item | Who must answer |
|---|---|
| The broad gate (`node scripts/gate.mjs`, the `Broad gate` of `agentory/config.json`) over the work item's head. The builder does not run it. | The orchestrator, which runs it before the inspection as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states, and closes this row. |
| `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/pane-first-start.test.ts`, which the test listing names for the paths of phases 1, 2 and 3, skipped in each phase's run: each runs only with `OWLERY_PANE_MEMORY=1` or `OWLERY_PANE_FIRST_START=1` and starts a real Claude Code pane. Whether the phases' change moves them is what that run would show. | The owner, who runs a real Claude Code pane for release 0.4.0 ("15개, real은 내가", 2026-12-04, as `frame/questions.md` Q1 quotes it). |
| `apps/desktop/test/role-session.test.ts`, which the test listing names for phase 2's paths, skipped in the built-app suite at `6d5b5913`: it runs only with `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` set, and starts a real `claude`. Whether phase 2's launch from the work item's workflow moves its cases is what that run would show. | The owner, with Q1's run, since it starts a real `claude` ("15개, real은 내가", 2026-12-04, as `frame/questions.md` Q1 quotes it). |
| `frame/questions.md` Q1: a work item whose repository commits a workflow of its own, run through the daemon's chain on a real `claude` login, with each role session carrying the documents and the model its stage names, and refused where the file is. The run starts a role session of a real `claude`, which the owner keeps out of the agents' hands for release 0.4.0. | The owner, on a build of this branch after phase 2, as Q1 states. |

## Not done

| Item | Why |
|---|---|
| Nothing prunes the daemon's folder of role sessions' rules files, `<run folder>/roles`, which now holds one file for each distinct text of a role and stage that a launch wrote (`apps/desktop/src/daemon/adapters/claude-roles.ts#sessionRulesFileName`). A repository whose workflow documents change between launches adds a file for each text. | A prune is a unit the frame does not name, and a file a running session still reads cannot be told from an old one by name alone. A later work item that prunes at the daemon's start, or by the age of the file, would be framed by the framer. |
