# Phase 5: 1797778106-the-daemons-settle-writes-rule-changes-into-the-documents

## What this phase found

### The frame before the build

The frame holds against the tree at `275e136a7` in every part phase 5 builds. No operation of `frame/design.md` `## Rule changes` stood in the documents before this phase: each `from` stood once and no `to` stood. The correction row of 2026-12-21 on the two `to`s of where the settle's worktree stands rewrote those `to`s in `frame/design.md` itself, so phase 5 wrote every operation as the design now states it.

A probe in the scratch directory, `test_tmp_ops.py`, read each operation of the design at `c00a3b298` and each document it names. For each operation it printed that the section is a heading of the document and that the `to` stands once in it, with runs of whitespace collapsed. Each `from` it printed as standing 0 times, except two that stand once inside their own `to`: the `change` of `docs/architecture.md` *Agent adapters* with its Korean edition, and the `change` of `docs/aicd.ko.md` *모든 워크플로에 성립하는 것*. Each of those `to`s begins with its `from` or holds it whole. The two `add` operations stand as one paragraph each in *Code runs the order, the orchestrator judges* and its Korean edition, after the paragraph that opens "Where a repository's setting", each with its `check:` line.

### A choice the frame left to the build

- **The words under the box (A14).** A14 says what the sentence holds and gives no words, and `docs/design.md` *Components and their states* keeps it one sentence. `settings.ts#SETTLES_SAYS` keeps the sentence it had up to "the release's merge", and replaces "it writes no rule change into the policy documents" with what a settler's session does where the release's records hold rule changes or open rows: it first writes and decides them, it spends the person's usage, and the person merges that pull request. No program reads the words but the cases that pin them. The reader is the proofer, against A14 and `docs/design.md` *The voice of the window's words*.

### Row 22 of *Alternatives considered*

Phase 5 changed one place outside the policy root that states what the work changes: the sentence under the box, in `apps/desktop/src/renderer/view/settings.ts`. The search of G15, `git grep -n -c "writes no rule change\|settle that judges\|#139" ddf91f81a -- . ':!agentory/threads'`, printed files of `apps/desktop/src`, of `apps/desktop/test` and of `docs`. Each line that states what the settle writes now states one of these, which still hold:

- the window's "Settle the records…", which writes no rule change (`renderer/view/settle.ts`, `docs/design.md` *The dialog of a repository's settle*, `docs/aicd.md` row 11);
- the body of a settle that judged nothing, which A2 keeps as it was (`daemon/release-settle.ts#settleBody` and its case);
- the rows of `docs/roadmap.md`'s table of published releases, and the run of 2026-12-19 in `docs/testing.md`.

The other lines name issue #139 as the origin of the settle's removal. The search is a sample.

### A sentence a reader may stumble on

The design's `to` for `docs/architecture.md` *Agent adapters* puts the settler's sentence after "A proofer at a round, an inspector at the inspection and the orchestrator at a judgment hold no tool that writes a file". The sentence after it, "The operating system's sandbox refuses the commands of all three…", stays as it stood, and "all three" still means those three roles. The Korean edition reads the same way. Phase 5 wrote the `to` as the design states it. The reader is the proofer.

### The new case seen red

The case opening "says under the box when Owlery settles a release" in `apps/desktop/test/view-settings.test.ts` pins the new sentence. It is seen red against the sentence at `275e136a7`:

```
agentic red --from 275e136a7 --tests "node scripts/test-in-electron.mjs test/view-settings.test.ts" src/renderer/view/settings.ts
agentic red: red (exit 1 with the paths as 275e136a7 holds them, exit 0 at HEAD c00a3b298; 0 of 1 paths did not stand at 275e136a7, and 0 files of HEAD's were taken out; 3.3s)
```

The change adds no unit and touches no seam: `repository-dialogs.ts` still sets the constant as the hint's text, and `menu-dialogs.test.ts` reads it there. So no `agentic mutate` run is owed.

### The shots

The screenshot run wrote the repository settings dialog with the new sentence. Phase 5 commits `night-watch-dark-settings.png` and `night-watch-light-settings.png`. The run also drew the Settings dialog's shots, which phase 1 committed, with its fields at other widths. No path phase 5 changed draws that dialog. Phase 5 commits them again, so the shots the work item holds are the ones its head draws.

### The runs of the phase

- `node scripts/documents-check.mjs` from the repository's top, at `c00a3b298`: "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 (executed).
- `pnpm run typecheck` in `apps/desktop`, at `c00a3b298`'s tree: exit 0 (executed).
- `node apps/desktop/scripts/tests-reading.mjs` over the ten paths phase 5 changed in code and documents printed 77 test files: 68 of the layer `app`, 8 of `logic` and 1 of `process`. Every built-app file reads the app's bundle, which `settings.ts` is part of. As the last phase, phase 5 ran the file it changed, the 8 files of `logic` and the file of `process`, and `menu-dialogs.test.ts`, which shows the sentence in the built app. The other 67 built-app files are the broad run's, which runs every test file at the work item's first gate. `gaps.md` names that run (`skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, the *Phase boundary* row).
- `node scripts/test-in-electron.mjs` in `apps/desktop` over `citations`, `file-sizes`, `records-place-workflow-text`, `role-bundle-shared-skills`, `tests-reading`, `themes`, `usage-forecast`, `usage-hold` and `view-settings`, at `c00a3b298`: `Test Files  9 passed (9)`, `Tests  102 passed (102)`, exit 0 (executed).
- `node scripts/test-in-electron.mjs test/menu-dialogs.test.ts` in `apps/desktop`, at `ddf91f81a`: `Test Files  1 passed (1)`, `Tests  18 passed (18)`, exit 0 (executed).
- `pnpm --filter @owlery/desktop run screenshots`, at `c00a3b298`: 182 screenshots, `Test Files  1 passed (1)`, exit 0 (executed). It ran after phase 4's run on the real path had ended.
- `agentory/config.json` holds no `Fast checks` key, so no fast check ran over the tree.
- `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `apps/desktop/test/role-bundle-texts.test.ts` alone, which this phase did not change.
