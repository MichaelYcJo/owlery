# Phase 2: 1797685005-the-records-dialog-cuts-a-long-path-with-an-ellipsis

## What this phase found

The frame held as the tree stands at `d7d1dd7c4`, with no correction row in `frame/plan.md` *Judgments of the run*. G1 and G2 read as the tree holds them.

- **The two refusals already wrap (*Scope* item 2).** `#records-blocked` and `#records-error` carry the class `refusal`, and the page's rule `#rename-error, dialog .refusal` of `apps/desktop/src/renderer/index.html` gives every refusal of a dialog `overflow-wrap: anywhere` at the base. So the phase adds no rule for them, and *Scope* item 2 holds for them through that rule. The case does not reach a refusal, since the move it draws is not blocked. No sentence of the frame states otherwise, so this is no departure. Judged against `frame/design.md` *Scope* item 2.
- **Choice from the `left to the build` row of the selectors (*Scope* item 2).** The build took `#records-dialog .says { overflow-wrap: anywhere; }`. That one rule reaches every `.says` paragraph of the dialog, each file's sentence in `#records-files` among them. Item 1's rule is `#records-files .path` with `white-space: normal` and `overflow-wrap: anywhere`, the declarations that #139's settle dialog gives its paths (G9) and that `#adoptions-plan-files .path` holds. The comment above the dialog's rules now says that each path the dialog shows reads whole. Grounds: the row names no reader of the selector, and one rule on the dialog keeps a sentence added later from being missed. Judged against that row.
- **Choice from the `left to the build` row of where the case stands (*Scope* item 3).** The build extended the case of the move from the earlier form in `apps/desktop/test/records-dialog.test.ts`. That case registers the repository, and the case number 3 its row reads depends on the two cases before it. Its repository gains the record `seal/threads/1797643238-a-connected-repositorys-records-are-never-settled/trail/notes/<name>.md`, where `<name>` is a run of 175 letters with no hyphen. The case's lists of the dialog's sentences and of the commit's tree gain that file. The case's title now names the paths read whole and wrapped. Grounds: the row says no other program or later phase reads the case, and a new case would register a fourth repository for the same dialog. Judged against that row.
- **Choice from the `left to the build` row of the span wider than the dialog (*Scope* item 3).** Once the plan is drawn, the case prepends a `span.path` holding a path of `agentory/threads/...` whose last part is 155 letters with no hyphen to `#records-files`. It reads each `.path` of `#records-files`, each `.says` of the dialog that is not hidden, and the dialog itself, and fails on each whose `scrollWidth` is larger than its `clientWidth`. It also fails where the span's height is under one and a half times that of the workflow's own path, which stands on one line. It removes the span before it presses the button. Grounds: the row says the case is the one reader of the span. Judged against that row.
- **Each place that states how the records dialog draws a path, beyond the places *Scope* names.** `grep -n "records place\|Records and check" docs/design.md` printed the rows of *Components and their states* that name the dialog: the row of the check's mark states what the dialog shows of a move, and the rows of the other dialogs give its width. None of them states how a path is drawn, so the build changed none.
- **Seen red, once for each rule struck.** The case was shown red with each rule of the phase struck in `apps/desktop/src/renderer/index.html`, in one `agentic mutate` call on `4bbbba11a`. Mutant 1 struck `white-space: normal; overflow-wrap: anywhere;` from `#records-files .path`. Its failing line was the case's assertion on what runs past its box, at `test/records-dialog.test.ts:210`, which received `"path 1570 in 680"` and `"the wide path on one line"`. Mutant 2 struck the rule `#records-dialog .says`. The same assertion received `"says 1408 in 680"` and `"records-dialog 1428 in 720"`. `<scratch>` below is the phase's scratch folder.

  ```
  agentic mutate apps/desktop/src/renderer/index.html --replace "<the rule of #records-files .path>" "<the rule without its two declarations>" --replace "<the rule #records-dialog .says>" "" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-dialog.test.ts" --cwd apps/desktop --timeout 600 --out "<scratch>/mutants-index-2"
  agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (10.7s)
  ```

- **No seam.** The phase adds two rules and extends one case. It removes, moves and narrows no assertion, and wires in no call a split moves, so no row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* names a seam to break.
- **The run on the real path (S1, S2, S3).** From `apps/desktop`, at `4bbbba11a`, the file's 3 cases passed. The cases that read each file's text are unchanged (S3).

  ```
  OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-dialog.test.ts
        Tests  3 passed (3)
  ```

  The same file ran once slowed and passed:

  ```
  OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/records-dialog.test.ts
        Tests  3 passed (3)
  ```

- **The files that read the phase's paths.** `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/index.html apps/desktop/test/records-dialog.test.ts docs/architecture.md docs/architecture.ko.md` printed `citations.test.ts`, `file-sizes.test.ts`, `records-dialog.test.ts`, `role-bundle-shared-skills.test.ts`, `tests-reading.test.ts`, `themes.test.ts`, `usage-forecast.test.ts` and `usage-hold.test.ts`, each under `apps/desktop/test/`. From `apps/desktop`, at `fc2a9615a`, the seven that are not built-app files passed in one run:

  ```
  OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/themes.test.ts test/usage-forecast.test.ts test/usage-hold.test.ts
   Test Files  7 passed (7)
  ```

  `index.html` is what the built app is built from, so the built-app batch ran at `fc2a9615a` and exited 0. It skipped 7 files whole: `editor-measurement.test.ts`, `editor-typed.test.ts`, `launch.test.ts`, `memory.test.ts`, `pane-session.test.ts`, `role-session.test.ts` and `screenshots.test.ts`, so what each reaches stays unrun by this run.

  ```
  OWLERY_BACKGROUND=1 pnpm run test:app
   Test Files  57 passed | 7 skipped (64)
  ```

- **The typecheck and the documents.** `pnpm run typecheck` in `apps/desktop` exited 0 at `fc2a9615a`. `node scripts/documents-check.mjs` from the repository's top exited 0 and printed `The documents' leg passed: 8 documents, each with its Korean twin.`
- **Not run.** `agentory/config.json` declares no `Fast checks` key, so no command ran for it.
- **For phase 3.** The rules wrap a path wider than the dialog in a sentence and in a span, so the view of the move from the earlier form shows the wrap where its repository holds a record path wider than the dialog whose name holds no hyphen. A path whose parts hold hyphens wraps at the base too (G4).
