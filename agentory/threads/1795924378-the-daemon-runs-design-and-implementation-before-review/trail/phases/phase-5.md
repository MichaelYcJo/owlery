# Phase 5: 1795924378-the-daemon-runs-design-and-implementation-before-review

## What this phase found

### The frame read against the commit the phase began at

The phase began at `78e0a37f`, the judgment of the fold after phase 4. The coordinates *Scope* items 9 to 12 and `## Removes` build on hold there (read): `chain.ts#Ruling`, `#rulingsOf`, `#parkedGrounds` and `#undecidedParked`; `Daemon#park`, called from `runRuling` and from `runInspection` through `recordVerdict`'s `before` hook; `record-blocks.ts#DECISION_BLOCK` with the kinds `route`, `default`, `scope`, `answered` and `fold` and no `heavy:` line; `RULING_BLOCK` with `park`; `decision-record.ts#withStep`; `chain.ts#mergeOwed` with no read of a decision's weight or a step; `github.ts#pullRequestBody` opening with the inspection section; `orchestrator.md`'s ruling forms with `rules: 2 park`, and `crafter.md`'s "one that only the person can answer goes to the person". The park's search printed, at `78e0a37f`, the twelve lines the phase removes and the four of `frame/keep-5.txt` (executed).

Eight statements of the frame do not hold against what the phase built, or leave out what it had to decide. None stands in a file this phase writes, so the hand-back names each for the fold:

1. *Scope* item 9, *The words* ("The refused `park`") and *User scenarios* row 8 have `rulingsOf` refuse `park` with the sentence "The orchestrator takes every decision after the batch, and the answer parks question N.", and `## Removes` *Kept lines* lets a line of `rulingsOf` or `RULING_BLOCK` that reads `park` only to refuse it join `frame/keep-5.txt`. The spawn of this phase writes nothing under `frame/` but the phase's Status cell, so no line was added to the keep file, and the phase's search prints nothing at its close only where no line reads the word. `RULING_BLOCK` takes `default`, `scope`, `answered`, `chosen` and `step` and reads no other word, so a park is refused as any other word is, by the reader's own sentence: "The ruling during the build failed: the reader refuses line 2 of its ruling: `rules: 1 park` does not read whole as `rules: <value>`: it is `<question> <ruling>`: … and one of `default`, `scope`, `answered`, `chosen` and `step`." The stage fails as on any refused answer, which row 8 asks. The sentence of *The words* is not built.
2. *Scope* item 9 and *Data & interfaces* give every ruling at most one `heavy:` line, `step` among them. The build refuses `heavy:` under `step`, with "a step holds the merge until the person takes it, and weighs nothing more": a step left already stands under *Read before merging* and holds a delegated merge, and the step block (`STEP_BLOCK`) has no line to write a weight to, so a weight on a step would be read and dropped. The `Ruling` of `step` holds no `heavy`.
3. *Data & interfaces* gives `Decision gains heavy: string | null`. The protocol's `Decision.heavy` is optional, and the daemon sends it on a heavy decision alone, as it sends `asked` on a question of the batch alone, so a decision with no weight carries the fields a daemon of an earlier build sent, and the cases that compare a decision whole hold. The record's `DecisionBlock.heavy` is `string | null`.
4. *Scope* item 10 has `decisionMark` name "the heavy decisions first, as "1 heavy"", and says nothing of which heavy decisions it counts or of the decided count. The build counts the heavy decisions that stand `decided` and that the person's look does not hold, as the merge's hold counts them (`Daemon#unreadOf`), and the decided count counts them no more: one heavy decision reads "1 heavy" and not "1 heavy, 1 decided". The pointer's words are "1 heavy decision", "2 heavy decisions".
5. *Scope* item 11 says "A stage's answer may hold `leaves:` blocks". The build reads them in the answer of every stage that runs a session, the orchestrator's judgments among them (`Daemon#runStage`), and writes each as a step by the stage's role in the stage's commit (`stage-records.ts#Place.left`, which `commitRecords` applies). A refused `leaves:` block fails the stage.
6. *Scope* item 12 reads "each file of the worktree that git ignores and whose name is `.env` or opens with `.env.`". The build lists them with `git ls-files --others --ignored --exclude-standard --directory` (`worktrees.ts#ignoredEnvFiles`), which names an ignored folder whole and walks it not, so a `.env` inside an ignored folder, such as a package's under `node_modules`, is not read: a stage's run reads no `node_modules` tree twice. A link is hashed by its target. The decision's sentence, which *The words* does not give, is `chain.ts#envDecided`: "The build of phase 1 made `.env` on the machine; git ignores it, so no commit carries it.", with the grounds "Owlery read the hash of each ignored `.env` file of the worktree before the stage and after it.".
7. *The words* gives no words for the kinds `chosen` and `local` in the view. The build names them "Chosen, easiest to undo" and "Changed on the machine", beside #453's and phase 3's labels; they belong in *The words* and in phase 6's `docs/design.md` rows, as phase 3's "Fold judged" did. *Read before merging* is laid out as `## Read before merging`, then `### Heavy decisions` with "- <decided>", "  Heavy: <why>", "  Grounds: <grounds>", then `### Steps left for you` with "- <does>", "  How: <how>", "  Grounds: <grounds>".
8. `## Removes` names neither `recordVerdict`'s `before` hook, whose one use was the park of an `undecided` verdict past the ceiling, nor the role bundle's `skills/inspection/SKILL.md`, which cited `orchestrator.md`'s heading *Only what a person alone can give parks a work item*. The hook is removed with its use, and the pane's rule now names what only the person can answer in its own words, since the heading went with the park; the pane still asks the person, as *Out, and why* keeps the pane the person's session.

