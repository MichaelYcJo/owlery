# Implementation Plan: the pull request check reads a run's on-base lines (#1687)

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-20 | What produces the refusal? The run block of `pr-check/lib/fields.py` was taken from AgenticSeal 0.38.4 and holds `run:`, `plugin:` and `check:` alone, while the plugin's gate this repository runs, AgenticSeal 0.64.0's, writes `grew:`, `on-base:` and `on-base-by-hand:` between `run:` and `plugin:`. The daemon's reader, `apps/desktop/src/daemon/record-blocks.ts#RUN_BLOCK`, mirrors the check's and refuses the same lines. The change takes the three lines into both readers in the plugin's spelling and order, read for shape alone; the gate record of #1122's first part, which holds such a block, stays as written. | `gh run view --log-failed` of #1685's `inspection` run: ``on-base-by-hand: `apps/desktop/test/theme-controls.test.ts` `` is no field of a run block; AgenticSeal 0.64.0's `lib/fields.py#RUN_BLOCK`. | `CLAUDE.md` *Framing and research*, the rule on what produces a symptom; the plugin's `skills/core/SKILL.md` *The rule a mechanism is kept against*, on a script that reads a form's lines in its spelling and decides nothing on what it does not judge |
| 2026-12-20 | Which prefix the pull request's title takes: `fix:`. The check refused a record the plugin's gate writes, which it is meant to read. | `git diff --stat origin/release/next` | the plugin's `skills/commit-pr-convention/SKILL.md`, its prefix vocabulary |
