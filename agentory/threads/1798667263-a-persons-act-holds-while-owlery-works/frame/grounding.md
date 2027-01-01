# Grounding: a person's act holds while Owlery works

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, "A chain's start takes the worktree's turn before it reads whether it may start" | The rename takes the same two holds in the same order, the repository's changes and then the worktree's turn, and holds the first while it waits for the second, as that rule accepts for a start |
| `docs/architecture.md` *Overall layout*, "A person's own git acts in the window run in the daemon, one at a time in the worktree's turn" | What a rename may wait behind: a person's commit and push run the repository's hooks, so a turn can take minutes (S11) |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A route the person changes in the work item's view is committed before the next step owed is read, and never while a stage runs." | *Scope* item 6 keeps the reason of the rule, that a commit under a stage moves the head its record names, and commits between two steps only |
| `docs/architecture.md` *Records are committed to the repository*, "A rename of a work item's branch is refused, with the branch as it stood" | The refusals a rename has today stand, and are read at its turn (S8) |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "A later change is the person stepping in" | The person's change outranks the route a pane was opened with (H5) |
| `docs/architecture.md` *Overall layout* and `scripts/file-sizes.mjs` | A module of its own for each new subject: the files that hold the close, the work items and the chain command's stages stand near the size they are kept to |

## Facts

- **F1 What produces #2198.** `apps/desktop/src/daemon/daemon-work-items.ts` runs the rename in the order of the repository's changes and in no worktree's turn. `apps/desktop/src/daemon/worktree-stands.ts` takes a commit that failed back with `git reset --quiet -- <paths>`. Both `read`.
- **F2 The moment, in plain git.** `git branch -m` was held after it took the old name away. `HEAD` of the worktree then resolved to nothing. A record's commit that failed in that moment (a refused signature), followed by the reset, left `D  rec/routing.md` and `?? rec/` after the rename. A commit that went through landed with no parent on a new branch `old`, and the renamed branch lacked it. The same commits after the rename had ended left the file modified and unstaged, and on the renamed branch. `executed`: `bash test_tmp_rename3.sh` and `bash test_tmp_rename2.sh`, run in the scratch directory `<scratch>/1798667263/frame/`, which hold the rename with a `reference-transaction` hook in a repository they make there.
- **F3 What produces #2194.** `apps/desktop/src/daemon/daemon-release-close.ts` compares the settle setting and the unmerged work items, and a repository that is gone reads as neither changed. `read`. Round 10 of #2037's records ran it: Owlery merged and pushed `v0.8.0` after the removal, and did neither with the look. `read`, in `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/trail/rounds/round-10.md`.
- **F4 The tag has no look at all.** `apps/desktop/src/daemon/release-close-github.ts` makes the tag and pushes it after a read of the remote and a fetch, and asks nothing of the store. Making it can wait for a signature for minutes. `read`. So the fix round 10 gives leaves a removal between the merge and the tag unheld.
- **F5 A removal says nothing of a release.** `apps/desktop/src/daemon/daemon-repositories.ts` drops the drafts, the proposal, the number's judgment and the ready worktree, and nothing of a release's close. A repository added again takes a new id, so its earlier releases are never taken up again. `read`.
- **F6 A release's opening brings a removed repository back.** `apps/desktop/src/daemon/daemon-releases.ts` reads the folder once before its steps, and the hand-over stores each work item with `apps/desktop/src/daemon/repositories.ts`, which says "to the repository of its folder, which is added first where the store does not hold it". `read`.
- **F7 What produces #2200.** `apps/desktop/src/daemon/word-tries.ts` holds the commit of a change while `works` is true, which the asking session makes true for the whole of its turn, and the chain command reads the route from the head alone. `read`. The daemon holds the change in its store all the while, and the command already has a socket to it for `choose-route`.
- **F8 A pane's route is a copy.** `apps/desktop/src/daemon/chain-command-setup.ts` reads `OWLERY_ROUTE`, set when the pane opened, before it asks the daemon. `read`.
- **F9 The order of the two holds is safe.** An act in a worktree's turn that waited for the order of the repository's changes would lock up with a rename that waits the other way. Each start of an act in the turn and each start of a step in that order was read, from `git grep -n "inWorktree(\|inFreeWorktree(\|turnOf(\|queueChange(" -- apps/desktop/src/daemon`. None waits so, and `apps/desktop/src/daemon/daemon-chain-start.ts` and `apps/desktop/src/daemon/daemon-wait-word.ts` take the two in the rename's order already. `read`. The commit that follows a rename is queued and not waited for, so it does not wait for its own turn.
- **F10 What makes a turn long.** `apps/desktop/src/daemon/bounded-git.ts` gives a commit five minutes, and `apps/desktop/src/daemon/github.ts` a push and each call of `gh` one minute. The person's own commit and each push run the repository's hooks. So a rename can wait some minutes, and the dialogs draw nothing meanwhile: `apps/desktop/src/renderer/dialog.ts` and `apps/desktop/src/renderer/work-item-dialogs.ts` turn the button off and write no word. `read`.
- **F11 A closed dialog loses no answer.** `apps/desktop/src/renderer/renderer.ts` writes what an answer says in the status line whichever dialog asked, and a refusal no dialog takes. `read`.
- **F12 A shell's own limit stands outside the repository.** Claude Code ends a command of a session after a time of its own, two minutes unless the call names more. An `owed` that waits longer, as for a signature, is cut there, which S22 covers. Not measured: it is a harness's setting, and a pane's session alone meets it.

