# Design: a pass's record commit leaves the screenshots it took again uncommitted (#1281)

## Grounding

The tree as read at `d4d4e1a75`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/design.md` *A pull request that changes the window carries its screenshots* | A pull request whose change touches what the window draws carries a shot of each view the change touches, committed in the work item's `screenshots/`, and the body links each at the head; so a shot a pass takes again belongs in the pass's commit, and no other view's. |

- `apps/desktop/src/daemon/stage-commit.ts#commitRecords` takes, where a stage gives `corrected`, only `gaps.md`, `changelog.md` and the files of `frame/` (`passWrites`), since #147 (read).
- The three stages that give `corrected` are the round's fix pass (`build-stages.ts`), the pass on a failed check (`gate-failure-stages.ts`) and the batch of a person's line comments (`comment-stages.ts`); `daemon-chain-stage.ts#chainCommit` cannot pass it (read: the thirteen callers of `commitRecords(`).
- The build's recorder commits every loose path of the work item's directory, so a shot a build takes is committed (read).
- The body links each file of `screenshots/` at the head commit, and refuses a file taken again after its link was written (`apps/desktop/test/shot-links.test.ts`, `shot-links-stage.test.ts`, read).

## Scope

In: a pass's record commit takes the files under the work item's `screenshots/` (S1); the three prompts and `apps/desktop/role-bundle/agents/crafter.md` name the shots beside the records a pass corrected, and *Job* names the crafter's copy of the touched views' new files into that folder (S2). Out: the body's link of a shot, which already links each file at the head (S3 holds that it does), and a check that a pass's own commits touch no forbidden record, which is #1279's.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 | Given a pass that took a view's shot again and copied it over the committed one, when the daemon commits the pass's record, then the shot is in that commit, and a file of a sibling folder such as `screenshots-draft/` is not. | a case per pass: `apps/desktop/test/build-stages.test.ts`, `gate-failure-stages.test.ts`, `comment-stages.test.ts` |
| S2 | Given a crafter in a pass, when it reads its definition and its prompt, then both say Owlery commits the shots it took again with the pass's record, and *Job* names the copy as its write. | `apps/desktop/test/chain-prompts.test.ts`, `gate-failure-pass.test.ts` for the prompts; `apps/desktop/test/role-bundle-review.test.ts`, the case of S2 of #1281, for *Job*, step 9 and the rule on a failed check |
| S3 | Given the shot committed at the head, when the pull request stage writes the body, then the body links that shot at the head. | `apps/desktop/test/shot-links.test.ts`, `shot-links-stage.test.ts` |

## Data & interfaces

The work has no handover between phases.

## Rule changes

- nothing

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| nothing | | |

Framed 2026-12-15 by the session, after the build, at the inspection's withhold: the issue fixed the change, so no framer was called, and the frame states what the build holds.
