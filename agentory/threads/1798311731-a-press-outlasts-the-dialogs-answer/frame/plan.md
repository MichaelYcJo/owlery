# Implementation Plan: a press outlasts the answer the dialogs that remove work wait for (#2071)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take each answer through the window's hold | a press longer than the ten seconds the hold lasts after the window lost the focus draws under it, as every other hold does | chosen: it is what the settings dialog and the dialog of the records place do since #1645 |
| Give each dialog a fixed height, so no answer moves its buttons | the lists these dialogs hold differ by a line or by a hundred, so a fixed height leaves an empty dialog or cuts one | rejected |
| Merge `main` into the release branch | the ruleset of the release branches allows a squash merge alone, so the join would be lost at the merge, or the ruleset passed by | rejected: the change comes in by this work's squash merge, and the release's own branch holds the join |

No choice is left to the build.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | the four dialogs keep a press over the daemon's answer and over an agent's begin or end; *Scope* 1 to 4, R1, R2 | `node scripts/test-in-electron.mjs --project app test/dialog-headless-hold.test.ts test/menu-dialogs.test.ts test/archive-dialogs.test.ts` in `apps/desktop`; `node scripts/documents-check.mjs` | done |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2073 | none: it changes `.github/workflows/check.yml` and `docs/testing.md` | either | neither reads what the other writes |

## Operational impact

None.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | Which prefix the pull request's title takes: `fix:`. A click a person makes was lost and now arrives. | `git diff --stat origin/release/next`: two modules of the window beside #1925's | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
| 2026-12-27 | Can the two cases fail? Yes. With the change of `removal.ts` and `restore.ts` taken out both fail, at "the last click aimed at #delete-cancel and its press arrived on it, its release landed on form#delete-form" and at the same words for "#remove-cancel"; with `restore.ts` alone taken out the second fails at "#restore-cancel"; with #1925's change of `renderer.ts` taken out the first fails with every list drawn again. | `node scripts/test-in-electron.mjs --project app test/dialog-headless-hold.test.ts` in each of the three states, and 2 passed with the whole change | the plugin's `skills/agent-contract/SKILL.md`, rule 15 |
