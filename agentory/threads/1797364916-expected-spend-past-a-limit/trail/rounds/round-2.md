# Review round 2: 1797364916-expected-spend-past-a-limit

```iadd
target: 872040b54, fixes 4a859017b..872040b54
```

This is a verifying round. It read the record of round 1 first, then issue #1100, then the fix diff from `a16fac7da`, the commit of round 1's record, to `872040b54`, with the code the diff calls. It opened the frame and the other records only after that. The diff's code is `apps/desktop/src/daemon/route-stages.ts`, which is new, and the changes to `expected-spend.ts` and `daemon-expected-spend.ts`. Its tests are `route-stages.test.ts`, which is new, and the cases added to `expected-spend.test.ts` and `daemon-expected-spend.test.ts`. The rest of the diff is the `docs/` operations, the scene's comments, the four retaken shots and the records.

Some facts were carried from the fix pass and not established again. These are the `agentic mutate` claims in finding 1's close block for `route-stages.ts`, for `expected-spend.ts` and for the seam from `withExpected` to `stagesOf`. They also include that close block's runs of the `app` layer and of the screenshot run. Each was read as a claim. The round ran one break of its own, on the seam from `stagesOf` to `stagesRun`, which no claim names (`## Probes`).

## Findings

### 1. The rule's `check:` line leaves out the one test file that holds its new sentences on "Review only", a judged direct and the `Planning` and `Implementation` rows

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:115`, `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:120`, `docs/architecture.md:335`, `docs/architecture.ko.md:335`
evidence: executed `git grep -n -F "check: apps/desktop/test/expected-spend.test.ts" 872040b54` and `git grep -n -F "route-stages.test.ts" 872040b54 -- docs`; executed `grep -n "\"review\"\|roles\|planning\|implementation\|destination: \"merge\"\|route: \"direct\"" test/daemon-expected-spend.test.ts test/expected-spend.test.ts` in `<root>/apps/desktop`; read `docs/architecture.md:334`, `docs/testing.md:3`, `docs/testing.md:34`, `apps/desktop/test/route-stages.test.ts:26-39`, `apps/desktop/test/daemon-expected-spend.test.ts:151-171`
regression: round-1#1
```

Why it matters: the fix for round-1#1 changed the rule at `docs/architecture.md:334` and its Korean edition (`f70068a08`). The rule now says which stages a work item runs:

- the review rounds are left out under "Inspection only";
- the inspection is left out under "Review only";
- both are left out under a route judged direct;
- the frame is left out unless the `Planning` row names the framer;
- the build is left out unless the `Implementation` row names the crafter.

The rule's `check:` line at `:335` still names only `expected-spend.test.ts` and `daemon-expected-spend.test.ts`. Of the sentences above, those two files hold only "Inspection only", "Direct, no records" and the skeleton `inspection-alone`: the subject case at `daemon-expected-spend.test.ts:151-171` and the case on a stored direct route. The search for `"review"`, `roles`, `planning`, `implementation`, a `merge` destination and a `direct` route printed nothing else in either file. The inspection left out under "Review only", the judged direct and the two rows are held only by `apps/desktop/test/route-stages.test.ts:26-39`. No `check:` line names that file: the search of `docs` for `route-stages.test.ts` printed nothing.

The reader who acts wrongly is the next editor of the suite. `docs/testing.md:3` says that a rule ends with a `check:` line where a case holds it. `docs/testing.md:34` has a removal leave each rule whose `check:` line names the case's file a case that holds it. So a reviewer who weighs removing a case of `route-stages.test.ts` as a duplicate finds no rule naming the file. They can then remove the only case of the `Planning` row's sentence with no check against the rule. An agent that later changes the rule runs the files its `check:` line names, and the stage rule's own cases are not among them.

The fix pass is not where the defect came from. The frame's operation (`frame/design.md:115` and `:120`) gives the `to` with the stage sentences and the `check:` line with the two files. `f70068a08` wrote both into `docs/` as the frame gave them, so the defect came from the framer's answer at `8e5803ccf`. That answer added the stage sentences to the `to` and left the `check:` line as it stood.

The search is a sample under contract rules 12 and 19, since it matches only that spelling of the line. It printed the four places listed in `location:`, and the fix below covers all four. The two frame lines are the frame's, so a correction row covers them. That is the orchestrator's part of this fix.

