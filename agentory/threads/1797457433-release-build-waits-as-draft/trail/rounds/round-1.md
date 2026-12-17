# Review round 1: 1797457433-release-build-waits-as-draft

```iadd
target: 749751d1f against origin/release/v0.10.0
```

This round carries no fact from an earlier round, since it is the first. It read the build's mutation runs in `trail/phases/phase-1.md` as claims, and it re-derived every verdict below at the target.

## Findings

### 1. No case fails where the dialog takes another repository's draft of the same tag, so row A7 is held by no test that can fail

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/draft-releases-view.test.ts:210-213`, `apps/desktop/test/view-release.test.ts:157`, `apps/desktop/test/view-release.test.ts:170`, `apps/desktop/src/renderer/release-dialog.ts:82`
evidence: executed `agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace "releaseRows(held.releases, repository.folder, dialog, repository.drafts)" "releaseRows(held.releases, repository.folder, dialog, held.repositories.flatMap((other) => other.drafts ?? []))" --timeout 900 --tests "sh -c 'cd apps/desktop; OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts'"`, which printed `SURVIVED`; read `apps/desktop/test/view-release.test.ts:170`
```

Why it matters: row A7 of `frame/design.md` *User scenarios & acceptance* promises that the row of this repository's closed release does not take a draft of the same tag that another repository holds. The code keeps the promise: `apps/desktop/src/renderer/release-dialog.ts:82` passes the drafts of the dialog's own repository alone. But no case would fail if that argument took every repository's drafts. The round broke the argument so, and the built-app file that holds the dialog's press passed with all five of its cases. The unit file cannot reach this seam, since `releaseRows` takes one list of drafts and never sees which repository gave it.

The build claims the opposite. The phase record says that the case of `apps/desktop/test/view-release.test.ts` holds A1 to A4 and A7, and that case's title, at `apps/desktop/test/view-release.test.ts:157`, says "no other repository's draft" and names A7. The case's only line for another repository, at `apps/desktop/test/view-release.test.ts:170`, is `release(6, { state: "closed", close, repo: "/work/other" })`. That is another repository's release, which `releaseRows` drops by its folder before it reads any draft, and the drafts the call passes are all this repository's. So the line holds the filter of A9 of #919 and nothing of A7. The same title names A5, a read that failed, which no line of the unit case reaches: A5 is held by the built-app case's failed read at `apps/desktop/test/draft-releases-view.test.ts:205-209`.

A future change that builds the dialog's drafts from the inbox's list of every repository, as `apps/desktop/src/renderer/view/drafts.ts#draftGroup` builds it, would make the press open another repository's draft page, and the suite would stay green.

The fix adds the A7 step to the built-app case, at the step where the first repository's draft is published, and narrows the unit case's title to what it holds. In `apps/desktop/test/draft-releases-view.test.ts`, replace lines 210 to 213 with:

```ts
    answer("project", draftsText("ADMIN", [releaseNode("v0.7.0", ago(95 * 60_000), { isDraft: false })]));
    // The second repository holds a draft of the same tag, which the first repository's row does not take (#1261 A7).
    answer("second", draftsText("WRITE", [releaseNode("v2.0.0", ago(20 * 60_000), { name: "Second 2.0.0", url: page("second", "v2.0.0") }), releaseNode("v0.7.0", ago(10 * 60_000), { url: page("second", "v0.7.0") })]));
    await refreshBehind();
    await app.until(`document.querySelector('#inbox-lines button.draft[data-draft="${page("second", "v0.7.0")}"]') !== null`, "the inbox's row of the second repository's draft of the same tag");
    await app.until(`document.querySelectorAll("#release-releases li button").length === 0`, "the row without its press once the release is published");
    expect(await sentence()).toBe("Release 0.7.0, on release/v0.7.0: closed, tagged v0.7.0 on the merge commit 4b825dc.");
```

The case's title, at `apps/desktop/test/draft-releases-view.test.ts:188`, then ends with `(#1261 A1, A5, A6, A7)`, and says after "once the draft is published" that the row takes no other repository's draft of the same tag. In `apps/desktop/test/view-release.test.ts:157`, the title drops "no other repository's draft" and the names A5 and A7, and the line at `apps/desktop/test/view-release.test.ts:170` may keep its other repository's release, which pins the folder filter. The case is shown red by the break this finding's `evidence:` line runs, which survived at the target.

