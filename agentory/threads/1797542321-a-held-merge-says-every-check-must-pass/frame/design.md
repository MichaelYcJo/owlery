# Design: a held merge says every check must pass (#1420)

## Grounding

The tree as read at `90c6132ee`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *What holds for every workflow*, item 7 | It states the condition of a work item's delegated merge: the newest run of every check on the head has passed, concluded neutral or was skipped, with the check `inspection` concluded `SUCCESS`, and the newest run of each workflow has ended and passed, concluded neutral or was skipped. H2 and H3 say this condition to the person, so their words are held to it. The work changes no sentence of the clause (`## Rule changes`). |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the paragraph opening **Once every work item of a release that is not archived has merged** | It states the same condition for the release's merge into the default branch, and that the dialog "Open a release" shows what the close waits for. H1 says the condition to the person on that row, so its words are held to it. |
| `docs/architecture.md` *Overall layout* | A new subject lives in a module of its own. The work adds no subject: it rewrites sentences in the three modules that already compose them (*Scope* items 1 to 3). |

G1. What produces the symptom. Read: three sentences of the daemon, composed in the repository, state the condition. `apps/desktop/src/daemon/release-close.ts` holds the release's merge with "A check on the head of the release's pull request #N still runs, and Owlery merges once every check has passed." `apps/desktop/src/daemon/chain/pull-request.ts` holds a work item's delegated merge with "A check on the pull request's head still runs, and Owlery merges once every check has passed." `apps/desktop/src/daemon/head-runs.ts` holds both merges while a workflow runs with "The workflow <name> is <status> on the pull request's head, and Owlery merges once every run has ended and passed." The issue asks to change these sentences, so the work changes what produces the symptom, and no row of *Alternatives considered* rejects a fix of the symptom alone.

G2. What the merge decides. Read: `apps/desktop/src/daemon/pull-request-checks.ts` gives a pull request's checks the one state `failed` where one check failed, `pending` where none failed and one is pending, and `passed` otherwise, a neutral or a skipped check counting with the passed ones. It reads a check run concluded `SUCCESS` as passed, `NEUTRAL` as neutral, `SKIPPED` as skipped and every other conclusion as failed, and a status context as failed for every state but `PENDING`, `EXPECTED` and `SUCCESS`. The head counts as inspected only where the newest run of the check `inspection` concluded `SUCCESS`, or a status context of that name is `SUCCESS`. Both merges then hold where the checks are not `passed` or the head is not inspected, with a sentence of their own that names the inspection. `apps/desktop/src/daemon/head-runs.ts` reads a workflow run as ended and passed where it is `completed` and concluded `success`, `neutral` or `skipped`, and as failed for every other conclusion, none among them. So a neutral or a skipped check, and a neutral or a skipped run, let both merges go, and a skipped or neutral `inspection` holds them.

