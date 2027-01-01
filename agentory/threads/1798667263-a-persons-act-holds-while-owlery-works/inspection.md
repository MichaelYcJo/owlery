# Inspection: 1798667263-a-persons-act-holds-while-owlery-works

The tables are the inspection of phase 4 alone, issue #2218. The breaks were run at 09aadd1895eaceea1371d29d59322b11f1355deb, and the probes at 05ee54f41f42f6e2f190d8f8c396226e766bb206, the commit of the gate's last run. Between the two no file under `apps` changed, and the audited commit follows with `trail/gate.md` and `gaps.md` alone. The first two blocks are phase 1's, issue #2194, the next three phase 2's, issue #2198, the next two phase 3's, issue #2200, and those after them phase 4's. `<clone>` is a clone of the inspector's own at the row's commit. `<run>` is `node scripts/test-in-electron.mjs` in `<clone>/apps/desktop`, and `<mutate>` is `agentic mutate` in `<clone>`, with the cases named as its `--tests` and `--bail 1`. `<base>` is 839d43a95de129e5abc407540b9368bf7bfe1b7b.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of a merge beside an act, and of a chain beside an act that is refused, fail with the sources of the base | `trail/phases/phase-4.md` | `<run>` of `daemon-merge-taken-away.test.ts` and `chain-act-refused.test.ts`, with `apps/desktop/src` as `<base>` holds it | Holds: 11 failed. The merge was asked for beside the act, each act pressed during a merge was answered as done, and a press of Merge merged |
| A merge looks once more in the step that starts it | `trail/phases/phase-4.md` | `<mutate>` of `merge-ask.ts`: what the last look gives dropped, and the last look out, over `daemon-merge-taken-away.test.ts` and `daemon-merge-taken-away-pane.test.ts` | Holds: two red |
| The watch ends its note of a merge once the merge is stored, and an adoption ends its own | `trail/phases/phase-4.md` | `<mutate>` of `daemon-pull-request.ts`, each of the two ends out, over `daemon-merge-taken-away.test.ts` and over `chain-pull-request-merge.test.ts` with `-t no.client.connected` | Holds: two red |
| The stage sends nothing at a route whose change waits, and waits for an act's answer before the chain's next turn | `trail/phases/phase-4.md` | `<mutate>` of `daemon-pull-request-stage.ts`: the look at the route, and the wait, over `daemon-open-taken-away.test.ts` with `-t S19` and with `-t S26` | Holds: two red |
| A push and an opening each ask their look | `trail/phases/phase-4.md` | `<mutate>` of `pull-request-send.ts`, each of the two looks out, over `pull-request-send-head.test.ts` with `-t S20` | Holds: two red |
| A delete goes on over Owlery's own push only where the loss without it is what the person read | `trail/phases/phase-4.md` and `trail/rounds/round-22.md` | `<mutate>` of `worktree-loss.ts`: the set-aside loss taken always, and never, over `daemon-open-taken-away.test.ts` with `-t S25` | Holds: two red |
| A removal's answer names the branch that was pushed | `trail/phases/phase-4.md` | `<mutate>` of `daemon-repositories.ts`: no branch named, over `daemon-open-taken-away.test.ts` with `-t S25` | Holds: red |
| The notes of the writes refuse an act during a merge or an opening, let one go on during a push, and hold a write while an act stands | `trail/phases/phase-4.md` | `<mutate>` of `work-item-writes.ts`, four breaks, over `work-item-writes.test.ts` in the project `logic` | Holds: four red |
| An act is not refused over a merge that GitHub holds or whose end Owlery could not read, and GitHub can still merge | `changelog.md:13`; `docs/architecture.md:717` and `docs/architecture.ko.md:717`; the last row of `gaps.md` *Not done* | `<run>` of a probe kept outside the repository: the watch's merge ended with the pull request open, as in a merge queue, and with the read after it failed, and then the removal, the delete, the archive and the archive with its folder each pressed | Holds: each of the eight acts was answered as done, with nothing said of the pull request, which the sentences now say |
| An act is not refused over an opening whose call ended with no answer | `changelog.md:16`; `docs/architecture.md:717` and `docs/architecture.ko.md:717`; `trail/rounds/round-26.md` *Probes* | `<run>` of a probe kept outside the repository: the stage's `gh pr create` held past a limit of 4 seconds, and then the same four acts each pressed | Holds: each was answered as done, the archive that removes the folder among them, which round 26 did not run |
| A restore lets Owlery merge again | `changelog.md:13` | `<run>` of a probe kept outside the repository: an archive and its restore at the last read before the watch's merge | Holds: the watch merged |
| Each other sentence phase 4 wrote or rewrote says what the code does | `docs/architecture.md` and `docs/architecture.ko.md`, lines 690, 693, 714 and 717; `changelog.md:1`, `:13` to `:16`; the comments and the messages of `apps/desktop/src`; the comments and the titles of the changed test files | Each read against the code it names, and the ones the repair wrote read again | Holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| After a person pressed the removal of a repository, Owlery starts no merge of a work item of it, also while the removal waits for sessions to end | `daemon-repositories.ts`, which notes the removal at the press; `work-item-writes.ts#WorkItemWrites.begins`; `merge-ask.ts#askMerge`, which asks it in the step that starts `gh pr merge` | Holds, for the watch's merge and for a press of Merge |
| A removal pressed while such a merge is under way is refused with a sentence that says why, or its answer says what became of the pull request | `work-item-writes.ts#WorkItemWrites.asked`, which the removal, the delete and the archive ask before they end or delete anything | Holds from the start of Owlery's call to the store of what it read, which is the note the issue asks for. Where GitHub holds the merge after that call, no act is refused for it, which `changelog.md` says and issue #2261 takes |
| A case of the daemon holds each, red without the change | `daemon-merge-taken-away.test.ts` S23 and S24, and `daemon-merge-taken-away-pane.test.ts` S23 for a removal that waits for a session | Holds |

