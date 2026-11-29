# Questions for the planner: 1795920321-fix-222-the-approval-line-draws-the-route

No row needs a person. The judgments the issue left open, each answered from the tree:

- Whether a place out of the route is left out, dimmed with "Not in route", or kept: `plan.md` *Alternatives considered* rows 1, 2 and 3.
- How the route stands in the view, and in which words: `frame/design.md` *Scope* item 2; `plan.md` *Alternatives considered* row 8.
- Whether a routing's `Planning` `framer` puts the framer on the line: `plan.md` *Alternatives considered* row 4.
- Whether a place out of the route that its records fill still stands: `plan.md` *Alternatives considered* row 5.
- How a line of fewer places is laid out in each theme: `plan.md` *Alternatives considered* row 6.
- Whether the line is drawn from the workflow file instead of a table of routes: `plan.md` *Alternatives considered* row 7.
- Whether the route's words meet the floor of contrast: `frame/design.md` *Grounding*, the row of `docs/design.md` principle 9.
- Which work items draw the crafter's, the proofer's and the inspector's places with no route: `frame/design.md` *Grounding*, the rows of `daemon.ts#workItemOf` and of `approval-line.test.ts:155`.
- Whether `approval-line.test.ts` stays within its layer's budget with two more work items: `apps/desktop/scripts/layers.mjs` at `cd4d93e5` gives the `app` layer 100,000 ms a file, and #376's frame measured the file at 11.0 s on 2026-11-29.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Which views of the screenshot run, beyond the inbox, the view, the parked, finished and lapsed views and the three new ones, show the approval line in their shot, and so changed? The frame cannot tell from the run's code where a column's scroll leaves the section in the shot, and no shot of the build exists yet. | the work | Commit a view whose shot shows the section: the pull request carries every changed view, as `docs/design.md` asks. Leave out one whose shot does not show it: nothing of it changed. | Phase 2 opens each view's shot and commits, in each theme and appearance, every one that shows an approval section, and names in its phase record the views it left out and why. | answered: phase 2's run commits the eleven views whose shots show the line, and names each view left out with its reason (`trail/phases/phase-2.md`) |
