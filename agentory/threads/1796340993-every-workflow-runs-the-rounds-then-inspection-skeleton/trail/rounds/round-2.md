# Review round 2: 1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton

```iadd
target: 74a026a4, fixes d31b71cd..74a026a4
```

This is a verifying round. It read the fix diff `d31b71cd..74a026a4`: the orchestrator's frame fold `819a9d04`, the fix pass's commits `f050668b`, `56b62617`, `8ebe8b47`, `dcb3ca44`, `95253029` and `8db4360d`, and the two commits that close round 1's findings, `142c5e3b` and `74a026a4`. The range holds no merge of the base. Carried from round 1 as coordinates, not as verdicts: where `ROUTE_OPTIONS` fills "Route…" (`apps/desktop/src/renderer/work-item-dialogs.ts:174`), where the batch's route question is built (`apps/desktop/src/daemon/chain/routing.ts:315-316`, which the fix diff does not touch), and the three files the file-sizes command names. Every verdict below is this round's own.

The findings stand in causal order. Both are records the fix pass wrote or left that a check reads, and both stop the pull request where they stand. Finding 1 is the screenshots' links in the closing memo, which still name the commit of the shots the fix pass replaced. Finding 2 is the close block of round 1's second finding, whose `verdict:` line the chain check refuses.

## Findings

### 1. The closing memo's links to the two shots name the commit of the old shots, so the pull request's body shows the old sentence and the check refuses the body

```iadd
severity: must
kind: acted-on record
location: `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/gaps.md:27`, `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/gaps.md:29`
evidence: executed `git rev-parse cbec433e:<path>` and `git rev-parse HEAD:<path>` for both shots under `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/screenshots/`, and `git grep -n -F 'night-watch-dark-inspection-alone'`; read `docs/design.md:548`, `pr-check/lib/shots.py:1-45`
regression: round-1#3
```

Why it matters: the unit is the pair of shots `night-watch-dark-inspection-alone.png` and `night-watch-light-inspection-alone.png` and the links that show them. `frame/plan.md` *Phases*, phase 3's *Verified by* cell, has the screenshot run make the view of acceptance row 13, and `docs/design.md` *A pull request that changes the window carries its screenshots* has a run that takes the shots again move each link to a commit that holds the new file. The fix pass took the shots again in `95253029` and left the links of `gaps.md` *Not done* at `cbec433e`, the commit of the first shots, so the defect came from the retake and not from the frame.

`git rev-parse` gives different objects for each shot at `cbec433e` and at HEAD: the dark shot is `2d900f43` there and `43834cf5` at HEAD, and the light shot is `1def9624` there and `546582fe` at HEAD. `95253029` holds both as HEAD holds them. `docs/design.md:548` says `agentic pr-body` copies the links from `gaps.md` *Not done* into the body. So the body would show the shots of the old sentence, which tells the person to pick "Direct, left to your look", the defect round 1's third finding closed. `pr-check/lib/shots.py` refuses a link whose commit does not hold the file as the head commit does (`STALE`), so the pull request check fails the body as well. The search `git grep -n -F 'night-watch-dark-inspection-alone'` printed `gaps.md:27`, the case `test/screenshot-command.test.ts:49`, which names the file and no commit, phase 3's record and round 1's record. Neither record is one a later step acts on for the link. The search is a sample by wording, and the light shot's link at `gaps.md:29` is the same line's twin.

The fix replaces the commit in both links with the full id of `95253029`:

```markdown
![The work item under inspection-alone, stopped on a routing of the whole Owl Chain, in Night watch, dark](../blob/952530297888a026f748b85b149e6ba2ef423670/agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/screenshots/night-watch-dark-inspection-alone.png?raw=true)

![The work item under inspection-alone, stopped on a routing of the whole Owl Chain, in Night watch, light](../blob/952530297888a026f748b85b149e6ba2ef423670/agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/screenshots/night-watch-light-inspection-alone.png?raw=true)
```


```iadd
verdict: fixed 54b93e20
answer: The orchestrator moved both links of `gaps.md` to `95253029`, the commit of the retaken shots, whose blobs are HEAD's.
```

### 2. The close of round 1's second finding names two commits on its `verdict:` line, which the chain check refuses

