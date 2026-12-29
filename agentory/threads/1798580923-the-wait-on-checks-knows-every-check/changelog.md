# Changelog: the wait on a pull request's checks goes on until its workflows have ended, and an agent no longer runs every test that starts the app

Issues #2128 and #2025: two changes in how Owlery itself is built. Nothing changes in the app.

- **The command that waits on a pull request's checks no longer passes while GitHub's newest run of a workflow for the commit has not ended (#2128).** `scripts/checks-wait.mjs` passed once every check GitHub listed had passed. GitHub lists a job that needs another only once that one has ended, so the command could pass before the last check stood in the list. It now also reads GitHub's workflow runs of the commit, the newest of each workflow for each event, and goes on until each has ended. It fails where one ended without passing, and it waits where one needs a person's approval. A check that a service outside GitHub's workflows posts can still come after it passed.
- **An agent that builds a part of the work no longer runs every test file that starts the app (#2025).** It runs those it added or changed and those whose cases open a view it changed, and `docs/testing.md` says how it finds them. The first broad gate, the check of the whole work before its inspection, runs every one of them. The rule stands on a count over the records of 394 work items.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-30 | `scripts/checks-wait.mjs`, by which the orchestrator waits on a pull request's checks, also waits for each newest workflow run of the commit, and ends at 1 where one ended without passing. | The list of checks could be green before the last check was in it. | #2128, `CLAUDE.md` *Work items across sessions and machines* |
| 2026-12-30 | A phase and a fix pass run, of the test files that start the built app, those they added or changed and those whose cases open a view they changed, and never all of them. | About 157 work items ran them all at a phase's end, and about ten found a failure of their own there, nearly always in a file whose cases open the changed view. | #2025, `docs/testing.md` *The runs of a work item* |
