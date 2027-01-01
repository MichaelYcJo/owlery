# Phase 3: 1798721779-the-release-check-ends-on-a-slow-runner

## What this phase found

**What the lighter chains take off.** The cases of 14 files take 15 to 21 percent less time. By each file's newest pair they took 674.5 s where they had taken 848.6 s, 174.1 s less. By its first pair they took 760.5 s where they had taken 899.5 s, 139.0 s less. Ten files have one pair, and the four with two are named below the table. Each file as at `ff57d3741` and as at `91589b9f2` ran in one run of the launcher, two files at once, so both met the same load. Each pair is one reading, so a difference of a few seconds says little.

| File | Time before | After | Of it its worlds, before and after | Load before and after the run |
|---|---|---|---|---|
| `daemon-prerequisites` | 153.0 s | 122.2 s | 0.3 and 6.8 s | 18.7 and 16.2 |
| `chain-gate` | 88.7 s | 71.2 s | 4.7 and 7.5 s | 18.4 and 19.1 |
| `chain-stage-cut` | 65.1 s | 48.1 s | 2.2 and 2.1 s | 41.0 and 31.9 |
| `chain-planted-gitlinks` | 61.4 s | 44.4 s | 0.7 and 0.7 s | 41.0 and 31.9 |
| `chain-gate-leftovers` | 42.8 s | 26.1 s | 1.0 and 1.8 s | 26.5 and 25.7 |
| `chain-handover-cut` | 100.5 s | 87.1 s | 0.5 and 0.4 s | 41.0 and 31.9 |
| `chain-branch-name` | 61.9 s | 49.3 s | 3.9 and 3.8 s | 26.5 and 25.7 |
| `chain-no-request` | 38.1 s | 27.1 s | 0.5 and 0.4 s | 26.5 and 25.7 |
| `chain-pull-request-merge` | 93.5 s | 84.3 s | 0.4 and 12.3 s | 41.0 and 31.9 |
| `chain-stage-recorded` | 30.5 s | 21.9 s | 0.3 and 0.4 s | 26.5 and 25.7 |
| `chain-role-signing` | 33.5 s | 25.4 s | 0.4 and 0.5 s | 26.5 and 25.7 |
| `chain-inspection` | 34.3 s | 28.5 s | 2.1 and 2.0 s | 8.2 and 7.9 |
| `chain-gate-failures` | 31.2 s | 26.9 s | 0.9 and 0.8 s | 8.2 and 7.9 |
| `chain-route-change` | 14.0 s | 12.0 s | 0.2 and 0.2 s | 8.2 and 7.9 |

A time is the sum of a file's cases and of the worlds it builds, not what it takes off a shard's end. On GitHub's runner the saving is phase 4's to read.

Three files showed no saving, or nearly none, in a first pair at loads of 26.5 and 25.7: `chain-inspection` 51.1 s against 51.0 s, `chain-gate-failures` 42.1 s against 42.6 s, and `chain-route-change` 18.0 s against 16.1 s. The table holds their second pair, at a lower load. A count of git processes, which the load does not move, agrees with the second pair in its direction: 4,350 against 4,080, 3,769 against 3,541, and 1,625 against 1,546. `daemon-prerequisites` also has two pairs: 172.2 s against 165.8 s while the load rose from 4.7 to 41.0, and the one in the table.

**What was left, and why.**

- `chain-pull-request` already starts its cases from the worlds `cleared` and `gated`, and their facts are the pull request stage's. Its cases that start from `built` read the whole chain.
- `chain-session-away` already commits a routing of the review alone for each case.
- `chain-usage-hold` took 13.0 s for its 12 cases. Two of them, S5 and S14, could end earlier by about 0.4 s each, and their titles name the chain's end.
- `test-runner-merge` holds facts of the pull request stage and of the watch, so each case needs the whole chain.
- `chain-act-refused`, new since the frame, was judged as the orchestrator asked. It took 8.0 s for its three cases. A later world would save about 1.5 s after its own build, and it would take away the stages the chain runs while the refused act is read.

**Ways a case was made lighter.**

- *The chain ends earlier.* The world takes `REVIEW_ALONE` or `WHOLE_TO_BRANCH` of `chain-roles.ts`, as in phase 2.
- *The chain starts later.* Cases of the broad gate start from the world `settled`, whose round 1 the daemon's own chain ran. The list of stages then holds no `round`, since the store is a new one. Where a case starts from a given world, the gate's command in the stage is the text that the world's `config.json` names, and the assertions compare with that text.
- *Cases share a world that the daemon's own chain built.* `chain-pull-request-merge` builds three, and `daemon-prerequisites` one. `docs/testing.md` *One world per file* allows a world of a file's own. Each is built by the product's own start or hand-over, so no case stands on a state that no chain writes. The build fails the file where its chain ends otherwise than the cases assume.

**Choices taken from the row `left to the build`.** Each file's lever is the one its table names, and the ground is the seconds above. No case was merged with another and none was removed.

**Gaps of the frame filled.** The frame was read against HEAD and no statement of it was found false. It fixes no rule for two things.

- *A world of a file's own that a whole chain builds.* Design *Scope* item 3 names the levers of ending earlier and of starting later. Sharing the chain's result is a third. It was judged against `docs/testing.md` *One world per file*, and the round reads the result.
- *A case whose route comes from the batch's answer.* `chain-no-request` answers "Review only" where it answered "Whole Owl Chain". It was judged against design *Scope* item 3, since the cases' facts end when the answer starts the chain.

**H2, each case of the class.** The class is each case that starts a chain and waits until it rests. A table holds these, and each other case that lost an assertion or starts from another world. Every case of `daemon-prerequisites` is listed. A case of these files that stands in no table refuses a start, or ends with the chain stopped or parked before its route's end, and lost no assertion. "The review alone" and "the whole chain, to the cleared inspection" are the routes `chain-roles.ts#REVIEW_ALONE` and `#WHOLE_TO_BRANCH`. The breaks that the last column numbers stand below the tables.

