# Closing memo: 1797542336-the-records-root-marker-names-iadd

## Not verified

| Item | Who must answer |
|---|---|
| closed The issue's second *Done when* item, that the plugin reads both lines, holds from the plugin's release 0.63.0 and not in this repository, and whether every session of this repository runs that release is not known (`frame/design.md` *Grounding* G4 and G5): the framer's probe of 2026-12-18 showed the tag's reader, and no run of this build reached it | Read by the orchestrator on 2026-12-18 at the plugin's tag `v0.63.0` (commit `944c5d7f9`): its `lib/optin.py` sets `MARKER` to the IADD line and `MARKERS` to the IADD line and the AICD line, so the plugin reads both from that release (executed, `gh api` of the file at the tag). This session runs the plugin's release 0.61.1, which reads the IADD line alone, so not every session of this repository reads the AICD line; this work leaves every writer on the IADD line for that reason, and #1480 moves the writer once the sessions run 0.63.0 or later. |
| closed A connected repository's check takes the AICD line only once its workflow names a release of Owlery that carries this work (G6, S9): no run of this build reaches a hosted check of another repository | Re-homed to #1480, the issue that moves the writer of the marker: its second *Done when* item has the setup move a connected repository's workflow pinned before the first release whose check reads both lines, before the daemon writes the AICD line there, so its run on the real path reads such a check. A comment on #1480 names this row. The settle of release 0.10.2. |

## Not done

- **The move of the writer to the AICD line, and the file of its issue.** The issue's third *Done when* item gives the move to a later issue, and a writer that moved now would leave the plugin's release 0.61.1 and every earlier pinned check finding no root (G4, G6). The orchestrator files that issue; this phase writes no `agentory/follow-up.md` row and files nothing (contract rule 6).
- **A `Fast checks` run.** `agentory/config.json` names no such key, so there was no command to run once over the tree.
- **No `### Process changes` table** in `changelog.md`: the work changes what Owlery reads and not how the work runs.
