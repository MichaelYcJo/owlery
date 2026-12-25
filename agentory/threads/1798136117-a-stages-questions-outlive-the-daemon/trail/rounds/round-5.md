# Review round 5: 1798136117-a-stages-questions-outlive-the-daemon

```aicd
target: 4f17f6fe01f82d5f311db4d997017f4f8399fc05, fixes 77ec5baf57fccb5adfe7bb0d6f21162be4f1eeaf..4f17f6fe01f82d5f311db4d997017f4f8399fc05
```

## Findings

None.

## Confirmations

Round 4 closed no finding, so no `confirms:` line is owed. The three mends answer the reasons of `inspection.md`, and each was read against the code in both languages.

What matched: what lapses the inspection in the pull request check (`docs/aicd.md:171`, `docs/aicd.ko.md:171`). The check compares the file at the inspected commit with the file at the head, so a question or a reversal the inspected commit already held changes nothing for it. One committed after is neither a mark nor the inspector's own step, so `pr-check/lib/left_steps.py#change` gives None and the inspection lapses. The inspector ran that half for a stage's question. "Every other change of the file" is every change but the two the sentence before it names, a step the inspector left and a step marked taken, which `docs/aicd.md:112` gives in the same words. The Korean text says the same.

What matched: when a build runs again (`docs/architecture.md:544`, `docs/architecture.ko.md:544`). A failed build stops the chain, so the next start builds the phase. A build that asked and wrote no phase record leaves its phase open, and `stepOwed` in `apps/desktop/src/daemon/chain/step.ts:500` owes the ruling first and the build after it, in the same run. A build that asked and wrote its record has closed its phase, and neither sentence says that it runs again. Both agree with `docs/architecture.md:502`, its Korean edition and `crafter.md` step 10.

What matched: what the pane's command does (`changelog.md:16`). `owed` prints the step `ruling` with `RULING_IN_A_PANE` and hands no stage, and that sentence tells the pane to start the work item's chain in Owlery and to run `owed` again, as the bullet does.

What matched: whether another statement of the three facts is still false. None was found in `docs/`, `pr-check/`, the role bundle, the changelog or the comments and cases of `apps/desktop`. The search took each sentence that names `decisions.md` beside a lapse, a check or a closing record, each that says a build or a phase runs again or speaks of the next start, and each that puts a pane or the chain command beside a ruling or a wait. It is a sample: a statement in other words escapes it.

What matched: whether the frame gives the documents as they stand. Each `to:` of `frame/design.md` *Rule changes* for the four documents stands in its document word for word, and the `from:` the mend widened is the base's sentence.

What matched: whether the tests protect the range. It changes sentences alone and touches no seam, so the round broke none and grew no file past its guide.

## Nits

| What differs | Location |
|---|---|
| The line on #1981 says it changes two files of this work. Both also change `docs/architecture.md` and `docs/architecture.ko.md`, in other sections, which git merged | `agentory/threads/1798136117-a-stages-questions-outlive-the-daemon/frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|

## Probes

| Command | Result |
|---|---|
| a script that reads each `to:` of `frame/design.md` *Rule changes* and looks for it in the file it names, over both editions of `docs/aicd` and `docs/architecture` | every one stands |