**`chain-gate`**, 26 cases, 19 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "runs the repository's command once the rounds settle and commits a passed run: the record …" | the gate and the inspection of each later commit | the whole chain, to the cleared inspection | the sentence "Pull request #1 is open." and the stage `pull-request` after each inspection; the stage `pull-request` alone after a commit that the next one takes back | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3, and `chain-left-steps`, "opens the pull request with the inspection cleared at its head and one inspector, …", which round 7 saw fail under its own break |
| "stops the chain as before where the command exits with another code under a route with no …" | the gate of the other work item and its inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "ends the command at a client's stopGate: the shell and the process it started have …" | the gate's stop | the whole chain, to the cleared inspection, from the settled round | the command's own text in the stage, which is the one the world's `config.json` names | the same case reads the text `config.json` names |
| "runs one broad gate at a time across repositories: a gate that asks while another runs is …" | the gate of each of the two | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "runs a broad gate that failed while the machine was over its load once more, alone, once …" | the gate's second run | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "hands a gate that failed with the machine calm to a pass after one run, and stops the …" | the stop after the gate | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 5 |
| "ends the ask of a gate that waits and starts no command, where a stopGate arrives or the …" | the gate of the first | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "ends the command at its time limit, and records no run of a command that was stopped …" | the gate's stop | the whole chain, to the cleared inspection, from the settled round | the command's own text in the stage, as above | the same case reads the text `config.json` names |
| "runs no broad gate where the base names the check on GitHub that runs it: the inspector …" | the inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end, and "the pull request opens," in the title | `test-runner-merge`, "names the check in the body the stage opens the pull request with, …", break 3 |
| "runs no broad gate under a named check where the route takes no review round and ends at …" | the inspection | the whole chain, to the cleared inspection | none | none taken out |
| "starts no command where the head moved, or a change came to stand outside the work item's …" | the stop before the gate | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 5 |
| "keeps what the newest run printed in place of the run before, and keeps no output of a …" | the gate's output after each run | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "gives the command `OWLERY_GATE_NOTES`, a file that does not stand when it starts, in a …" | the gate's record | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "runs the command with `TMPDIR` the folder `tmp` of a folder of the run's own under …" | the gate's folder | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "commits, where the command is this repository's own `scripts/gate.mjs` over a suite that …" | the gate's record | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "ends a running command where the daemon closes: the close does not wait for the command's …" | the gate the next daemon runs | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the stored list's start and at the next daemon's | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 5 |
| "runs, on a copy of a world whose rounds settled, the command and the environment a case …" | the gate's command and environment | the whole chain, to the cleared inspection | none | none taken out |
| "runs `lint` and then the broad gate as two stages of the kind gate, commits a block for …" | the gate after `lint` and the inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "stops the chain with a sentence that names `lint` where a request stops it, runs it no …" | the gate after `lint` | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |

**`chain-pull-request-merge`**, 13 cases, 13 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "merges, with no client connected, the cleared pull request a pane's session opened into a …" | the watch's merge | from the cleared branch whose pull request stage found no `gh`, which the daemon's chain leaves once for the file | the start of the chain and the sentence of the stage that found no `gh` | the world's own build, which fails the file where the chain stops otherwise |
| "merges nothing of the pull request a pane's session opened where the rewrite of its body …" | the merge held for the body | from the cleared branch whose pull request stage found no `gh`, which the daemon's chain leaves once for the file | the start of the chain and the sentence of the stage that found no `gh` | the world's own build, which fails the file where the chain stops otherwise |
| "writes the inspection into the body of the cleared pull request a pane's session opened …" | the watch's merge | from the cleared branch whose pull request stage found no `gh`, which the daemon's chain leaves once for the file | the start of the chain and the sentence of the stage that found no `gh` | the world's own build, which fails the file where the chain stops otherwise |
| "writes no body and merges nothing of the cleared pull request a pane's session opened …" | the watch's read after the adoption | from the cleared branch whose pull request stage found no `gh`, which the daemon's chain leaves once for the file | the start of the chain and the sentence of the stage that found no `gh` | the world's own build, which fails the file where the chain stops otherwise |
| "merges nothing the person delegated while the commit of a step the person marked taken is …" | the merge at the head the chain cleared again | from the open pull request, which the daemon's chain opens once for the file | the start of the chain, and the sentence "Pull request #1 is open." where it rested | the world's own build, which fails the file where the chain rests otherwise |
| "makes no merge where git cannot name the base the person chose as GitHub names it, as in …" | the merge held for the person | from the cleared branch whose pull request stage found no `gh`, which the daemon's chain leaves once for the file | the start of the chain and the sentence of the stage that found no `gh` | the world's own build, which fails the file where the chain stops otherwise |
| "keeps on the pull request the hold of a merge GitHub refused across the watch's reads …" | the merge asked again | from the open pull request, which the daemon's chain opens once for the file | the start of the chain, and the sentence "Pull request #1 is open." where it rested | the world's own build, which fails the file where the chain rests otherwise |
| "merges nothing from the person's change away from the merge on, while its commit waits …" | the pull request left open | from the open pull request, which the daemon's chain opens once for the file | the start of the chain, and the sentence "Pull request #1 is open." where it rested | the world's own build, which fails the file where the chain rests otherwise |
| "starts no chain again where the watch stores the merge while the change's commit runs …" | the chain that rests on | as before | none | none taken out |
| "commits at once the person's change in the work item's view to the merge, of a work item …" | the merge after the second inspection | from the open pull request, which the daemon's chain opens once for the file | the start of the chain, and the sentence "Pull request #1 is open." where it rested | the world's own build, which fails the file where the chain rests otherwise |
| "sends no merge while the person's change of the route to the merge is stored and its …" | the merge after the second inspection | from the open pull request, which the daemon's chain opens once for the file | the start of the chain, and the sentence "Pull request #1 is open." where it rested | the world's own build, which fails the file where the chain rests otherwise |
| "sends no merge from a read of the watch that took the head before the person's change of …" | the merge after the second inspection | from the open pull request, which the daemon's chain opens once for the file | the start of the chain, and the sentence "Pull request #1 is open." where it rested | the world's own build, which fails the file where the chain rests otherwise |
| "holds the merge the person chose in the form of a pull request a pane's session opened …" | the judgment of the route | as before | none | none taken out |

**`chain-pull-request`**, 18 cases, 17 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "pushes the head the stage checked, by its id, and not a commit that lands on the branch …" | the pull request stage | as before | none | none taken out |
| "follows the base round 1's record names, whatever base the work item stores: the …" | the pull request stage | as before | none | none taken out |
| "pushes the cleared branch to its remote and opens its pull request through gh: a list, a …" | the pull request stage | as before | none | none taken out |
| "writes the back of the inspection below the inspection section, composed from the records …" | the pull request's body, from a chain with a fix pass | as before | none | none taken out |
| "updates the open pull request of a branch cleared again at a later head, and opens no …" | the pull request stage | as before | none | none taken out |
| "carries what other logins wrote on the open pull request, with the person's set aside …" | the pull request stage | as before | none | none taken out |
| "keeps the failed-check event of the open pull request, with its kept text, in the pull …" | the pull request stage | as before | none | none taken out |
| "stores the checks its read of the pull request gives, and the watch reads the pull …" | the pull request stage | as before | none | none taken out |
| "keeps the pull request the stage stored while a read of the watch asked gh, and the …" | the pull request stage | as before | none | none taken out |
| "rewrites no body of the pull request the stage stored where the watch reads the earlier …" | the pull request stage | as before | none | none taken out |
| "rewrites no body of the pull request the stage stored where the watch reads a cleared …" | the pull request stage | as before | none | none taken out |
| "runs no stage where the stored pull request was pushed at the branch's head, and calls gh …" | the pull request stage | as before | none | none taken out |
| "opens no pull request and pushes nothing where the chain ends without an inspection: a …" | the pull request stage | as before | none | none taken out |
| "pushes nothing more and calls gh for the reads of the pull request alone where a branch …" | the pull request stage | as before | none | none taken out |
| "stops the chain where the stage fails, with a sentence that names the stage and says why …" | the pull request stage | as before | none | none taken out |
| "stops the chain where gh fails at the list and at the create, with a sentence that names …" | the pull request stage | as before | none | none taken out |
| "finds gh on the PATH of the broad gate's environment where the daemon's options name none" | the pull request stage | as before | none | none taken out |