`frame/plan.md` *Phases* row 5 names `test/daemon-word.test.ts`, `test/daemon-inbox.test.ts`, `test/chain.test.ts` and `test/daemon-work-items.test.ts` as "the four files whose cases move from `Daemon#park` to `withQuestion`". They do, through one helper, `test/daemon-run.ts#parkedByHand`, which writes the questions with `withQuestion` and waits for the inbox that lists them; `test/chain.test.ts` writes its record with `withQuestion` in place. The park's cases left other files too: `test/chain-judgments.test.ts` and `test/chain-inspection.test.ts`, whose rows name them, and `test/chain-pull-request.test.ts`, two of whose cases parked with `undecidedCeiling: 0` and now stop. `test/daemon-inbox.test.ts` lost the four cases of `Daemon#park`'s own writes and refusals, which go with the unit.

### Decisions settled while building

- **A park of an earlier build stays a record the person answers.** `QuestionBlock.asked` keeps `park` for a question with no `asked:` line, `answerQuestions` answers it, and a chain whose record holds one still rests `parked`, which `frame/keep-5.txt` keeps. The cases that needed such a record, the time of each state of a parked chain (`test/chain-judgments.test.ts`) and a change of route at a parked chain (`test/chain.test.ts`), have the crafter's fix pass write the question into the record, as an earlier build's park left it, while the ruling takes `chosen`. Judged against `## Removes` *Kept lines*.
- **Two park cases of `test/chain-judgments.test.ts` are removed, and three rewritten.** "goes on from a proofer's parked question as no person's start" is the scope ruling's case of round 2 once no ruling parks, which "has a proofer's question ruled on before the fix pass" holds; "asks for the judgment of convergence at a person's start where round 2's chain stopped after the ruling" needs a stop after a ruling, which only a park made. The crafter's two questions now take `default` and `step` and the chain goes on; the build's question takes `chosen` and the same phase is built again with its draft; the parked chain's times stand on the record written by the pass.
- **The undecided ceiling's stop is the inspection's own return.** `runInspection` gives the chain's sentence of a stop, `withheldSays` or `undecidedCeilingSays`, and `runChain` rests `stopped` on it, so the verdict is committed and no question is written. Judged against `frame/questions.md` Q3, default (a).
- **The merge's hold reads the record the daemon last read in the worktree, and the window's last look** (`Daemon#unreadOf`), so a step the person marks taken, or a heavy decision a look holds, lifts the hold at the watch's next read, before any commit of the person's word.
- **A delegated merge's hold is the last of `mergeOwed`'s reasons**, after the inspection and the checks, so the pull request names a hold the person can act on only once nothing else holds it.

### Seen red, and each unit broken

The new cases of `test/decision-record.test.ts`, `test/record-blocks.test.ts`, `test/chain.test.ts`, `test/pull-request.test.ts` and `test/view.test.ts` ran against the tree before their code (executed): the reader refused `decision: 7 chosen` and `heavy:`; `LEAVES_BLOCK` was no export and the ruling block refused `chosen` and `step`; `leftStepsOf is not a function`, `undecidedCeilingSays is not a function`, the ruling read no `heavy` and the ruling's prompt still named `park`; `mergeOwed` owed the merge with a heavy decision unread; `bodyRecords` gave no `heavy` and no `steps`; and the view's mark and lines held no weight. The new and rewritten cases of `test/chain-handover.test.ts`, `test/chain-inspection.test.ts`, `test/chain-judgments.test.ts` and `test/chain-pull-request.test.ts` ran in a worktree of `3044cc8e`, the commit before the daemon's, under the scratch directory, with the files copied in (executed): scenario 8's case read the decision with no weight, scenario 10's no step, scenario 11's no `local` decision; the inspector's step case and both ceiling cases timed out on a parked chain; the crafter's two questions timed out on a parked chain; the push of a committed `.env` went through, and the merge's hold never read `heavyUnreadSays`. Two cases passed there, since the reader's refusal of `park` and its `chosen` were `3044cc8e`'s own: the case of a park refused and the case of a build's `chosen` ruling. Their red is the breaks of `RULING_BLOCK` below. The bundle's new case was written before the bundle's text and not run then; its red is two breaks of the sentences it pins, run with `agentic mutate` under the shared lock at `4ae84a3e`, each failing that case on the sentence broken: the core's **A role session takes no action that leaves the machine.**, and the orchestrator's `- \`chosen\`: no document and no default answers it.` (executed).

