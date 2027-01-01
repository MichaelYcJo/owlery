# Phase 2: 1798721779-the-release-check-ends-on-a-slow-runner

## What this phase found

**What the lighter chains take off.** The cases of five of the seven changed files took 577.9 s where they had taken 757.3 s: 179.4 s less, 24 percent. They started 36,728 git processes where they had started 44,405, 17 percent fewer. Each file as at `536ecb2fc` and as at `12d4e6ad3` ran in one run of the launcher, so both met the same load. That is one run for each pair, so the seconds stand on one reading and no spread.

| File | Cases' time before | After | Git processes before | After | Load before and after the run |
|---|---|---|---|---|---|
| `chain-judgments` | 327.8 s | 272.6 s | 16,483 | 14,352 | 9.4 and 16.2 |
| `chain-start` | 144.7 s | 114.3 s | 7,442 | 6,050 | 19.5 and 19.6 |
| `chain-start-stopped` | 90.6 s | 44.7 s | 5,554 | 4,124 | 19.5 and 19.6 |
| `chain-judgment-cut` | 131.0 s | 98.1 s | 9,731 | 8,084 | 19.6 and 14.7 |
| `chain-resume` | 63.2 s | 48.2 s | 5,195 | 4,118 | 19.6 and 14.7 |
| `chain-stage-questions` | 296.4 s | 128.1 s | not counted apart | not counted apart | 28.3 and 18.6 before, 16.9 and 22.0 after |
| `chain-handover` | 299.3 s | 147.1 s | not counted apart | not counted apart | 28.3 and 18.6 before, 16.9 and 22.0 after |

The last two files have no pair: their times before are of a run of ten files, seven at once, and those after of a run of two files. The difference holds the load as well as the change, and no saving is stated from it. A time is the sum of a file's cases, not what it takes off a shard's end. On GitHub's runner the saving is phase 4's to read.

`chain-build-cut`, `chain-merge-cut` and `chain-workflow` did not change, and took 61.1 s, 173.9 s and 216.4 s in that run of ten.