**`daemon-prerequisites`**, 22 cases, 22 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "rests each of two work items built after the first before its build, with no session …" | the hold, and the second's build | as before | none | none taken out |
| "answers a hello with no change under way while a build only waits, though the hello …" | the daemon's answer to the hello | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "keeps a daemon with no client and nothing at work while a build waits, starts the build …" | the second's chain | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "ends at the limit a daemon whose build waits behind a change of its repository that never …" | the daemon's own end | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "builds the second of two work items handed over from a remote's base on a branch that …" | the hold, and the second's build | as before | none | none taken out |
| "writes the second's sentence again when the first rests at the end of a route that opens …" | the second's build | the review alone for each route that opens no pull request | none | none taken out |
| "stops a chain whose hold passed at the daemon's start and whose start is refused, with …" | the stop | the review alone for each route that opens no pull request | none | none taken out |
| "stops a chain whose hold passed at the daemon's start and whose own pull request merged …" | the stop | the review alone for each route that opens no pull request | none | none taken out |
| "looks the named issue up among the work items of the same base alone, and says that …" | the hold | the review alone for each route that opens no pull request | none | none taken out |
| "says that a local base does not hold a merge commit it has not been brought up to and …" | the second's build | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "writes a person's word sent while the chain's merge of the base is under way only once …" | the word's write | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "builds the second once the first's pull request merged with a merge commit the base …" | the second's build | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "keeps the first's issue and the times of its record's blocks in the lists while git has …" | the second's build | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "says, after a restart, that the first was archived, and not that Owlery holds no work …" | the second's build | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "takes an archived work item for the one of the issue its store names and not of the issue …" | the hold | as before | none | none taken out |
| "starts the build of work built after an archived work item once its pull request merges …" | the second's build | the review alone for the second | none | none taken out |
| "finds the open pull request of an archived work item that stores a closed one while a …" | the second's build | the review alone for the second | none | none taken out |
| "starts the build that waits for an archived work item once the look finds the pull …" | the second's build | from the hand-over of the two, which the daemon makes once for the file | none | none taken out |
| "starts the build that waits for an archived work item and for one that is not archived …" | the second's build | the review alone for each route that opens no pull request | none | none taken out |
| "holds each of two work items whose plans name each other with a sentence that names the …" | the hold of each of the two | as before | none | none taken out |
| "builds the second on a branch that took the remote's base, fetched for it, once the …" | the hold, and the second's build | as before | none | none taken out |
| "answers a person's creation and archive while the hold's fetch of a remote's base waits …" | the hold, and the second's build | as before | none | none taken out |

**`chain-inspection`**, 11 cases, 10 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "stops the chain where the inspector withholds: the inspection is committed with the …" | the second inspection | the whole chain, to the cleared inspection | the sentence "Pull request #1 is open." and the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "writes no verdict of an answer it cannot take, and says which: a target other than the …" | the inspection | the whole chain, to the cleared inspection | none | none taken out |
| "refuses an inspector's write by the inspector's grant and allows its command, which the …" | the inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "has the question of an undecided verdict ruled on by the orchestrator: the inspection and …" | the inspection after the ruling | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "leaves the step the orchestrator rules on an inspector's question for the person and goes …" | the inspection after the ruling | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "rules on the first two undecided verdicts of an inspection where the daemon's options …" | the inspection after the third ruling | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "rules on the first two undecided verdicts of a later part whatever the part before it was …" | the inspection after the rulings | the whole chain, to the cleared inspection | none | none taken out |
| "fails the stage of an inspector that answers `undecided` where none was offered, writes …" | the next start's inspection | the whole chain, to the cleared inspection | the sentence "Pull request #1 is open." | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "reads a chain an earlier build stored as reviewed as no chain: the daemon lists every …" | the inspection | the whole chain, to the cleared inspection | the sentence "Pull request #1 is open." and the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "sends the inspection its stages committed once the chain rests, with no wait of one …" | the read of the inspection | the whole chain, to the cleared inspection | none | none taken out |

**`chain-gate-failures`**, 8 cases, 7 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is handed to a crafter's pass in place of stopping: the chain commits failure 1 with …" | the gate that passes after the failure, and its inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "runs the check again with no round after a pass that rejected the failure: stops where it …" | the check that runs again | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "owes the pass again from the records after a pass that handed back no close and after the …" | the gate that passes after the failure, and its inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "commits the run block of a check that passes in place of the pass where the daemon keeps …" | the gate that passes after the failure, and its inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "has the orchestrator rule on a question the pass's answer asks, and goes on to the round …" | the gate that passes after the failure, and its inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "hands the failure to the pass after one more run, at each start, where the daemon cannot …" | the gate that passes after the failure, and its inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "stops the chain where the failure record is not committed, saying why, and hands the …" | the gate that passes after the failure, and its inspection | the whole chain, to the cleared inspection | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |

