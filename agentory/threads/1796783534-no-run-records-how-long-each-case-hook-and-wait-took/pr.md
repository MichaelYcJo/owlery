Closes #1141
Part of #1026

- "Which prefix the pull request's title takes, and which issues it closes: `test:`, closing #1141, part 2 of `#1026`" (`frame/plan.md` *Judgments of the run*, Judgment)
- "The diff changes the suite's harness and its hosted job alone: a reporter and a setup file write how long each case, hook and wait took where `OWLERY_CASE_TIMES` names a file, a case Vitest ends at its limit names the waits it still awaited, each hosted `unit` shard and `app` job keeps that record as an artifact of its own, and `limits.mjs` lists every place in the suite that sets a limit; nothing a person runs changes, so `test:` is the prefix, as #1145 took for part 1. Each *Done when* item of #1141 is met at HEAD: the record and the naming (phase 2, rounds 1 to 3), the hosted artifacts read from draft #1147's run, and the lister run from the repository's top (phases 1 and 4)" (`frame/plan.md` *Judgments of the run*, Grounds)
- "The hosted record (A4, H2) is shown by a run of `check` on GitHub's macOS runner, which neither the build's machine nor the framer's environment has. This is Q3 of #1026's frame at `cbdbca1d`, which #1141's *Scope* hands to this work." (`frame/questions.md` row Q1, Question)
- "**The orchestrator's draft pull request.**" (`frame/questions.md` row Q1, Default until answered)
- "Seven test files run only under their own variables, and the broad gate skips them whole. They read this work's setup files (`hook-times.ts`, `running-case.ts`). The implementer ran every case of them that needs no signed-in account or real agent session (`trail/phases/phase-4.md`). Seven cases remain: `pane-session.test.ts`'s one, `role-session.test.ts`'s five `OWLERY_ROLE_RUN` cases, `pane-memory.test.ts`'s two real-pane cases and `pane-first-start.test.ts`'s account case. Each spends a signed-in account's usage, which no agent holds." (`frame/questions.md` row Q2, Question)
- "**Leave them to their own runs.**" (`frame/questions.md` row Q2, Default until answered)

🤖 Generated with [Claude Code](https://claude.com/claude-code)
