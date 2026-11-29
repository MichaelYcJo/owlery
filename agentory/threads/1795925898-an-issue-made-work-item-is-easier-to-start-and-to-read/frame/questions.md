# Questions for the planner: an issue-made work item is easier to start and to read (#397, #399)

The judgments the issues left open that the tree answered, each with its grounds where it stands:

- Whether "Assigned to me" needs more than #50's group "Assigned to you": `design.md` *Grounding*, the first row of the table, and `plan.md` *Alternatives considered*, the first two rows.
- Whether the search may run at each pause of the typing, which #50 refused for GitHub's search limit: `design.md` *Grounding*, the second row and the probes, and `plan.md` *Alternatives considered*, the rows on the search.
- Where the found issues stand among the listed ones: `plan.md` *Alternatives considered*, "Found issues after the listed ones".
- Whether the search holds closed issues: `design.md` *Scope*, *Out*.
- How a pane is told the record's path, in any folder and on any head: `design.md` *Grounding*, the row of `docs/architecture.md` *What each session loads* and the last probe, and `plan.md` *Alternatives considered*, the rows from "A paragraph through `--append-system-prompt`".
- Whether the issue field's row of `docs/design.md` goes through `## Rule changes`: `design.md` *Grounding*, the row of principle 8.
- Where this work merges among the release's items: `plan.md` *Overlap with the release*.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Does an interactive Claude Code pane, launched as `claudePaneCommand` launches it, hold both the head's file and the issue's paragraph in its system prompt, as `claude -p` did? The probe of `design.md` *Grounding* ran `claude -p` against a stand-in server; an interactive session needs a terminal and a login, which no subagent has, and no case of the suite runs a real `claude`. The orchestrator or the owner answers it by opening a Claude Code pane of a work item made from an issue on the Owl Chain in the built app and asking the session what its system prompt says of the issue and of the Owl Chain, as #57's pass through milestone 3 does by hand | a measurement | **Both stand**: nothing changes. **One is dropped**: phase 2 takes the alternative *One file per launch* of `plan.md` | Both stand, since the two flags are read by the same command line in both modes | open |
| Q2 | Does `docs/design.md` hold the row "The issue of the "New work item" form" once #50 has merged, or does the row stand only in #50's `## Rule changes`? #50's branch has not merged, and its design puts the row in `## Rule changes`, where principle 8 has the pull request write it | the work | **The row stands**: phase 1 rewrites it in place. **It stands only in #50's design**: phase 1 writes the whole row, #50's text with this work's change, in both editions, and its phase record says so, so the settle reads #50's `add` as written | Phase 1 reads `docs/design.md` on the release branch and does what the row's place calls for | open |
| Q3 | Is the pause of 300 ms the field waits before it reads a number also right before a search, under a person's real typing? It is a feel, found by typing in the built app | the work | **Keep `READ_WAIT_MS`**: one pause for both. **A longer pause for the search**: fewer searches, a slower answer | One pause, `READ_WAIT_MS`, for both | open |
