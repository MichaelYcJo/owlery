# Closing memo: 1797234242-the-inbox-does-not-show-a-release-whose-github-release-still-waits-as-a-draft

## Not verified

| Item | Who must answer |
|---|---|
| The full suite, the repository-wide typecheck and the screenshot run at phase 1's tree: this phase ran the files the *Verified by* cell names and `pnpm run typecheck` only | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*; the broad gate |
| closed The daemon's entry `apps/desktop/src/daemon/main.ts` turning the switch on: held by the one run on the real path, and by no case of the suite until phase 2's built-app case | `agentic mutate src/daemon/main.ts --replace 'draftReleases: true,' 'draftReleases: false,' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts --bail 1"` in `apps/desktop`, run at 44c9da9b6, printed `red: the cases failed against the mutation (exit 1)`: the built-app case `test/draft-releases-view.test.ts` fails without the switch. It shows the entry's switch only, and no other part of the item. |
| Survivors of `agentic mutate` over `apps/desktop/src/daemon/daemon-drafts.ts`: the close-or-removed check after a read, the body of `dropped`, and the `clients.size` checks of `added` and `tick` (and one mutant, `pushes: true`, with no verdict) (the failure term of `changed` is held since `cbbda4a8b` by the D7 case) | the round's proofer, who judges whether a case is owed |
| The first run of the 309-file set failed `diff-view`, `files-view` and `daemon-restart` on a loaded machine and passed in a later run of those files: not run again in the whole set | the orchestrator, at the broad gate |
| The full suite, the repository-wide typecheck and the screenshot run at phase 2's tree: this phase ran the 57 test files `tests-reading.mjs` printed for its paths, `pnpm run typecheck`, and one screenshot run of the first theme | the orchestrator, `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*; the broad gate |
| The shots of the view `drafts` in the themes Register and Desk, which draw a row's edge differently from Night watch (`--line-edge`): a run of two themes takes 276 shots, and on this machine a theme's 138 shots took 134 s of the case's limit of 300 s, so I stopped a run of Register after 52 shots, and no shot of either theme is committed | the orchestrator, whose screenshot run takes each theme in a run of its own where it needs them |
| The group's sentence of a failed read and the group where the person's `gh` is logged out, as a shot: no view of the scene draws them, and `test/draft-releases-view.test.ts` reads their text in the built app | the round's proofer, who judges whether a view is owed |

## Not done

The shots of the view `drafts` in the themes Register and Desk (see *Not verified*), and a view of the group's sentence of a failed read. The group, its rows, its press, the forms and the scene's stand-in are built.