## Notes

No note.

```aicd
target: c8012e134a6c26182b4b08b41af8704e0b59c054 against d609daf30cdc376f3cd22cfff0a48ba0ac04e94b
confirms: round-2#1
Verdict: withheld reason: `docs/architecture.md:700` and `docs/architecture.ko.md:700`, sentences of this diff, say that the daemon looks right before it starts the git or the `gh` of a write for a release and awaits nothing between the look and the start, for each write to the remote or to GitHub of the settle and the close, and line 697 of both says that right before each other write of the close it looks once more and does not start it where the person turned the settle setting; the code does not do so for the tag and the merges: `release-close-github.ts#tagRelease` looks once before it makes the tag, waits up to five minutes for the person's signature and then pushes without a further look, so a tag was pushed after the person had turned that setting during the signature, and `release-merge.ts#delegatedMerge` looks before `github.ts#runProcess` awaits the read of git's configuration; the note kept from the look to the end is what keeps a removal out there, so the code may stand, and the sentences are to name that exception
```

```aicd
target: bb4052b1f6c93d35e981273a2cc1cde436fd7c4b against ae2677538994053b57f936d803ceeafbc6b9350e
Verdict: cleared
```

```aicd
target: 64156c809e9816fec6b514cead50b6c60bb83538 against eb33db3dab74e5126f7e81e9cbfb04d460a6f7a2
Verdict: withheld reason: three sentences of this diff say more than the code at HEAD does. (1) `docs/architecture.md:92`, and `docs/architecture.ko.md:92` with it, say that a person's word sent during a rename or a delete waits for it; `daemon-work-items.ts:665` takes the order of the words only in the delete's last turn, after `daemon-work-items.ts:664` ended the sessions, so a word sent while the delete ended them was answered as done and written, and the delete was then refused for it. (2) `apps/desktop/src/daemon/daemon-word.ts:871`, the docstring of `inWorktree`, says that an act on the work item itself (`onWorkItem`) takes the order of the words too; an archive that removes the folder never takes it (`daemon-archive.ts:380` and `:401` pass `false`), nor does the first wait of a delete (`daemon-work-items.ts:590`), and the docstring of `onWorkItem` says so of the archive. (3) `apps/desktop/src/renderer/dialog-wait.ts:17` says that each act whose dialog says that it waits waits for the changes of its repository, and all but one kind of removal for a worktree's turn; a rename of the name alone (`daemon-work-items.ts:433`) and an archive that keeps the folder (`daemon-archive.ts:358`) wait for neither, and both were answered beside a held push. The code may stand, and the sentences are to name these
```

```aicd
target: ac5dd2ce92375933b7c3f76b85b8de0422662c2e against eb33db3dab74e5126f7e81e9cbfb04d460a6f7a2
Verdict: withheld reason: the three sentences the earlier block names hold now, and two others of this diff, which that block passed over, say more than the code at HEAD does. (1) `docs/architecture.md:92` says that what the person did to the work item after they asked for an act that waits, and got an answer for, that act does not undo, and `docs/architecture.ko.md:92` says it in a sentence of its own; only an archive that keeps the folder and the restore of such a one are kept so (`answered-meanwhile.ts`), and a delete that waited was carried out over a person's word and a new name of the work item, both answered as done while it waited, which is the state round-10#1 found. (2) `docs/architecture.md:480` and `docs/architecture.ko.md:480`, in the sentence this diff rewrote, say that the window's answer to a word waits for no other act of the worktree than the ones it names; a carry in a work item's worktree (`carry-place.ts:70`) and what Owlery does of a cut stage's leavings (`cut-stage-files.ts:225`) take the order of the words too, as the docstring of `daemon-word.ts#inWorktree` says. The code may stand, and the two sentences are to be narrowed
```

```aicd
target: 9afeae932f18f3db62409adc5ed1fd1b6cdccd6a against eb33db3dab74e5126f7e81e9cbfb04d460a6f7a2
Verdict: cleared
```

```aicd
target: b1ff70fa1cbd8a2a46ab692d73c300a6dedb6c1b against 56dfadcb94eefc61ffaf77d5de6ccf0bc438053c
Verdict: withheld reason: the change does what the issue asks, and three sentences of this diff say more than HEAD does. (1) `changelog.md:12` says that a session started in a pane reads the route Owlery holds now, and `changelog.md:9` opens by saying that a Claude Code session in a pane goes on at the route the person changes the work item to; a session on the direct route does neither, since its pane was opened without the chain command (`pane-chain.ts#carriedIn`) or was told in the pane to run it no more, while the change to another route is taken and committed, so a person who widens such a work item waits for a review that the session does not run. Both bullets are to speak of a session that runs the Owl Chain in a pane, and one of them is to say that a session on the direct route follows no later change. (2) `changelog.md:9` says that the session is asked to tell the person of the new route; where its turn ended before its next call, Owlery commits the change then and no later call names it (`chain-command-route.ts#atRoute`), so the sentence is to say so of a session whose own call waited for that commit. (3) `apps/desktop/test/chain-command-route.test.ts:33` says that the repository of `markedWork` has a second broad gate that fails, and it has none, so the words ", and a second that fails" are to go. The code may stand
```

```aicd
target: b91a6af24eed95d1ab549f78f219b69eef0104ef against 56dfadcb94eefc61ffaf77d5de6ccf0bc438053c
Verdict: cleared
```

```aicd
target: 09aadd1895eaceea1371d29d59322b11f1355deb against 839d43a95de129e5abc407540b9368bf7bfe1b7b
Verdict: withheld reason: the change does what the issue asks, and two sentences say more than HEAD does, on one path: GitHub has the merge in hand once Owlery's own call has ended. Where a merge queue took the merge, or where Owlery could not read whether GitHub merged (`merge-end.ts#TOOK_SAYS`, `#UNKNOWN_SAYS`), the note of the write is over, so a removal, a delete and an archive are carried out with nothing said, and GitHub can merge afterwards. (1) `changelog.md:13` says that Owlery refuses the act where a merge is under way right then, so a person whose act was not refused takes the merge for stopped and leaves the pull request open. It is to add: "If GitHub already holds the merge, as in a merge queue, or Owlery could not read whether it merged, your act is carried out, and GitHub can still merge the pull request: close it there to stop that." (2) `docs/architecture.md:717` says that such an act is refused while a merge is under way, and `docs/architecture.ko.md:717` says it too. Both are to add: "A merge that GitHub holds after Owlery's call ended, as in a merge queue, or whose end Owlery could not read, refuses no act, and GitHub can still merge the pull request." The code may stand
```

```aicd
target: dc42a33b59fa4eb1251accf824e03f2d09cc6d27 against 839d43a95de129e5abc407540b9368bf7bfe1b7b
Verdict: cleared
```
