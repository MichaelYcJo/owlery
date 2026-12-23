# Phase 1: 1798017255-a-closing-release-waits-for-work-the-person-kept

## What this phase found

**What moved.** `apps/desktop/test/daemon-release-left-out.test.ts` holds the cases `frame/design.md` `## Removes` names, their bodies unchanged. Its `describe` title is the one of `daemon-release-settle.test.ts`, so each case keeps its full name. The nested group keeps its own title. The row "GitHub lists its pull request merged" is as before: the change to the stand-in's view of that pull request that `## Removes` states is not part of this move and lands with *Scope* item 5.

**Helpers (the `left to the build` row of `frame/plan.md` *Alternatives considered*).** `OWLERY`, `CLOSING`, `addWork` and `openInto` are read by both files and now stand in `apps/desktop/test/release-settle-world.ts`. `addRouting` and `WAITS_2` are read by the new file alone and stand in it. `tipMoved` and `archiveWork` stay in `daemon-release-settle.test.ts`. A later phase's cases of A1 to A6 land in the new file and take these helpers.

**Comments rewritten (the `left to the build` row on headers).** The headers of the new file, of `daemon-release-settle.test.ts`, of `release-settle-world.ts` and of `release-hold.test.ts` name where the moved cases stand. The proofer reads them.

**A gap of the frame, filled.** `## Rule changes` names the `check:` line of the paragraph on the hold, which now holds the new file. The paragraph opening "Where a repository's setting" in `docs/architecture.md` also says that the settle is read without what a closing release leaves out, and its `check:` line named `daemon-release-settle.test.ts`. The cases that show the settle going on beside left-out work moved, so that line, in both editions, now names the new file too (commit 26c1a00f6). The `check:` line of `docs/aicd.md` that names `daemon-release-settle.test.ts` is unchanged: its paragraph states nothing of what a close leaves out. The reader is the proofer.

**Runs.** No unit and no seam changed, so no `agentic mutate` run and no new case. In `apps/desktop`:

- `node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts` before the move: exit 0, 44 cases passed.
- `node scripts/test-in-electron.mjs <the files node apps/desktop/scripts/tests-reading.mjs prints for the two test files of the move, release-settle-world.ts, release-hold.test.ts and both editions of docs/architecture.md>` after the move: exit 0, 182 passed and 1 skipped. The skipped one is `test/role-session-settle.test.ts`, which runs only under `pnpm run role:run:settle` and spends a real session. The two files of the move hold 30 and 14 cases, whose full names compared equal to the 44 of the run before.
- `node scripts/test-in-electron.mjs test/citations.test.ts` after commit 26c1a00f6: exit 0.
- `pnpm run typecheck`: exit 0.
- From the repository's top, `node scripts/documents-check.mjs`: exit 0.
- From the repository's top, `node scripts/file-sizes-notice.mjs --grew origin/release/next`: it names no file.