### The class, act by act

The method. The acts of a person are the members of `ClientMessage` in `apps/desktop/src/shared/protocol.ts` and the files it joins, less those `apps/desktop/src/daemon/acts.ts` lists as answering the window alone. Owlery's acts are the callers of each command that writes: `git grep -n -E '"(push|commit|merge|tag|reset|branch|switch|update-ref)"' -- apps/desktop/src/daemon` for git, and `git grep -n -E "ghCall\(|createPullRequest\(|editPullRequest\(|mergePullRequest\(|Milestone\(|openIssue\(" -- apps/desktop/src/daemon` for GitHub. A pair is listed where both can run at once. All `read`.

| The person's act | Owlery's act it can meet | What holds it today | This work, or what it costs a person |
|---|---|---|---|
| Rename with the branch | A commit in the worktree: a record, a word, a route, a stage, a merge of the base | Nothing | Taken: the turn (S7) |
| Rename with the branch | A push or a pull request's opening under the old name; the chain | The turn, once the rename takes it; a rename is refused while the chain runs | Taken with S7 |
| A branch made for a work item that has none | A commit of Owlery's | Not needed: Owlery commits nothing there before the branch stands | None |
| Delete, and archive with the folder | A commit, a push or a press under way in the worktree | The end of the sessions alone | Taken: the turn (S9). Today a commit made after the last read of the loss goes with the branch |
| Archive that keeps the folder | A commit under way | Nothing | Left: the commit ends on the branch, which stays, so it costs nothing |
| Archive, delete, removal | The merge of the work item's pull request; the push of marks | A look right before it | None |
| Archive, removal that keeps the work items | The push and the opening of a pull request | A look at the stage's start and at the press alone, minutes before | Taken: a look right before each (S20) |
| Archive, delete, removal | The rewrite of a pull request's body by the watch | Nothing after the read began | Left: the body is right for the head it names. One edit of a body the person sees on GitHub |
| Restore | Any | The order of the repository's changes, and no act runs where no folder stands | None |
| Remove the repository | The merge of a release or of its settle | A look that does not see the removal | Taken (S1, S3) |
| Remove the repository | The tag and its push | Nothing | Taken (S2, S3) |
| Remove the repository | The push of a settle's branch, the opening of a settle's or a release's pull request, the rename of a milestone, a settler's session | Nothing | Taken (S6) |
| Remove the repository | The steps of a release's opening, and its hand-over | Nothing | Taken (S5) |
| Remove the repository | A settle's commit in the main checkout, a carry, a ready worktree | The order of the repository's changes | None |
| Remove the repository | The publishing of a draft or an issue the person asked for right before | Nothing | Left: both are the person's words, and the earlier one is carried out |
| Change the route | The next step of the daemon's own chain; the merge of the work item | The commit at the top of the turn; a look right before the merge | None |
| Change the route | The next step of a pane's chain | Nothing | Taken (S12 to S17) |
| Change the route | The pull request the daemon's chain opens | Nothing between the step's read and the opening | Taken (S19) |
| Change the route | The push the person pressed in the Changes tab | Nothing | Left: the push is the person's own later word |
| Change which branches the person merges | The merge of a work item | A look right before it | None |
| Turn the settle setting on or off | The merge of a release and of its settle | A look right before it | None |
| Turn the settle setting off | The push of the settle's branch and its pull request | Nothing after the read began | Taken with S6: the same look is asked there |
| Change a repository's base | A creation under way | Nothing | Left: the creation names its base in the form the person sent |
| Answer who merges a release | The merge of the release | The daemon takes the answer once, and none that takes a merge back | Left: a person who gave Owlery the merge has to close the pull request on GitHub to stop it |
| Give a release another number | The settle and the release's pull request | The read takes the release again after the step of the number | None |
| Close the release's milestone on GitHub | Every act of the release's close | Nothing reads it | Left: the close goes by the branch. The milestone of a release that took another number is renamed though it is closed |
| Change a stage's model, a budget, a cap, an account | The start of the next session | A read at the start | None |
| Merge, open a pull request, save, stage, commit, push by a press | Each other, and the chain | The turn, with a look at its head | None |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Have a failed commit not reset its paths where `HEAD` resolves to nothing | A commit that goes through in the moment lands on a branch of the old name, and the new one lacks it (F2) | It mends the staged deletion, the symptom, and leaves the rename beside the commit |
| Refuse a rename at once where the turn is taken | The person presses again and again behind a commit that signs, and nothing says when it will go | The wait has an end and the dialog can name it |
| Let go of the order of the repository's changes while the rename waits for the turn, and queue it again | A rename can be passed by one act after another, and a second path stands beside the one a chain's start takes | The rule for a start accepts the wait, and one order is simpler to hold than two |
| A look at the branch before each commit of Owlery's, in place of the turn | The rename starts between the look and the end of git's commit | Only a turn holds an act that takes time on both sides |
| The look of round 10 alone, that the store holds the repository | A removal between the merge and the tag leaves the tag to be pushed, and the person hears of no release | It holds one of the two writes #2194 names and says nothing |
| Have the removal wait for the merge or the tag under way | A signature waits for minutes. The person pressed "Remove", and the release is merged and tagged after the press | The person would read a carried-out removal over a release that went out after it. A refusal says it before |
| End the call of `gh pr merge` or the push of the tag at the removal | The call may have reached GitHub, so nobody knows whether it merged | It trades a known end for an unknown one |
| Have the command only refuse while a change waits, and leave the commit to the pass | The change waits for that same session's turn to end, so the session stops, the person has to speak to it again, and each change costs a stop | The session waits on its own call, so nothing of it writes. The commit can go in between |
| Start the daemon's own chain once the pane's session ended its turn | Two runners go on with one work item, the pane's session at the person's next word and the daemon | The person chose the pane. "Continue chain" is there where they want the daemon |
| Commit a change under any working session | A commit moves the head a running stage's record names | It is what the rule in force forbids, with its reason |
| Tell the command of the change and have the command commit it | A second writer of the route's rows, outside the daemon's order of tries and its take-back | The daemon holds the change, the grounds and the way back |
| Read the route from the daemon at each step and commit nothing | The records and the pull request's check read `routing.md` at the head | The head would name another route than the one that ran |
| Give the two new holds of a release a place in `apps/desktop/src/daemon/daemon-release-close.ts` | The opening, the settle, the number and the removal ask them too | A subject four others ask stands on its own |
| Put the wait's words into each of the four dialogs | Four copies of one timer and one rule | The window has one place that knows a request is unanswered |
| A message of the daemon's that names what holds the turn | Every taker of the turn has to name itself, and an earlier daemon sends none | S11 answers the person's question with the window alone; the rest stands in `frame/design.md` *What the daemon could do beyond the issue* |
