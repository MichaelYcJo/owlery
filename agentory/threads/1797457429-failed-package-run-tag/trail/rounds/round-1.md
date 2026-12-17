# Review round 1: 1797457429-failed-package-run-tag

```iadd
target: 80b3def11 against origin/release/v0.10.0
```

This is the first round, so no earlier round's fact was carried. Every verdict below was reached at `80b3def11`. `<scratch>` stands for this round's scratch folder, `<scratchpad>/1797457429-failed-package-run-tag/round-1/`, outside the repository.

## Findings

### 1. A new case of the group's narrowing holds nothing that the drafts' case of the same guard does not hold

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/view-drafts.test.ts:128-132`
evidence: executed `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`, which printed the pair `apps/desktop/test/view-drafts.test.ts:52` and `:128` (titles 10/13); read `apps/desktop/src/renderer/view/drafts.ts:100`, `apps/desktop/test/view-drafts.test.ts:52-59`
```

Why it matters: the case "stands with the failed tags only where no state is chosen and nothing is typed in the search" asserts that `draftGroup` gives null for the query `logs` and for the filter `waiting`. Both answers come from the first line of `draftGroup`, `if (query !== "" || filter !== "all") return null;` at `apps/desktop/src/renderer/view/drafts.ts:100`, which returns before the failed tags are read. The diff did not change that line. The drafts' case at `apps/desktop/test/view-drafts.test.ts:52` asserts the same two answers, and three more, against the same line. So every break of the guard that fails the new case also fails the case at `:52`, and no break of the code this work added can fail the new case, since it never reaches that code. By `docs/testing.md` *The layers* it is a `duplicate`: the case at `:52` fails under every mutant it fails under. It costs a reader one more case to weigh and holds no fact of its own. Nothing else names it: no rule's `check:` line names `view-drafts.test.ts`, and the phase records give it no mutant.

Remove the case whole from `apps/desktop/test/view-drafts.test.ts`:

```ts
  it("stands with the failed tags only where no state is chosen and nothing is typed in the search", () => {
    const repositories = [repository({ failedTags: [failedTag("v1", "2026-12-14T11:00:00Z")] })];
    expect(draftGroup(repositories, "logs", "all", NOW)).toBeNull();
    expect(draftGroup(repositories, "", "waiting", NOW)).toBeNull();
  });
```

```iadd
verdict: fixed eb159f92a
answer: Removed the case "stands with the failed tags only where no state is chosen and nothing is typed in the search" from apps/desktop/test/view-drafts.test.ts; the case at :52 holds the same guard line. The test file is the only place that stated it; the case at :52 stays and passes with the 15 cases of the file.
```

### 2. No case presses J or K with a failed tag's row in the group, though F5 promises that the keys pass over it

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/draft-releases-view.test.ts:173-206`, `apps/desktop/src/renderer/list.ts:223-224`
evidence: executed `grep -rn "KeyJ" apps/desktop/test/*.test.ts` at the target, which names `notification-click.test.ts` and `view-lists.test.ts` alone, neither with a failed tag's row; read `apps/desktop/test/draft-releases-view.test.ts:173-206`, `apps/desktop/src/renderer/list.ts:223-224`
```

Why it matters: `frame/design.md` F5 promises that "No line is selected, and J, K, ⇧J and ⇧K move through the work items' lines alone", verified by a built-app case. The built-app case of the failed row, `apps/desktop/test/draft-releases-view.test.ts:173`, presses the row, Return and Space, and then reads that no failed row is selected and that work item 1's line stays selected. It presses neither J nor K. The code keeps the promise today: `apps/desktop/src/renderer/list.ts:223-224` builds `displayed`, the ids J and K move through, from the states' groups alone. But no case fails where a later change lets the keys reach the group's rows, so the promise stands on reading alone. The drafts' own built-app case (`:134`) does not press the keys either, so the gap is older than this work. F5 is this work's promise, though, and the case of its row is where the check belongs.

Add to the case at `apps/desktop/test/draft-releases-view.test.ts:173`, after the assertion that work item 1's line stays selected, a move by J and K with the keyboard on no field. This follows the presses of `apps/desktop/test/notification-click.test.ts:177-185`:

```ts
    // J and K move through the work items' lines alone: from the last line, J stays on it and never reaches the group's rows (F5).
    const lines = await app.evaluate<string[]>(`[...document.querySelectorAll("#inbox-lines button.line[data-work-item]")].map((line) => line.dataset.workItem)`);
    /** Presses a key by its place on the keyboard, with the keyboard on no field, and gives the work item whose line is selected after it. */
    const pressed = async (code: "KeyJ" | "KeyK", virtualKey: number): Promise<string | undefined> => {
      await app.evaluate(`document.activeElement?.blur()`);
      await app.key("body", { code, key: code.slice(3).toLowerCase(), windowsVirtualKeyCode: virtualKey });
      return app.evaluate<string | undefined>(`document.querySelector("#inbox-lines .line.selected")?.dataset.workItem`);
    };
    for (let i = 0; i < lines.length; i += 1) await pressed("KeyJ", 74);
    expect(await pressed("KeyJ", 74)).toBe(lines.at(-1));
    expect(await app.evaluate(`document.querySelectorAll("#inbox-lines .failed-tag.selected, #inbox-lines .draft.selected").length`)).toBe(0);
