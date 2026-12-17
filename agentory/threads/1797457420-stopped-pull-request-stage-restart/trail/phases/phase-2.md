# Phase 2: 1797457420-stopped-pull-request-stage-restart

## What this phase found

**The frame holds for phase 2, read with its correction row.** The one correction row of `frame/plan.md` *Judgments of the run* corrects *Scope* item 5, which phase 1 built. H2, S1 to S4, S7, S9 and S10, *Scope* items 4 and 6, and the operations of `## Rule changes` on `docs/product.md` and on `docs/design.md` *Components and their states* hold at `1fccea573` as they state. Phase 1's record says the offer `shared/pull-request-retry.ts#pullRequestRetry` carries no failure of the stage, and the tree agrees: the control reads the failure from the newest member of `chain.stages`.

**A gap of the frame, filled: the daemon's sentence where "Open pull request" yields to the retry with a closed pull request stored.** S10 says the daemon refuses the press of "Open pull request" with its sentence that the work item offers no pull request. `daemon/pull-request-press.ts#pressPlan` gave that sentence only where no pull request was stored, and named any stored one by its state. Once the offer yields, a stored closed pull request would have been the reason given, as "pull request #3 of work item 7 is closed", which is not why the press opens nothing. The build gives the sentence that the work item offers no pull request where none is stored or a closed one is, and names an open or merged one as before. *Scope* item 6 names `shared/pull-request-offer.ts` alone, and the daemon reads the yield through it, so the sentence is the only change on the daemon's side. Reader: the proofer of the round that reads phase 2. Judged against `frame/design.md` S10 and *Scope* item 6.

**Decision: the control stands in an element of its own, `#pull-request-retry`, before `#pull-request-offer` in the view's pull request section.** The row that `## Rule changes` adds to `docs/design.md` places the control after the pull request's rows and before the places of the control that opens a pull request and of the merge button. The merge button stands in `#pull-request-offer` where the pull request is open, so the retry cannot take that element's place. Its parts are `[data-retry-says]`, the button `#pull-request-retry-act` and `[data-retry-refused]`. Phase 3's scene reads these names, and so does the screenshot run that draws the view. Judged against the added row of `docs/design.md` *Components and their states*.

**Decision: the control's sentence reads "The pull request stage stopped where it failed (<failure>), and a press runs it again at the cleared commit `<seven characters>`."** The failure stands in parentheses, so a failure that holds a colon or a full stop of its own still reads as one clause, and a stage with no failure drops the parentheses. The added design row fixes what the sentence says and not its words. Phase 3's view of the screenshot run shows it. Judged against `docs/design.md` *The voice of the window's words* and the added row.

**Decision: the built-app case stands in `apps/desktop/test/open-pull-request-view.test.ts`, as a fourth work item of that file's app, and not in a new file.** Each built-app file launches an app of its own (`docs/testing.md` *The layers*), and the retry stands where "Open pull request" would, which is that file's subject. The case holds S1, S4, S7 and S10 in the built app: the retry in place of "Open pull request", a refusal under the button with nothing pushed, the control standing again where the stage fails again, and a press that pushes the head and opens the pull request in place of the control.

**A constraint found by trying, for phase 3 and for the run on the real path: the chain's start refuses a worktree whose `agentory/config.json` names no command under `Broad gate`, a start for the pull request stage alone among them.** The first run of the built-app case was refused with "agentory/config.json of the worktree names no command under "Broad gate", so no broad gate can run on this branch and no inspection can be given." The case now commits a `config.json` that names one. A scene that presses "Retry pull request" needs the same. The screenshot run presses nothing, and the repository's own `agentory/config.json` names `node scripts/gate.mjs`.