**`chain-route-change`**, 7 cases, 6 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "commits nothing during the round the change was sent in, commits the round's record at …" | the gate the change owes, and the inspection | the whole chain, to the cleared inspection, after the change | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "commits nothing in a turn past its read of the head, where the chain runs and no session …" | the gate the change owes, and the inspection | the whole chain, to the cleared inspection, after the change | the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "commits a change of the route that takes out of the `Models` row each model the …" | the change's commit | as before | none | none taken out |
| "commits the change at once where the chain rests at `reviewed` under the review alone …" | the inspection the change adds | the whole chain, to the cleared inspection, after the change | the sentence "Pull request #1 is open." and the stage `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 3 |
| "starts the chain again after the change at no turn of the queue that comes after the …" | the change's commit | as before | none | none taken out |
| "commits the change at once where the chain rests before the end of its route, after the …" | the change's commit | as before | none | none taken out |

**`chain-handover-cut`**, 16 cases, 13 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "ends the cut build stage's process that ignores the hangup, enters the stage stopped with …" | the build that runs again | the review alone | the stages `gate` and `inspection` at the list's end, where one round stands now; the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "stores the build's session and its account while it works, and enters the cut stage with …" | the cut build's entry, once the chain that started again rested | the review alone | none | none taken out |
| "enters a stage once where the next daemon starts while the one before it still closes …" | the cut build's entry, once the chain that started again rested | the review alone | none | none taken out |
| "reads no log for a stage whose account the daemon keeps no more, and enters it with its …" | the cut build's entry, once the chain that started again rested | the review alone | none | none taken out |
| "sends KILL to the cut stage's process group where it outlives TERM past the wait" | the build that runs again | the review alone | the stages `gate` and `inspection` at the list's end, where one round stands now | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "signals nothing where ps names a start of the stored process before the stage's start …" | the build that runs again | the review alone | the stages `gate` and `inspection` at the list's end, where one round stands now | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "signals no process and writes no entry for a newest stage that ended before the daemon …" | the cut build's entry, once the chain that started again rested | the review alone | none | none taken out |
| "keeps the request of a hand-over cut while it framed, so its request's other work item …" | the frame that runs again, and the end of both | the review alone | the stages `gate` and `inspection` at the list's end, where one round stands now | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "starts a chain cut during a fix pass again though the pass left an edit no commit holds …" | the fix pass that runs again | the review alone | the stages `gate` and `inspection` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "asks no second judgment of convergence of a chain cut during the fold after it, since the …" | the fix pass after the fold | as before | none | none taken out |
| "rests a parked chain whose own question is answered while the request's batch asks, also …" | the build the batch's answer starts | the review alone | the stages `gate` and `inspection` at the list's end, where one round stands now | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "rests a chain the daemon's end cut while the request's other work item frames, says so …" | the build the batch's answer starts | the review alone | the stages `gate` and `inspection` at the list's end, where one round stands now | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "starts a chain that rests on the request while a question of its own stands open once …" | the build the two answers start | the review alone | the stages `gate` and `inspection` at the list's end, where one round stands now | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |

**`chain-no-request`**, 11 cases, 9 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "records the orchestrator's judgment of the route with no question of the batch and no …" | the pull request | as before | none | none taken out |
| "rules first on a question a stage asked that its record holds, is parked on none, takes …" | the inspection the judged route owes | the whole chain, to the cleared inspection | the number of the pull request | the first case of the file, "records the orchestrator's judgment of the route …", break 3 |
| "commits a judgment an earlier run left as it stands, and writes no question (#1978, N2)" | the inspection the judged route owes | the whole chain, to the cleared inspection | none | none taken out |
| "commits the frame, and the reframe after a round, with no question of the batch and no …" | round 2 | as before | none | none taken out |
| "takes a request of its own where a picked branch carries the question, offers the answer …" | the round the answer starts | the review alone | the answer "Whole Owl Chain", where "Review only" stands; the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "takes one from a daemon in a process of its own that starts over a stored work item whose …" | the round the answer starts | the review alone | the answer "Whole Owl Chain", where "Review only" stands; the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "takes one for that question alone where the record holds a question a stage asked too …" | the round the answer starts | the review alone | the answer "Whole Owl Chain", where "Review only" stands; the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "takes one while changes of its repository and of another do not end, and its answer …" | the round the answer starts | the review alone | the answer "Whole Owl Chain", where "Review only" stands; the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |
| "goes on once both kinds of question its record holds are answered, where the person …" | the round the answer starts | the review alone | the answer "Whole Owl Chain", where "Review only" stands; the stages `gate`, `inspection` and `pull-request` at the list's end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2, 3 |

**`chain-session-away`**, 8 cases, 7 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is written into by nobody where %s, the way back is free, and the next start gives back …" | the round after the fix pass, or the change of the route beside it | as before | none | none taken out |
| "holds no record of Owlery's and nothing the session staged where the person switched …" | the round after the fix pass, or the change of the route beside it | as before | none | none taken out |
| "holds nothing of the stage's own commit, and stops each next start while a change that …" | the round after the fix pass, or the change of the route beside it | as before | none | none taken out |
| "has neither a step marked while the stage ran nor a change of the route commit what the …" | the round after the fix pass, or the change of the route beside it | as before | none | none taken out |
| "refuses a word given after the way back, with what to do and nothing written, so the next …" | the round after the fix pass, or the change of the route beside it | as before | none | none taken out |
| "names, in the stop over a step marked after the session's own commit of the record, that …" | the round after the fix pass, or the change of the route beside it | as before | none | none taken out |
| "takes no word and commits no change of the route over a record that stands as the session …" | the round after the fix pass, or the change of the route beside it | as before | none | none taken out |

**`chain-planted-gitlinks`**, 11 cases, 11 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is kept in the run folder with no commit and nothing written in the worktree, and is …" | the ruling once the person continued | the review alone | none | none taken out |
| "is kept with the decision that tells of a build's change of the record of decisions, and …" | the ruling after the build | as before | none | none taken out |
| "stops the chain with the entry and its git directory named, runs nothing it names, and …" | the fix pass's commit, once the person continued | the review alone | none | none taken out |
| "holds the person's staging and push until the chain continues, goes on with the entry …" | the fix pass's commit, once the person continued | the review alone | none | none taken out |
| "keeps the stop, the record and each git's wait where the start the person asked for is …" | the fix pass's commit, once the person continued | the review alone | none | none taken out |
| "goes on by itself after a person's press that rested the chain on its request's hold, and …" | the fix pass that runs again | as before | none | none taken out |
| "stops the chain on one that is gone again when the stage's commit asks, and that commit …" | the stop after the fix pass | the review alone | none | none taken out |
| "lets go of the record with the work item that is deleted, and of one an earlier work item …" | the stop after the fix pass | the review alone | none | none taken out |
| "names one that is a link, where git's own read of the worktree fails over it" | the fix pass's commit, once the person continued | the review alone | none | none taken out |
| "names an untracked repository beside the change no commit holds that fails the pass, and …" | the fix pass's commit, once the person continued | the review alone | none | none taken out |
| "reads the worktree against the record a daemon that ended during the stage left, at the …" | the fix pass's commit, once the person continued | the review alone | none | none taken out |

**`chain-stage-cut`**, 7 cases, 6 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is committed once by the next run, with its record, its step, its subject and its …" | the cut stage's commit | the review alone for a round, a fix pass and a batch of comments, the whole chain, to the cleared inspection for a failure's pass | the inspector's session among those started, for a round and a fix pass | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "is committed once by the next daemon where the first one's process was ended with SIGKILL …" | the cut stage's commit | the review alone | the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "stays kept over a daemon that closed while git held the commit and the next one's start …" | the cut stage's commit | the review alone | the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "gets one ruling on the question it asked (S4, S13)" | the cut stage's commit | the review alone | the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "stops the chain with its own sentence where it left a finding open (S4, S13)" | the fix pass's stop | the review alone | none | none taken out |
| "gets one ruling on each question an earlier build kept beside its blocks, %s (#1969, Q13)" | the cut stage's commit | the review alone | the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |

**`chain-branch-name`**, 16 cases, 12 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is committed alone before the first session, and the chain opens the pull request at a …" | the pull request at the new name | as before | none | none taken out |
| "stops the chain with git's reason before any stage where the program that signs commits …" | the name's commit, before round 1 | the review alone | the subjects of the commits of the gate's run and the verdict | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "stops the chain at a cleared head where git refuses the commit of a change to leave the …" | the change's commit at a cleared head | as before | none | none taken out |
| "commits a second change of the route the person made while the chain committed the first …" | the second change's commit, before the gate | as before | none | none taken out |
| "is committed without a word of the person's that waits beside it, which the next stage's …" | round 1's commit | the review alone | none | none taken out |
| "goes with a change of the route that waits too, in one commit under the change's subject …" | the change's commit, before the gate | the whole chain, to the cleared inspection, after the change | none | none taken out |
| "waits for a session that began to work once the chain's turn had opened, with no stage …" | the name's commit, before round 1 | the review alone | the subjects of the commits of the gate's run and the verdict | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "holds a change of the route for a session that began to work once the chain's turn had …" | the change's commit, before the gate | the whole chain, to the cleared inspection, after the change | none | none taken out |
| "is committed by the chain of the next daemon where the first one ended during that …" | the name's commit, before round 1 | the review alone | the subjects of the commits of the gate's run and the verdict | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 1, 2 |
| "is committed at a cleared head whose pull request stage a person starts again, which owes …" | the name's commit at a cleared head | as before | none | none taken out |
| "is asked nothing in a work item that stands in no request, as one made on a picked …" | the pull request | as before | none | none taken out |
| "has the step to look at the change it owes committed after a person's commit took a …" | the step's commit | as before | none | none taken out |

**`chain-stage-recorded`**, 5 cases, 5 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "is committed by the next start as the program that refused it left it, with no second …" | the stage's record | the review alone for the round, as before for the build | the inspector's session among those started, for the round | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "stands once where the person committed it by hand in their own words after the refusal …" | the stage's record | the review alone | the inspector's session among those started | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 2 |
| "stops the chain with the plan's path where the person changed the plan of a build that …" | the next phase's build and its round | as before | none | none taken out |
| "is committed after the kept commit and before the next stage, with no second session of …" | the gate after the name's commit | the whole chain, to the cleared inspection | none | none taken out |
| "stops the chain where git refuses it after the kept commit stood, which stays, and the …" | the stage after the name's commit | the whole chain, to the cleared inspection | none | none taken out |

**`chain-role-signing`**, 7 cases, 7 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "are told in one heavy decision of the first such stage's own commit, which git signs, and …" | round 3 | the review alone | none | none taken out |
| "are told in a failed stage's own commit, and not once more by the stage that runs again …" | the record's commit of the stage that runs again | the review alone | none | none taken out |
| "are told in a commit of their own before the stage that runs after one the daemon's end …" | the record's commit of the stage that runs again | the review alone | none | none taken out |
| "are not told of a commit the person made unsigned after the daemon's end cut a stage …" | the record's commit of the stage that runs again | the review alone | none | none taken out |
| "are told in the stage's own commit once the person continued, where the stage left a …" | the fix pass's commit | the review alone | none | none taken out |
| "are told in a build's own commit on a route with no review and no inspection, where no …" | the build | as before | none | none taken out |
| "are not told of a commit the person made unsigned after such a stop, where no agent …" | the record's commit of the stage that runs again | the review alone | none | none taken out |

**`chain-usage-hold`**, 12 cases, 10 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "rests before the inspection once round 1 handed over a value at 95%, after the gate ran …" | the rest at the limit | as before | none | none taken out |
| "rests before the ruling on round 1's question while round 1's value at 95% holds, with …" | the rest at the limit | as before | none | none taken out |
| "runs to its end where the role adapter hands over no limit values, whatever a session …" | the chain's end, which the title names | as before | none | none taken out |
| "lists a round whose session the usage limit ended as failed at that limit, names the …" | the rest at the limit | as before | none | none taken out |
| "starts again over the draft of a fix pass the usage limit ended, and rests before the …" | the rest at the limit | as before | none | none taken out |
| "stops the chain whose round's session a person stopped after the other work item's round …" | the rest at the limit | as before | none | none taken out |
| "stops the chain whose round's session reached its time limit in a run "Start now" began …" | the rest at the limit | as before | none | none taken out |
| "holds the first stage of a start by the values of the account its session would run …" | the rest at the limit | as before | none | none taken out |
| "reads a round's end at the usage limit from the values of the account its session ran …" | the rest at the limit | as before | none | none taken out |
| "holds no stage at a value of 95%, and the chain runs to its end (S14, H3)" | the chain's end, which the title names | as before | none | none taken out |

**`test-runner-merge`**, 6 cases, 3 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "names the check in the body the stage opens the pull request with, stores the check's …" | the pull request's body and the watch's reads of it | as before | none | none taken out |
| "reads the base again at each read of the watch, so a check the base names later holds the …" | the pull request's body and the watch's reads of it | as before | none | none taken out |
| "names, in the inspection sheet and in the body the stage, a person's press and the watch …" | the pull request's body and the watch's reads of it | as before | none | none taken out |

**`chain-gate-leftovers`**, 14 cases, 9 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "are named in the record of a run that passed, directly above its run block, where one …" | the gate's record | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "are ended where they are shown to come from the run, one in the group of the command's …" | the gate's record | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "are named for each run of a gate run again for the load: the earlier run's in its failure …" | the gate's record | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "are named, where earlier runs left them, by the chain's sentence while a run again waits …" | the gate's record | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start and `pull-request` at its end | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", breaks 3 and 5 |
| "are ended before the second run asks for its turn where their run has ended and their …" | the gate's second run | the whole chain, to the cleared inspection, from the settled round | none | none taken out |
| "are named where a run of the same daemon left them whose command has ended, while that …" | the stop of the other work item's gate | as before | none | none taken out |
| "of earlier runs are ended where a stopGate comes while Owlery ends them, and the stage …" | the gate's stop, and the daemon's close | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the list's start | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 5 |
| "are named in the daemon's log where the daemon closes while git commits the record of the …" | the daemon's close | the whole chain, to the cleared inspection, from the settled round | none | none taken out |
| "start no run again and commit nothing where a stopGate or the daemon's close comes while …" | the stop after the gate, and the daemon's close | the whole chain, to the cleared inspection, from the settled round | the stage `round` at the start of the two lists | `chain-start`, "runs two rounds, one fix pass, the broad gate and the inspection: …", break 5 |

**`chain-act-refused`**, 1 cases, 1 in its table.

| Case | Its facts end with | What it runs now | Assertion taken out | Held by |
|---|---|---|---|---|
| "goes on to the end of its route where an act that takes the work item away waited for the …" | the pull request the chain opens once the act is refused | as before | none | none taken out |

**The breaks.** `<launcher>` is `node scripts/test-in-electron.mjs --project daemon`, run from `apps/desktop`. Breaks 1 to 4 are those of phase 2's record, and break 5 is new. Breaks 1, 2 and 5 were taken at `91589b9f2`. `chain-start`'s case failed under each of the three, and `chain-handover`'s "runs the frame, the build of its one phase, the broad gate …" under the first two:

```
agentic mutate apps/desktop/src/daemon/chain/step.ts \
 --replace 'if (standing.inspection === "none") return { is: "reviewed", round };' 'return { is: "reviewed", round };' \
 --replace 'if (cleared === null || !keeps(standing)) return { is: "inspection"' 'if (cleared === null || !keeps(standing)) return { is: "reviewed", round }; if (cleared === "") return { is: "inspection"' \
 --replace 'if (reviewing && last === undefined) return { is: "round", round: 1,' 'if (reviewing && last === undefined) return { is: "reviewed", round: 0 }; if (reviewing && last === null) return { is: "round", round: 1,' \
 --tests '<launcher> test/chain-start.test.ts test/chain-handover.test.ts -t "runs two rounds, one fix pass, the broad gate|runs the frame, the build of its one phase, the broad gate"' --cwd apps/desktop --timeout 0
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (75.5s)
```

Break 3, at the same commit. `chain-start`'s and `chain-no-request`'s case failed. `test-runner-merge` failed too, in the world its cases start from, which a chain with no pull request stage cannot build:

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts \
 --replace 'if (destination !== OPEN_PULL_REQUEST) return false;' 'if (destination !== "") return false;' \
 --tests '<launcher> test/chain-start.test.ts test/chain-no-request.test.ts test/test-runner-merge.test.ts -t "runs two rounds, one fix pass, the broad gate|with no question of the batch and no model asked|names the check in the body the stage opens"' --cwd apps/desktop --timeout 0
red: the cases failed against the mutation (exit 1) (49.9s)
```

