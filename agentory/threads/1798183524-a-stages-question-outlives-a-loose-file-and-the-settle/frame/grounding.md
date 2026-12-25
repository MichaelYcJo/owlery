# Grounding: a stage's question outlives a failed stage and the settle (#2009)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule opening "A question a stage asks is committed before it is ruled on" | *Scope* items 1 and 2: the rule promises that no question is lost, and the ruling comes before any other step while one has none |
| The same section, the rule opening "The daemon keeps the commit of a finished stage's record" | *Scope* item 2: what a take-back leaves in the record |
| `docs/architecture.md` *Records are committed to the repository*, the rules on the states of a decision and a question, and on the settle | *Scope* item 3: what keeps a directory, and that one reader answers for each settle of Owlery's |
| `docs/roadmap.md` *Releases and the tracker* | this repository's own settle runs the plugin's command, so *Scope* item 3 is for the repositories Owlery settles |
| `docs/testing.md` *The layers* | where the cases of the phase stand |

## Facts

The probe is a file of six cases on the suite's daemon, its fake adapter, real git and the suite's stand-in for `gh`, run in a clone of the repository at the commit `frame/design.md` names, as `PROBE_OUT=<scratch>/probe-out.txt node scripts/test-in-electron.mjs test/<the probe>` from `apps/desktop`. It printed, after each start, the stages, the stop's sentence, and the questions at the head and in the worktree.

| # | Fact | Label |
|---|---|---|
| F1 | A fix pass whose answer asks, in a worktree with an untracked file outside the directory, fails with "the worktree holds a change no commit holds outside the work item's directory". The question is at no head and in no worktree. After the file was removed the pass ran again, asked nothing, and the chain opened its pull request with no ruling | executed, the probe |
| F2 | The same loss for a round with a loose file, a round whose answer holds no round record, and a build that wrote its phase record beside a loose file | executed, the probe |
| F3 | A fix pass whose record's commit is refused twice: after the first refusal the question stands in the worktree's record, and the take-back at the next start removes it. The branch then holds the decision that the pass runs again whole, and no question | executed, the probe |
| F4 | A directory whose record holds one stage's question with no ruling is in the settle's removals. The settle command said "Kept no directory." and exited 0 | executed, the probe |
| F5 | What produces F1 and F2: the stage hands its questions to the commit of its record alone, and each refusal of the record throws before that commit. The commit a failed stage does have carries the mark of an edited `.env` file and nothing else. Every kind of stage goes through that one end (`apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/stage-outcome.ts`, `apps/desktop/src/daemon/build-stages.ts`) | read |
| F6 | What produces F3: the take-back removes each question of the stage that no commit holds. #1969's frame grounded that on the build asking again. That is weaker for a fix pass, whose code commits stay, so the pass that runs again reads a tree in which the doubt may no longer show; F1's second pass, which was scripted, shows only that the chain goes on without it | read, `apps/desktop/src/daemon/cut-commit.ts` and #1969's frame |
| F7 | What produces F4: the settle's rows are the reversed decisions, the open questions of the person's kind and the refused blocks. One function gives them to the window's plan, the daemon's settle of a release, the command and the release's close | read, `apps/desktop/src/daemon/settle.ts`, `apps/desktop/src/daemon/settle-removal.ts` |
| F8 | A person can meet F4. A start is refused once the pull request merged, so nothing rules on the question after that. A person can merge a stopped chain's branch by hand while the record holds one, and *Scope* item 1 commits the question on more stopped chains | read, `apps/desktop/src/daemon/chain-start-refusal.ts` |
| F9 | The order reads an unruled question before every other step, and the ruling reads the question from the record and needs no record of the stage that asked | read, `apps/desktop/src/daemon/chain/step.ts`, `apps/desktop/src/daemon/daemon-ruling.ts` |
| F10 | A build is refused while the worktree's `decisions.md` holds an uncommitted change, so a commit of that file after such a refusal would carry the session's edit under Owlery's subject | read, `apps/desktop/src/daemon/build-stages.ts` |
| F11 | The window's settle draws each row's line and reason as the daemon worded them, so a new reason changes no file of the renderer | read, `apps/desktop/src/renderer/view/settle.ts` |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Fix the symptom: treat a loose file in the fix pass alone, or let the pass be recorded beside it | A round, a build, a refused record and a moved head lose the question the same way. A pass recorded beside a loose file leaves the next round a tree no commit holds | what produces the loss is the stage's end (F5), and F2 shows it elsewhere |
| Name the question in the failure's sentence, and record nothing | The person reads it at best, and the next start still goes on without a ruling | the rule has the orchestrator rule on it first |
| A new commit subject for a failed stage's questions | An earlier build and the readers of Owlery's own commits do not know it | both existing subjects are known, and one commit holds both kinds |
| Keep the failed stage's steps for the person too | The pass runs again and leaves the same step in other words; the person does one act twice | the issue is about the question; the loss is handed back as a finding |
| Leave the take-back as #1969 decided it | F3: a question that was already in the record is removed, and nobody asks again | the rule would hold for one end of a stage and not for the other |
| Fail the stage's take-back or the next start while a question stands | The chain stops for a person over what the orchestrator can rule on | the order already rules first |
| The settle names the question and removes the directory | The settle the daemon runs for a release has nobody reading at that moment, and the question's text leaves the tree with the directory | the issue asks for the directory, and a kept one holds up no release |
| A settle that rules on the question itself | A session starts in a release's settle, for a work item that merged | nothing waits for the answer; the person reads it |
| One rule for this and #2010 | The rule would read parts still to merge, which no line of `decisions.md` holds | they share the row's form alone (`frame/design.md` *Scope*) |
