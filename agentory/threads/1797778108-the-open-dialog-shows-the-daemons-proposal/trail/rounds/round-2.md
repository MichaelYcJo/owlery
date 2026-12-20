# Review round 2: 1797778108-the-open-dialog-shows-the-daemons-proposal

```aicd
target: f8ebb00fd, fixes 1e94265aa..f8ebb00fd
```

This is a verifying round. It read the diff `1e94265aa..f8ebb00fd`, which holds the fix pass's commits `c687c6ffe`, `990e1f914` and `78732f81d`, the close at `17bf12284`, and the orchestrator's correction at `f8ebb00fd`. It read `origin/release/next...f8ebb00fd` only as context. The range holds no merge of the base. The round carried these facts from round 1 and did not establish them again: where the views of a release's proposal raise the cap on agents (`apps/desktop/test/screenshots-release.ts#roomForAProposal`), the order of the views (`apps/desktop/test/screenshots.ts#LAST_VIEWS`), the closed run of A16 in `gaps.md`, and the mutation runs of the three phase records. The fix pass's screenshot run at `990e1f914`, which found no view changed, was read as a claim. The views that run draws open the dialog fresh each time, and none withdraws an ask after a failure, so the change of `990e1f914` reaches no shot.

The two commands of the repository's `CLAUDE.md` *Review* printed, at `f8ebb00fd`, the same four lines that round 1 judged at `1e94265aa` (`## Probes`). No line is new, so this round owes no new judgment of them.

The commit `f8ebb00fd` rewrites `frame/design.md` *Rule changes*, and its body holds no account of the search that `skills/implement/decisions-after-the-frame.md` *A commit that changes a statement reaches every statement of the fact* asks of such a commit. This round ran that search over the work item's directory (`## Probes`). It found no statement of the old fact outside `trail/`, so nothing in the records stands on the missing account.

## Findings

### 1. Two comments of the screenshot run still say that no stage of a chain starts in the run, which the views of a release's proposal now do

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/screenshots.test.ts:140-141`, `apps/desktop/test/fixtures/sample-pane.sh:11`
evidence: executed `git grep -n -i -e "no stage of" -e "stage of one starts" -e "never let it start" -- apps/desktop/test docs README.md README.ko.md` at `f8ebb00fd`; read `apps/desktop/test/screenshots.test.ts:98-110`, `apps/desktop/test/screenshots.test.ts:136-143`, `apps/desktop/test/fixtures/sample-pane.sh:1-13`, `apps/desktop/test/fixtures/sample-cli.sh:1-20`, `docs/design.md:587`
reopens: round-1#1
```

Why it matters: round 1's close does not hold for its whole class. The fix pass corrected the places round 1 named and three more. It left two other statements of the same fact standing, in code comments that a person or an agent reads before changing the screenshot run.

- `apps/desktop/test/screenshots.test.ts:140-141`, in the test's opening comment, reads "The run starts no chain itself, and no stage of one starts". The fix took this exact clause out of `docs/design.md:587` ("The run starts no chain itself, and no stage of a chain starts" became "The run starts no chain itself:"), because the resumed chain's first stage now starts once the first view of a release's proposal raises the cap. The same comment says so above (`apps/desktop/test/screenshots.test.ts:104-107`), so the comment now contradicts itself.
- `apps/desktop/test/fixtures/sample-pane.sh:11` reads "No stage of a chain starts in the screenshot run". At the target a stage does start, and the stand-in for the `claude` CLI that this same file names fails it.

A reader who goes by either sentence would expect that no stage runs in the scene. That reader might add a view after `LAST_VIEWS` that expects the stage still waiting. This is the misreading round 1's finding named, and both sentences predate this work (`git blame` gives `3fb1dedd0c`); this work made them false. The search is a sample under contract rules 12 and 19, because a sentence that states the fact in other words escapes it. `apps/desktop/test/fixtures/sample-cli.sh:6-10`, which the search also printed, holds: its "answers" is the answer with a proposal that the same comment describes at its lines 18-20, and the stage it starts is failed, not answered. The other lines the search printed are about other subjects, such as the ledger, the inspection sheet and the workflows.

```text
apps/desktop/test/screenshots.test.ts:140-141
- // says the same numbers on any Mac. The run starts no chain itself, and no
- // stage of one starts: it commits with git, in a work item's worktree, the records a
+ // says the same numbers on any Mac. The run starts no chain itself: it
+ // commits with git, in a work item's worktree, the records a

apps/desktop/test/fixtures/sample-pane.sh:11
- # GitHub. No stage of a chain starts in the screenshot run: the daemon calls
+ # GitHub. The one stage of a chain that starts in the screenshot run is the
+ # resumed chain's, once the views of a release's proposal raise the cap on
+ # agents, and the stand-in fails it at once. The daemon calls
```

```aicd
verdict: fixed 54aa621a3
answer: The two comments now say the resumed chain's stage is the one that starts, at the proposal's views, as the round's paste-ready fix gave them. `git grep -n -i -e "no stage of" -e "stage of one starts" -e "never let it start" -- apps/desktop/test docs README.md README.ko.md` prints nothing at 54aa621a3. Both are comments, so no case changes; the screenshot run at `990e1f914` stands, since a comment of `sample-pane.sh` changes nothing it draws.
```