G3. The words already in force beside the three sentences. Read: `apps/desktop/src/shared/protocol-release.ts` gives Owlery's answer on a release's merge as "… once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go" (issue #1395's H1, merged in release 0.10.1). The dialog "Open a release" shows that answer on the release's row, beside the close's sentence (`apps/desktop/src/renderer/view/release.ts`). `apps/desktop/src/renderer/view/route.ts` tells the person choosing the merge that Owlery merges "once its inspection is cleared at its head and every check has passed, concluded neutral or was skipped". Neither changes in this work (*Scope*, out).

G4. Where the person reads each sentence. Read: the close's sentence is the `says` of the release's close, which the dialog "Open a release" shows on the release's row (`apps/desktop/src/daemon/daemon-release-close.ts`, `apps/desktop/src/renderer/view/release.ts`). A work item's hold is the `held` of its pull request, which the work item's view shows (`apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/renderer/view/facts.ts`). The workflow's sentence reaches both, as the last hold each merge reads.

G5. Every place that states the old words. Executed at `90c6132ee`, from the repository's top level: `git grep --no-color -n -F -e "merges once every check has passed" -e "merges once every run has ended and passed" -- . ':!agentory/threads/1797542321-a-held-merge-says-every-check-must-pass'` printed ten lines, three of source and seven of cases: `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/head-runs.ts`, `apps/desktop/src/daemon/release-close.ts`, `apps/desktop/test/daemon-release-close.test.ts`, `apps/desktop/test/head-runs.test.ts`, three lines of `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/release-close.test.ts` and `apps/desktop/test/watch-merge.test.ts`. *Scope* items 1 to 4 name each. The search is a sample by words, so the list of sentences was also made from what produces them: the units that compose a hold of a merge for a check or a run still under way, which are the three modules of G1. A wider search over the `.ts` files of `apps/desktop/src` for a quoted sentence that holds `check` or `run` and `merge` (executed, `git grep -n -i -E` at `90c6132ee`) printed no other sentence that states the merge's condition on checks or runs, beside the two of G3.

G6. The comments that say "ended and passed" of a run. Read: the comments of `apps/desktop/src/daemon/head-runs.ts` and of the reads a merge takes in `apps/desktop/src/daemon/chain/pull-request.ts`, and the last clause of the comment on the close's merge decision in `apps/desktop/src/daemon/release-close.ts`, say that each workflow run "has ended and passed". `head-runs.ts` defines that phrase as completed and concluded `success`, `neutral` or `skipped`, beside the set that decides it, so those comments hold as they stand. The comment on the work item's merge decision in `chain/pull-request.ts` already says each check "passed, concluded neutral or was skipped". The comment on the close's merge decision says each check "passed" and names no skipped or neutral one, and *Scope* item 5 rewrites it.

G7. What a check of the tree holds the commit to. Executed: `wc -l` at `90c6132ee` gives `release-close.ts` 233 lines, `chain/pull-request.ts` 156, `head-runs.ts` 88, and the five test files between 90 and 398, against the guide of 800 lines in `scripts/file-sizes.mjs`. The work rewrites sentences in place, so no file nears the guide. Read: the `screenshots` entry of `Check inputs` in `agentory/config.json` selects none of the three source files, so no screenshot run is owed. The `test:app` entry selects `apps/desktop/src/`, so the built-app files read the change (`docs/testing.md` *The runs of a work item*).

## Scope

In:

1. The sentence that holds the release's merge while a check of its pull request still runs, in `apps/desktop/src/daemon/release-close.ts`, reads H1.
2. The sentence that holds a work item's delegated merge while a check of its pull request still runs, in `apps/desktop/src/daemon/chain/pull-request.ts`, reads H2.
3. The sentence that holds either merge while a workflow run of the head has not ended, in `apps/desktop/src/daemon/head-runs.ts`, reads H3.
4. Each case that pins one of the three sentences holds its new words: `apps/desktop/test/release-close.test.ts` and `apps/desktop/test/daemon-release-close.test.ts` (H1), `apps/desktop/test/pull-request-owed.test.ts` (H2, and the sentence of H3 it passes in as a read of the runs), `apps/desktop/test/head-runs.test.ts` and `apps/desktop/test/watch-merge.test.ts` (H3).
5. The comment on the close's merge decision in `apps/desktop/src/daemon/release-close.ts` states the checks' condition as G2 reads it: no newest run of a check listed at the head failed or still runs, a neutral or a skipped one letting the merge go, with the check `inspection` concluded `SUCCESS` among them.

Out:

- Owlery's answer on a release's merge (`apps/desktop/src/shared/protocol-release.ts`) and the route's words on the merge (`apps/desktop/src/renderer/view/route.ts`). Both already say that a skipped check lets the merge go (G3). A change of the answer's words also changes which kept answers read as Owlery's merge, which issue #1395 settled.
- What the merges decide. The issue reports words that disagree with the decision, and the decision stands as the policy documents of `## Grounding` state it.
- The other holds of the two merges, which name no check state.
- Naming the check that still runs in H1 and H2. It is a new fact the window shows, beyond the issue's *Done when* (*What the daemon could do beyond the issue*).
- A sentence an earlier build stored. The close's `says` and the pull request's `held` are written again at the next read of each, as they are today, so no migration rewrites them (scenario *A sentence an earlier build stored*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| The release's merge waits on a running check | Given a release whose merge the person gave Owlery, with its pull request open, no draft, into the default branch, and a check of its head still running, when the daemon reads the close, then the release's row says H1, and Owlery asks GitHub for no merge. | `apps/desktop/test/release-close.test.ts` and `apps/desktop/test/daemon-release-close.test.ts` |
| A work item's merge waits on a running check | Given a work item whose merge the person gave Owlery, with its pull request open and its inspection cleared at the head, and a check of the head still running, when the watch reads the pull request, then the work item's view says H2, and Owlery asks GitHub for no merge. | `apps/desktop/test/pull-request-owed.test.ts` |
| A merge waits on a running workflow | Given either merge owed on every other condition, and a workflow run of the head not yet `completed`, when the daemon reads the runs of the head, then the hold names the workflow and its status in H3's words, and Owlery asks GitHub for no merge. | `apps/desktop/test/head-runs.test.ts` and `apps/desktop/test/watch-merge.test.ts` |
| The words keep their promise once the check ends skipped or neutral | Given a hold of H1, H2 or H3, when the running check or run ends skipped or neutral, and every other condition holds, then the merge goes ahead, as the words said it would. Where the running check is `inspection` and it ends skipped or neutral, the merge holds with the sentence that names the inspection, which H1 and H2 also name as a condition. | The decision is unchanged by this work, and the existing cases of each merge hold it; the search of phase 1 and the cases of *Scope* item 4 hold the words |
| No old words stand | Given the branch at phase 1's close, when the search of G5 runs, then it prints no line. | `plan.md` phase 1 *Verified by* |
| A sentence an earlier build stored | Given a store that an earlier build wrote with the old sentence, when this build's daemon starts and reads the close or the pull request again, then the new sentence replaces it at that read. | Read: the daemon reads each open release's close at its start and at an interval (`docs/architecture.md` *Code runs the order, the orchestrator judges*), and the watch drops the stored `held` at each read of a pull request and keeps only the hold that read gives (`apps/desktop/src/daemon/daemon-pull-request.ts`); no case is added for it |

## User flow

The work changes no flow a user follows: it changes the words of three holds the person already reads, and no step, press or decision.

## Data & interfaces

Each sentence below is stated exactly. `<N>` is the number of the release's pull request, `<name>` the workflow's name and `<status>` the run's status as GitHub gives it; each stands where the sentence it replaces holds it today.

| # | Handover | Read by |
|---|---|---|
| H1 | `A check on the head of the release's pull request #<N> still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.` | The person, on the release's row of the dialog "Open a release", beside Owlery's answer of G3; the cases of *Scope* item 4 |
| H2 | `A check on the pull request's head still runs, and Owlery merges once Owlery's inspection has passed and no other check has failed or is still running, so a check GitHub skipped lets the merge go.` | The person, in the work item's view; the cases of *Scope* item 4 |
| H3 | `The workflow <name> is <status> on the pull request's head, and Owlery merges once every run has ended and none has failed, so a run GitHub skipped lets the merge go.` | The person, in the work item's view and on the release's row; the cases of *Scope* item 4 |

## What the daemon could do beyond the issue

- **Name the check that still runs**, as the hold of a failed check names the check that failed. The daemon's list of a pull request's checks puts the pending ones right after the failed ones, so the first pending check always stands in the list it keeps. `beyond the scope`: it adds a fact the window shows, and the release is a patch that adds no capability. A draft stands in the follow-up file the report names.
- **Say the merge's condition from one place.** H1, H2, Owlery's answer on a release's merge and the route's words each state the condition in their own words, and they drifted apart once already (this issue). One shared composition would keep them together. `beyond the scope`: the answer's words decide which kept answers read as Owlery's merge (*Alternatives considered*), and the route's words are pinned by the built-app files.
- **Tell the person when a merge went ahead over a skipped or neutral check**, since the daemon reads every check of the head at the merge. `beyond the scope`: a new notice.

## Rule changes

- nothing
  why: The policy documents of `## Grounding` already state the merge's condition with neutral and skipped checks, and no document states the held sentences.

## Removes

- nothing
  why: The work rewrites three sentences, one comment and their pins in place, and takes no unit, file, case or rule out of the tree.

Framed 2026-12-18 by framer, before the build.
