# Phase 3: 1798136105-a-chain-asks-where-a-person-can-answer

## What this phase found

For phases 1 and 2, which are built after this one:

- `user-flow.md` draws the flow `frame/design.md` `## User flow` gives, ahead of the code of phase 2: at this phase's commit, no code gives a work item a request of its own for a question its records hold, and the daemon's chain still asks a work item in no request. The builder of phase 2 reads its paths through "Owlery gives the work item a request of its own" and "Owlery asks you no question before the work starts" against what that phase wrote, and redraws a step the code gives otherwise.
- `changelog.md` is owed by the last phase built. What this phase changed for a reader: the question screen heads each request by when its last question was asked, as "Asked 12 min ago", where it said "Handed over 12 min ago".

The left to the build row on further statements of R1 to R3: the search of R3 at this phase's commit prints the statements it marks `stands` alone. A search of `apps/desktop/src/renderer`, the tests of the question screen and of the screenshots and the two README files for "handed over" and "hand-over", a line's end among the places, found no statement of the head in other words. It is a sample, since no command lists each wording.

`seen red`, the changed cases against the head's words before the change:

```
agentic red --from 69561d3c8 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-questions.test.ts test/question-screen.test.ts'" apps/desktop/src/renderer/view/questions.ts
agentic red: red (exit 1 with the paths as 69561d3c8 holds them, exit 0 at HEAD 46fdbf1ca; 0 of 1 paths did not stand at 69561d3c8, and 0 files of HEAD's were taken out; 110.6s)
```

Mutation claim, over the head without a time and the head with one, in `apps/desktop/src/renderer/view/questions.ts#questionScreen`:

```
agentic mutate apps/desktop/src/renderer/view/questions.ts --replace '? "Asked" : `Asked' '? "Handed over" : `Asked' --replace '? "Asked" : `Asked' '? "Asked" : `Handed over' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-questions.test.ts --bail=1'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

The runs, in `apps/desktop`:

- `pnpm run typecheck`: exit 0.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` with the 94 files `node scripts/tests-reading.mjs` printed for the phase's changed paths outside the records: exit 0, 82 files passed and 12 skipped, which run only under a script of their own. `test/question-screen.test.ts` once more with `OWLERY_TEST_SLOW=1`: exit 0.
- `pnpm run screenshots`: the first run failed, and the second passed, 3 cases and 202 shots. The two shots in `screenshots/` are the second run's. They were read against the row "The question screen" of `docs/design.md`: the head stands in the caption as "Asked less than a minute ago" and "Asked 1 min ago", and the rest of the card stands as the row has it.

The first run's failure, in `apps/desktop/test/screenshots.test.ts`, the case "the screenshots of the built app > draws each view in each appearance of the theme night-watch", opened with: "the window never showed the worktree's file at the finding's line, marked, with the sentence that it differs from the round's commit; the last click aimed at #changes .finding-head button and its press arrived on it, its release arrived on it too, the window heard no blur while the button was down, and no click reached it". It is the lost click of a press on a finding in the Changes tab that issue #1971 holds. The view that failed, `files-finding`, draws nothing of `questions.ts`.