```iadd
verdict: fixed d6ca48c45
answer: Applied the paste-ready step after reading it against the frame and the code (it adds a test step and edits no unit, so no unit waits for a fold, and it replaces no mechanism). The built-app case of `apps/desktop/test/draft-releases-view.test.ts` now publishes the first repository's draft while the second repository holds a draft of the same tag, waits for the inbox's row of that second draft, and then requires the dialog's row to lose its press and keep the plain sentence. Its title ends with `(#1261 A1, A5, A6, A7)` and says that the row takes no other repository's draft of the same tag. The title of the unit case in `apps/desktop/test/view-release.test.ts` drops "no other repository's draft" and the names A5 and A7, and its line for another repository's release stays as the folder filter's case. The nit is fixed in the same commit: the *Verifiable how* cells of A5 and A6 in `frame/design.md` name the built-app case, and the cell of A7 names it too, since A7 was the same wrong case; A6 keeps the unit case for the row before and after the drafts change. Red: `agentic mutate` with the round's own replacement (`held.repositories.flatMap((other) => other.drafts ?? [])` in place of `repository.drafts` at `apps/desktop/src/renderer/release-dialog.ts`) printed `red: the cases failed against the mutation (exit 1)`, and the case failed at the wait for the row without its press, `test/draft-releases-view.test.ts:215`, which is the A7 step; the file passed 5 of 5 before the mutation. No mutant survived. A sentence of `trail/phases/phase-1.md`, line 22, says the unit case holds A1 to A4 and A7: it stays as written of its own commit, and HEAD holds A7 in the built-app case alone. No suite owned by a phase cell was left out: `test/view-release.test.ts` passed 13 of 13 and `pnpm run typecheck` in `apps/desktop` exited 0.
```

## Confirmations

What matched: whether the change does what the issue asks. Its *Done when* asks that the dialog of a repository's releases say, of a release whose tag's GitHub Release is a draft, that its build waits to be published, with a press that opens the draft. `apps/desktop/src/renderer/view/release.ts:132-135` adds "Its build waits as a draft on GitHub, to be published." to a closed release whose tag a draft of the repository names, and holds that draft's address. `apps/desktop/src/renderer/release-dialog.ts:109-115` draws the press, which hands the address to the window's `openLink`, the same call the inbox's draft row makes in `apps/desktop/src/renderer/drafts.ts:21`. The main process opens only an `http` or `https` address (`apps/desktop/src/main/links.ts:16-21`). The issue's opening also names a count of the work items merged since the last published release, which its *Done when* does not ask for. Read.

What matched: whether what worked before still works. The fourth parameter of `releaseRows` defaults to `[]`, and `Repository.drafts` is absent from a daemon of an earlier build, so every row says what it said before where no draft names its tag (`apps/desktop/test/view-release.test.ts:166-168`). The dialog is drawn again on every change of the lists (`apps/desktop/src/renderer/renderer.ts:374`), and the drafts reach it in those lists. The daemon sorts the drafts newest first (`apps/desktop/src/daemon/draft-releases.ts:70`), so the first draft of the tag that `find` returns is the newest, as A2 states. Only `release-dialog.ts` draws `held.releases`, so the closed release 0.3.0 that the screenshot scene gains changes no other view. Read.

What matched: whether the tests protect the change, outside finding 1. The seams the diff touches are the `drafts` argument from `release-dialog.ts#showRelease` into `view/release.ts#releaseRows`, the field `draft` back, and the press into the window's `openLink`. The build's batch of breaks on `apps/desktop/src/renderer/release-dialog.ts` covers each, by the text of each seam and with the built-app file that runs both sides, so the round read it as a claim and ran it again only for the break the batch left out, which is finding 1. The logic `view/release.ts` adds is the build's own mutation run's, which the round read as a claim. Read.

The two commands the spawn prompt names printed nothing to judge. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` said that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed no line.

## Nits

| What differs | Location |
|---|---|
| The *Verifiable how* cells of rows A5 and A6 name a case of `apps/desktop/test/view-release.test.ts`. The case that holds a failed read and a draft published while the dialog is open is the built-app case of `apps/desktop/test/draft-releases-view.test.ts:188`, since `releaseRows` reads neither the failure nor a redraw. | `agentory/threads/1797457433-release-build-waits-as-draft/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the whole suite, the repository-wide lint and the typecheck. The build hands them over unverified, and that label is honest: `gaps.md` names them under `## Not verified` with the orchestrator as their answerer. | `node scripts/gate.mjs` | the orchestrator |
| The run on the real path of phase 1, which this round read in `trail/phases/phase-1.md` as the crafter's claim and did not run again, since it reads the person's GitHub. | `trail/phases/phase-1.md` *What this phase found* | the inspector |
| Q1 of `frame/questions.md`, whether the count of the work items merged since the last published release belongs to this work. The build stands on its default, out. | `frame/questions.md` Q1 | a person |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/renderer/release-dialog.ts --replace "releaseRows(held.releases, repository.folder, dialog, repository.drafts)" "releaseRows(held.releases, repository.folder, dialog, held.repositories.flatMap((other) => other.drafts ?? []))" --timeout 900 --tests "sh -c 'cd apps/desktop; OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts'"`, run at `<root>` | `SURVIVED`: the baseline and the mutant each built `dist/` and passed all 5 cases of `test/draft-releases-view.test.ts`, the dialog's case among them. No case failed. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0`, run at `<root>` | Exit 0. It named no file. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0`, run at `<root>` | Exit 0. It printed nothing. |
