# Phase 2: 1797457429-failed-package-run-tag

## What this phase found

### The frame holds

The frame was judged against the tree at `bdc5bb9bb` before the build, and it holds. `frame/plan.md` *Judgments of the run* holds no correction row. H1 stands on `Repository` as phase 1 built it (`src/shared/protocol-repository.ts`, `src/shared/protocol-github.ts#FailedTag`). H2's call, and the shape of its answer, stand as `trail/phases/phase-1.md` writes them. The paths of *Technical context* that this phase changes stand. G13's sizes were read at `77ade5581`, and `apps/desktop/test/screenshots-views.ts` still holds 875 lines after this phase.

### The order of the rows (F4, left to phase 2 by phase 1)

`src/renderer/view/drafts.ts#draftGroup` orders the failed tags across every repository by `endedAt`, the newest first. Two tags at one time keep the daemon's order, and a time that does not parse stands last with no age, which is the rule the drafts' rows already followed. The drafts' rows and the failed tags' rows share one sort, `newestFirst`. The group's head counts both kinds of row. This was judged against `frame/design.md` F4 and `frame/plan.md` *Alternatives considered* row 6.

### Choices taken from `left to the build` rows

- **Row 10, the words.** A failed tag's row says `The run of <workflow> <how it ended>, and no draft stands`. `FAILURE` reads "failed", `CANCELLED` "was cancelled", `TIMED_OUT` "timed out", and every other conclusion "did not pass", which is what F1 asks the row to say. The row's pointer text is `Opens the run on GitHub, where it can be run again`. A failed read of the runs says `The runs at the tags of <repository> were last read <age> ago, and the latest read failed: <the daemon's sentence>`. This sentence takes the form of the drafts' sentence, and for each repository it stands after that repository's drafts' sentence. The group's head keeps `Draft releases`. These words are written into the row "A row of a list of records" and the row "A group's head" of `docs/design.md` and `docs/design.ko.md`. They were judged against `docs/design.md` *The voice of the window's words*. The round reads them in the shots.
- **Row 10, the form.** The words of a failed tag's row take `--state-failed`, which is the ink a failure takes elsewhere in the window, such as "Setup failed" on a line. Everything else in the row has a draft row's form. The row is a button of the class `failed-tag`, separate from `draft`, with the run's address in `data-run`. So `.draft` still selects the drafts alone, and the built-app case, the screenshot run and the inbox's CSS each name both classes where they mean both kinds of row.
- **Row 11, the scene's failed tag.** `apps/desktop/test/fixtures/sample-gh/gh` answers the read of the runs with the tag `v0.3.1`. Its suite of the workflow `package` concluded `FAILURE` and was last updated at `2026-12-15T08:06:00Z`, and its run's page is `https://github.com/owner/project/actions/runs/31`. The answer also holds the tags `v0.3.0`, `v0.2.1`, `v0.2.0` and `v0.1.0`, each with a suite that concluded `SUCCESS`, and the releases' tags of those four. The stand-in tells this call apart from the drafts' call because only its query holds `refPrefix`, as `apps/desktop/test/github-stand-in.ts` already does.
- **Row 12** was not met. `apps/desktop/test/screenshots-views.ts` stays at 875 lines.

### Phase 1's change to `apps/desktop/test/screenshots.test.ts`

Phase 1 did not run this file. It ran in this phase's screenshot run, which passed with the guard that lets the call of `TAGS_ARGS` through. This phase adds one assertion beside the drafts' assertion: the stand-in noted the call of `TAGS_ARGS` at least once. The view `drafts` shows the row of that call's answer, so without the call the view would wait in vain.

### The shots

The work item commits `screenshots/night-watch-dark-drafts.png` and `screenshots/night-watch-light-drafts.png` from the screenshot run below. They show the failed tag's row first under "Draft releases 4", then the three drafts. No other view draws the group in sight, so no other shot changed for this work.

### What the cases were shown red against

