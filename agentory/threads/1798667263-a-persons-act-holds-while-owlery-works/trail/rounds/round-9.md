# Review round 9: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: fe7fd03ed99dfbb856fba58131bb02a0f0ccabf3, fixes 2e40eef5dec593edfeed6b8ca15b485a2dcee763..fe7fd03ed99dfbb856fba58131bb02a0f0ccabf3
```

The round reads what came after round 8, in the part of issue #2198: the merge 785f72041 of the base at a0b87d113, the repair 6642f6df0 and the declaration of the branch in `routing.md`. It holds phase 2 against the merged tree, and reads each sentence of phase 2 in `changelog.md` against the code.

## Findings

### 1. The changelog says that a commit asked for while a delete or an archive waits is made after it, and it is made before it and has the act refused

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md:7`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r9.test.ts` in `apps/desktop` of the clone; executed `git grep -n -F 'a commit you ask for meanwhile' -- agentory docs apps`
```

Why it matters: the changelog says "Now a rename of the branch, a delete, and an archive that removes the folder wait until that has ended, and a commit you ask for meanwhile waits for them." That holds for a rename alone. A delete and such an archive first wait for what is under way in a turn that does nothing, and give that turn back (`daemon-work-items.ts#deleteAsked`, `daemon-archive.ts#asked`). A commit the person asked for meanwhile stands next in the turn, so it is made then, before the act.

The probe held a push, sent each of the three acts behind it, and then asked for a commit:

- At the delete and at the archive the commit was answered first, as made. The act was then refused, with "What the delete would remove has changed. Read it again." and "What the archive keeps has changed since you read it. Read it again." The folder stood, and the work item's pane had been ended.
- At the rename the order was the one the changelog gives: the rename was made, and then the commit, on the branch of the new name.

A person who reads the release note presses "Delete", asks for a commit in the belief that it cannot come between, and finds the work item there and its sessions ended. Two sentences further on the changelog says that "the sessions of the work item run on" where a commit refuses the act. That stays true of the commit the act waited for, and the reader has no word of this other one.

Round 7 ran the same order for a delete (its probe K2), and the row of `gaps.md` *Not done* on the waits says it since. No round held the changelog's sentence against it. The sentence came with the build, in 4056cdd3c, before the act had a first wait.

The search printed the changelog's line and `trail/rounds/round-6.md:33`, which quotes it. It is a sample, since another wording escapes it. `docs/architecture.md:92` and its Korean edition, `gaps.md` and `user-flow.md` were read for the fact and do not claim the order.

```md
<!-- changelog.md, in place of "and a commit you ask for meanwhile waits for them." with the "," before it -->
. A commit you ask for while a rename waits is made after it, on the branch of the new name. One you ask for while a delete or such an archive waits is made before it. The delete or the archive then removes nothing, and the sessions of the work item can have ended by then.
```

```aicd
verdict: fixed e3123f10f
answer: The changelog takes the round's sentences. The nit is taken: the row of *Not done* names the end by force too.
location: `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/changelog.md`, `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md`
```

## Confirmations

What matched: the resolution holds phase 2's change and undoes nothing of the base. The round compared the lines that phase 2 adds and removes before the merge, `git diff 2d7143e18 6eff3de41`, with those after it, `git diff a0b87d113 fe7fd03ed`, over `apps`, `docs`, `scripts`, `.github` and `agentory/config.json`. Each holds 1,830 lines. They differ in the numbers of the rounds in the cases, in the counts of the shots, in the repair of 6642f6df0, and in long lines that now also hold what the base added to them. `release-merge.ts` and `release-removal.ts` are the base's to the byte. `daemon-parts.ts` and `daemon-wiring-work-items.ts` differ from the base in added lines alone, with the base's `ignored` and its two `dropKept` standing. `removal.ts` holds the words of a daemon that does not answer beside the four waits. In `agentory/config.json`, both editions of `docs/design` and the list of the views, a diff by words shows one addition at each place phase 2 touches and no removal.

What matched: no act of Owlery's that the base brought in writes into a work item's worktree or moves a branch outside the turn a rename waits for. The round searched the lines added to `apps/desktop/src/daemon` and `apps/desktop/src/main` since 2d7143e18 for a start of a program, a command of git that writes, a write of a file and a taking of the daemon's orders, and read what it found. The search is a sample, since a call spread over lines can escape it. #2246 adds reads of git alone. #2244's last rounds changed comments in the daemon. #2173 signals the daemon's process and starts `ps`. The read of a chain's records by commit keeps its answers in memory, and the read of ignored files writes into the run folder. The path's read asks for the branch by its name, so one that falls within the rename's own moment can be refused. The window asks for it again once the lists carry the new name, since the name is part of its key (`view/path.ts#pathKey`).

What matched: a quit or a restart while a rename waits. A stop the daemon hears closes it, the waiting act changes nothing, as both editions of the rule have it, and the log says so, as `gaps.md` has it. #2173 leaves that path as it was. An end by force ends the process with the act unmade, and the work item stands as it was, which is what the dialog of #2173 says of the other work items. The log then holds no line of the act, which the row of `gaps.md` does not say: a nit below. A plain "Quit" ends no act, since one that the daemon has not answered keeps it up. All of this was read and not run: the cases of S10 hold the close.