Break 4, at the same commit:

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts \
 --replace 'return stored.state === "open" && stored.pushed !== head;' 'return stored.state === "open" && stored.pushed === "";' \
 --tests '<launcher> test/chain-pull-request.test.ts -t "updates the open pull request of a branch cleared again"' --cwd apps/desktop --timeout 0
red: the cases failed against the mutation (exit 1) (81.8s)
```

**The lightened cases still fail on their own facts.** Each row is one call of `agentic mutate` with `-t` over the cases it names, and each named case failed. Rows with the mark (m) were taken at the merge of the base, `33d80c0c6`, and the others at `91589b9f2`. The paths stand under `apps/desktop/src/daemon`.

| File and the unit as broken | The cases that failed |
|---|---|
| `gate-outcome.ts#gateOutcome` given a command that always exits with 0, in `daemon-gate.ts` | `chain-gate` "stops the chain as before", "hands a gate that failed", "runs a broad gate that failed", "keeps what the newest run printed" and "runs `lint` and then"; `chain-gate-failures`, five of its cases with a pass and "stops the chain where the failure record is not committed"; `chain-gate-leftovers` "are named for each run", "are named, where earlier runs" and "are ended before the second run" |
| the same break again (m) | `chain-gate-failures` "runs the check again with no round" |
| the run's stop kept from `gateOutcome`, in `daemon-gate.ts` (m) | `chain-gate` "ends the command at a client's stopGate", "ends the command at its time limit" and "stops the chain with a sentence that names `lint`"; `chain-gate-leftovers` "start no run again" and "of earlier runs are ended" |
| `await asked.turn` not waited for, in `daemon-gate.ts` | `chain-gate` "runs one broad gate at a time" and "ends the ask of a gate that waits" |
| the run's folder left out of the command's environment, in `daemon-gate.ts` | `chain-gate` "gives the command `OWLERY_GATE_NOTES`", "runs the command with `TMPDIR`", "commits, where the command is this repository's own" and "ends a running command where the daemon closes" |
| the ledger's entry naming the base in place of the head, in `daemon-gate.ts` | `chain-gate` "runs the repository's command" |
| the paragraph of what the run left taken out of the record, in `daemon-gate.ts` (m) | `chain-gate-leftovers` "are named in the record of a run" and "are ended where they are shown" |
| `chain/step.ts#checkOwed` with no look at the base's `Test runner` (m) | `chain-gate` "runs no broad gate where the base names the check" |
| `stage-records.ts#gateOwed` with no look at a head that moved (m) | `chain-gate` "starts no command where the head moved" |
| a `withheld` verdict that stops nothing, in `daemon-chain-run.ts` (m) | `chain-inspection` "stops the chain where the inspector withholds" |
| no ruling on an `undecided` verdict, in `chain/step.ts#inspectionBefore` | `chain-inspection` "has the question of an undecided verdict", "leaves the step" and both "rules on the first two undecided" |
| `stage-records.ts#recordVerdict` taking an `undecided` that was not offered (m) | `chain-inspection` "fails the stage of an inspector" |
| no count of refused calls, in `daemon-chain-stage.ts` (m) | `chain-inspection` "refuses an inspector's write" |
| `chain/store.ts` keeping a chain stored as `reviewed` (m) | `chain-inspection` "reads a chain an earlier build stored" |
| no step `ruling` for a stage's question, in `chain/step.ts` | `chain-no-request` "rules first on a question a stage asked" |
| `request-hold.ts#takesRequest` always false | `chain-no-request`, the five cases that lost an assertion |
| `cut-commit.ts#finishCut` finding no kept commit | `chain-stage-cut` and `chain-stage-recorded`, each case that lost an assertion, "stands once where the person committed it" among them, which was taken at the merge |
| `word-commit.ts#nameTurn` going on where the name is owed | `chain-branch-name`, its three cases that lost an assertion |
| `chain-restart.ts#cutEntry` giving no entry | `chain-handover-cut` "ends the cut build stage's process" and "signals nothing where ps" |
| `request-hold.ts#leavesAtStart` with no look at a chain the daemon's end cut (m) | `chain-handover-cut` "keeps the request of a hand-over cut while it framed" |
| `SIGTERM` in place of `SIGKILL` after the wait, in `daemon-chain-start.ts` (m) | `chain-handover-cut` "sends KILL to the cut stage's process group" |
| the fix pass told of no uncommitted file, in `build-stages.ts` (m) | `chain-handover-cut` "starts a chain cut during a fix pass again" |
| no rest on the request's hold, in `chain-turn.ts#stepAct` | `chain-handover-cut` "rests a parked chain", "rests a chain the daemon's end cut" and "starts a chain that rests on the request" |
| the turn never committing the route's change, in `daemon-route.ts#commitForChain` | `chain-route-change` "commits nothing during the round" and "commits nothing in a turn past" |
| `chain-restart.ts#restartsFrom` false for a chain at its route's end | `chain-route-change` "commits the change at once where the chain rests at `reviewed`" |