```iadd
severity: must
kind: acted-on record
location: `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/trail/rounds/round-1.md:75`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`, the plugin's, which printed the refusal quoted below; read `lib/fields.py:205-212`, the plugin's
regression: round-1#2
```

Why it matters: the unit is the close block of round 1's second finding, which the fix pass appended in `74a026a4`. The frame says nothing of a close block. `lib/fields.py` gives its form, and the fix pass split the finding's fix over two commits and named both on one line, so the defect came from the close's form and not from the code fix. The chain check printed:

```text
agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/trail/rounds/round-1.md:75  ### 2. The window's reading of a branch reads the work item's workflow twice at each head whose route takes no inspection — `verdict: fixed f050668b, 8db4360d` does not read whole as `verdict: <value>`: a verdict is `fixed <commit>`, `rejected` or `deferred <home>`
```

`lib/fields.py:208-212` reads the value as `fixed` and one commit. The pull request check runs the same chain check, so a ready pull request fails on this line. `f050668b` changes `apps/desktop/src/daemon/inspection-state.ts`, the finding's `location:`, and `8db4360d`, the docstring, changes the same file. Either commit satisfies the check, and HEAD descends from both. The fix names the code's commit on the line and moves the docstring's commit into the answer.

```markdown
verdict: fixed f050668b
answer: `routeAt` calls `stepUnder` on the skeleton it read, and returns before the records where the skeleton is null; `8db4360d` then made its docstring name `stepUnder`. <the rest of the answer as it stands>
```

The `<the rest of the answer as it stands>` above marks where the fix pass keeps its own sentences from "The replaced call `stepAt` handled four inputs" to the end; it is no text to paste.


```iadd
verdict: fixed 54b93e20
answer: The orchestrator wrote round 1's second close as `verdict: fixed f050668b` and moved `8db4360d`, the docstring's correction, into its answer.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `apps/desktop/test/daemon-repositories.test.ts:83` leaves `skeleton` out of the fields an archived work item carries, and its comment at line 82 names it. The file ran green in this round's run of the 82 listed files. The class, `git grep -n WORK_ITEM_FIELDS -- apps/desktop/test`, prints the list at `daemon-run.ts:38`, `daemon-creation.test.ts:78` and `:104`, and `daemon-repositories.test.ts:83`; each list of the fields a reading leaves out carries `skeleton`, and `daemon-creation.test.ts:78` leaves out `state` alone, which is right for a created work item. The cause the finding named, a repair whose paths were not listed, is answered by the fix pass's run of the files `tests-reading.mjs` names for its paths. This round listed the same seven paths and got the same 82 files. Executed.

```iadd
confirms: round-1#2
```
What holds: `routeAt` reads the workflow once, through `skeletonAtHead`, and calls `stepUnder` on that skeleton (`apps/desktop/src/daemon/inspection-state.ts:203-214`). The fix replaced a mechanism, so this round read the answer's list of the four inputs `stepAt` handled against the code: a workflow that reads goes to `stepUnder`; a choice or file that does not read gives a null skeleton and returns with a null `reviewed` at line 206, as `stepAt`'s `ChainStop` did; a git failure is thrown by `skeletonAtHead` before any step; records or a skeleton that refuse throw a `ChainStop` that the unchanged `catch` turns into a null `reviewed`. Each input has a case in the new group of `apps/desktop/test/inspection-state.test.ts:386-431`. The three cases the answer calls red against the old code are those whose read count was 2 under `stepAt`: the Owl Chain's, the refusing skeleton's and the refused workflow's. The git failure and the route that takes the inspection read once before and after, as the answer says. The docstring at lines 169-193 and the module comment name `stepUnder`. `stepAt` stays for `inspectionAt` (line 141). The group passed in this round's run. The mutation run is carried as the fix pass's claim. Executed for the run, read for the rest. The close block's form is finding 2.

```iadd
confirms: round-1#3
```
What holds: `skeletonRefusesSays` ends with `so change the route with "Route…" to "Leave it to the orchestrator" or "Inspection only"`, drawn through `routesPicked` from `ROUTE_OPTIONS`, which "Route…" fills its list from (`apps/desktop/src/daemon/chain/skeletons.ts:45-54`). Both labels are in that list, and "Direct, no records" is left out by the filter on `direct`. `listed` of `stage-models.ts:26` joins one label with no word and two with "or". `stage-models.ts` imports nothing from `chain/`, so the new import makes no cycle. The pin at `apps/desktop/test/chain-skeletons.test.ts:116` holds the whole sentence and passed in this round's run. `git grep -n -F 'so change the route with' -- apps docs README.md README.ko.md` prints the function and the pin alone. I opened both shots at HEAD. In each, the foot of the view ends `so change the route with "Route…" to "Leave it to the orchestrator" or "Inspection only".`, and the approval line holds the crafter's place, "1 commit", and the inspector's, "Not started", with no proofer's place, in the dark and in the light appearance. The links that show the shots in the pull request's body are finding 1. Executed for the run and the search, read for the shots.

```iadd
confirms: round-1#4
```
What holds: acceptance row 5 at `frame/design.md:82` and the fifth bullet of `changelog.md` read as round 1's text gave them, and the build they describe, `apps/desktop/src/daemon/chain/routing.ts:315-316` and the case at `apps/desktop/test/chain-judgments-route.test.ts:193`, is outside the fix diff and stands as round 1 read it. The case file passed in this round's run. Read, and executed for the run.