```text
docs/architecture.md:335 and docs/architecture.ko.md:335 become:
check: apps/desktop/test/expected-spend.test.ts apps/desktop/test/daemon-expected-spend.test.ts apps/desktop/test/route-stages.test.ts

frame/design.md:115 and :120, the `check:` lines of the `add` on docs/architecture.md *State lives in three places* and on docs/architecture.ko.md *상태는 세 곳에 둡니다*, by a correction row of frame/plan.md *Judgments of the run*:
    check: apps/desktop/test/expected-spend.test.ts apps/desktop/test/daemon-expected-spend.test.ts apps/desktop/test/route-stages.test.ts
```

```iadd
verdict: fixed 3a3cf8583
answer: `3a3cf8583` adds `apps/desktop/test/route-stages.test.ts` to the `check:` line at `docs/architecture.md:335` and `docs/architecture.ko.md:335`, so each reads the frame's `check:` line as the correction row at `29cea9a00` gives it. Each `to` of an `add` of `## Rule changes` stands once in its file, and each `check:` of the two `add` operations on `docs/architecture.md` and `docs/architecture.ko.md` stands once, counted by a script that read the frame's operations. `node scripts/documents-check.mjs` exits 0, and `node apps/desktop/scripts/tests-reading.mjs docs/architecture.md docs/architecture.ko.md` names `apps/desktop/test/tests-reading.test.ts` and `apps/desktop/test/usage-hold.test.ts`, which passed (10 and 13 cases) except for one timeout of `tests-reading.test.ts` under load, passing on a run alone at HEAD.
location: `docs/architecture.md:335`, `docs/architecture.ko.md:335`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: a line now names only the budgets of the stages its work item runs. `stagesOf` (`apps/desktop/src/daemon/route-stages.ts:25-35`) gives the stages. It takes the stages of `stagesRun` for the skeleton the work item carries, or the Owl Chain's skeleton where it carries none. It leaves out the round under `inspection` and `direct`, and the inspection under `review` and `direct`. It leaves out the frame and the build where `roles` stands and does not name the framer or the crafter. It returns no stage for `direct` with a null destination. This was read against what decides a launch. In `stepOwed` (`apps/desktop/src/daemon/chain/step.ts:450-495`), the frame is owed only under `planning === "framer"`, the build only under `implementation === "crafter"`, no round under `straight to the PR` and no inspection under `none`. `JUDGED_ROWS.direct` (`apps/desktop/src/daemon/chain/routing.ts:43`) writes both. `routeChoiceOf` (`routing.ts:380-385`) reads those rows back as `direct` with a destination. `routingText` (`routing.ts:204-205`) writes `the session` in both rows for every routing but a hand-over. `stagesRun` of `inspection-alone` holds no round and no fix pass (`apps/desktop/src/shared/protocol-skeletons.ts:49-56`). `workItemOf` (`apps/desktop/src/daemon/daemon-work-items.ts:516-533`) sends the routing's route, roles and skeleton once the branch is read, and the stored answer before that. `expectedPast` (`apps/desktop/src/daemon/expected-spend.ts:110-125`) sums only the stages given, with each counted work item's entries of no stage. It skips the budget of a stage not given, and returns null where no stage is given. `withExpected` passes `stagesOf(workItem)` (`daemon-expected-spend.ts:92`). The close's list of what the replaced comparison handled was read against the diff and holds. The round broke the seam into `stagesRun` (`## Probes`), and a case on each side failed.

```iadd
confirms: round-1#2
```
What holds: `docs/design.md:628` and `docs/design.ko.md:628` now say that the shot of the inbox scrolled to its group of draft releases shows the line whose setup failed. The comment at `apps/desktop/test/screenshots.test.ts:221-228` says the same. S12 at `frame/design.md:91` says so too, by the framer's edit and the correction row at `frame/plan.md:136`. The retaken `night-watch-light-drafts.png` shows "Retry the failed uploads" with "Setup failed" in the group "Finished". `night-watch-light-inbox.png` shows "Likely over budget" whole on lines of other work items, and shows nothing of it on "Rename the export's columns", the line under `inspection-alone`. The drafts shot shows nothing of it on "Check the columns of the export" (on "Inspection only") or on "Fix a typo in the README" (on "Direct, no records"). Both shots were read. Each sentence of the scene's `add` at `frame/design.md:174` holds against them.

What matched: whether the change does what the issue asks. The issue asks that the inbox say, before a work item starts, where its expected spend passes a limit. The fix keeps that for every route that runs a stage a budget holds, and says nothing on a route where no budget can hold any session. S1 to S4 still pass with every stage given, which `expected-spend.test.ts` shows with `EVERY`. This was read at `expected-spend.ts:110-125` and `route-stages.ts:25-35`.

