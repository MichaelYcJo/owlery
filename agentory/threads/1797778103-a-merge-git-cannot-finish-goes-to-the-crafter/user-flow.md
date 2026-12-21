# User flow: a merge of the base that git cannot finish goes to the work item's crafter

```mermaid
flowchart TD
    %% apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.mergeRead, apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip
    given["You gave Owlery a work item's merge; its inspection cleared at its head, its pull request is open, its merge waits only for the base's tip, and the base moves"]
    %% apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.mergeRead, apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip (holdsCommit, testMerge)
    read["Owlery's watch reads the pull request, and where the branch's head lacks the base's commit, git tests the merge of that commit into the branch"]
    test{"What does the read find?"}
    %% apps/desktop/src/daemon/base-bring-up.ts#bringUpOf
    holds["Nothing is merged, and the pull request carries the sentence of the base's tip"]
    %% apps/desktop/src/daemon/base-bring-up.ts#bringUpOf
    alone["Owlery's chain merges the base itself once the work item holds the base's turn, as before this work"]
    %% apps/desktop/src/daemon/base-bring-up.ts#untestedSays
    untested["The pull request says Owlery could not test the merge and why, and nothing is merged"]
    %% apps/desktop/src/daemon/daemon-merge-pass.ts#handsMergeAt, apps/desktop/src/daemon/chain/failed-gate.ts#handsOver
    hands{"Does the chain hand the merge over: does the routing at the head take review rounds, and does the workflow hold a fix pass?"}
    %% apps/desktop/src/daemon/base-bring-up.ts#conflictSays, apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip
    yours["The pull request says git cannot merge the base into the branch alone, names each path in conflict, and says the merge of the base is yours; nothing is merged"]
    %% no code of Owlery's: the person's own act
    byHand["You resolve the merge by hand and push it, as before this work"]
    %% apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.ahead
    turn{"Does another work item of the base hold the base's turn?"}
    %% apps/desktop/src/daemon/base-bring-up.ts#behindSays
    behind["The pull request says Owlery merges the base into this branch after the work item ahead of it"]
    %% apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip (tried)
    tried{"Did Owlery already start the chain for this merge at this head and this commit of the base, with no start of the chain by you since?"}
    %% apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip (this.start), apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startBringUp
    starts{"Does the chain start?"}
    %% apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip (the start's refusal)
    refused["The pull request carries why the chain could not start, and nothing is merged"]
    %% apps/desktop/src/daemon/chain-turn.ts#stepAct (takes base), apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain, apps/desktop/src/daemon/take-base.ts#mergeBase (leaves)
    left["The work item takes the base's turn, its chain starts, and Owlery starts the merge of the base's commit in its worktree; git stops it in conflict, each path stays as git marked it, and nothing is pushed"]
    %% apps/desktop/src/daemon/daemon-chain-stage.ts#ChainStageSubject.runStage (usageHoldOf)
    held{"Does the usage limit of the account the session would run under hold the stage?"}
    %% apps/desktop/src/daemon/merge-pass-stages.ts#mergePassSays, #mergeStage, #mergePrompt, apps/desktop/role-bundle/agents/crafter.md
    crafter["The work item says &quot;The crafter's pass on the merge of the base, which stopped in conflict, is running.&quot;; the crafter's session reads both sides' records, resolves each path so both sides' behaviour holds, adds a case where the two works meet, and concludes the merge with a plain commit"]
    during{"What happens while the crafter works?"}
    %% apps/desktop/src/daemon/worktree-stands.ts#whyNoCommit
    noCommit["Owlery refuses your commit in that worktree, since a merge is under way there"]
    %% apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.beginChain, #takeBackHanded, apps/desktop/src/daemon/take-base.ts#takeBackHanded
    restarted["At its next start, Owlery takes back the merge its hand-over left under way before the chain reads its step; a merge you started is never taken back"]
    %% apps/desktop/src/daemon/merge-pass-stages.ts#afterMergePass
    judge{"What does Owlery read on the branch once the session ended?"}
    %% apps/desktop/src/daemon/daemon-merge-pass.ts#runMergePass, apps/desktop/src/daemon/merge-pass-stages.ts#afterMergePass, apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain (the stop)
    noMerge["Owlery takes back a merge still under way, writes no merge record and pushes nothing; the chain stops with a sentence that names the base, each path in conflict and why, with the crafter's reason where it gave one"]
    %% apps/desktop/src/daemon/daemon-merge-pass.ts#runMergePass (UsageHeld), apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain (waits usage), apps/desktop/src/daemon/usage-hold.ts#limitEndSays
    limit["Owlery takes back a merge still under way and pushes nothing; the chain rests with the sentence of the usage limit until it resets, or stops where the agent named no reset time"]
    %% apps/desktop/src/daemon/daemon-usage-hold.ts#UsageHoldSubject.turn, apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startResting
    resumed["At the reset, Owlery starts the chain again from its records with no base to take, so it hands nothing over"]
    %% apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.onTip (tried), apps/desktop/src/daemon/base-bring-up.ts#conflictSays
    sameRead["At the next read at the same head and the same commit of the base, nothing starts"]
    you{"What do you do with the stopped chain?"}
    %% apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.beginChain (personStarted), apps/desktop/src/daemon/daemon-bring-up.ts#BringUpSubject.personStarted
    again["You start the chain again, and Owlery forgets that it started one for this merge"]
    %% apps/desktop/src/daemon/merge-pass-stages.ts#recordMerge, apps/desktop/src/daemon/chain/record-names.ts#mergePassSubject
    record["Owlery commits the merge record trail/merges/merge-N.md alone, with the trailer that names the crafter's session"]
    %% apps/desktop/src/daemon/daemon-merge-pass.ts#runMergePass (uses.ruling), apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runRuling
    asks{"Does the crafter's answer ask a question?"}
    ruling["The orchestrator rules on each question, deciding it or leaving it to you as a step, and Owlery commits the ruling"]
    %% apps/desktop/src/daemon/chain/standing.ts#standingOf, apps/desktop/src/daemon/chain/prompts.ts (MERGES_LINE)
    round["A verifying round reads the merge: its prompt holds the resolution as git show --remerge-diff prints it, and names the merge record"]
    %% apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain
    after["The chain runs what the records owe after the round, as after any merge a party resolved: a fix pass where the round found something, the broad gate and the inspection, whose verdict names the crafter's session among the builders"]
    %% apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain (the stop)
    stopped["The chain stops with that stage's sentence, as it does for any work item"]
    %% apps/desktop/src/daemon/daemon-pull-request.ts#PullRequestSubject.runPullRequest
    pushed["The pull request stage pushes the merged head, and the watch reads the pull request as it reads any cleared one whose merge you gave Owlery"]

    given --> read
    read --> test
    test -- "the branch already holds the base's commit" --> holds
    test -- "git merges it alone" --> alone
    test -- "git gives no answer" --> untested
    test -- "git stops in conflict" --> hands
    hands -- "no" --> yours
    yours --> byHand
    hands -- "yes" --> turn
    turn -- "yes" --> behind
    behind -- "a later read, once the turn is free" --> read
    turn -- "no" --> tried
    tried -- "yes" --> yours
    tried -- "no" --> starts
    starts -- "no: a pane of the work item runs a stage, or another start refusal" --> refused
    refused -- "a later read" --> read
    starts -- "yes" --> left
    left --> held
    held -- "yes" --> limit
    held -- "no" --> crafter
    crafter --> during
    during -- "you ask Owlery for a commit in the worktree" --> noCommit
    noCommit --> during
    during -- "Owlery's daemon ends" --> restarted
    restarted -- "the next read of the watch" --> read
    during -- "the usage limit ends the session" --> limit
    during -- "you stop the stage" --> noMerge
    during -- "the session ends" --> judge
    judge -- "the head no longer holds the head before the merge, a merge still under way, no merge commit of the head before it and the base's commit, a change no commit holds outside the work item's directory, or no account that reads" --> noMerge
    judge -- "a merge commit of the head before it and the base's commit, and an account that reads" --> record
    limit -- "the limit resets, where the chain rests" --> resumed
    resumed --> sameRead
    noMerge --> you
    you -- "nothing, and the branch's head is the head before the merge" --> sameRead
    you -- "nothing, and the pass left the branch at another head" --> read
    you -- "start the chain again" --> again
    again -- "the next read of the watch" --> read
    sameRead --> yours
    record -- "the record's commit lands" --> asks
    record -- "the record's commit does not land, and Owlery takes the record back" --> stopped
    asks -- "yes" --> ruling
    ruling --> round
    asks -- "no" --> round
    round --> after
    after -- "a stage stops the chain, an inspection withheld among them" --> stopped
    after -- "the inspection clears the head" --> pushed
```
