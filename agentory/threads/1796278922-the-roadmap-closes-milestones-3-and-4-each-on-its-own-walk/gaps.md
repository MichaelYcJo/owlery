# Closing memo: 1796278922-the-roadmap-closes-milestones-3-and-4-each-on-its-own-walk

## Scope confirmation

The plan is issue #722's *Done when*, as `routing.md` states: both editions of `docs/roadmap.md` state that the owner's walks of milestones 3 and 4 run together after milestone 4 is built, in `owner: by hand`, with the owner's words and date, and that milestones 3 and 4 close on their agent work; and the descriptions of the GitHub milestones 3 and 4 say the same.

## Not verified

| Item | Who must answer |
|---|---|
| closed The whole suite, the repository-wide lint and the typecheck in one run: the broad gate | executed `agentic gate --base origin/release/v0.3.4 --record` at `78271988` against `e71a17ad`, 2026-12-03: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |
| closed The work item's `check` on GitHub at the pull request | the orchestrator, at the pull request. Closed by the settle of release 0.3.4, answered: every check GitHub ran on this pull request (#723) at its head `61a7fff5` passed, `check`, `records` and `inspection` among them, with `unit` and `app` skipped for a change of documents and records alone (workflow runs 47051600432 and 47051602112), before its merge on 2026-12-03 |

## Not done

The descriptions of the GitHub milestones 3 and 4 were rewritten on 2026-12-03 through the GitHub API, outside the tree; `gh api repos/MichaelYcJo/owlery/milestones/3` and `/4` show them. The roadmap's tables of releases keep their rows as they were: each states what its release held when it shipped.