**What a route does to a chain, which H1 does not say.** Under the review alone every fix owes a round, whatever its size, and where a round leaves `should` findings alone open Owlery puts them off itself (`chain/step.ts#stepOwed` and #2015's rule). So a case whose fact is the orchestrator's weighing of such a round, or a fix that the inspection confirms, cannot end with its rounds. Those cases take the whole chain up to the branch and give up the pull request stage alone. R1 says so.

**Choices from the row `left to the build`, which cases take which route.**

- A case whose list of stages ended with the gate, the inspection and the pull request, and whose title names none of them, takes the review alone. One whose title or assertions read the gate, the verdict or the inspector takes the whole chain up to the branch.
- `chain-build-cut`, `chain-merge-cut` and `chain-workflow` stay as they are. The cases of `chain-build-cut` compare what one start leaves with what the start after a cut leaves, up to the chain's end. Those of `chain-merge-cut` stand on a world whose route is the merge into the base. Those of `chain-workflow` write the routing their workflow is read from, and end at the last stage it names.
- `chain-start`, "keeps the newest stages of a chain, …" stays as it is. `daemon-pull-request-stage.ts` cuts the list to the bound in a line of its own, apart from the function every other stage goes through (`chain/store.ts#withNewestStage`), and no other case holds that line.
- `chain-handover` hands the work item over through the daemon, so its route comes from the form's answer and not from H1. Eight cases hand over the review alone where they handed over the inspection alone: the chain then runs one round in place of the gate and the inspection. Two hand over the review alone where they handed over the whole chain.

**Gaps of the frame filled.**

- *A world with a route that ends before its stage's stop.* `stageWorld` builds `settled` and `cleared` by stopping the chain at the next stage. Under a route that ends at the stage the chain rests there, so the build waits for the rest. Judged against H1's "rests after the last review round" and "rests at the cleared inspection".
- *A world with no branch.* A routing names its branch, so `branchless` with `route` is refused with a sentence.
- *`cut-stages.ts#cutStages`* builds the worlds of 23 test files. It takes `routes`, the route of each stage's world, and gives none where its caller names none. `chain-stage-questions` alone names them.
- *"Every file whose world the change of `chain-run.ts` builds"*, in the phase's *Verified by*. About 90 files build a world through `chain-run.ts`, and a world with no `route` is built by the same steps as at the base. The files run are those that name a route, `chain-run`, and one file for each stage that names none: `chain-gate` (`settled`, `gated`), `chain-inspection` (`gated`) and `chain-pull-request` (`cleared`). The others are the broad run's. Judged against H1's "Where it is not given, the world is as at the base".

**H2, each case of the class.** The class is each case that starts a chain and waits until it rests. A case of these files that is not in its table refuses a start, or ends with the chain stopped or parked before its route's end, and lost no assertion. "The review alone" and "the whole chain, to the cleared inspection" are the routes `chain-roles.ts#REVIEW_ALONE` and `#WHOLE_TO_BRANCH`. The breaks the last column numbers stand below the tables.

**`chain-judgments`**, 35 cases, 31 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "commits nothing where the answer closes one finding twice, keeps the pass's fix on the branch …" | the fix pass of the next start | the review alone | none | none taken out |
| "writes the round record back as committed where the record's commit does not land and the run …" | the close of round 1 | the review alone | none | none taken out |
| "asks the orchestrator before the second fix pass and not before the first, records its yes as …" | round 3 | the review alone | the stages `gate`, `inspection` and `pull-request` at the list's end; the inspector's session among those started; the subjects of the commits of the gate's run and the verdict | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "follows the orchestrator's no with its settlement of the round's open findings, records both …" | round 4 | the review alone | the stages `gate`, `inspection` and `pull-request` at the list's end; the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "fails the settlement whose answer the reader refuses, with the reason in the chain's sentence …" | the settlement of the next start | the review alone | none | none taken out |
| "asks the orchestrator again before each later fix pass, and again where its answer to the one …" | round 4 | the review alone | the stages `gate`, `inspection` and `pull-request` at the list's end; the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "settles the round at the ceiling with every value offered and no judgment asked, then the …" | the inspection after the settlement at the ceiling | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "has a crafter's two questions ruled on once the pass's record is committed: the one decided is …" | round 2 | the review alone | the stages `gate`, `inspection` and `pull-request` at the list's end; the inspector's session among those started; the subjects of the commits of the gate's run and the verdict | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "has a build's question ruled on where its stage left no phase record: its questions alone are …" | the ruling | the review alone | none | none taken out |
| "goes on after a ruling during the build that took the choice easiest to undo: the build that …" | the ruling and the build after it | the review alone | none | none taken out |
| "has a proofer's question ruled on before the fix pass, from the blocks above its record alone …" | round 3 | the review alone | the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "fails the stage whose asks block the reader refuses, and the judgment whose answer rules on no …" | the judgment that fails | the review alone | none | none taken out |
| "stops a parked chain that cannot go on once its question is answered, with what refuses the …" | round 2 | the review alone | the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "takes in a decision the person reversed: a start on a cleared chain runs a fix pass whose …" | the second inspection | the whole chain, to the cleared inspection | the stage `pull-request` after each of the two inspections | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3, and `chain-pull-request`, "updates the open pull request of a branch cleared again at a later head, …", break 4 |
| "keeps each call a role's rule refused with its stage and in the work item's records: a …" | the inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "stays in the record of decisions where it is a settlement, and the next start commits it with …" | the settlement of the next start | the review alone | none | none taken out |
| "stays in the record where it is the ruling on a proofer's question, and the next start commits …" | the ruling of the next start | the review alone | none | none taken out |
| "stays in the record where it is the ruling on an inspector's question, and the next start …" | the inspection the ruling frees | the whole chain, to the cleared inspection | none | none taken out |
| "sends a `should` weighed `follow-up` to an issue with no fix pass and no further round: the …" | the inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "gives the fix pass the `must` and each `should` weighed `fix`, with a `should` weighed …" | round 2 | the review alone | none | none taken out |
| "gives the fix pass a `should` in the records alone with no question about it, tells the pass …" | the inspection that confirms the fix | the whole chain, to the cleared inspection | none | none taken out |
| "sorts the `should` findings sent on by what the orchestrator says each costs: one step files …" | the weighing | the whole chain, to the cleared inspection | none | none taken out |
| "puts every `should` off itself, with no fix pass and no further round, where the route takes …" | the decision after round 1 | as before | none | none taken out |
| "files an issue for each `should` it puts off itself where the session asked what they cost %s …" | the decision after round 1 | as before | none | none taken out |
| "puts nothing off where %s ended the session asked what it costs, as in any judgment (#2015 S16)" | the decision after round 1 | as before | none | none taken out |
| "tells the orchestrator that every fix owes a round where the route takes no inspection and a …" | round 2 | as before | none | none taken out |
| "records nothing of an answer it refuses and stops with the sentence, keeps the decision and …" | the weighing of the next start | the whole chain, to the cleared inspection | none | none taken out |
| "asks the judgment at a chain's second finding and tells the fix pass so, then at its third …" | the gate after the settlement | the whole chain, to the cleared inspection | none | none taken out |
| "asks the orchestrator the cost alone where the settled round leaves `should` findings alone …" | the gate after the settlement | the whole chain, to the cleared inspection | none | none taken out |
| "settles the round at the next start without asking a judgment where the chain stopped after …" | the settlement of the next start | the review alone | none | none taken out |
| "goes on at the next start from the decision in the worktree where the commit of Owlery's …" | the settlement of the next start | the review alone | none | none taken out |

**`chain-judgment-cut`**, 20 cases, 20 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is committed once by the next run with its grounds, its maker, its `heavy:` line and one …" | the settlement | the review alone | none | none taken out |
| "keeps the person's reversal of it, with no second decision, where the person reversed it …" | the settlement | the review alone | none | none taken out |
| "is asked again, with the earlier decision left as it stands and the filing step written once …" | the settlement | the review alone | none | none taken out |
| "settles no finding of a new round of the same number, where a person took the round's commit …" | the settlement | the review alone | none | none taken out |
| "is asked again where a person rewrote another finding to `defer` beside a deferred one, and …" | the settlement | the review alone | none | none taken out |
| "is closed to the decision the head holds, with no second one, where the commit of the person's …" | the settlement | the review alone | none | none taken out |
| "is committed once by the next daemon where the first one's process was ended with SIGKILL …" | the settlement | the review alone | the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "is committed once by the next run with the step the person marked taken, and no second …" | the weighing | the whole chain, to the cleared inspection | none | none taken out |
| "keeps its one step, with the person's word on it, where the person renamed the branch from the …" | the weighing | the whole chain, to the cleared inspection | none | none taken out |
| "is committed once where Owlery made it itself, with the cost it was answered, and asks nothing …" | the decision after round 1 | as before | none | none taken out |
| "is committed once with the step that files and the step that keeps, as the costs it was …" | the weighing | the whole chain, to the cleared inspection | none | none taken out |
| "stands as the worktree holds it where it leaves every finding to fix: nothing is asked or …" | the weighing and the fix pass | the whole chain, to the cleared inspection | none | none taken out |
| "gains the step beside the decision where the cut came before the step was written; and where …" | the weighing | the whole chain, to the cleared inspection | none | none taken out |
| "is committed once by the next run under the ruling's subject, a decision or a step, with no …" | the inspection after the ruling | the whole chain, to the cleared inspection | none | none taken out |
| "is read as ruled on, with no commit of the ruling's subject, where the commit of the person's …" | the inspection after the ruling | the whole chain, to the cleared inspection | none | none taken out |
| "stays in the worktree with the person's word where its commit fails again, and the run after …" | the inspection after the ruling | the whole chain, to the cleared inspection | none | none taken out |
| "answers no question of a new inspection's run of the same number, where a person took the …" | the inspection after the ruling | the whole chain, to the cleared inspection | none | none taken out |
| "of an earlier build, whose grounds name no run, is asked again beside the block that stands …" | the inspection after the ruling | the whole chain, to the cleared inspection | none | none taken out |
| "keeps a weighing with its step marked taken, and the next run commits both once and asks …" | the weighing | the whole chain, to the cleared inspection | none | none taken out |
| "keeps a settlement with the person's reversal, and the next run commits both once and asks …" | the settlement | the review alone | none | none taken out |

**`chain-start`**, 22 cases, 19 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "runs two rounds, one fix pass, the broad gate and the inspection: the branch holds, in order …" | the pull request | as before | none | none taken out |
| "stops before a stage where the committed `Models` row does not read, with the row's sentence …" | the models of three routes | as before | none | none taken out |
| "reads the branch again once the chain rests, and the daemon's close waits for that read, so a …" | the read once the chain rests | the review alone | none | none taken out |
| "starts the sessions that wait for the machine in their order, a stage of a chain that already …" | round 1 of each of the two | the review alone | none | none taken out |
| "goes on with no client connected: the chain is cleared after the client left, the daemon asks …" | the pull request | as before | none | none taken out |
| "ends each stage's process before the next stage starts: every stage's run is stopped and has …" | the inspection | the whole chain, to the cleared inspection | none | none taken out |
| "lists a stage's session with its prompt and no diff, gives the agent the diff of what the …" | the inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "commits no person's word by itself while the chain runs and a round comes next, between two …" | the inspection | the whole chain, to the cleared inspection | none | none taken out |
| "writes the row of a framer's answer the record owes into the frame's `questions.md` in the …" | round 1 | the review alone | none | none taken out |
| "writes a person's word sent while a stage's commit is under way only once that commit has …" | the fix pass of round 1 | the review alone | none | none taken out |
| "reads round 1 against the commit the branch was cut at where the work item's base branch is …" | round 1 | the review alone | none | none taken out |
| "reads round 1 against the commit the branch was cut at where the round block's target line …" | round 1 | the review alone | none | none taken out |
| "starts only once a commit of a person's word that is under way in the worktree has ended, so …" | the start of round 1 | the review alone | none | none taken out |
| "sends every client the lists that carry the chain as running once it has started, before the …" | the lists before the first read | as before | none | none taken out |
| "reads where the worktree stands with one git process at its start and before each stage, the …" | the reads of git over the chain | as before | none | none taken out |
| "starts only once a rename of the branch that is under way has ended, so the chain runs on the …" | the reads of git over the chain | as before | none | none taken out |
| "starts a chain stored running again at the daemon's start, from the records, where a closing …" | round 1 | the review alone | none | none taken out |
| "parks a running chain where the record holds an open question at its next step: no stage …" | round 1 | the review alone | none | none taken out |
| "keeps the newest stages of a chain, as many as the bound: a stage that starts on a chain that …" | the pull request, whose stage takes the oldest one's place in the list too | as before | none | none taken out |

**`chain-resume`**, 10 cases, 9 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "starts rounds 2 and 3 on round 1's conversation, each with what the conversation's starts …" | the inspection, whose conversation is its own | the whole chain, to the cleared inspection | none | none taken out |
| "fails round 2 with the agent's own error where the agent lost the conversation, names the …" | round 2 | the review alone | none | none taken out |
| "starts round 2 on a new conversation where the account's folder keeps round 1's no more, and …" | round 2 | the review alone | none | none taken out |
| "starts each round on a new conversation, with a prompt that names no earlier session, where a …" | round 2 | the review alone | none | none taken out |
| "starts a round that waited for the machine on a new conversation where somebody took the round …" | round 2 | the review alone | none | none taken out |
| "hands the decision the model and the account the round is launched under and the daemon's …" | round 2 | the review alone | none | none taken out |
| "starts a round whose stage runs a definition of the repository's own on a new conversation …" | round 2 | the review alone | none | none taken out |
| "starts the inspection after a withheld verdict on the first inspection's conversation, with …" | the second inspection | the whole chain, to the cleared inspection | none | none taken out |
| "goes on with round 1's conversation in a daemon that started after round 1 ran, from the …" | round 2 | the review alone | none | none taken out |

**`chain-start-stopped`**, 18 cases, 9 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "stops its one chain where a round's session fails: the chain says that round 1 failed and why …" | round 2 | the review alone | the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "stops its one chain where a client stops a round's session: the chain names the round and what …" | round 1 | the review alone | none | none taken out |
| "refuses a worktree that holds a tracked file with a change no commit holds outside the work …" | the start | the review alone | none | none taken out |
| "refuses a work item whose record holds an open question of its batch, and one whose request's …" | round 1 after the batch's answer | as before | none | none taken out |
| "gives a work item whose chain stops before its batch a request of its own, so once it starts …" | the batch | as before | none | none taken out |
| "gives a work item whose chain was stored stopped in its request and holds no batch a request …" | the batch | as before | none | none taken out |
| "writes before its round the batch of a work item of a request whose records owe no step that …" | round 1 | the review alone | none | none taken out |
| "writes before its round the batch of a work item that holds none and owes a round where its …" | round 1 | the review alone | none | none taken out |
| "writes before a phase's build the batch of a work item that holds none and whose routing names …" | the build | the review alone | none | none taken out |

**`chain-stage-questions`**, 16 cases, 14 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "stand in the commit of its record, in the answer's order, and get their ruling next, for the …" | the ruling on each stage's questions | as before for the batch of comments, the review alone for the rest | none | none taken out |
| "stand in the commit of its record, and get their ruling before the round, for the pass on a …" | the ruling | the review alone | none | none taken out |
| "are committed alone, with the step the answer left, where a build left no phase record; the …" | the ruling | the review alone | none | none taken out |
| "reach the next build of the phase with their rulings, and stop the chain with a sentence that …" | the build after the ruling | the review alone | none | none taken out |
| "get their ruling at the chain's next run where the stage failed after its commit stood, as a …" | the ruling | the review alone | none | none taken out |
| "are ruled on by the next daemon, with no second session of the stage that asked, where the …" | the ruling | the review alone | the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "get their ruling, and the next build its draft, where a build that asked left no phase record …" | the build after the ruling | the review alone | none | none taken out |
| "lapse a cleared inspection at the commit of the pass that asked and at the ruling's, and the …" | the pass on a cleared head and its ruling | the whole chain, to the cleared inspection | none | none taken out |
| "is asked for on the questions of the stage that asked the first of them, then on the next …" | the inspection after the rulings | the whole chain, to the cleared inspection | none | none taken out |
| "is asked for again by the next daemon where the daemon ended during the orchestrator's …" | the ruling | the review alone | none | none taken out |
| "is committed as it stands, with no session, by the next run of the same daemon or of another …" | the ruling | the review alone | none | none taken out |
| "is asked for only on the question the worktree's record holds no ruling on, once the rulings …" | the ruling | the review alone | none | none taken out |
| "stops the chain where its answer does not rule on each question once, or where the person …" | the ruling | the review alone | none | none taken out |
| "is the first stage after a merge of the base git made and after one resolved by hand, on the …" | the ruling after a merge | as before | none | none taken out |

**`chain-build-cut`**, 6 cases, 6 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is committed once by the next start with its record, its Status cell, its step and its …" | the build of the next start, and the rounds and stages after it | as before | none | none taken out |
| "is committed on the head as it stands where the branch gained a commit, its Status cell naming …" | the build of the next start, and the rounds and stages after it | as before | none | none taken out |
| "is built again where the person cleaned the worktree meanwhile, so its phase is closed by a …" | the build of the next start, and the rounds and stages after it | as before | none | none taken out |
| "gets one ruling on the question it asked, before the next phase (S4)" | the build of the next start, and the rounds and stages after it | as before | none | none taken out |
| "stops the chain with git's words where it is refused, and is committed once by the next start …" | the build of the next start, and the rounds and stages after it | as before | none | none taken out |
| "is built again in the start that is refused a second time, with why in the record, its step …" | the build of the next start, and the rounds and stages after it | as before | none | none taken out |

**`chain-merge-cut`**, 4 cases, 4 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is committed once by the next daemon, which starts no second pass, rules on its question and …" | the pass on the merge, from a world whose route is the merge | as before | none | none taken out |
| "stays in the worktree where git refuses it, and is committed once by the next start (S16)" | the pass on the merge, from a world whose route is the merge | as before | none | none taken out |
| "is taken back at a second refusal, with the merge left on the branch, why in the record, and …" | the pass on the merge, from a world whose route is the merge | as before | none | none taken out |
| "is taken back, and leaves its question and its step in the record, which says that a later run …" | the pass on the merge, from a world whose route is the merge | as before | none | none taken out |

**`chain-workflow`**, 20 cases, 15 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "launches each stage of the workflow the routing's row names from its file, with its documents …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "starts while a registered repository's commits hold a workflow file the loader refuses, and …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "follows a commit between two stages that changes the workflow's file and its document, from …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "launches a stage whose agent is a definition of the workflow's own folder with the …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "refuses the work item whose workflow's definition holds a key a definition may not, before any …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "reads the choice and the workflow's file again at the head a stage the daemon's end cut starts …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "runs the frame, the build of each phase, the broad gate, the inspection and, where the routing …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "writes where nobody chose a route, at the chain's first start under the skeleton, a routing of …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "starts a chain the daemon's end cut again from the records under the skeleton read at the head …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "runs at once two work items of one repository under different skeletons, each step from its …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "launches the inspection of a work item whose workflow names a repository's own module from the …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "starts while a registered repository's commits hold an inspector module the loader refuses …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "stops the broad gate's step and the inspection's, naming the path, where the branch changed …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "stops each step of a work item whose module the base's list of accepted inspectors leaves out …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |
| "keeps what an inspection was launched with while a commit names another module, and reads the …" | a stage of a workflow, under the route the case writes | as before | none | none taken out |

**`chain-handover`**, 22 cases, 16 of the class.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "runs the frame, the build of its one phase, the broad gate and the inspection under the …" | the inspection | as before | none | none taken out |
| "runs the judgment of a route left to the orchestrator and the frame with no rest between them …" | the inspection | as before | none | none taken out |
| "names the framer and the crafter in its routing, parks on the frame's batch, starts once the …" | the pull request | as before | none | none taken out |
| "rests the first work item after its frame while the second frames, and builds nothing of it …" | the build of the two | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |
| "starts a parked chain once where the request is started twice at once, and the end of its run …" | the end of the route | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now; the inspector's session, where the proofer's stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |
| "starts the work item that rested on the hold once the last frame of its request asks nothing …" | the build of the two | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |
| "commits the orchestrator's choice easiest to undo with its weight and goes on to the end of …" | the round after the ruling | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now; the inspector's session, where the proofer's stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |
| "opens the body of a work item handed over to %s with the wait for the read of its heavy …" | the pull request | as before | none | none taken out |
| "leaves each action a build's answer prepares as a step in the build's commit, goes on to its …" | the pull request | as before | none | none taken out |
| "marks an edit of an ignored `.env` file a build made as a heavy decision of the kind `local` …" | the build's commit | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |
| "marks a `.env` file a build commits where the repository does not ignore it, and one a later …" | the build's commit | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |
| "stops the chain of the hand-over whose build fails, with the reason on its line, and runs the …" | the end of the second chain | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |
| "commits a fold of the kind `fold`, runs the framer of round 1, which rewrites the frame with a …" | the pull request | as before | none | none taken out |
| "commits a fold of no finding and runs the fix pass with no frame stage where the orchestrator …" | round 2 | the review alone | the stages `gate` and `inspection` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "asks no second fold for the round where a reframe that left no `Reframed` line stopped the …" | round 2 | the review alone | the stages `gate` and `inspection` at the list's end; the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "starts the next stage at once when a headless session of the work item that alone holds the …" | the build's stage after the wait | the review alone | the stages `gate` and `inspection` at the list's end, where `round` stands now; the inspector's session, where the proofer's stands now | `chain-handover`, "runs the frame, the build of its one phase, the broad gate and the inspection under the inspection alone, …", breaks 1, 2 |

**The breaks.** `<launcher>` is `node scripts/test-in-electron.mjs`, run from `apps/desktop`. Breaks 1 and 2, at `12d4e6ad3`; both cases named failed under each:

```
agentic mutate apps/desktop/src/daemon/chain/step.ts \
 --replace 'if (standing.inspection === "none") return { is: "reviewed", round };' 'return { is: "reviewed", round };' \
 --replace 'if (cleared === null || !keeps(standing)) return { is: "inspection"' 'if (cleared === null || !keeps(standing)) return { is: "reviewed", round }; if (cleared === "") return { is: "inspection"' \
 --tests '<launcher> --project daemon test/chain-start.test.ts test/chain-handover.test.ts -t "runs two rounds, one fix pass, the broad gate|runs the frame, the build of its one phase, the broad gate"' --cwd apps/desktop --timeout 0
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (39.6s)
```

Break 3, at `12d4e6ad3`:

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts \
 --replace 'if (destination !== OPEN_PULL_REQUEST) return false;' 'if (destination !== "") return false;' \
 --tests '<launcher> --project daemon test/chain-start.test.ts -t "runs two rounds, one fix pass, the broad gate"' --cwd apps/desktop --timeout 0
red: the cases failed against the mutation (exit 1) (24.9s)
```

Break 4, that an open pull request pushed at an earlier head is owed the stage again, was not run. Nor was a break of each lightened case's own fact. `gaps.md` names both for the proofer.

H1's case, seen red at `12d4e6ad3` with the trailer taken out, with no routing committed, and with the refusal of a world with no branch taken out:

```
agentic mutate apps/desktop/test/chain-run.ts \
 --replace 'commitAll(worktree, `chore: declare the work item'"'"'s routing\n\nAICD-Routing: ${name}`);' 'commitAll(worktree, "chore: declare the work item'"'"'s routing");' \
 --replace 'if (route !== undefined && place.branch !== null) declareRoute(place.worktree, place.branch, route);' '' \
 --replace 'if (branchless && route !== undefined) throw' 'if (branchless && route === null) throw' \
 --tests '<launcher> --project process test/chain-run.test.ts -t "stands in each work item"' --cwd apps/desktop --timeout 0
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (28.3s)
```

**The runs.** The seven changed files passed: five at `12d4e6ad3`, in the runs of the pairs, and `chain-stage-questions` and `chain-handover` in the tree `20afa5464` holds, which no later commit changes for them. At `12d4e6ad3` `chain-run`, `chain-gate`, `chain-inspection`, `chain-pull-request` and `file-sizes` passed too, 66 cases. `chain-build-cut`, `chain-merge-cut` and `chain-workflow` passed in a run that began before `chain-run.ts` changed, and were not run after it, since the orchestrator asked for no further run. `pnpm run typecheck`, `node scripts/file-sizes.mjs` and `node scripts/documents-check.mjs` exited 0.

**For phase 3.** `chain-roles.ts` holds both routes as `REVIEW_ALONE` and `WHOLE_TO_BRANCH`, `cut-stages.ts#cutStages` takes `routes`, and `settled` is built under either. Two things a route in the world changes for a case: a hold on git's first `commit` catches round 1's record and no longer the routing's, and the second `rev-parse --git-path` comes inside the start, so a case that holds it waits for a start that never answers. A case that answers the batch with another route rewrites the world's. A case whose chain is cut by the list's bound, or that reads `says` or a list up to its last stage, is read whole before its route is changed.

**Limits of the build.**

- A case of the review rounds no longer runs the gate after its own judgment or ruling. What a gate reads of a record that such a judgment wrote is held by the cases that take the whole chain.
- The saving stands on one run for each pair, and on no run of GitHub's runner.

Cases that drive another program:

- `apps/desktop/test/chain-start.test.ts` "reads the branch again once the chain rests": the hold on git stands on the daemon having read the branch's two commits, shown reached by the `until` at line 172; the close stands on that read being held, shown reached by the `until` at line 177
- `apps/desktop/test/chain-start.test.ts` "commits no person's word by itself while the chain runs": the reversal stands on the chain waiting at its read of round 1's diff, shown reached by the `until` at line 375
- `apps/desktop/test/chain-start.test.ts` "writes the row of a framer's answer": the answer written into the record stands on the chain waiting at the same read, shown reached by the `until` at line 414
- `apps/desktop/test/chain-start.test.ts` "writes a person's word sent while a stage's commit is under way": the reversal stands on round 1's commit waiting at its `git add`, shown reached by the `until` at line 435
- `apps/desktop/test/chain-start.test.ts` "starts no stage where the worktree left the work item's branch": the detached head stands on round 1's commit being held, shown reached by the `until` at line 455
- `apps/desktop/test/chain-start.test.ts` "starts only once a commit of a person's word that is under way": the look at the start's answer stands on the rename's commit being held, shown reached by the `until` at line 504
- `apps/desktop/test/chain-start.test.ts` "starts no stage in a work item that was archived": the archive stands on round 1's commit being held, shown reached by the `until` at line 581
- `apps/desktop/test/chain-start.test.ts` "starts a chain stored running again" and "parks a running chain where the record holds an open question": the close, and the question written, stand on round 1's session working, shown reached by the `until` at lines 600 and 620
- `apps/desktop/test/chain-resume.test.ts` "starts a round that waited for the machine on a new conversation": the cap stands on the other agent's start, shown reached by the `until` at line 209; the conversation taken up and the release stand on round 2 being queued, shown reached by the message awaited at line 213
- `apps/desktop/test/chain-judgment-cut.test.ts` "is committed once by the next daemon where the first one's process was ended with SIGKILL": the kill stands on the signing program holding the commit, shown reached by the wait inside `killedAt`, called at line 214
- `apps/desktop/test/chain-judgment-cut.test.ts` "keeps a weighing with its step marked taken" and "keeps a settlement with the person's reversal": the person's word stands on the judgment's two blocks being written while a push holds the worktree's turn, shown reached by the `until` at lines 436 and 439
- `apps/desktop/test/chain-stage-questions.test.ts` "are ruled on by the next daemon": the kill stands on the asking stage's commit, which stands while git waits after it, shown reached by the wait inside `killedAt`, called at line 242
- `apps/desktop/test/chain-handover.test.ts` "rests the first work item after its frame while the second frames": the second's release stands on the first resting, shown reached by the `until` at line 261; the answer stands on the second's park, shown reached by the wait at line 267
- `apps/desktop/test/chain-handover.test.ts` "starts the work item that rested on the hold": the second's frame stands on the first waiting for the request, shown reached by the `until` at line 331; its build's release stands on the first's end, shown reached by the wait at line 334
- `apps/desktop/test/chain-handover.test.ts` "starts the next stage at once when a headless session": the frame's release stands on the framer's start, shown reached by the `until` at line 619; the session's end stands on the chain waiting for it, shown reached by the `until` at line 622
- `apps/desktop/test/chain-judgments.test.ts` "puts nothing off where a person ended the session asked": the stop stands on the orchestrator's session working, shown reached by the message awaited at line 783
- none in `apps/desktop/test/chain-run.test.ts`: the new case builds two worlds and reads them with git, with no daemon left running; `apps/desktop/test/chain-start-stopped.test.ts`: its changed cases start chains in their own process and read after each chain's end; `apps/desktop/test/chain-run.ts`, `apps/desktop/test/chain-roles.ts` and `apps/desktop/test/cut-stages.ts`: what they build a world from, whose build waits for its chain's rest or stop
