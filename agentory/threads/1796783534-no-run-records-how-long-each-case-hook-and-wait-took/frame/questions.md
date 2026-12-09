# Questions for the planner: no run records how long each case, hook and wait took (#1141)

What the issue left open and the tree or a probe answered, so that nobody reopens it:

- What produces the symptom, and whether it stands in the repository: `frame/design.md` G1.
- Which fields the record holds, and how it is paired with #1030's record of the same run: H1, standing on G2, and the row of `frame/plan.md` *Alternatives considered* on the fields.
- Where each hosted job keeps the record, and why apart from the times artifact: H2, standing on G2, and the rows on the artifact.
- How a hook's and a case's times are read, and why the record holds no hook's limit: G3, G12, and the rows on timing each hook and each try of a case's body.
- Whether a wait's call site names the line of the source: G4.
- Where a case's pending waits are read once Vitest ends it: G5, and the row on the mark.
- How the class of places that set a limit is listed whole, and which kinds the one command prints: G6, H3, and the row on the kinds.
- Which clock readings this work records, and which it leaves to #1142: *Scope* item 5, and the rows on the readings.
- How the phase that builds the record stands on #1026's part 1, merged as #1145: `frame/plan.md` *Overlap with the release*.
- Which of the places phase 1's `gaps.md` *Not done* named the lister takes, and which it leaves to #1142: the rows of `frame/plan.md` *Alternatives considered* on a helper's timeout, a string's timer, `pause` and a daemon's option.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | Who takes the run of `check` that shows the hosted record | The hosted record (A4, H2) is shown by a run of `check` on GitHub's macOS runner, which neither the build's machine nor the framer's environment has. This is Q3 of #1026's frame at `cbdbca1d`, which #1141's *Scope* hands to this work. | a person | **The orchestrator's draft pull request.** The orchestrator opens the branch as a draft pull request into the release branch, as `docs/testing.md` *`check` on GitHub* has a head read on the runner before the inspection, and downloads H2's artifacts of one attempt. **A person runs it.** The owner starts the run and hands the artifacts on. | **The orchestrator's draft pull request.** | open |
| Q2 | Who runs the skipped files' cases that need an account | Seven test files run only under their own variables, and the broad gate skips them whole. They read this work's setup files (`hook-times.ts`, `running-case.ts`). The implementer ran every case of them that needs no signed-in account or real agent session (`trail/phases/phase-4.md`). Seven cases remain: `pane-session.test.ts`'s one, `role-session.test.ts`'s five `OWLERY_ROLE_RUN` cases, `pane-memory.test.ts`'s two real-pane cases and `pane-first-start.test.ts`'s account case. Each spends a signed-in account's usage, which no agent holds. | a person | **Leave them to their own runs.** The release goes out with these cases unrun under the new setup files; the next person who runs `pnpm run pane:run` or a role run sees any change. **A person runs them now.** The owner lends the account and runs the four files' cases before this work merges. | **Leave them to their own runs.** | open |
