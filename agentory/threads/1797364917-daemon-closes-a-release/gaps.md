# Closing memo: 1797364917-daemon-closes-a-release

## Not verified

| Item | Who must answer |
|---|---|
| The suite of the desktop app, its lint and its typecheck over the tree: phase 1 ran the cases it names and the files `tests-reading.mjs` lists for its paths, and the broad gate is the orchestrator's (contract rule 2) | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* |
| The screenshot run of `pnpm --filter @owlery/desktop run screenshots`: phase 1 changes `apps/desktop/src/shared/protocol-release.ts`, a path the `screenshots` entry of `Check inputs` selects, and no row the dialog draws, so no shot was taken or compared | phase 3's builder, whose *Verified by* cell takes the run |
| `closingIssues` in `apps/desktop/src/daemon/release-close.ts` reads GitHub's closing keywords as the documentation states them (`frame/design.md` G7). No run put one description to GitHub and compared the issues it closes with the ones `closingIssues` returns, since a description only takes effect in a pull request into the default branch | phase 2's run on the real path, which prints the `Closes` lines of H3 for `release/v0.8.0` beside `gh pr view 1330 --json closingIssuesReferences`; its builder and then the orchestrator |
| A title in a line `- #<number> <title>` of the release's pull request body can carry a closing keyword before an issue (`fix #12 …`), which GitHub may read as a closing line of its own, and no run showed whether it does | phase 2's builder, who writes the pull request through the person's `gh`, or the orchestrator by a correction row of the frame |

## Not done

Nothing of phase 1's scope was left. The window still reads a release that reads `closing` or `closed` as one a later build kept, since the dialog's rows are phase 3's (`frame/plan.md` *Phases*), and no code moves a release past `open` before phase 2.
