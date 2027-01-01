# Design: a person's act holds while Owlery works

The tree as read at `37578610d2b0c050c982922ce2fa82c90c52eace`.

## Scope

The issues #2194, #2198 and #2200 are one class: Owlery reads a state, a person changes it, and Owlery then acts on the reading. An act of Owlery's is held against that in one of two ways. A **turn** makes the person's act and Owlery's wait for each other. A **look** reads the state again right before Owlery's act, with nothing awaited between the two. A merge, and the making and push of a tag, can wait in between, so *Scope* 2 holds them by the refusal of a removal. `frame/grounding.md` *The class, act by act* lists each act of a person against each act of Owlery's that writes to git or GitHub, with what holds it today. The items below take what that list shows unheld and cheap. Item 10 takes #2218, which the build of #2194 found and the orchestrator took into phase 4 (`frame/plan.md` *Judgments of the run*).

1. **A release of a repository that the person removed is left as it stands (#2194).** Before each of its writes for a release, the daemon looks whether it still keeps the release's repository and whether a removal of it has begun. The writes are the merge of the release's pull request and of its settle's, the making of the tag and its push, the push of the settle's branch, the opening of the settle's and of the release's pull request, the rename of the milestone, and each step of a release's opening and of its take-on of issues. S1, S2, S5, S6.
2. **A removal and a write that cannot be taken back never run at once.** A removal pressed while such a merge, or the making and push of the tag, is under way is refused before it ends or deletes anything (S3). One pressed at any other moment holds each later write from its first step on. Its answer names what it leaves of each release (H1). The new subject, which release writes are under way and which repositories are being removed, stands in `apps/desktop/src/daemon/release-removal.ts`.
3. **The removal also ends the settler's session of the repository's releases**, as it ends the session that judges a release's number. S6.
4. **A rename of a work item's branch takes the turn of the work item's worktree (#2198)**, from its reads to the last thing it writes. A delete, and an archive that removes the folder, take the same turn once the sessions have ended, from the last read of what would be lost to the removal. S7 to S10.
5. **A dialog that waits for such an act says so.** The words stand after one second with no answer, in the dialogs of a rename, an archive, a delete and a removal of a repository (S11). The new subject stands in `apps/desktop/src/renderer/dialog-wait.ts`.
6. **The chain command asks for a changed route before it hands or runs a further step (#2200).** `owed`, `gate` and `body` ask the daemon first. Where a change waits, the daemon commits it then and there, while the session waits on its own call, and the command goes on at the new route and says what changed (H2, H3, S12 to S14). Where the change cannot be committed, the command starts nothing and says why and what to do (S15, S16). The command's side of the ask stands in `apps/desktop/src/daemon/chain-command-route.ts`.
7. **The step that ends the chain says where the work goes.** `cleared` and `reviewed` print the destination the head's routing gives, and the skill's table follows it, so a session that remembers an older answer opens no pull request against it (H3, H4, S17).
8. **A route declared from a pane is the one the daemon stores now**, and the one the pane was opened with only where no daemon answers. H5, S18.
9. **Owlery opens a pull request only after a look (the same harm as #2200, in the daemon's own acts).** Right before the push and right before the opening, the chain's stage and a press of "Open pull request" ask whether the work item can still run, and the stage asks too whether a change of the route waits. S19, S20.
10. **A person's removal, delete or archive and Owlery's merge or opening of a work item's pull request never run at once (#2218).** From the press of a removal of its repository, of a delete or of an archive on, also while that act waits for sessions to end, Owlery starts no merge of the work item, begins no push of its head for a new pull request and opens none (S23). An archive the person took back before a push under way ended holds the opening back no longer. A merge, and the opening of a pull request, cannot be taken back, so an act pressed while Owlery's call of one runs is refused before it ends or deletes anything, with a sentence that says why (S24). A push under way does not refuse the act: the act is carried out, no pull request opens, and its answer names the branch that can stand on the remote (S25). Item 2's `release-removal.ts` holds the look at the repository; which writes of a work item are under way and which of its work items a person is taking away stand in `apps/desktop/src/daemon/work-item-writes.ts`.

Out: every pairing the list in `frame/grounding.md` marks as left, each with its cost there. None of them loses work or makes a write that cannot be taken back.

### Cases left out

| The issue's words | Case left out | What the base gives in it, and what shows it | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|---|
| #2200: "It can run a review the person took out" | The change comes while the review it takes out already runs in the pane | The review runs to its end, and later ones run too. `apps/desktop/src/daemon/word-tries.ts`: "a pane's stage or the worktree's broad gate holds a change of the route alone" | The running review ends and its cost is spent. No further one starts | The review is a subagent of the person's own session, and Owlery has no way to end one without ending the session. A commit under it would move the head its record names | A hook that refuses the subagent's next tool call, with a state per pane of which subagent it is. Q2 asks the owner | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; a review that already runs ends as it does today, its cost is spent, and Q2 asks the owner whether it is to be ended |
| #2200: "open a pull request the person no longer wants" | The change comes after `body` printed its file and before the session's own `gh pr create` ends | The pull request opens. `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*: "run `body` and hand the file its `body` names to `gh pr create --body-file`" | The same, in the seconds between two calls of the session | The push and `gh pr create` are the session's own commands, which Owlery neither runs nor sees before they run | A subcommand that pushes and opens the pull request itself under the look of item 9, and the skill's row that calls it | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; the seconds between two calls of one session stay as they are, and the person closes the pull request |
| #2194: "neither the merge nor the tag can be taken back" | GitHub took the merge from Owlery before the removal, as into a merge queue, and has not merged yet | GitHub merges, and Owlery then tags. `apps/desktop/src/daemon/release-merge.ts`: "One that GitHub took a merge of at the same head and checks" is left to GitHub | GitHub may still merge. Owlery makes no tag, and the removal's answer names the pull request to look at | The merge is GitHub's by then | A call that takes the pull request out of GitHub's queue or its auto-merge, which exists for some repositories alone | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; the merge is GitHub's by then, and the removal's answer names the pull request to look at |
| #2198: "runs `git branch -m` outside the turn that Owlery's other acts on a worktree take" | A commit that a session, or the person in a terminal, makes in the moment of the rename | In plain git the commit lands with no parent on a new branch of the old name, and the renamed branch lacks it: `frame/grounding.md` F2 | The same. The rename's answer names a branch of the old name that stands again, as today | A session's git and a terminal's take no turn of Owlery's | A hook of Owlery's in the repository that refuses the commit, which Owlery installs in none | deferred 2026-12-31, nothing owed: worked at the base and stops: nothing; the issue is about Owlery's own commits, and the rename's answer names a branch of the old name that stands again |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A removal before the merge | A release's merge waits for its turn or for GitHub. The person removes the repository. The removal is carried out, and nothing is merged and no tag is made or pushed | A case in `apps/desktop/test/daemon-release-removal.test.ts` that holds the last read before the merge and removes the repository meanwhile, with the settle setting on and with it off, and one whose removal still waits for its turn |
| S2 A removal between the merge and the tag | The release merged and its tag does not stand yet, as while a signature waits for its next try. The person removes the repository. No tag is made and none is pushed, by this daemon or by the next one | Cases in `apps/desktop/test/daemon-release-removal.test.ts`: one that removes the repository after the merge, before the tag is made, and starts the next daemon, and one that removes it once the limit of a signature has ended the tag |
| S3 A removal during the merge or the tag | The call that merges, or the making and push of the tag, is under way. The person presses "Remove". The removal is refused at once, before a session ends or a work item is deleted, and the sentence names the release, what Owlery does with it and that the person can press again once it has ended. The merge or the tag ends as today | Cases in `apps/desktop/test/daemon-release-removal.test.ts`: ones that hold `gh pr merge`, one that holds the push of the tag and one that holds the signature, and press the removal in each; then press again and read it carried out |
| S4 A removal that fails | A removal is refused on its own ground, such as a session that did not end or a work item the person was not told of. The release's close goes on | A case in `apps/desktop/test/daemon-release-removal.test.ts` whose removal names no work item of the repository |
| S5 A removal while a release opens | The opening of a release is between two steps, or its hand-over waits behind the removal. No further step runs, and the repository does not come back to the lists | A case that removes the repository between the push of the release's branch and its milestone, and one before the hand-over. At the base the hand-over adds the repository again: `frame/grounding.md` F6 |
| S6 A removal while a release settles | The settle is under way. After the removal no settle branch is pushed, no pull request of the settle or of the release opens and no milestone is renamed. A settler's session that judges the settle is stopped | Cases in `apps/desktop/test/daemon-release-removal.test.ts`, and one for the rename of the milestone in `apps/desktop/test/daemon-release-number.test.ts` |
| S7 A rename beside a commit | Owlery commits a record of a work item. The person renames the work item with its branch. The rename runs once the commit has ended, and a commit asked for during the rename runs once that has ended. The index then holds no record as deleted, and the branch of the new name holds each commit | A case in `apps/desktop/test/daemon-branch-rename.test.ts` that holds each of the two in turn, and reads `git status` after both |
| S8 A rename is judged at its turn | While the rename waits, the work item is archived, or its records change so that they cannot take the new name. The rename is refused with the sentence it has today for that state, and nothing changed | A case that archives the work item while the turn is held |
| S9 A delete or an archive beside Owlery's work | A commit of Owlery's, the person's own commit or push from the Changes tab, or a press that opens the pull request is under way in the worktree. The delete, or the archive that removes the folder, waits for it. What it left is then read again, and where the loss is another than the person read, nothing is removed and the dialog says so | Cases in `apps/desktop/test/daemon-work-items-archive.test.ts` and `apps/desktop/test/daemon-archive.test.ts` that hold a commit in the turn |
| S10 The daemon closes | The daemon's close begins while a rename, a delete or an archive waits for the turn. The act changes nothing. One under way ends as today: at the base, `apps/desktop/src/daemon/change-queue.ts`: "A step whose turn comes after the daemon's close starts nothing" | A case that closes the daemon while the turn is held |
| S11 A wait that the dialog names | The daemon has not answered a rename, an archive, a delete or a removal after one second. The dialog says that Owlery first ends what it is doing there, that the act then follows, and that closing the dialog does not take it back. An answer within the second shows no such words. The words go when the answer comes. Where the person closed the dialog, a refusal, and what an answer has to say, stand in the status line | A case of the window that holds the answer, and one that answers at once; a built-app case that holds a commit in the worktree and renames |
| S12 The next step follows the changed route | A pane's session runs the chain, and the person changes the route in the view while it works. The session's next `owed` commits the change alone, with the subject and trailer it has today, and prints the step the new route owes, with what the person chose and why | A case of `apps/desktop/test/chain-command-stages.test.ts` with a daemon's socket, and one in `apps/desktop/test/daemon-route-commit-panes.test.ts` |
| S13 A review taken out | As S12, with a route that runs no review. No further review is handed, and the records of the reviews that ran stay | The same files |
| S14 A gate or a body after a change | The change waits when the session runs `gate` or `body`. The change is committed first, and the call then goes on only where the records still owe that step, and otherwise is refused as today with the step they owe | Cases for each of the two |
| S15 A change that something else holds | Another session of the work item, an agent that any session of it started, its daemon's chain or its broad gate works, or a stage left records for Owlery to finish. The call exits with 1, hands and runs nothing and commits nothing. Its sentence says what the person changed the route to, what holds the commit, that no further step may start, that what is recorded stands and an answer not recorded yet is kept, and what to do: run `owed` again once that has ended, or end the turn. After an ended turn Owlery commits the change by itself, as today, and the person's next word to that session has it go on with `owed` | A case for each holder |
| S16 A change git refuses | Git, or an edit of `routing.md` that Owlery did not make, refuses the commit. As S15, with that reason. The change waits and is tried again, as today: at the base, `apps/desktop/src/daemon/daemon-route.ts`: "the change alone is taken back out of the worktree's `routing.md`" | A case with a refused signature and one with an edited `routing.md` |
| S17 The end of the chain | At `cleared` with a route that ends at the branch, the session opens no pull request and tells the person that the work stays on the branch, whichever answer it was started with, also where Owlery committed the change between two turns of the session | A case that reads the printed step, and the case that reads the skill's table |
| S18 A route changed before the first record | The person changed the route after the pane opened and before `start`. `start`, `choose-route` and the answer to a held question read the changed one. Where no daemon answers, or the daemon stores none, they read the one the pane was opened with, as today | Cases in `apps/desktop/test/chain-command-setup.test.ts` |
| S19 The chain's own pull request | The daemon's chain is at the step that opens the pull request, and the person changes the route to end at the branch. Nothing more is pushed and no pull request opens. The change is committed and the chain goes on at the new route, with no failed stage. A branch pushed before the look stays on the remote | Cases in `apps/desktop/test/chain-pull-request.test.ts` that hold a call before the push, and one between the push and the opening |
| S20 A work item that leaves while its pull request opens | The work item is archived, or its repository removed, while the stage or a press of "Open pull request" is at work. Nothing more is pushed and no pull request opens after that. The press is refused with the reason | Cases for the stage and in `apps/desktop/test/daemon-open-pull-request.test.ts` |
| S23 A removal before a work item's merge | The person delegated a work item's merge, or pressed "Merge", and Owlery still reads what the merge stands on. The person removes the repository, deletes the work item or archives it. No merge of it starts from the press on, also while the act waits for a session to end or for its turn. The press of "Merge" is refused with the reason | A case of the daemon that holds the last read before the merge, and the session's end, and reads the calls of `gh`. Each case of S23 to S26 is red without the look or the note it is of |
| S24 An act during the merge or the opening | The call that merges a work item's pull request, or the one that opens it, is under way. The removal of the repository, the delete or the archive is refused at once, before a session ends, and the sentence says what Owlery does right now, that nothing was removed, deleted or archived, and to press again. The same press after the call has ended is carried out | Cases of the daemon that hold `gh pr merge` and `gh pr create`, from the watch, the stage and both presses |
| S25 An act during the push | The push of a work item's head for its pull request is under way, from the stage or a press. The act does not wait for the stage's push. No pull request opens, and the act's answer names the branch and the remote it can stand on | Cases of the daemon that hold the push at the remote, with a removal, a delete and an archive |
| S26 An act that is refused | The act that held a write is refused on its own ground, as a delete whose loss changed. The chain goes on and opens the pull request, and the merge comes at the next read. No stage is stored as failed | A case of the daemon whose delete names a loss that no longer holds while the stage waits at its look |
| S21 Builds that do not match | A chain command that asks a daemon of an earlier build goes on at the route the head holds, as today. A daemon of this build answers an earlier chain command as before | Cases of `apps/desktop/test/chain-command-setup.test.ts` and of the turn socket |
| S22 The ask is cut | The session's call is ended while the daemon commits: the commit stands or is taken back as today, and the next `owed` reads what stands. The daemon ends while it commits: the call exits with 1 and says that Owlery ended and that `owed` is run again once it runs | A case that ends each side |

## User flow

The work changes flows a person follows, so it owes `user-flow.md`: renaming, deleting or archiving a work item while Owlery works in it, removing a repository whose release closes, and changing the route of work that a session in a pane runs, up to how that session goes on.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The answer to `removeRepository`. Its `done.said` holds one sentence for each release of the repository that is not closed, after what it says today. A release whose merge commit stands with no tag: that it is merged, its merge commit, and that Owlery tags it no more, so the person pushes the tag `v<version>` to publish it. A release whose pull request was last read closed: that it was closed without a merge, and that the person reopens it and merges it there. A release whose merge GitHub was asked for with no answer read yet, by this daemon or, as the release's stored sentence says, by one before it: that Owlery does not know whether it merged, and the pull request to look at. A release with an open pull request: its number and that Owlery merges and tags it no more. Any other: its branch, and that Owlery opens, settles and closes it no more. Where the refusal of S3 holds, the answer is an `error` | The person, in the status line and, for the refusal, in the dialog; phase 2, whose words stand in the same dialog |
| H2 | Two lines of the turn socket, each one line of JSON and each answered with one line. The answer to `route` gains `"waits":true` where a change of the route waits for its commit, and is as before otherwise. The new line `{"is":"commit-route","folder":<worktree>,"pane":<the pane's id, or null>}` is sent only after such an answer. The daemon commits the change in the worktree's turn and answers `{"is":"route-committed","route":…,"destination":…,"grounds":…,"commit":<full id, or null where the route writes no record>}`, or `{"is":"route-held","route":…,"destination":…,"why":<what holds it, as a sentence>}`, or `{"is":"route-stands"}` where nothing waits any more, or `refused` as today. `route` and `destination` take the values of `RouteChoice`. The session of the pane named, and the stage that pane told, do not hold the commit; an agent that session started does. The command waits for the second answer while the connection stands. A connection that closes with no answer to it is the case of S22 | The chain command, of this build and of earlier ones |
| H3 | What `owed`, `gate` and `body` print. Each gains `routeChanged`, with `route`, `destination`, `grounds` and `commit`, where this call committed a change. The steps `cleared` and `reviewed` of `owed` gain `destination`, `stop`, `pull-request` or `merge`, as the routing at the head gives it, or null where it gives none | The pane's session, through H4 |
| H4 | The text of the bundle's skill `inspection`, *The loop*: what `routeChanged` means and that the session tells the person which route it goes on at; that the answer of a stage which has ended is recorded before `owed` is asked again; and the rows `cleared` and `reviewed`, which open a pull request only at the destinations `pull-request` and `merge`, and at `stop` tell the person that the work stays on the branch. At a null destination they read as today | The pane's session |
| H5 | The order of a pane's route before a routing stands: the route the daemon stores for the work item, then the one `OWLERY_ROUTE` names, then none | `start`, `choose-route` and the hook's `ask` |

## Rule changes

| Rule | Document |
|---|---|
| Changed: a rename of a work item's branch takes the worktree's turn, and so do a delete and an archive that removes the folder once the sessions have ended, so nothing else that takes that turn runs in the worktree beside them. The stage that opens the chain's own pull request takes no such turn, so a delete or an archive waits for none of its pushes. A delete, an archive that removes the folder or a removal of the repository that waited does not undo an archive that keeps the folder, or the restore of such a one, which was carried out after its press. While they wait they hold the order of the repository's changes, as a chain's start does | `docs/architecture.md` and `docs/architecture.ko.md`, *Overall layout* |
| Added: Owlery opens, settles, merges and tags no release of a repository it no longer keeps or whose removal has begun, and a removal is refused while a release's merge or tag is under way | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| Changed: a waiting change of the route is also committed at the ask of the pane's session that runs the chain, between two of its steps, and holds each further step until it is | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| Changed: in a pane, `owed`, `gate` and `body` ask for a changed route first, `cleared` and `reviewed` name the destination, and `start`, `choose-route` and `ask` read the route the daemon stores before the one the pane was opened with | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, and *What each session loads* for the variable |
| Added: the chain's stage and a person's press push a head and open its pull request only where a look right before each finds the work item still open to work, and the stage only where no change of the route waits | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |
| Changed: a dialog whose act waits for other work of Owlery's says so after one second, in the place of its refusal, in `--ink-muted` | `docs/design.md` and `docs/design.ko.md`, *Components and their states*, the row "A dialog" |
| Added: from the press of a removal of its repository, of its delete or of its archive on, Owlery starts no merge of a work item and opens no pull request of it, and such an act is refused while a merge or an opening is under way | `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges* |

## Statements of a rewritten fact

### R1 What takes a worktree's turn

*Scope* item 4.

```
git grep -n -E "What takes it is every act|a rename writes the new name in no order|branch renames, deletes and the other changes|A rename that takes a branch waits|A delete gives up a branch|One that removes the folder gives one up" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon.ts`, "The last act that was asked for in each worktree" | `rewritten` |
| `apps/desktop/src/daemon/daemon-word.ts`, "a rename writes the new name in no order of the" | `rewritten` |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "A rename that takes a branch waits behind the creations" | `rewritten` |
| `apps/desktop/src/daemon/daemon-work-items.ts`, "A delete gives up a branch, so it waits" | `rewritten` |
| `apps/desktop/src/daemon/daemon-archive.ts`, "An archive that keeps the folder takes and gives up no folder" | `rewritten` |
| `docs/architecture.md` *Overall layout*, "A chain's start takes the worktree's turn before it reads" | `rewritten`, with its Korean edition |

### R2 What a release's close looks at before it writes

*Scope* items 1 and 2.

```
git grep -n -E "lookOver|Right before the call it looks|Tags the release's merge commit" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-release-close.ts`, "Whether what the store held at the read's start still stands" | `rewritten` |
| `apps/desktop/src/daemon/daemon-release-close.ts`, "Gives a look at whether what the store holds for a release's close" | `rewritten` |
| `apps/desktop/src/daemon/daemon-release-close.ts`, "null where the merge waits, what the store held at the read's start" | `rewritten` |
| `apps/desktop/src/daemon/release-close-github.ts`, "Tags the release's merge commit" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Once every work item of a release that is not archived has merged" | `rewritten`, with its Korean edition |

### R3 What a removal of a repository does and answers

H1.

```
git grep -n -E "Removes a repository at a client's|Takes a repository and its work items, the archived among them, off|.said. is set where a" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-repositories.ts`, "Removes a repository at a client's `removeRepository`" | `rewritten` |
| `apps/desktop/src/shared/protocol.ts`, "Takes a repository and its work items, the archived among them" | `rewritten` |
| `apps/desktop/src/shared/protocol.ts`, "Answers a request that was carried out and has no other answer" | `rewritten` |

### R4 When a waiting change of the route is committed, and what a pane's session reads of it

H2, H3 and H4.

```
git grep -n -E "never while a stage runs|Changes a work item's route from its view|commits before the next step owed|command's .choose-route. and .start. open|\| .cleared. \| The branch is cleared|In a pane the session runs each stage" -- apps/desktop/src apps/desktop/role-bundle apps/desktop/test docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A route the person changes in the work item's view is committed before" | `rewritten`, with its Korean edition |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "In a pane the session runs each stage" | `rewritten`, with its Korean edition |
| `docs/aicd.md` *A work item's route*, "A work item's route says which stages of its workflow's skeleton run for it" | `stands`: the change is still committed between two steps, whoever asks for the commit |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "The "New work item" form takes the work item's route" | `stands`: it says that Owlery commits the change before the next step owed, which a pane's chain now keeps too |
| `apps/desktop/src/shared/protocol.ts`, "Changes a work item's route from its view" | `rewritten` where it says what the commit waits for |
| `apps/desktop/src/daemon/turn-socket.ts`, "command's `choose-route` and `start` open a connection of their own" | `rewritten` |
| `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*, "The branch is cleared at the commit `commit` names" | `rewritten` |
| `apps/desktop/test/role-bundle-texts.test.ts`, "The branch is cleared at the commit `commit` names" | `rewritten` |

### R5 Which route a pane's `start` reads

H5.

```
git grep -n -E "from .OWLERY_ROUTE.|in .OWLERY_ROUTE.|reads the route .OWLERY_ROUTE.|the route .OWLERY_ROUTE.$|and .OWLERY_ROUTE., the person" -- apps/desktop/src docs ':!docs/*.ko.md'
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/chain-command-setup.ts`, "worktree, which `choose-route` and `start` read alike" | `rewritten` |
| `apps/desktop/src/daemon/chain-command-setup.ts`, "a `routing.md` that names the branch, then from `OWLERY_ROUTE`" | `rewritten` |
| `apps/desktop/src/daemon/chain-command-setup.ts`, "the work item (`routeStanding`), in `OWLERY_ROUTE`" | `rewritten` |
| `apps/desktop/src/daemon/chain/routing.ts`, "The route a pane's environment names in `OWLERY_ROUTE`" | `stands`: the form of the variable does not change |
| `docs/architecture.md` *What each session loads*, "A Claude Code pane carries the Owl Chain where the folder it opens in" | `rewritten`, with its Korean edition |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "In a pane the session runs each stage" | `rewritten`, with its Korean edition |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Under `Automation` `yes` a pane's session does not stop its run" | `rewritten`, with its Korean edition |

### R6 What a dialog says until the daemon answers

*Scope* item 5.

```
git grep -n -E "button stays off until the daemon answers|^\| A dialog \|" -- apps/desktop/src/renderer docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/renderer/dialog.ts`, "Sends a dialog's request. One request per answer" | `rewritten` |
| `apps/desktop/src/renderer/work-item-dialogs.ts`, "One rename per answer" | `rewritten` |
| `apps/desktop/src/renderer/form.ts`, "One creation per answer" | `stands`: the form is no dialog of item 5 |
| `apps/desktop/src/renderer/tabs.ts`, "Sends the change the dialog chose" | `stands`: a pane's name and colour wait for no work of Owlery's |
| `docs/design.md` *Components and their states*, "A dialog" | `rewritten`, with its Korean edition |

### R7 What is asked before a pull request is opened

*Scope* item 9.

```
git grep -n -E "Nothing starts in a daemon that closed or in a work item|opens its pull request outside the chain|once .beforeCreate. has let it" -- apps/desktop/src docs
```

| Statement | The build |
|---|---|
| `apps/desktop/src/daemon/daemon-pull-request-stage.ts`, "Nothing starts in a daemon that closed or in a work item" | `stands`: the ask at the stage's start stays, and the look comes after it |
| `apps/desktop/src/daemon/daemon-gate.ts`, "Nothing starts in a daemon that closed or in a work item" | `stands`: it is the broad gate's |
| `apps/desktop/src/daemon/pull-request-send.ts`, "`hotfixBody`, once `beforeCreate` has let it" | `rewritten` |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "A person's press in a work item's view opens its pull request" | `rewritten`, with its Korean edition |

## Removes

- nothing
  why: the work adds a hold at places that had none. The reset that produced #2198's staged deletion stays, since a commit that fails on a branch that stands still needs it.

## What the daemon could do beyond the issue

- **The dialog could name the very act it waits for**, such as "your commit from the Changes tab, for 40 s". Taken in its cheap part: the words of S11, which the window writes by itself. The rest needs a message that says who holds a turn.
- **The session in the pane could hear of the change at once.** The bundle's hook could tell it at its next tool call that the route changed, instead of at its next `owed`. It would save the minutes of a stage's work under a route the person has left.
- **The removal's dialog could name the releases that still close before the press**, as it names the work items and the sessions. The answer of H1 says it after.
- **A person could take back a release's merge.** Today an answer that gave Owlery the merge has no press that takes it back.
- **The daemon could offer to push the tag of H1 by one press** while the clone still stands.

Framed 2026-12-31 by framer, before the build.
