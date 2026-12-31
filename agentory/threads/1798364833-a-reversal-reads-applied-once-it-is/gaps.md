# Closing memo: 1798364833-a-reversal-reads-applied-once-it-is

## Not verified

```aicd
unverified: 1
item: The whole suite, the repository-wide checks and the lint over the tree of phase 4
answerer: the broad run: the files run in their place stand in trail/phases/phase-4.md
state: closed
closure: recorded in `trail/gate.md`: the run at `6748d8c391c4`, whose tree holds the four phases, ran the typecheck and every test file and passed
```

```aicd
unverified: 2
item: The whole suite, the repository-wide checks and the lint over the tree of phase 1
answerer: the broad run: the files run in their place stand in trail/phases/phase-1.md
state: closed
closure: recorded in `trail/gate.md`: the run at `6748d8c391c4`, whose tree holds the four phases, ran the typecheck and every test file and passed
```

```aicd
unverified: 3
item: The whole suite, the repository-wide checks and the lint over the tree of phase 2
answerer: the broad run: the files run in their place stand in trail/phases/phase-2.md
state: closed
closure: recorded in `trail/gate.md`: the run at `6748d8c391c4`, whose tree holds the four phases, ran the typecheck and every test file and passed
```

```aicd
unverified: 4
item: The whole suite, the repository-wide checks and the lint over the tree of phase 3
answerer: the broad run: the files run in their place stand in trail/phases/phase-3.md
state: closed
closure: recorded in `trail/gate.md`: the run at `6748d8c391c4`, whose tree holds the four phases, ran the typecheck and every test file and passed
```

```aicd
unverified: 5
item: S12 and H4 on the real path: a Claude Code session in a pane makes the pass that got a reversal it cannot carry out, answers with the block, and tells the person
answerer: before the preflight: the orchestrator, as `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* has it, within 20 minutes of its start. Steps: 1. build the app from this branch. 2. In a scratch repository on the Owl Chain, with `commit.gpgsign` off and no signing key, have a work item whose round 1 is committed with no finding and whose decision 1, "Leave the commits unsigned.", stands `decided`. 3. In the view press "Reverse" on it with "Sign them with my key." and wait for the commit. 4. Start one Claude Code session in a pane of the work item, on the role bundle of this branch, and have it go on with the chain. Read: `owed` prints the step `fix-pass` with `reversals` naming 1; the answer the session hands to `fix-pass` holds one `reversal: 1` block with `verdict: returned` and an `answer:`; `fix-pass` prints `reversals` with `decision` 1, `became` `returned` and `why`; the commit of `decisions.md` holds the decision as `returned` beside a step left; the session tells the person in the pane that the reversal was not carried out, with why, and names "Reverse" and "Mark taken"; and the view shows the row and the step
state: closed
closure: ran `bash verify.sh` at `6c7f0dcfa8567f507e8d56974eeb9e6e2338fc67`: exit 0. The script reads each of these from the evidence kept of one run of the built app, of 3 min 17 s, whose only line to the session was to go on with the chain
```

## Not done

- **A reversal said again after the merge can go to an issue twice.** The merged record can still hold the first reversal, so "Settle the records…" offers its carry too, beside the one the view offers for the new words. Each row and each draft gives its own words. The person ends the older one there with "Mark taken" where the merged record holds its step, and otherwise carries it, to the same issue by its number if they like.
- **"Reverse" on a returned decision is committed as "chore: record the person's word"**, and not under the subject that names the decision, since the commit holds a reversal and a step. Where git refuses that commit, the hold of a merge counts both a reversal and a mark, though the person pressed "Reverse" alone.
- **The list of decisions a release's pull request prints gives a returned one with the person's words and no reason.** The record it reads holds the reason.
- **After the merge the inbox's preview shows the step beside a returned decision without the sentence of the view**, as it does for every step, since it offers no press.
- **A decision can say that a pass runs again where none does.** Where a round held no finding, its pass returned the one reversal it got, the person marked the step taken, no commit holds that mark yet, and Owlery takes the pass's commit back, it writes "The fix pass of round 1 runs again whole", and the records then owe no pass, as the code reads. Nothing is lost: the reversal stands as the person left it.
- **The pull request of phase 4, #2171, refers to #2048 and does not close it.** The one of phases 1 to 3 does.
- **A second reversal can call the person twice.** The notice of the hold is told apart by the first decision of the record that stands reversed. Where the person reverses a decision that stands before that one after the inspection has lapsed, they are told once more when the hold comes back, as the code reads. Where they reverse it while the hold stands, they are not told again. The hold on an unread heavy decision is told apart the same way, so the two stay alike.
- **The sentence of the hold can name the wrong route where the head's `decisions.md` cannot be read**, as where the branch holds a link in its place. The hold then rightly asks the person to put the record right, and it reads the worktree's record for the head's, so it can add that no fix pass answered a reversal which no commit holds yet, on a route that has a review.
- **In a pane, a pass that asked and changed no record is not seen as the round's first pass.** It leaves no commit that a later `fix-pass` could read. Where the next pass asks too and says nothing of a reversal, the reversal stays `reversed` once more, and `owed` names the pass again.
- **Owlery does not read whether the commit a pass names does what the person asked.** It checks that the branch holds the commit. The next round and the inspection hold the tree to the person's words, as `frame/plan.md` *Alternatives considered* gives it.