Two kinds of case were read and not broken. The eleven cases of `chain-pull-request-merge` that start from a shared world, and the eleven of `daemon-prerequisites`, lost no assertion on their own facts, and `gaps.md` names them for the proofer. The cases whose route alone changed, with no assertion taken out, were read too.

A first break of the `withheld` verdict survived: in `stage-records.ts#recordVerdict`, the sentence kept beside the commit was taken out. That sentence is read only where the commit was cut, so the case of `chain-inspection` passes with it gone, and no assertion this phase took out reads it. The break in the table is of the sentence the running chain stops with.

**The base came in.** `origin/release/next` at `921685c46` was merged as `33d80c0c6` once the files were finished. It changes `chain-run.ts`, `github.ts`, `daemon-pull-request.ts`, `repositories.ts` and `prerequisite-hold.ts`, which the phase's files reach. No conflict came up, and no file of the phase was changed for it. The seconds above are of the trees before that merge.

**The runs.** At `33d80c0c6` the 14 changed files and the five left ones passed, with `citations`, `file-sizes` and `reader-rows`, which read every test file: 81, 94 and 85 cases in three runs. Each changed file had passed at `91589b9f2` too, beside its form at the base. At `33d80c0c6` `pnpm run typecheck`, `node scripts/file-sizes.mjs` and `node scripts/documents-check.mjs`, which is the `Fast checks` key's command, exited 0. The plan's *Verified by* cell gives no run on the real path.