What matched: whether what worked before still works. The only reader of `History.workItems` is `expectedPast` (`expected-spend.ts:112`, `:115`, `:125`). No other module imports `historyOf` or `expectedPast`, so the change from a number to `Spent` reaches no other reader. A work item with no route, no skeleton and no roles gets every stage of the Owl Chain (`route-stages.test.ts:19-23`). So a line that said "Likely over budget" before the fix says the same where nothing is known of its route. This was read.

What matched: whether the tests protect the change, with the seams the fix diff touches broken. The diff touches two seams: `withExpected` to `stagesOf`, and `stagesOf` to `stagesRun` in the untouched `chain/skeletons.ts`. The first break is the close's claim. It was read against the subject case (`daemon-expected-spend.test.ts:151-171`), whose items 11 to 13 get a statement under every stage, so reading settles it. The second break was run (`## Probes`): with the skeleton ignored, `route-stages.test.ts` failed its case on `inspection-alone` and `daemon-expected-spend.test.ts` failed its subject case.

Three reads of the stage rule found no defect, because the frame decides each one. A fix pass under "Inspection only" stays in the work item's sum. Under that route, a fix pass runs only for a failed check or a batch of line comments, while each counted work item's fix passes followed its review rounds. S14 and G13 (`frame/design.md:45`, `:93`) state this as decided. Second, before the branch is read, the stages of the Owl Chain's skeleton are taken, and frame and build stay in. For a repository whose workflow is `inspection-alone`, this names the round's budget only if its own history holds review rounds. G13's last paragraph (`frame/design.md:49`) shows that the cleared record holds no line of a work item without a round entry, so that happens only after a change of workflow. The grounds of the row at `frame/plan.md:127` keep a stage a pane runs. Third, while a person's change of the route to direct waits for its commit, `workItemOf` sends the stored answer with a null destination. The line then says nothing until the commit is read, which S8 covers.

The fix pass's crafter left three points for this round:

- **`stagesOf` and `Spent`.** No handover or `chosen` row names a unit's name, so these names are the builder's choice. *Scope* item 9 places the stage rule in `route-stages.ts`, and the diff put it there. `withExpected` and `expectedPast` hold only the call and the sum.
- **The `check:` line.** It is finding 1.
- **The close blocks' accounts of their searches.** These are claims about runs and give no finding, because no later step acts on round 1's close blocks for them. Close 2 claimed that `git grep -n -F "inbox's shot shows"` prints `docs/design.md:601`, `docs/design.md:625` and `changelog.md`. At `872040b54` it prints `docs/design.md:601` alone outside the work item's frame and round record. `:625` comes from the search for "inbox's screenshot shows", and `changelog.md` comes from neither. Close 1 claimed that the search for `route` prints the comment lines that cite `route-stages.ts` and `stagesOf`. It also prints the import at `apps/desktop/src/daemon/daemon-expected-spend.ts:21`. Both were run (`## Probes`). The places each search prints were found to hold in round 1, so no reader acts wrongly on either difference.

The *Judgments of the run* rows at `frame/plan.md:127-135`, `:140` and `:141` open "Which gap this answers:", not with the correction row's words. They give no finding. Each one records a frame sentence that the framer rewrote in place at `8e5803ccf`. Its "In its place" text is the sentence the frame holds now (S1, S2, S7, S8, *Scope* items 1 and 2, and the four `to`s, read at `frame/design.md:55-56`, `:80-87`, `:114`, `:119`, `:174` and `:179`). So a reader who holds the frame's sentence acts as the row says.

