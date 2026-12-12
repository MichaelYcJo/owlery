# Closing memo: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

## Not verified

| Item | Who must answer |
|---|---|
| Phase 2's run of the test files that read `apps/desktop/package.json` and `pnpm-lock.yaml`, which the phase changed to add `@codemirror/commands`: `node apps/desktop/scripts/tests-reading.mjs` names every test file of the suite for those two paths, so the set is the whole suite, which contract rule 2 gives to the broad gate, and a dependency's change is the broad gate's in `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. The phase ran the 54 files the listing names for its other paths (`trail/phases/phase-2.md`) | the orchestrator, at the work item's first broad gate, which runs every test file, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take the run and close this row |

## Not done

- **A change of a headless session does not send the lists, so `handHeld` can read late for a session outside a chain.** `daemon-role-sessions.ts#RoleSessionsSubject.headlessChanged` sends `headless` alone, and the lists carry the hold of a working session only at their next send. At `f4cd26d57` the daemon starts a headless session outside a running chain only where a case calls `Daemon.startRoleSession`, and the save's refusal in the worktree's turn answers the late read (E11), so the phase added no send of the lists to each change of a headless session, which would send them at every change of a session's usage and state. The orchestrator filed it as #1211.
- **A save replaces the file by a new one.** The file's inode changes, a hard link to it is cut, and its owner, its access list and its extended attributes are not carried; a folder that takes no new file refuses the save. A daemon killed between the write and the rename leaves `.<name>.owlery-save-<hex>` beside the file, which the chain and the broad gate then count as an untracked change. The frame leaves the write to the build, and a write in place would leave half a file at such a kill (E16). The orchestrator filed it as #1212.
