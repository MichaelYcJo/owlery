# Closing memo: 1797457410-skipped-check-stored-as-passed

## Not verified

| Item | Who must answer |
|---|---|
| The pin's clone of the tag, `git clone --depth 1 --branch v0.10.0`, run after the release's close: no tag `v0.10.0` stands before the release pull request merges into `main` (`frame/design.md` G9), so the clone of the tag first reaches a tree only after that merge. The fallback clone of `--branch release/v0.10.0` is answered: the crafter ran it at `1ba41b1dd` on 2026-12-17 and it exited 0 with a tree holding `agentory`, `apps` and `docs` (`trail/phases/phase-1.md`). | the orchestrator, at the close of release 0.10.0, after it pushes the annotated tag `v0.10.0`: it runs the clone of the tag in its scratch directory and reads exit 0 and a tree holding `agentory`, `apps` and `docs` |
| closed S7: GitHub's own answer for a skipped job reads `skipped`. `viewPullRequest` of `apps/desktop/src/daemon/github.ts` at 93564c5c3, bundled with esbuild from a `test_tmp_read.ts` in the crafter's scratch folder and run through the person's own `gh` on 2026-12-17, read `https://github.com/MichaelYcJo/owlery/pull/1378` and printed `checks` `passed`, `listCount` 7, `unit`, `app` and `slowdowns` as `skipped`, and `changes`, `records`, `check` and `inspection` as `passed`. The run read the pull request alone and wrote nothing to GitHub. | the crafter, in phase 2 |
| closed The built app's case does not show the line's second row saying "Checks passed, 1 skipped": a work item whose inspection stands cleared shows "Cleared" there (`apps/desktop/src/renderer/view/line.ts#lineText`, the `cleared` row). The case reads the view's result and its rows, and the `logic` case of `apps/desktop/test/view-line.test.ts` holds the line's words. | Round 1's record (`trail/rounds/round-1.md`, committed at `e32a73864`) judged under its confirmations that the `logic` case stands for the line: `secondRow` calls the real `lineText`, and the line's words are a decision of the `logic` layer (`docs/testing.md`); the orchestrator's correction row (`047f41e76`) moved phase 2's run (b) to the view's result. |

## Not done

Nothing in phase 2. The sentences "Owlery merges once every check has passed" of `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/daemon/release-close.ts` stand, as `frame/design.md` *Scope*, Out, states.

Fix pass 1 of round 1 leaves `releaseMergeWords` in `apps/desktop/src/shared/protocol-release.ts` saying "once every check of its pull request has passed". `releaseMergeOf` reads a stored answer as Owlery's only where its words equal the current label, so a change of the label takes the merge from every release open when the build lands, and keeping the old words readable needs a constant the frame does not name. A fold of the frame decides whether the label changes with a stored reading of the old one. The orchestrator filed it as #1395.