```

The snippet assumes the inbox's lines are the buttons `button.line[data-work-item]`, as `apps/desktop/test/draft-releases-view.test.ts:194` reads `.line.selected`, and that each holds `data-work-item`. The fix pass shows it red with `agentic mutate` on `apps/desktop/src/renderer/list.ts:224`, for example by appending the group's rows to `displayed`, or else names how it was shown red.

```iadd
verdict: fixed eb159f92a
answer: Added the paste-ready J and K presses to the failed-tag case of apps/desktop/test/draft-releases-view.test.ts, read against list.ts:223-224 (the keys move through ids of the states' groups alone) and the presses of notification-click.test.ts. Shown red with agentic mutate on apps/desktop/src/renderer/list.ts, replacing displayed = displayedGroups.flat() with displayed = [...displayedGroups.flat(), -1], a stand-in for the keys reaching a row beyond the lines: the case failed at its new line, expected undefined to be '1'. The file was restored from the copy and the tree was clean after the run; green again at the commit, 5 tests of the file pass.
```

## Confirmations

What matched: the change does what the issue asks. A tag whose run at its push did not pass and that no release names shows in the inbox's group of drafts, before the drafts, with its run's page opened by a press. It goes once a release of the tag stands or a rerun passes. Read at `apps/desktop/src/daemon/tag-runs.ts:78-114`, `apps/desktop/src/daemon/daemon-drafts.ts:216-246`, `apps/desktop/src/renderer/view/drafts.ts:99-121` and `apps/desktop/src/renderer/drafts.ts:15-47`. The round ran the query against GitHub itself: it parses, a tag push's suite carries `branch.name` equal to the tag's name and the event `push`, and every tag of this repository reads as not failed (*Probes*, row 1). The issue names the package workflow, and the code counts any workflow at a tag's push. `frame/plan.md` *Alternatives considered* row 4 chose that, and the issue leaves the choice open, since it proposes the read in the words "could read".

What matched: what worked before still works. The drafts' read, its sentence and its turns are unchanged for a person who cannot push. For a person who can push, the drafts are held and sent before the tags' call starts (`apps/desktop/src/daemon/daemon-drafts.ts:230-233`). The round broke two seams that the drafts' path now passes through and the build's claims do not hold: the signal that ends the call at the close, which moved into `cli()` (`:199-201`), and the drafts' compare in `changed()` (`:90-91`). `apps/desktop/test/daemon-drafts.test.ts` failed on each (*Probes*, row 2). A window of an earlier build ignores the new optional fields, and this window reads their absence as no failed tag (`apps/desktop/src/renderer/view/drafts.ts:101`).

What matched: the tests protect the change, except where findings 1 and 2 say otherwise. The build's mutation claims, read as claims in `trail/phases/phase-1.md` and `phase-2.md`, cover the reader, the call, the turn, the view and the drawing. Mutant 8 of phase 1, the close's bar after the tags' call, is the one they name as surviving, and the round agrees that no client can see it. The round's own break of `keeps()` without its store check also survived (*Probes*, row 2). That break is equivalent for every client: the store gives each repository a new id (`apps/desktop/src/daemon/repositories.ts:454`), so what is held for a removed id is never shown.

What matched: a press opens only an `http` or `https` address, so a run's page that GitHub gives reaches the opener through the same guard as a draft's page (`apps/desktop/src/main/links.ts:16-21`). The read writes nothing on GitHub. The query asks only for releases, refs and check suites (`apps/desktop/src/daemon/tag-runs.ts:36`).

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` still holds the pull request's stage, watch and merge, with the person's `gh` they run with; the change adds only the import of the type `DraftsDoes`, which names what the drafts' reads ask of that `gh` (805 to 806 lines).

One subject: `apps/desktop/src/renderer/index.html` is the window's page, its markup and its style with no logic, and an exception of `scripts/file-sizes.mjs`; the change adds the failed row's two style rules beside the draft row's (1968 to 1970 lines).

Case stands: `apps/desktop/test/tag-runs.test.ts:46` beside `apps/desktop/test/draft-releases.test.ts:76`, `apps/desktop/test/issues.test.ts:96` and `apps/desktop/test/github-search.test.ts:56`. Each case holds the not-logged-in sentence of a different module's `failureOf`, and only the first fails where `apps/desktop/src/daemon/tag-runs.ts:121` breaks.

Case stands: `apps/desktop/test/tag-runs.test.ts:51` beside `apps/desktop/test/issues.test.ts:102` and `apps/desktop/test/draft-releases.test.ts:81`. It holds the no-remote branch and the passed-on first line of `tag-runs.ts`'s own `failureOf`.

Case stands: `apps/desktop/test/tag-runs.test.ts:68` beside `apps/desktop/test/draft-releases.test.ts:101`. It holds `readFailedTags`'s passing of `cli.ended` to `runProcess`, which phase 1's mutant of that argument broke, and the drafts' case does not run that call.

Case stands: `apps/desktop/test/tag-runs-text.test.ts:84` beside `apps/desktop/test/draft-releases.test.ts:53`. They are two readers of two answers, `failedTagsOf` and `draftsOf`.

Case stands: `apps/desktop/test/tag-runs.test.ts:32` beside `apps/desktop/test/draft-releases.test.ts:62`. They hold two calls, `TAGS_ARGS` and `DRAFTS_ARGS`.

Case stands: `apps/desktop/test/daemon-drafts.test.ts:183` beside `:316`. They are two catches of `read`: the tags' at `apps/desktop/src/daemon/daemon-drafts.ts:237`, and the drafts' at `:226`.

Case stands: `apps/desktop/test/daemon-drafts.test.ts:97`, printed `unasserted`. Each step of it waits through `repositoryWhere`, whose `until` throws when the lists never carry what the step names, so each wait is an assertion.

Export stands: `apps/desktop/test/github-stand-in.ts:21`, `GhCall`, printed `unreached`. It is the type of the stand-in's `answer` parameter in the same file. It was exported before this work, and the change only adds the value `api graphql tags`.

Case removed: `apps/desktop/test/view-drafts.test.ts:128`, paired with `:52`, is finding 1.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the full suite, the lint and the typecheck at the target. The round ran only the breaks of *Probes*. The suite stands `unverified`, as the crafter handed it over. | `apps/desktop` | the orchestrator, by its broad run |
| Whether GitHub gives the check suites to a fine-grained token (`frame/design.md` G9). A refusal is a read that fails with its own sentence, which the cases hold. | `apps/desktop/src/daemon/tag-runs.ts:117-124` | a person who runs Owlery's `gh` under such a token |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_real_tags.mjs <root> <scratch>`: bundles `apps/desktop/src/daemon/tag-runs.ts`, makes the call of `TAGS_ARGS` with the person's `gh` in `<root>`, which only reads, and prints each tag's suites and what `failedTagsOf` gives | exit 0. 21 release tags and 10 tags, `v0.9.0` to `v0.3.2`, each annotated. Each tag's commit held one suite whose `branch.name` was the tag's name, event `push`, workflow `package`, concluded `SUCCESS`, at place 0 to 3 of 13 to 100 suites. The other suites were `workflow_run` suites of `rerun-unstarted` on `main`. `failedTagsOf` gave `[]`. |
| `agentic mutate src/daemon/daemon-drafts.ts --timeout 900 --cwd <root>/apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-drafts.test.ts --bail=1" --out <scratch>/breaks-daemon`, with three replacements: `ended: this.closing.signal` taken out of `cli()`; `keeps()` reduced to `return this.on;`; the drafts' compare taken out of `changed()`. It ran with the session's variables unset. | 3 mutants, 2 red, 1 survived. The case of F9 failed first on the first break, and the case of D3 on the third. The second survived, and *Confirmations* says why that break is equivalent. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` at `<root>` | exit 0. It named `apps/desktop/src/daemon/daemon-pull-request.ts`, 806 lines, and `apps/desktop/src/renderer/index.html`, 1970 lines, each judged under *Confirmations*. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` at `<root>` | exit 0. It printed ten `paired` lines, one `unasserted` and one `unreached`, each judged under *Confirmations* or in finding 1. |