```iadd
confirms: round-1#5
```
What holds: the case of invariants 1 and 6 at `apps/desktop/test/chain-workflow.test.ts:328` runs through `it.each` over the names of `SKELETON_NAMES` whose routes hold `inspection`, which are `rounds-then-inspection` and `inspection-alone` (`apps/desktop/src/shared/protocol-skeletons.ts:46` and `:55`). `writeAlone` (`apps/desktop/test/chain-command-run.ts:149-157`) writes each skeleton's stages from `SKELETONS[skeleton].stages` and keeps every stage kind of the Owl Chain's file that no skeleton of the table names. Under `rounds-then-inspection` it keeps all five, and under `inspection-alone` it drops the round and the fix pass, as before. Both cases passed in this round's run. A skeleton added to the table now meets this case by name. Executed for the run, read for the rest.

```iadd
confirms: round-1#6
```
What holds: the `to` lines at `frame/design.md:198` and `:203` read as round 1's text gave them. Each names the routes the skeleton holds and links *A work item's route* for the list. This round's chain check printed no notice on `frame/design.md`. Executed.

What matched, frame H3 and the build's sentence: the fix pass notes that H3 still names only "Route…". H3 has the sentence name `routing.md` by its path, the row `Review`, the skeleton and the routes the skeleton holds, and it names a person, who reads the sentence and changes the route with "Route…", as a reader. The build's sentence names all four and then the routes "Route…" offers for this skeleton. `frame/plan.md` *Alternatives considered* leaves the words beyond what H3 names to the build (the row on H3's words). So the added words are the build's choice, and H3 does not say the sentence stops at "Route…". The person still changes the route with "Route…", which is also what the rule change at `frame/design.md:129`, acceptance row 4 and the fourth bullet of `changelog.md` say. Nothing a reader of H3 does changes, so the frame and the build agree. Read.

What matched, the new tests against their group: the five cases at `apps/desktop/test/inspection-state.test.ts:386-431` are the first cases of `routeAt` as a function. `git grep -n "routeAt(" -- apps/desktop/test apps/desktop/src` prints no other case, and only the daemon's call at `daemon-reads.ts:419`. Each case holds one input of the four the replaced call handled, or the route that takes the inspection, so no case repeats another. Executed.

What matched, the label of the suite: the fix pass's answers label their runs as the listed files, and none claims the broad gate. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` composes the daemon from its subjects. The fix diff does not touch it, and the work item's three lines in it are wiring of subjects that stand in their own modules, so at 864 lines it still holds one subject.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stage subcommands. The fix diff does not touch it, and the work item's two cases there run those subcommands under `inspection-alone`, so at 953 lines it still holds one subject.

One subject: `apps/desktop/test/role-bundle.test.ts` pins the role bundle's texts. The fix diff does not touch it, and the work item's one line there is a pinned string of the bundle documents it rewrote, so at 867 lines it still holds one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite whole, the repository-wide lint and the typecheck | the broad gate, `node scripts/gate.mjs` | The orchestrator, after the rounds settle |
| The daemon's chain on a real `claude` login under a workflow of `inspection-alone`, and the orchestrator's judgment of a route left to it there | `frame/questions.md` Q1, `gaps.md` *Not verified* | The owner, as the release's batch of 2026-12-04 keeps every run on a real login |
| The fix pass's mutation runs and its `seen red` claims for findings 2, 3 and 5, carried as claims and not run again | `trail/rounds/round-1.md`, the close blocks | The inspector, where it weighs a case's power |
| The screenshot run at HEAD; this round opened the committed shots and did not take them again | `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/screenshots/` | The orchestrator, where a merge touches the paths of the `screenshots` entry of `Check inputs` |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs <the 7 paths of git diff --name-only d31b71cd..74a026a4 -- apps>`, from the repository's top | 82 test files |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <those 82 files>`, in `apps/desktop`, at `74a026a4` | exit 0: 80 files passed, 2 skipped, 0 failed; 1409 cases passed, 7 skipped. Both cases of the `it.each` of `chain-workflow.test.ts`, `rounds-then-inspection` and `inspection-alone`, passed. Six files ran past their layer's time budget, which the runner printed and which decides nothing |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | names `daemon.ts` at 864 lines (861 at the merge base), `test/chain-command-stages.test.ts` at 953 (892) and `test/role-bundle.test.ts` at 867 (866); exit 0 |
| `git rev-parse <commit>:<path>` for each shot at `cbec433e`, `95253029` and HEAD | dark: `2d900f43` at `cbec433e`, `43834cf5` at `95253029` and HEAD; light: `1def9624` at `cbec433e`, `546582fe` at `95253029` and HEAD |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`, the plugin's, before this record | exit 0; the refusal of `round-1.md:75` (finding 2), the verifying round owed, and the gate record and inspection not yet written |