## Confirmations

The places round 1's finding named hold at the target. These places are `docs/design.md:587` and `:685`, `docs/design.ko.md:587` and `:685`, and the docstring of `QUEUED` (`apps/desktop/test/screenshots-scene.ts:198`). So do the extra places the close names, `apps/desktop/test/screenshots.test.ts:88` and `:205`. Each states what `roomForAProposal` and `LAST_VIEWS` do. The close does not hold for the whole class, so finding 1 reopens round 1's finding rather than confirming it. Read and executed.

What matched: whether the change does what issue #1677 asks. The A3 change at `990e1f914` keeps *Done when* item 2: a proposal that fails still leaves its sentence (`apps/desktop/src/renderer/view/release-proposal.ts#proposalFailed`). A failure sentence now leaves only when a later ask that ran is withdrawn (`withdrawn`). The issue does not say what a withdrawal leaves. A3 says "with no sentence of a failure", and the orchestrator's correction row at `frame/plan.md` *Judgments of the run* says A3 stands as written. Read.

What matched: whether what worked before still works. `withdrawn` now returns the dialog unchanged where no ask runs. So `picksChanged`, its one caller besides `release-dialog.ts#withdrawAsk`, keeps a failure sentence when the person picks an issue while no ask runs, as before `990e1f914`. `withdrawAsk` returns early on the same condition. A proposal shown before the withdrawn ask stays (`view-release-proposal.test.ts`, the `failedAfterShown` assertion). `proposalTaken`, `proposalFailed` and `connectionClosed` are unchanged. Read.

What matched: whether the tests protect the change. The changed case `leaves the part as it stood before the ask at a withdrawal…` expects `PICKED` where the old code returned `failed`, so it fails against the old code, as `990e1f914`'s message claims. The new case `keeps the sentence of a failure where an issue is picked or let go while no ask runs…` fails if the guard `if (dialog.proposal.asking === null) return dialog;` is removed. Without the guard, `withdrawn` clears `failed`, and `proposalSays` returns `PROPOSAL_INTRO` and not the refusal `no gh`. The commit claims no red run for that case, and this read settles that it can fail. Read.

What matched: the seams the fix diff touches. The fix diff changes the logic inside `withdrawn` and the comments and docstrings of the screenshot run. It changes no call between modules, since `release-dialog.ts` calls `withdrawn` and `picksChanged` exactly as at `1e94265aa`. So no seam's break is owed. Read.

What matched: the orchestrator's correction at `f8ebb00fd`. Its row of `frame/plan.md` *Judgments of the run* opens with the correction row's words and names each statement it corrects. Each `to` of `frame/design.md` *Rule changes* stands in its document at the target, and each `from` of a `change` stood at `origin/release/next` and no longer stands where its `to` does not contain it. That includes the four new `change` operations and the two amended `add` operations. `node scripts/documents-check.mjs` passed. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite and the typecheck at `f8ebb00fd`. The label stays `unverified`, as `gaps.md` holds it. | `gaps.md` *Not verified*, first row | the orchestrator's broad run, `node scripts/gate.mjs` |
| GitHub's bound on the length of a milestone's description (G13), carried from round 1. | `frame/design.md` *Grounding* G13 | a person, Q1: the owner's run of #1239 |

## Probes

`<root>` is the repository's top.

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` in `<root>` | Exit 0. It named `apps/desktop/src/renderer/index.html`: 2068 lines, past the guide of 800, and 2059 at the merge base. This is the line round 1 judged. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` in `<root>` | Exit 0. It printed `gated` `apps/desktop/test/role-session-proposal-dialog.test.ts:65`, `unreached export` `apps/desktop/test/screenshots.ts:12` `VIEWS` and `unreached export` `apps/desktop/test/screenshots.ts:24` `LAST_VIEWS`. These are the lines round 1 judged. |
| `node scripts/documents-check.mjs` in `<root>` | Exit 0: "The documents' leg passed: 8 documents, each with its Korean twin." |
| A script that reads each operation of `frame/design.md` *Rule changes* and looks for its `to` in the document at HEAD and its `from` at `origin/release/next` | Every `to` stood at HEAD and none at the base. Every `from` stood at the base. Each `from` that still stood at HEAD was a prefix of its own `to`. |
| `git grep -n -i -e "no stage of" -e "stage of one starts" -e "never let it start" -- apps/desktop/test docs README.md README.ko.md` | It printed `apps/desktop/test/screenshots.test.ts:141`, `apps/desktop/test/fixtures/sample-pane.sh:11` and `apps/desktop/test/fixtures/sample-cli.sh:9`, among lines about other subjects. |
| `grep -rn -i -e "never starts" -e "no agent runs" -e "raises the cap" -e "cap on agents" -e "LAST_VIEWS" .` in the work item's directory, without `trail/rounds/` | It printed only `trail/phases/phase-3.md`, `frame/plan.md:43`, `:87`, and `frame/design.md:107`, `:156`, `:161`, `:175`, `:176`. Each of those either states the fact as the target holds it or is the `from` of an operation. |