**For phase 4.** No helper that several files read was changed: `chain-run.ts`, `chain-roles.ts`, `chain-delegated.ts` and `cut-stages.ts` are as the base has them. The files' own worlds cost a file up to 12 s in its first hook under load, which a reading of cases alone leaves out.

**Limits of the build.**

- A case that ends at the cleared inspection no longer shows that the pull request stage follows what the case did before it, such as a gate run twice or a ruling. `chain-start` and `chain-pull-request` hold that stage for a chain with none of these.
- The cases that share a world of `chain-pull-request-merge` or `daemon-prerequisites` all fail where the start that builds it breaks, and the report then names the world's build and not one case.
- A copy of a world has an index whose times are of the files it was copied from. `git reset --keep` refuses such a worktree until `git update-index --refresh` ran, and `adoptedAfterTheWindowLeft` of `chain-pull-request-merge` runs it first.
- Ten of the fourteen savings stand on one pair, and none on a run of GitHub's runner.

Cases that drive another program:

- `apps/desktop/test/chain-gate.test.ts` "ends the command at a client's stopGate": the stop stands on the command having started and named its two processes, shown reached by the reads of the stage and of the process ids, awaited at lines 233 and 235; the read of the two processes stands on their end, shown reached by the wait at line 243
- `apps/desktop/test/chain-gate.test.ts` "runs one broad gate at a time across repositories": the release of the first gate's commit stands on git being held there, shown reached by the `until` at line 285; the read of the second gate's sentence stands on that gate working, shown reached by the `until` at line 288
- `apps/desktop/test/chain-gate.test.ts` "runs a broad gate that failed while the machine was over its load": the ask of the other command stands on the first run having failed, shown reached by the `until` at line 312; the other command's end stands on the second run waiting, shown reached by the `until` at line 316 and the turn awaited at line 323
- `apps/desktop/test/chain-gate.test.ts` "ends the ask of a gate that waits and starts no command": the read of each ask left stands on the last of them being first in line, shown reached by the `until` at line 390
- `apps/desktop/test/chain-gate.test.ts` "starts no command where the head moved": the commit and the change stand on the chain waiting at its read of the commits after the round, shown reached by the `until` at line 533
- `apps/desktop/test/chain-gate.test.ts` "ends a running command where the daemon closes": the close stands on the command running, shown reached by the reads of the stage and of the process ids, awaited at lines 667 and 668; the read of the run's folder stands on its removal, shown reached by the `until` at line 677
- `apps/desktop/test/chain-gate.test.ts` "runs `lint` and then the broad gate" and "stops the chain with a sentence that names `lint`": the reads of a waiting check's sentence stand on the check waiting for its turn, shown reached by the `until` at lines 775, 829 and 834
- `apps/desktop/test/chain-gate-failures.test.ts` "is handed to a crafter's pass in place of stopping": the read of the chain's sentence stands on the pass working, shown reached by the `until` at line 101
- `apps/desktop/test/chain-gate-failures.test.ts` "owes the pass again from the records": the close stands on the chain having stopped, shown reached by the wait at line 208; the press stands on the next daemon having read the inspection, shown reached by the `until` at line 215
- `apps/desktop/test/chain-gate-leftovers.test.ts` "are ended where they are shown to come from the run": the program opened on the run's folder stands on the command having told that folder, shown reached by the `until` at line 96
- `apps/desktop/test/chain-gate-leftovers.test.ts` "are named, where earlier runs left them": the reads of the sentence stand on the first run having started, on the second waiting and on the second running, shown reached by the `until` at lines 174, 179, 186 and 188
- `apps/desktop/test/chain-gate-leftovers.test.ts` "of earlier runs are ended where a stopGate comes" and "start no run again and commit nothing": the stop and the close stand on Owlery's read of the processes being held, shown reached by the `until` at lines 352, 369, 436 and 450
- `apps/desktop/test/chain-gate-leftovers.test.ts` "are named in the daemon's log where the daemon closes while git commits": the close stands on the signing program holding the commit, shown reached by the `until` at line 422
- `apps/desktop/test/chain-inspection.test.ts` "reads a chain an earlier build stored as reviewed": the store is written once the daemon closed, shown reached by the close awaited at line 284
- `apps/desktop/test/chain-route-change.test.ts` "commits nothing during the round": the release of the round stands on its session working and on the change being owed, shown reached by the `until` at lines 77 and 80
- `apps/desktop/test/chain-route-change.test.ts` "commits nothing in a turn past its read of the head": the change stands on the chain waiting at its read of round 1's diff, shown reached by the `until` at line 101; the release stands on the change being owed, shown reached by the `until` at line 104
- `apps/desktop/test/chain-no-request.test.ts` "takes one from a daemon in a process of its own" and "takes one while changes of its repository": the store is written once the daemon closed, shown reached by the closes awaited at lines 203 and 231
- `apps/desktop/test/chain-no-request.test.ts` "goes on once both kinds of question": the store is written once the daemon closed, shown reached by the close awaited at line 251; the second answer stands on the start that the first one tries being refused, shown reached by the `until` at line 263
- `apps/desktop/test/chain-handover-cut.test.ts` "ends the cut build stage's process", "stores the build's session and its account", "reads no log for a stage" and "signals nothing where ps names a start": the daemon's end stands on the build working with its process named, shown reached by the `until` that `buildWorks` and `buildNamed` hold, the second at line 305
- `apps/desktop/test/chain-handover-cut.test.ts` "enters a stage once where the next daemon starts while the one before it still closes": the next daemon's start stands on the build named, shown reached by the `until` at line 305; the release of each read stands on both daemons reading the cut session's log, shown reached by the `until` at line 393
- `apps/desktop/test/chain-handover-cut.test.ts` "sends KILL to the cut stage's process group": the daemon's end stands on the build working, shown reached by the wait inside `buildWorks`, called at line 432
- `apps/desktop/test/chain-handover-cut.test.ts` "keeps the request of a hand-over cut while it framed": the daemon's end stands on both frames working, shown reached by the `until` at line 507
- `apps/desktop/test/chain-handover-cut.test.ts` "starts a chain cut during a fix pass again": the daemon's end stands on the pass working with its edit in the file, shown reached by the `until` at line 551
- `apps/desktop/test/chain-handover-cut.test.ts` "asks no second judgment of convergence": the daemon's end stands on the fold after round 2 working, shown reached by the `until` at line 593
- `apps/desktop/test/chain-handover-cut.test.ts` "rests a parked chain", "rests a chain the daemon's end cut" and "starts a chain that rests on the request": the daemon's end stands on the first resting on its request and on the second's frame working, shown reached by the `until` at line 628; the answers stand on the second being parked and on the first's sentence, shown reached by the waits at lines 665, 667, 680, 681, 691 and 692
- `apps/desktop/test/chain-stage-cut.test.ts` "is committed once by the next daemon where the first one's process was ended with SIGKILL": the kill stands on the signing program holding round 1's commit, shown reached by the wait inside `killedAt`, called at line 69
- `apps/desktop/test/chain-stage-cut.test.ts` "stays kept over a daemon that closed while git held the commit and the next one's start on another branch": the close stands on the signing program holding the pass's commit, shown reached by the `until` at line 91; the switch of the branch stands on that program's end, shown reached by the wait at line 93; the switch back stands on the chain saying which branch it misses, shown reached by the `until` at line 115
- `apps/desktop/test/chain-stage-recorded.test.ts` "is committed after the kept commit" and "stops the chain where git refuses it after the kept commit stood": the next start stands on the name's commit having been tried, shown reached by the `until` at line 127
- `apps/desktop/test/chain-branch-name.test.ts` "goes with a change of the route that waits too": the start stands on the change's first commit having been refused, shown reached by the `until` at line 234
- `apps/desktop/test/chain-branch-name.test.ts` "waits for a session that began to work" and "holds a change of the route for a session": the session stands on the chain waiting at its read of the head's routing, shown reached by the `until` at lines 251 and 273; its end stands on the chain saying it waits for that session, shown reached by the `until` at lines 254 and 276
- `apps/desktop/test/chain-branch-name.test.ts` "is committed by the chain of the next daemon": the close stands on the signing program holding the name's commit, shown reached by the `until` at line 294
- `apps/desktop/test/chain-planted-gitlinks.test.ts` "goes on by itself after a person's press": the release of the request stands on the chain resting on it, shown reached by the `until` at line 206; the read of the chain's end stands on a stage having started, shown reached by the `until` at line 210
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges, with no client connected, the cleared pull request": the client that reads the merge stands on the merge, shown reached by the `until` at line 111; the read of the stored pull request stands on its state, shown reached by the `until` at line 124
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges nothing of the pull request a pane's session opened" and "makes no merge where git cannot name the base": the reads of `gh`'s calls stand on the hold being stored, or on three reads of the watch, shown reached by the `until` at lines 153 and 281
- `apps/desktop/test/chain-pull-request-merge.test.ts` "writes the inspection into the body" and "writes no body and merges nothing": the window's close stands on the lists holding the branch's newest commit, shown reached by the `until` at line 182
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges nothing the person delegated while the commit of a step": the person's read and the mark stand on two reads of the watch each and on the mark's commit being held, shown reached by the `until` at lines 227, 233, 237 and 244
- `apps/desktop/test/chain-pull-request-merge.test.ts` "keeps on the pull request the hold of a merge GitHub refused": the change of what `gh` answers stands on the hold being stored and on three later reads, shown reached by the `until` at lines 301 and 304; the last reads stand on the second merge, shown reached by the `until` at lines 310 and 312
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges nothing from the person's change away from the merge": the reads of `gh`'s calls stand on three reads of the watch, before the change's commit and after it, shown reached by the `until` at lines 333, 338 and 344
- `apps/desktop/test/chain-pull-request-merge.test.ts` "commits at once the person's change in the work item's view to the merge": the inspection's release stands on its session working, shown reached by the `until` at line 402; the read of the merge stands on the chain at rest and on the merge, shown reached by the `until` at lines 413 and 422
- `apps/desktop/test/chain-pull-request-merge.test.ts` "sends no merge while the person's change of the route": the reads of `gh`'s calls stand on the change's commit being held and on three reads of the watch beside it, shown reached by the `until` at lines 459 and 462
- `apps/desktop/test/chain-pull-request-merge.test.ts` "sends no merge from a read of the watch": the change stands on the signing program holding its commit, shown reached by the `until` at line 508; the commit's release stands on the watch's read being held, shown reached by the `until` at line 511; the release of that read stands on the chain waiting at its start, shown reached by the `until` at line 515; the merge stands on the second inspection's end, shown reached by the `until` at line 526
- `apps/desktop/test/daemon-prerequisites.test.ts`, the world `handedWork` and each case that starts on a copy of it: the world's close and the case's first act stand on the second resting on the first, shown reached by `waitsOnFirst`, awaited at lines 227 and 242
- `apps/desktop/test/daemon-prerequisites.test.ts` "answers a hello with no change under way": the hello stands on nothing of the daemon's start being queued, shown reached by the `until` at line 339
- `apps/desktop/test/daemon-prerequisites.test.ts` "keeps a daemon with no client": the base's commit stands on the hold having read the issue once, shown reached by the `until` at line 353; the read of the exits stands on the build being stored, shown reached by the `until` at line 369
- `apps/desktop/test/daemon-prerequisites.test.ts` "ends at the limit a daemon whose build waits": the clock's move stands on the hold's turn having ended, shown reached by the wait at line 381
- `apps/desktop/test/daemon-prerequisites.test.ts` "writes the second's sentence again", "stops a chain whose hold passed at the daemon's start and whose start is refused" and "stops a chain whose hold passed at the daemon's start and whose own pull request merged": the plan's commit stands on the first at the end of its route and on the second resting, shown reached by the waits at lines 435 and 436, 466 and 467, and 486 and 487
- `apps/desktop/test/daemon-prerequisites.test.ts` "looks the named issue up" and "says that a local base": the reads stand on the second's sentence, shown reached by the waits at lines 509 and 520
- `apps/desktop/test/daemon-prerequisites.test.ts` "writes a person's word sent while the chain's merge": the word stands on git being held at the merge, shown reached by the `until` at line 542
- `apps/desktop/test/daemon-prerequisites.test.ts` "builds the second once the first's": the release of the listing stands on git being held there, shown reached by the `until` at line 578
- `apps/desktop/test/daemon-prerequisites.test.ts` "keeps the first's issue": the reads of the lists stand on git's removal being held and on two reads inside it, shown reached by the `until` at lines 641 and 644
- `apps/desktop/test/daemon-prerequisites.test.ts` "says, after a restart": the restart stands on the archive's answer, shown reached by the `until` at line 666
- `apps/desktop/test/daemon-prerequisites.test.ts` "starts the build of work built after an archived work item": the second's archive stands on two reads of the archived one's pull request, shown reached by the `until` at line 728; each later read of `gh`'s calls stands on the read before it, shown reached by the `until` at lines 737, 741 and 745
- none in `apps/desktop/test/chain-role-signing.test.ts`: its changed world is built by the daemon's chain and its cases read after each chain's end