Each case this phase adds holds a unit the phase adds, so each was shown red by `agentic mutate`. `<root>` is the worktree's top and `<scratch>` the phase's scratch folder. Every command ran in `<root>/apps/desktop`, with the session's variables unset.

These mutants of the group's view, in `apps/desktop/src/renderer/view/drafts.ts`, were each seen red by `apps/desktop/test/view-drafts.test.ts`. They break the words of `FAILURE`, `CANCELLED` and `TIMED_OUT`, the workflow's name in the row, the failed tags' sort, the time of the run's end, the row's tag, the run's page, the group drawn for failed tags alone, the tags' sentence held to a repository that has a failed tag, the time of the tags' read, the failed rows returned, the row's repository, the order of the shared sort, and the time in either failed read's sentence. The last two break the helpers that the drafts' rows and the drafts' sentence now pass through, so the cases of the drafts hold that seam too:

```
agentic mutate src/renderer/view/drafts.ts --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/view-drafts.test.ts --bail=1" --out <scratch>/mutants-view --replace "if (conclusion === \"FAILURE\") return \"failed\";" "" --replace "if (conclusion === \"CANCELLED\") return \"was cancelled\";" "" --replace "if (conclusion === \"TIMED_OUT\") return \"timed out\";" "" --replace "The run of \${tag.workflow} " "The run " --replace "const failed = newestFirst(repositories" "const failed = (repositories" --replace "at: timeOf(tag.endedAt)" "at: null" --replace "tag: tag.tag," "tag: \"\"," --replace "url: tag.url," "url: \"\"," --replace "if (failed.length === 0 && rows.length === 0) return null;" "if (rows.length === 0) return null;" --replace "repository.failedTagsFailure === undefined || (repository.failedTags ?? []).length === 0" "repository.failedTagsFailure === undefined" --replace ", repository.failedTagsReadAt," ", undefined," --replace "return { heading: DRAFTS_HEAD, failed, rows, notes };" "return { heading: DRAFTS_HEAD, failed: [], rows, notes };" --replace "<the failed row's repository: repository.name>" "<repository: \"\">" --replace "return first === second ? 0 : second > first ? 1 : -1;" "return first === second ? 0 : second > first ? -1 : 1;" --replace "\${what}\${read}" "\${what}"
agentic mutate: 15 mutants, 15 red, 0 SURVIVED, 0 with no verdict (27.4s)
```

The thirteenth pair, written above in angle brackets, replaced the three lines `repository: repository.name,`, `age: ageOf(at, now),` and `url: tag.url,` of the failed row, with the repository's name made empty.

