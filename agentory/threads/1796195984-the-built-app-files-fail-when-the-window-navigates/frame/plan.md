# Implementation Plan: the built-app files fail on the hosted runner when the window navigates

## Technical context

The tree as read at `6c0fc97f`.

The work builds on these files:
- `apps/desktop/test/built-app.ts`: the class `BuiltApp`, its debugging session, `evaluate`, `cdp` and `until`.
- `apps/desktop/test/terminal-pane.ts`: `startApp` and its failure hooks.
- `apps/desktop/test/pane-links.test.ts`: its `beforeAll`.
- `apps/desktop/test/terminal-basics.test.ts`: the case "stays on its own page…" and scenario 10.

The plan makes these structural assumptions, each shown in `frame/design.md` *Grounding*:
- A call still out at a reload is answered with the navigation error (probe 1).
- The failing call is `until`'s first poll after a reload the page asked for (probe 3).
- `Page.reload` does not meet it (probe 4).
- The fact of the `terminal-basics.test.ts` case needs a reload started by the page (*What holds in the tree*, the first item).
- `stage-models.json` tells whether the daemon took a request (*What holds in the tree*, the Settings dialog's Save).
- Every built-app file imports `built-app.ts`.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One reload in `BuiltApp` that the page asks for and that returns once the new page has loaded, used by `pane-links.test.ts` and `terminal-basics.test.ts` (`frame/design.md` *Scope* item 1) | It could hide a second navigation that comes inside its own wait. Its wait ends on the new page's screen, and a page that navigates again shows no screen until it has loaded. | chosen: it closes both places that make the sequence probes 3 and 5 failed. It keeps the `terminal-basics.test.ts` fact, which needs a reload started by the page. It leaves one way to make that reload. |
| `pane-links.test.ts` alone switches to `Page.reload` | `terminal-basics.test.ts` keeps the same sequence and failed with it on a page throttled 20 times (probe 5). The suite would then hold two ways to reload a page. | rejected |
| Every call of `BuiltApp` tries again once where the port answers with the navigation error | A navigation no case asked for, such as the window's own reload after its daemon's socket closes (`apps/desktop/src/renderer/renderer.ts`), would pass under any read. A case must see that reload. | rejected |
| A fixed pause after `location.reload()` before the first poll | The pause measures nothing the case reads, and on a page slow enough it is still too short (`docs/testing.md` *Waits*). | rejected |
| Replace the structure: drop `pane-links.test.ts`'s reload, and empty the form's folder another way | The case would read a form that no fresh page gives a person. The `terminal-basics.test.ts` reload would still need the fix. The premise that keeps the reload holds: the form keeps its last folder until the page loads again (`frame/design.md` *Grounding*). | rejected |
| A longer bound for the waits, or a rerun of the job | No cause is found by it, against `docs/roadmap.md` *Releases and the tracker*. | rejected |
| For scenario 10, diagnostics that name the Save's state at a failed wait, and no fix (`frame/design.md` *Scope* items 4 and 5) | Scenario 10 can keep failing on the runner until a failure shows its cause. | chosen: no run shows its cause. Probe 5 passed it on throttled pages. Its failures are timeouts with no navigation. `stage-models.json` tells a request the daemon never took from an answer the window never drew. A fix chosen now would rest on a guess. |
| How the reload of *Scope* item 1 waits past the navigation: on the debugging port's `Page` events, or by reading the navigation answer inside its own wait as the old page leaving | Either holds rows S1 to S3. A wait on `Page` events turns on that domain for the rest of the file, and while it is on, a JavaScript dialog of the page waits for the port. | left to the build: no other person, program or later phase breaks on either way. Rows S1 to S3 hold both, and the case of *Scope* item 6 reads the result. |
| How S5 is shown once | The message appears only when scenario 10 fails. A case that pins it would have to make scenario 10 fail. | left to the build: the reader is the inspector, which reads the message the build shows. The build fails one wait on purpose, quotes the message in `trail/phases/phase-1.md` under `## What this phase found`, and takes the forced failure out again. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1. The reload, the messages, and the two files | nothing | `frame/design.md` *Scope* items 1 to 4 and 6. Scenarios S1 to S5 and S7. Item 5 is the absence of a fix, and S6 is the orchestrator's. | In `apps/desktop`: `pnpm run typecheck`; `OWLERY_BACKGROUND=1 pnpm run test:app`, because every built-app file reads `test/built-app.ts`; and each file of another layer that `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the paths the phase changes, run as `node scripts/test-in-electron.mjs test/<file>`, the size case and the citations case among them. The run on the real path for the issue's first *Done when*: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts` and the same for `test/terminal-basics.test.ts`, each of which starts the built app, plus the case of *Scope* item 6 seen red against the old sequence. The ten hosted `app` jobs of S6 need GitHub's hosted runner under its load, which the build's machine lacks. The orchestrator takes them on the pull request once it opens: it reruns the `app` job at the head until ten runs in a row pass both files, and names each run in the issue. | 5261b6c3 |

## Overlap with the release

Read on 2026-12-02 after `git fetch origin`. The branches of #579 (`624d32a9`), #536 (`7bb1ea5f`) and #538 (`088aed6d`) each held their `routing.md` and no frame, so each was read by its issue. #544 had no branch. #539's frame stood at `224aba36`.
- #579 changes the pull request check, and carries the release's version move, so it merges first among them all.
- #536 changes how a merge of the release branch lapses an inspection.
- #538 changes how the review chain stops.

None of these three changes a built-app file, `test/built-app.ts`, or a rule this work changes.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #539 | Its phase 2 changes the Settings dialog's Save (`apps/desktop/src/renderer/app-settings.ts`) and its built-app cases. Scenario 10 of `apps/desktop/test/terminal-basics.test.ts`, which this work changes, reads that Save. Both items change built-app cases, and they meet on the harness `test/built-app.ts`. | #636 | This change is to the tests and their harness only, and is the smaller diff. Merged first, it gives #539 the reload, the messages and scenario 10's diagnostics by a merge of the base, inside the rounds #539 runs anyway. #539's frame states the same order. |

## Operational impact

None. The change is to the test files and their harness. It adds no migration, environment variable or dependency, and changes nothing a person installs. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-02 | What did the reading of the frame against the issue propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. | The frame at `c38209b9`, read against #636's two *Done when* items: the call of `test/pane-links.test.ts` that met a navigation is named with the probe runs that show it, and the case waits past the reload through the harness's own reload; scenario 10's cause is not named by any run, so the frame adds its diagnostics and leaves the issue open by Q1's default (b), with the ten hosted `app` jobs taken on the pull request by Q2's default. | the plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-02 | Which prefix the pull request's title takes: `test:`, since the change is to the built-app harness and two test files alone, and makes the cases wait past the reload they ask for; `fix:` came closest, but no product code changes. | `frame/design.md` *Scope*; issue #636 | the plugin's `skills/commit-pr-convention/SKILL.md`, AgenticSeal 0.47.1 |
| 2026-12-02 | Where do the two hosted failures the frame left out of scope go? To issues of their own in the milestone `hardening: boundaries and edge cases`: #653 for `terminal-basics.test.ts`'s keyboard read after Cancel, and #654 for `machine-dialog.test.ts`'s null read of the dialog. | `frame/design.md` *Out of scope*, which leaves both to the orchestrator to file; no run ties either to this work's navigation | the plugin's `skills/implement/orchestration.md` *Orchestrator: drain the rows before the broad run, and keep the records* |
