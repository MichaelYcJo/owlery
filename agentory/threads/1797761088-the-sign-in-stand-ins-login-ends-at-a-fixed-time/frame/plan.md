# Implementation Plan: the sign-in stand-in's login ends at a fixed time (#1683)

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-20 | What produces the failure? A fixed date read against the real clock: the stand-in names `2026-12-20T09:30:00.000Z` as the login's end, and `apps/desktop/src/renderer/view/accounts.ts` words a login whose end has passed as `Signed in, the login may have ended`. The change moves the date past any run's clock, and keeps it fixed, since the cases of the daemon's listing hold the exact value the stand-in names and a time computed from the run's clock would loosen them. | `OWLERY_BACKGROUND=1 pnpm run test:app test/theme-controls.test.ts` at `5db719b3c` on 2026-12-20: 1 failed, 10 passed, at `test/theme-controls.test.ts:343`; `git grep -n '2026-12-20T09:30'` listed the fixture and the cases that read its value. | `CLAUDE.md` *Framing and research*, the rule on what produces a symptom |
| 2026-12-20 | Which prefix the pull request's title takes: `test:`. The change touches the suite's fixture and cases alone. | `git diff --stat origin/release/next`. | the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md`, its prefix vocabulary |