Each `to` of `## Rule changes` that the fix diff changed stands once in its file. That is the two `add`s on *State lives in three places* and the two `change`s and two `add`s on *A pull request that changes the window carries its screenshots*, in both editions. This was executed with a count of each `to` in its file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` printed the two lines it printed in round 1. Each case stands:

- `gated apps/desktop/test/expected-spend-line.test.ts:63`: the case stands. Its `describe.skipIf(process.platform !== "darwin")` is the gate of the repository's other built-app files. The fix pass ran it in `test:app`, by the claim of finding 1's close.
- `unreached export apps/desktop/test/screenshots-scene.ts:368 CLEARED_BEFORE`: no case. The constant is the data `clearedBefore` reads in the same file, and only its `export` keyword reaches no importer. The fix diff changed only its comment.

The new cases each hold a fact no case of their group held. `route-stages.test.ts` is a new group, one case for each path of `stagesOf`. The S14 case of `expected-spend.test.ts` alone holds the sum over the stages given, and the guard on an empty `runs`. The subject case of `daemon-expected-spend.test.ts` alone holds the call `withExpected` makes of `stagesOf`, as its failure under the break shows. The case on a stored direct route alone holds the path from the store through `workItemOf` to `ready`.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page, its markup and its styles. The fix diff does not touch it, and the three lines the work adds are the style of a part of the inbox's line beside the setup's words, which belongs to the same page.

## Nits

| What differs | Location |
|---|---|
| The rule's `to` says both stages are left out "under a route the orchestrator judged direct", and S14 says "as the orchestrator's judgment writes it". `stagesOf` leaves both out for any `direct` route with a destination. That also covers a direct the person wrote by the batch or by "Route…" (`rerouted`, `apps/desktop/src/daemon/chain/routing.ts:254-257`), which writes the same rows. Under that direct the chain also launches no round and no inspection, so the code is right and the sentence is narrower than it. | `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:114` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck at the target are `unverified` by this round, since the broad gate is not a proofer's (contract rule 2). This round leaves finding 1 open. Once it is closed and its close confirmed, what comes due is the orchestrator's runs on the real path, then its broad run, then the inspector's spawn. | `agentory/config.json` | the orchestrator |
| The `app`-layer files and the screenshot run were not run again at the target. Their results are finding 1's close block's claims, read and not executed. The committed shots were read. | `agentory/threads/1797364916-expected-spend-past-a-limit/trail/rounds/round-1.md` | the orchestrator, at its runs on the real path |
| Whether the follow-up issues that *What the daemon could do beyond the issue* names are filed before the pull request closes #1100. This was carried from round 1, and the fix diff does not change it. | `agentory/threads/1797364916-expected-spend-past-a-limit/frame/design.md:101-107` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In `<root>/apps/desktop`, `src/daemon/route-stages.ts:34` was edited through the `Edit` tool to `stagesRun(OWL_CHAIN_SKELETON)` in place of `stagesRun(workItem.skeleton ?? OWL_CHAIN_SKELETON)`. Then `env -u CLAUDECODE bash -c '<the session's variables unset>; node scripts/test-in-electron.mjs test/route-stages.test.ts test/daemon-expected-spend.test.ts'` ran. The edit was then restored, and `git status --porcelain` printed nothing. | Exit 1, 2 of 12 cases failed. In `route-stages.test.ts`, "runs the stages of the skeleton the workflow names, with no review round and no fix pass under `inspection-alone`" failed, and its other 4 cases passed. In `daemon-expected-spend.test.ts`, "weighs only the budgets of the stages each work item runs, by the route, skeleton and roles it is given at each call, …" failed, and its other 6 cases passed. |
| `git grep -n "route" 872040b54 -- apps/desktop/src/daemon/expected-spend.ts apps/desktop/src/daemon/daemon-expected-spend.ts apps/desktop/src/renderer/view/expected-spend.ts` at `<root>` | It printed `daemon-expected-spend.ts:7`, `:21` (the import of `stagesOf`), `:70` and `:71`, and `expected-spend.ts:7` and `:100`. The window's file printed none. |
| `git grep -n -F "inbox's shot shows" 872040b54 -- docs apps/desktop/test agentory/threads/1797364916-expected-spend-past-a-limit`, then the same for "inbox's screenshot shows", then `git grep -n -F "작업함의 스크린샷은" 872040b54 -- docs` | The first printed `frame/design.md:60`, `:91`, `frame/plan.md:136`, `:137`, lines of `trail/rounds/round-1.md`, and `docs/design.md:601`. The second printed `frame/design.md:164`, `:165`, `frame/plan.md:138`, `trail/phases/phase-3.md:21`, lines of `round-1.md`, `docs/design.md:625` and `docs/design.md:628`. The third printed `docs/design.ko.md:601` and `:625`. |
| `git grep -n -F "check: apps/desktop/test/expected-spend.test.ts" 872040b54`, and `git grep -n -F "route-stages.test.ts" 872040b54 -- docs` | The first printed `frame/design.md:115`, `:120`, `docs/architecture.ko.md:335` and `docs/architecture.md:335`. The second printed nothing. Finding 1 rests on both. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.0` at `<root>` | Exit 0. It printed one line: `apps/desktop/src/renderer/index.html: 1971 lines, past the guide of 800, and 1968 at the merge base with origin/release/v0.10.0.` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.0` at `<root>` | Exit 0. It printed the two lines judged under `## Confirmations`. |
