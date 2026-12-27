# Grounding: a step for the person is not lost

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A question a stage asks is committed before it is ruled on" | A failed stage already has a commit of its own for its questions, so its steps go into that commit and into no second one (*Scope* item 1) |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "No stage leaves a step that already stands `left` in the same words" | A kept step costs nothing where the run after it uses the same words, so the sign is for other words alone (S2, S9) |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "it refuses what the daemon's chain refuses, since both call one module", with "commits nothing" on a refusal | The chain command reads an answer's steps through the daemon's module, and a refused call commits no step (H2, S14) |
| `docs/architecture.md` *Overall layout*, the rule on where a new subject's code stands | The reading of an answer's steps has a file of its own (*Scope* item 6) |
| `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, rule 25, "Nor is a finding that a step of `decisions.md` already holds" | S17 asks of an act what the rule asks of a finding |

## Facts

**What produces #2021.** `apps/desktop/src/daemon/daemon-chain-stage.ts` builds the steps of an answer into the change of the record that the stage's own commit carries. Where the stage fails, it hands the function that commits what a failed stage owes its questions and its marks, and not its steps. The comment above it says so: "A failed stage whose own commit was not made leaves no step". #2009's frame left it so, on the ground that a stage run again may word the act anew.

**The same loss on a refused block.** In that file the steps are read before the questions, and a refused `leaves:` block throws first, so the questions and the other steps of the answer are lost with it.

**The same loss at a take-back.** `apps/desktop/src/daemon/cut-commit.ts` keeps the questions and the marks of a commit it takes back, and removes its steps unless the head holds them, the person marked them, or the stage was a merge pass whose merge stands. The cases of `apps/desktop/test/cut-commit.test.ts` and `apps/desktop/test/chain-merge-cut.test.ts` hold that removal.

**What produces #2022.** No subcommand of `apps/desktop/src/daemon/chain-command-stages.ts` and `apps/desktop/src/daemon/chain-command-comments.ts` gives the recorder it calls the change of the record that a stage of the daemon gives. The recorders are the daemon's own and commit such a change where one is given.

**#2022 seen by a run** (`executed`, 2026-12-27). The chain command was bundled from a clone of `060c452a2` with `esbuild apps/desktop/src/daemon/chain-main.ts --bundle --platform=node`, its terminal module replaced by an empty one, since the command starts no pane. In a scratch repository, `start`, `owed` and then `round <file>` ran with an answer that held a `leaves:` block, a `met:` block and a round record with no finding. `round` exited 0 and printed `"recorded":"round"` and `"asks":[]`. Its commit holds `trail/rounds/round-1.md` alone, whose text holds neither block, and no `decisions.md` stood afterwards. Nothing printed named either block.

**The members of the class.** `git grep -n runStage -- apps/desktop/src` lists every stage of the daemon that takes an answer, and each hands its recorder the change of the record, so the loss in the daemon is in what follows a failure or a cut. `git grep -n "answerOf(" -- apps/desktop/src/daemon` lists every subcommand that takes an answer: `route`, `round`, `fix-pass`, `inspect` and `comments`. Both printed at `060c452a2` (`executed`).

**What the plan needs of the tree:**

- A sign at the end of `grounds:` changes no reading. `git grep -n "grounds" -- apps/desktop/src` shows the ruling's readers taking the opening of the line alone, the issue a finding is copied into taking `does:` and `how:`, and the view and the pull request body printing the line whole (`executed`).
- A step's words are compared by `does:` and `how:`, in `apps/desktop/src/daemon/stage-outcome.ts`.
- An inspection stands over a commit of its verdict that adds steps by the inspector, for the daemon and for the pull request check, as the head comment of `apps/desktop/src/daemon/left-steps.ts` states. The recorder of a verdict makes that one commit for a pane too.
- A build refuses a commit of its phase that changes `decisions.md` under a subject `apps/desktop/src/daemon/chain/record-names.ts` does not list, so H4 has to stand in that list.
- The start over a kept commit tells one that holds blocks alone by its subject, in `apps/desktop/src/daemon/cut-commit.ts`, so H4 has to stand there too.
- The pass of a round knows which findings it left open before its commit, in `apps/desktop/src/daemon/build-stages.ts`, so a step can bear H1 in that commit.

**The size of the files.** `scripts/file-sizes.mjs` bounds a file under `apps/desktop/src` and `apps/desktop/test` at 1000 lines, with a guide of 800, and `apps/desktop/test/file-sizes.test.ts` reads it. At `060c452a2` `wc -l` gives `apps/desktop/test/chain-command-stages.test.ts` 996, `apps/desktop/src/daemon/chain-command-stages.ts` 790, `apps/desktop/test/cut-commit.test.ts` 761 and `apps/desktop/src/daemon/daemon-chain-stage.ts` 645 (`executed`).

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Say in the failure's sentence that the answer's steps are lost, and record none | The person reads the sentence, presses start, and the run after it leaves the act out: the act stands in a session's answer nobody opens again, and the pull request does not name it | It answers the symptom. The commit that could hold the steps is made already |
| Keep #2009's choice: the stage runs again and says the act again | The act was already prepared by the first run, so the second finds nothing to prepare and says nothing | It is the loss #2021 reports |
| Mark the later step, by a comparison of the two texts | Two acts that share words are called one, and the person skips one; or two wordings of one act share none, and no mark comes | A guess from words. The first step's run is known exactly |
| Mark every second step a role leaves | A second publication in a later round reads as a double of the first | The mark would stand on steps that are not doubles, and stop being read |
| Take the failed run's steps back once the stage finishes | The finished run left an act out because it was prepared already, and the act goes | The loss again, one stage later |
| A line of its own in the step's block for the sign | A build before this work and the pull request check refuse a block with a line they do not know | Older readers would refuse a work item's record over a hint |
| Commit the steps of a call the chain command refuses | The head moves under a session that is told nothing was committed, and an inspection in progress reads another commit | It breaks the rule that a refused call commits nothing. The answer's file still holds the steps (S14) |
| Have the pane's session show the person each `leaves:` block, as it shows a `met:` block | The session's context is cut, or the work moves to the daemon's chain: the act stands in no record, and the pull request does not name it | It is the harm #2022 reports, moved to the session's memory |
| Take the `leaves:` block alone in a pane, as the issue's words say, and leave `met:` to the session | A finding a pane's proofer met is lost as it is today | One cause and one reading lose both, and the second costs one more argument to the call that writes the first |
| Put the reading of an answer's steps into `apps/desktop/src/daemon/left-steps.ts` or `apps/desktop/src/daemon/chain/answers.ts` | The first answers whether an inspection stands over a change of the record, the second reads the forms of blocks; each would take a second subject | A subject has a module of its own |
| Use the subject of a stage's questions for a commit of steps alone | A reader of the log, and the chain's own text on such a commit, take it for a question that waits for its ruling | The subject would be false |