`agentic mutate` ran each break with the phase committed at `4ae84a3e` (executed), each red:

| Unit | Break | Cases |
|---|---|---|
| `DECISION_BLOCK`, the kind `local` | removed | `test/decision-record.test.ts -t chosen` |
| `withDecision`, the `heavy:` line | not written | the same |
| `RULING_BLOCK`, the word `step` | removed | `test/record-blocks.test.ts -t ruling` |
| `RULING_BLOCK`, the word `chosen` | removed | `test/chain-judgments.test.ts -t 'goes on after a ruling during the build'` |
| `RULING_BLOCK`, the weight on a step refused | not refused | `test/record-blocks.test.ts -t ruling` |
| `rulingsOf`, the ruling's weight | null | `test/chain.test.ts -t 'is its rulings'` |
| `leftStepsOf` | gives none | `test/chain.test.ts -t 'leave each action'` |
| `mergeOwed`, the hold on unread decisions and left steps | removed | `test/pull-request.test.ts -t 'heavy decision'` |
| `envEdits`, a made file | read as changed | `test/chain-handover.test.ts -t 'scenario 11'` |
| `readFirstSection` | gives none | `test/pull-request.test.ts -t 'Read before merging'` |
| `decisionMark`, the heavy count | 0 | `test/view.test.ts -t heavy` |
| `decisionLines`, the heavy ones first | the record's order | the same |
| `commitRecords`, the place's `left` | not applied | `test/chain-handover.test.ts -t 'scenario 10'` |
| `runStage`, the stage's change | none | the same |
| `runStage`, the `.env` read of a grant that writes | not read | `test/chain-handover.test.ts -t 'scenario 11'` |
| `Daemon#decided`, the weight | null | `test/chain-handover.test.ts -t 'choice easiest to undo'` |
| `runRuling`, a step written as a step | written as a decision | `test/chain-inspection.test.ts -t 'leaves the step'` |
| `runInspection`, the stop past the ceiling | removed | `test/chain-inspection.test.ts -t 'past the ceiling'` |
| `runPullRequest`, the refused ignored path | none read | `test/chain-pull-request.test.ts -t 'ignore rules ignore'` |
| `Daemon#unreadOf`, a heavy decision the look holds | counted | `test/chain-pull-request.test.ts -t 'heavy decision the person'` |
| `Daemon#unreadOf`, the steps left | 0 | the same |

`worktrees.ts#ignoredSent`'s `--diff-filter=d` and `ignoredEnvFiles`' read of a link have no case that breaks them; `gaps.md` names the first.

### The keep file

No line of `frame/keep-5.txt` was added, changed or removed. The park's search, the command of `frame/plan.md` under *Phases*, printed nothing and exited 0 at `4ae84a3e` (executed).

### The runs of the phase's set

Each by the command the *Verified by* cell names, from `apps/desktop`, at `4ae84a3e` (executed):

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain-judgments.test.ts` | 37 passed |
| `node scripts/test-in-electron.mjs test/chain-inspection.test.ts` | 21 passed |
| `node scripts/test-in-electron.mjs test/chain-handover.test.ts` | 27 passed |
| `node scripts/test-in-electron.mjs test/chain-pull-request.test.ts` | 27 passed |
| `node scripts/test-in-electron.mjs test/daemon-word.test.ts` | 72 passed |
| `node scripts/test-in-electron.mjs test/daemon-inbox.test.ts` | 113 passed |
| `node scripts/test-in-electron.mjs test/chain.test.ts` | 202 passed |
| `node scripts/test-in-electron.mjs test/daemon-work-items.test.ts` | 145 passed |
| `node scripts/test-in-electron.mjs test/decision-record.test.ts test/record-blocks.test.ts test/pull-request.test.ts` | 300 passed |
| `node scripts/test-in-electron.mjs test/view.test.ts` | 694 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`, after `pnpm run build` | 36 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/decisions-and-questions.test.ts` | 4 passed |
| `OWLERY_BACKGROUND=1 pnpm run test:app` | 285 passed, 9 skipped, 20 files |

The built-app runs took the shared lock and ran under `caffeinate -s -i` with the lid open. The phase changed `test/chain-run.ts` and `test/daemon-run.ts`, which the cell names as no file; each file the cell names that reads them ran above, and the files outside the cell that read a path the phase changed are named in `gaps.md` for the broad gate.