These mutants of the group's drawing, in `apps/desktop/src/renderer/drafts.ts`, were each seen red by `apps/desktop/test/draft-releases-view.test.ts`. They break the head's count, the order of the failed tags' rows before the drafts', the failed row's press, its `data-run`, its words, its pointer text, its repository, a draft row's press, and the press of every row (`rowButton`, the helper that the drafts' rows now pass through):

```
agentic mutate src/renderer/drafts.ts --timeout 900 --cwd <root>/apps/desktop --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts --bail=1" --out <scratch>/mutants-drafts-part --replace "String(group.failed.length + group.rows.length)" "String(group.rows.length)" --replace "list.append(...group.failed.map(failedTagElement), ...group.rows.map(draftElement));" "list.append(...group.rows.map(draftElement), ...group.failed.map(failedTagElement));" --replace "rowButton(\"failed-tag\", FAILED_TAG_OPENS, failed.url," "rowButton(\"failed-tag\", FAILED_TAG_OPENS, \"\"," --replace "button.dataset.run = failed.url;" "" --replace "[part(\"title\", failed.says)," "[part(\"title\", failed.tag)," --replace "rowButton(\"failed-tag\", FAILED_TAG_OPENS," "rowButton(\"failed-tag\", DRAFT_OPENS," --replace "[part(\"tag\", failed.tag), part(\"repo\", failed.repository)]" "[part(\"tag\", failed.tag)]" --replace "rowButton(\"draft\", DRAFT_OPENS, draft.url," "rowButton(\"draft\", DRAFT_OPENS, \"\"," --replace "button.addEventListener(\"click\", () => void window.owlery.openLink(url));" ""
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (1119.7s)
```

Each mutant's failing line in `<scratch>/mutants-drafts-part` names the part it broke. The failed row's case failed on the head `Draft releases2`, on the order `draft,draft,failed-tag`, on the row's words `v0.9.0|v0.9.0|project`, on the pointer text of a draft, and on a missing `.repo`. It also timed out waiting for the opener's three addresses of the run, and found no row with the run's `data-run`. The draft row's case timed out waiting for the opener's three addresses.

The pointer text was pinned by commit `032dc55bd`. The case of the failed row reads the row's `title` there.

### The phase's runs

The test files that read the phase's paths are what `node apps/desktop/scripts/tests-reading.mjs` printed at `<root>` for the paths `git diff --name-only bdc5bb9bb HEAD` named at `032dc55bd`. It printed 63 files: 57 of the layer `app`, 5 of the layer `logic` and 1 of the layer `process`. Each run below ran at `032dc55bd` on 2026-12-17, in `<root>/apps/desktop`, with the session's variables unset.

- The 6 files of the layers `logic` and `process`: `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/role-bundle-shared-skills.test.ts test/tests-reading.test.ts test/themes.test.ts test/view-drafts.test.ts` exited 0, with 6 files and 78 cases passed.
- The 57 files of the layer `app`, `test/draft-releases-view.test.ts` among them: `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0, with 50 files passed and 7 skipped (372 cases passed, 13 skipped). `test/screenshots.test.ts` is among the files skipped there, and it ran under the screenshot command below.
- The changed file of the layer `app`, slowed: `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts` exited 0, with 5 cases passed.
- `pnpm run typecheck` exited 0 at `bdd561d0f`, and again before commit `032dc55bd`, which changed one test file.
- `node scripts/documents-check.mjs`, at `<root>`, printed `The documents' leg passed: 8 documents, each with its Korean twin.` and exited 0.
- The screenshot run: `OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm run screenshots` exited 0, with its one case passed. The view `drafts` waited until the group stood as `The run of package failed, and no draft stands|v0.3.1|project`, followed by the three drafts.
- `agentory/config.json` declares no `Fast checks` key, so no such run was made.

### The run on the real path

The probe `<scratch>/probe/test_tmp_real_path.test.ts`, of the layer `app`, ran once from `<root>/apps/desktop/test/`, and was removed after its run. It started the built app in the background, as the screenshot command starts it. The app held one repository, a shallow clone of this repository in `<scratch>/clone` whose `origin` is this repository on GitHub. The app's `gh` was a script that notes each call in `<scratch>/gh-calls.txt` and runs the person's own `gh`. The probe opened the inbox, waited for the group, waited 15 s more, read the group, and captured the page to `<scratch>/real-path-inbox.png`. It ran at `032dc55bd` on 2026-12-17 near 00:12 UTC:

```
PROBE_SCRATCH=<scratch> node scripts/test-in-electron.mjs test/test_tmp_real_path.test.ts
PROBE {"seconds":17.599,"read":{"heads":["Draft releases6"],"drafts":["v0.9.0","v0.8.0","v0.7.0","v0.6.1","v0.6.0","v0.5.0"],"failed":[],"notes":[]}}
```

The six drafts are the six that `gh release list --limit 20` listed as `Draft` at that time. No failed tag's row stands, and no sentence of a failed read stands. `<scratch>/gh-calls.txt` holds 2 calls of the drafts' read and 2 calls of the tags' read, whose query holds `refPrefix`. The window drew what the real reads gave. A real failure on the real path is `frame/questions.md` Q1, in a row of `gaps.md` *Not verified*.
