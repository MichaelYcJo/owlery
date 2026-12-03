# Closing memo: 1796195984-the-built-app-files-fail-when-the-window-navigates

## Not verified

| Item | Who must answer |
|---|---|
| closed the ten hosted `app` jobs in a row that pass `test/pane-links.test.ts` and `test/terminal-basics.test.ts` (`frame/design.md` row S6, `frame/questions.md` Q2): they need GitHub's hosted runner under its load, which this machine lacks | the orchestrator, on the pull request once it opens (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) Closed by the settle of release 0.3.3, re-homed to #636, whose first *Done when* item asks this count; its comment of 2026-12-02 says the count broke at nine and starts again. |
| closed the broad gate, `node scripts/gate.mjs`: the whole suite and the typecheck over the tree | executed `agentic gate --base origin/release/v0.3.3 --record` at `18e017ae` against `3be65ee7`, 2026-12-02: BROAD GATE PASSED (`trail/gate.md`) — the orchestrator |
| closed scenario 10's cause, the issue's second *Done when* (`frame/questions.md` Q1): the phase adds the diagnostics and no fix, so the cause waits for the next hosted failure of the scenario, read through the message of `untilSaveAnswers` | a person, who accepts that #636 stays open for it (`frame/questions.md` Q1) Closed by the settle of release 0.3.3, re-homed to #636, whose second *Done when* item asks this cause and which stays open for it. |

## Not done

Scenario 10 has no fix, as `frame/design.md` *Scope* item 5 decides: no run shows its cause, and it passed on throttled pages. The other files' `Page.reload` calls stand as they are (`frame/design.md` *Grounding*, probe 4).
