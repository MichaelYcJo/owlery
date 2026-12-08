# Closing memo: 1796766768-the-daemons-decisions-on-the-persons-git-and-line-comments-are-tested-through-a-running-daemon

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the 44 built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed were not run, `hand-git-view.test.ts` among them. The listing names them because the app's bundle reaches `apps/desktop/src/daemon/daemon-hand-git.ts` and `hand-git-act.ts`. Their suite is the heavy command `test:app`, and phase 1's *Verified by* cell gives them to the broad gate. The phase ran the 107 other files the listing names, with `word-tries.test.ts` (`trail/phases/phase-1.md`, *Runs of the phase*). | the orchestrator, at the broad gate (the plugin's `skills/verify/orchestration.md` *The broad gate*) |
| Phase 1: the whole suite, the lint and the typecheck across the repository at the work item's head. | the orchestrator, at the broad gate (the plugin's `skills/verify/orchestration.md` *The broad gate*) |
| Phase 1, `frame/design.md` `## Rule changes`: the two `check:` lines that add `apps/desktop/test/hand-git-act.test.ts` are a promise that a later act applies first: the settle writes them into `docs/product.md` and `docs/product.ko.md`, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |
| Phase 2: the 44 built-app files `node apps/desktop/scripts/tests-reading.mjs` names for the paths the phase changed were not run, `line-comments-view.test.ts` among them, whose import of `looseSays` the phase re-pointed to `apps/desktop/src/daemon/comment-send.ts`. Phase 2's *Verified by* cell gives them to the broad gate. The phase ran the 108 other files the listing names, with `comment-batch.test.ts` (`trail/phases/phase-2.md`, *Runs of the phase*). | the orchestrator, at the broad gate (the plugin's `skills/verify/orchestration.md` *The broad gate*) |
| Phase 2: the whole suite, the lint and the typecheck across the repository at the work item's head. | the orchestrator, at the broad gate (the plugin's `skills/verify/orchestration.md` *The broad gate*) |
| Phase 2, `frame/design.md` `## Rule changes`: the two `check:` lines that add `apps/desktop/test/comment-send.test.ts` are a promise that a later act applies first: the settle writes them into `docs/product.md` and `docs/product.ko.md`, and no run of this phase reaches them. | the settle after the release that carries this work item, by the settling session |

## Not done

- **Two guards of `apps/desktop/src/daemon/hand-git-act.ts` that no mutant took out.** `:32`, `path !== ""`, and `:46`, `typeof line !== "object"`, each moved unchanged from `daemon-hand-git.ts`, and the guard after each refuses every input that reaches it from a client's JSON (`trail/phases/phase-1.md`, *Seen red and mutation (H3)*). The move keeps the code as it stood, so the phase removed neither, and wrote no case that cannot fail.