**Choice from the `left to the build` row "Each further place outside the policy root that states, cites or reads what the work changes".** Reader: the proofer of the round that reads phase 2. The method was a search of `docs`, `apps/desktop/src`, `apps/desktop/test`, `apps/desktop/role-bundle` and `scripts` for each name and word of the changed facts: `pullRequestOffer`, `offers no pull request`, `no open or merged pull request`, `none is stored open or merged`, `"Open pull request"` and `the two never stand at once`. This is a sample by words, as contract rule 12 calls such a list. Beyond the documents the operations name, phase 2 changed the head comment and the docstring of `pullRequestOffer` in `apps/desktop/src/shared/pull-request-offer.ts`, the comment and the docstring of `pressPlan` in `apps/desktop/src/daemon/pull-request-press.ts`, and the head comment, the docstring and the comment of `showPullRequest` and the docstring of `initColumn` in `apps/desktop/src/renderer/column.ts`. The comment of the client message `openPullRequest` in `apps/desktop/src/shared/protocol.ts` says the daemon refuses where `pullRequestOffer` offers nothing, which still holds, so it stands as it is.

**Each new case is shown able to fail by `agentic mutate`, since each unit it holds is new or wires a new unit in.** Every run below ran in `apps/desktop` under the strip of the session's variables that the crafters' common prompt gives. `<scratch>` is the phase's scratch directory, and `<T>` is the tests command `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/open-pull-request-view.test.ts -t "offers Retry" --bail=1`. The cases of `apps/desktop/test/view-pull-request-retry.test.ts` turned red on each of seven breaks of `apps/desktop/src/renderer/view/pull-request-retry.ts#pullRequestRetryShown`:

```
agentic mutate src/renderer/view/pull-request-retry.ts --cwd "$PWD" --out "<scratch>/mutants-words" --tests "node scripts/test-in-electron.mjs test/view-pull-request-retry.test.ts --bail=1" --replace "if (!(\"commit\" in offer)) return null;" "" --replace "failure === null ? \"\" : " "" --replace "failure.replace(/\\.+\$/u, \"\")" "failure" --replace "press.pressing ? RETRYING_LABEL : RETRY_LABEL" "RETRY_LABEL" --replace "enabled: !press.pressing" "enabled: true" --replace "answer: press.answer ?? \"\"" "answer: \"\"" --replace "offer.commit.slice(0, 7)" "offer.commit"
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (8.1s)
```

The case of `apps/desktop/test/pull-request-offer.test.ts` that opens "offers nothing where the work item offers its stopped pull request stage again" turned red on the yield taken out of `apps/desktop/src/shared/pull-request-offer.ts#pullRequestOffer`:

```
agentic mutate src/shared/pull-request-offer.ts --cwd "$PWD" --out "<scratch>/mutants-offer" --tests "node scripts/test-in-electron.mjs test/pull-request-offer.test.ts --bail=1" --replace "  if (\"commit\" in pullRequestRetry(item)) return null;" ""
red: the cases failed against the mutation (exit 1) (1.7s)
```

The case of `apps/desktop/test/pull-request-press.test.ts` that opens "refuses with the sentence that the work item offers no pull request" turned red on the closed pull request taken out of the sentence's choice in `apps/desktop/src/daemon/pull-request-press.ts#pressPlan`:

```
agentic mutate src/daemon/pull-request-press.ts --cwd "$PWD" --out "<scratch>/mutants-press" --tests "node scripts/test-in-electron.mjs test/pull-request-press.test.ts --bail=1" --replace " || item.pullRequest.state === \"closed\"" ""
red: the cases failed against the mutation (exit 1) (1.9s)
```

The built-app case of `apps/desktop/test/open-pull-request-view.test.ts` that opens "offers Retry pull request in place of Open pull request" turned red on four breaks of the page's control, `apps/desktop/src/renderer/pull-request-retry.ts`: the press's send taken out and the refusal not kept, each failing at the wait "the daemon's refusal under the retry"; the control never hidden, failing at "the pull request in place of the retry"; and the daemon's `done` not taken, so the press stays under way, failing at "the retry standing again after the stage failed again":