What matched: the repair of 6642f6df0. `dialog:has(.ends > :not(:empty))` defines `--ends` in the page's style sheet, and `dialog.ts#roomOfEnds` sets it on the element, which wins over a rule that is not marked important. Read in the built app in each dialog of the page: the four with a place in the foot are those of the rename, the archive, the delete and the removal. In each, the value is the rule's 4.2em as the words come and 55 px, the place's height, after the next frames. With a refusal of many lines it is 100 px, again the place's height, and the room at the foot follows it: 118.6, 119 and 164 px. With no words the room is the page's 56 px, as in every other dialog, where `--ends` is not defined. With the rule marked important, the case of the delete's dialog taller than the window turned red at `reached`, so a case holds that the height the script sets wins.

What matched: the numbers of the rounds. Each of the four records was compared by words with the record it was, and each reference in it moved by two where it named a round of this branch and stayed where it named rounds 1 and 2. The row of phase 4 in `frame/plan.md` names round 6, which holds the two probes it speaks of. The titles and the head in the eight test files name rounds 5, 6 and 7, each the one whose finding or fix the case holds. `round-5.md` says why the commits' messages name other numbers.

What matched: the counts of `screenshot-command.test.ts`. The merged list holds 119 views, each once, `rename-waits` among them. Three themes in two appearances give 714 shots. The three views of a release's proposal stand last, as 18 shots, so the last shot before them is at index 695, and it is `daemon-silent`, the last view before them in the list.

What matched: the rest of `changelog.md` on phase 2. The refusals, the chain that goes on, the push of the chain's own pull request stage, what an archive or a restore meanwhile does, the archived work item whose branch keeps its name, the words after one second, "Cancel" and the status line are each what the code does.

What matched: `user-flow.md` owes no change for this part. `frame/design.md` *User flow* names the rename, the delete and the archive while Owlery works, and the second chart draws them. What the merge brought in changes no step of it: the dialog before the daemon's end is #2173's flow. The change of a route is phase 3's.

What matched: whether the change does what #2198 asks, in the merged tree. The rename takes the worktree's turn. In the probe one commit asked for behind it was made after it, on the branch of the new name.

Carried, not established again: the order of the locks, the waits, the look of the dialogs and the removal, from rounds 5 to 8.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed four lines, the ones the earlier rounds judged, at their present places:

- `paired`, `daemon-line-comments.test.ts:218` with `daemon-word.test.ts:191`: both stand. A batch and a reversal read the branch in two functions.
- `paired`, `daemon-archive.test.ts:170` with `daemon-work-items-archive.test.ts:385`: both stand. An archive and a delete at the daemon's close have two sentences and two places that log.
- `paired`, `daemon-archive-panes.test.ts:115` with `daemon-work-items-archive-panes.test.ts:380`: both stand. Each holds the second wait of its own act.
- `unreached`, `VIEWS` of `apps/desktop/test/screenshots.ts:13`: it stands. The file reads it itself, and the change added one name to it.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the turn of a worktree and the words written in it, and `onWorkItem` is one more way into that turn.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` holds what is done to a work item, the rename and the delete among them.

One subject: `apps/desktop/src/renderer/index.html` holds the page's markup and styles.

One subject: `apps/desktop/test/screenshots-views.ts` holds the run's views, and the new one went to a file of its own.

Cases that drive another program: none in `apps/desktop/test/chain-act-refused.test.ts`, `apps/desktop/test/daemon-archive-panes.test.ts`, `apps/desktop/test/daemon-archive.test.ts`, `apps/desktop/test/daemon-repositories-panes.test.ts`, `apps/desktop/test/daemon-work-items-archive-panes.test.ts`, `apps/desktop/test/daemon-work-items-archive.test.ts`, `apps/desktop/test/dialog-wait-app.test.ts` and `apps/desktop/test/dialog-wait.test.ts`, where this range changes the number of a round in a title or a head and no step of a case, nor in `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts` and `apps/desktop/test/screenshots.ts`, where it joins the lists of both sides.

## Nits

| What differs | Location |
|---|---|
| The first row of phase 2 says that the log names an act that waited for its worktree when the daemon ended. Where the person ends a daemon that does not answer by force, the process is killed and the log says nothing | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`, as `gaps.md` says | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |
| Whether the two committed shots of the waiting rename still show what the merged page draws: no screenshot run was taken | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/screenshots/` | the orchestrator's screenshot run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r9.test.ts` in `apps/desktop`, a scratch file of the clone: a delete, an archive that removes the folder and a rename, each behind a push a hook holds and then refuses, with a pane open and a commit asked for behind the act | Delete and archive: the commit was made first, the act was refused, the folder stood and the pane was ended. Rename: made first, then the commit on the new branch, with the pane running |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_r9app.test.ts`: `--ends` and the room at the foot as computed in each dialog of the page, at rest, as the words come, with them, with a long refusal and after it | As the confirmation on the repair says |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-wait-app.test.ts -t "round 5 finding 2" --bail 1`, with `--ends: 4.2em` marked important in `index.html` | Red at "keeps the words that the act waits", the dialog of the delete: `reached` was false |
| The lines phase 2 adds and removes before and after the merge, compared with `diff` | As the confirmation on the resolution says |
| The list `VIEWS` of `apps/desktop/test/screenshots.ts`, read and counted | 119 names, each once |