```
agentic mutate src/renderer/pull-request-retry.ts --timeout 2400 --cwd "$PWD" --out "<scratch>/mutants-control" --tests "<T>" --replace "send({ type: \"startPullRequestStage\", requestId, workItemId });" "" --replace "  refusals.set(workItemId, said);" "" --replace "  place.hidden = shown === null;" "  place.hidden = false;" --replace "  if (!pressed.delete(requestId)) return false;" "  if (!pressed.has(requestId)) return false;"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (948.1s)
```

**Each seam the change touches was broken.** The seams are the calls that wire the new control into the view, `apps/desktop/src/renderer/column.ts#showPullRequest` and `#initColumn`, and into the root's handlers of the daemon's answers, `apps/desktop/src/renderer/renderer.ts`. The same built-app case turned red on each. The section left hidden where only the retry stands failed at "the retry in place of Open pull request". The button left unwired failed at "the daemon's refusal under the retry". The control never drawn failed at "the retry in place of Open pull request":

```
agentic mutate src/renderer/column.ts --timeout 2400 --cwd "$PWD" --out "<scratch>/mutants-column" --tests "<T>" --replace " && !merging && !retried;" " && !merging;" --replace "  initPullRequestRetry();" "" --replace "const retried = showPullRequestRetry(workItem);" "const retried = false;"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (891.3s)
```

The `done` handler's call taken out failed at "the retry standing again after the stage failed again", and the `error` handler's call taken out failed at "the daemon's refusal under the retry":

```
agentic mutate src/renderer/renderer.ts --timeout 2400 --cwd "$PWD" --out "<scratch>/mutants-renderer" --tests "<T>" --replace "    if (takePullRequestRetryDone(message.requestId)) return;" "" --replace " || takePullRequestRetryRefusal(message.requestId, said)" ""
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (601.4s)
```

The button's `disabled` while a press is under way was not broken in the built app. It shows only between the press and the daemon's answer, which no case can hold still, and the words' case holds the value the page sets it from.

**The phase's runs**, each in `apps/desktop` under the strip of the session's variables, at `ce37f9be2`. `node apps/desktop/scripts/tests-reading.mjs` over the 15 paths that commit changed against `1fccea573` printed 186 test files. The 129 of them that are no built-app file ran in one call of the launcher, from a list in the scratch directory. `test/pull-request-offer.test.ts` and `test/view-open-pull-request.test.ts`, which the *Verified by* cell names, were among them:

```
node scripts/test-in-electron.mjs $(cat "<scratch>/unit-files.txt")
      Tests  1 failed | 1276 passed (1277)
```

The one file of the layers `process`, `daemon`, `pty` and `app` the phase changed, `test/open-pull-request-view.test.ts`, which the *Verified by* cell names, ran slowed:

```
OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/open-pull-request-view.test.ts
      Tests  4 passed (4)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  1 failed | 371 passed | 13 skipped (385)
```

The file that failed in the first call, `test/daemon-merge-pull-request.test.ts` of the layer `daemon`, failed in its case of a press of "Merge" for a work item with no branch, where the case expects no call of `gh` and read the watch's `gh pr view` of a stored pull request. The file that failed in the built-app batch, `test/pane-links.test.ts`, failed at its wait for the card of an address in a terminal pane. The listing names both for the phase's paths, the second as a built-app file, which reads the app's bundle. Neither failing case presses or asserts the pull request section's control or the offer. Each passed when run again alone, so each is a file failing in one run of two, named in the hand-back and not chased:

```
node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts
      Tests  16 passed (16)
```

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts
      Tests  9 passed (9)
```

`pnpm run typecheck` exited 0. The records root's `config.json` declares no `Fast checks` key, so no fast check ran. The run on the real path of the issue's first *Done when* item is the orchestrator's, as the *Verified by* cell gives it, and stands open in `gaps.md`.
