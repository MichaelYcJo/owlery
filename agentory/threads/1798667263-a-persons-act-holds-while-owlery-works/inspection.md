# Inspection: 1798667263-a-persons-act-holds-while-owlery-works

The tables are the inspection of phase 3 alone, issue #2200. The runs were taken at cecd400a2a224f2c3e277310d9fd3bd1f090b04c, those of the rows the repair touched among them. The audited commit follows it and changes `user-flow.md`, `gaps.md` and `trail/gate.md` alone. The first two blocks are phase 1's, issue #2194, the next three phase 2's, issue #2198, and those after them phase 3's. `<clone>` is a clone of the inspector's own at the row's commit. `<run>` is `node scripts/test-in-electron.mjs` in `<clone>/apps/desktop`, and `<mutate>` is `agentic mutate` in `<clone>`, with the cases named as its `--tests`. `<base>` is 56dfadcb94eefc61ffaf77d5de6ccf0bc438053c.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Thirteen cases of the five files fail with the sources and the role bundle of the base | `trail/phases/phase-3.md`, the paragraph "Seen red against the base" | `<run>` of the five files, and of `chain-command-left.test.ts` and `chain-command-stages.test.ts`, with `apps/desktop/src` and `apps/desktop/role-bundle` as `<base>` holds them | Holds: 13 failed in the five files, all five of `daemon-route-commit-asked.test.ts` among them, and 5 more in the two other files, whose expected output the phase changed |
| A gate asks for no turn on the machine at a route the person has left | `trail/phases/phase-3.md`, the break that survived first and the case that holds it since | `<mutate>` of `chain-command-route.ts`: the `while` of `atRoute` as an `if`, over `chain-command-route.test.ts` with `-t S14 --bail 1` | Holds: red |
| A change that comes while a call reads its step is followed, and the ask names the pane | `trail/phases/phase-3.md`, the breaks of `m route` | `<mutate>` of `chain-command-route.ts`: the look's question to the daemon out, the pane out of the ask, over `chain-command-route.test.ts` with `--bail 1` | Holds: two red |
| `owed` looks once more before it prints, `gate` gives its turn back before the commit, and `cleared` names the head's destination | `trail/phases/phase-3.md`, the breaks of `m stages` | `<mutate>` of `chain-command-stages.ts`, each of the three taken out, over `chain-command-route.test.ts` with `--bail 1` | Holds: three red |
| An agent the session started holds the commit, and the stage its pane told does not | `trail/phases/phase-3.md`, the breaks of `m items` | `<mutate>` of `daemon-work-items.ts`, each of the two, over `daemon-route-commit-asked.test.ts` with `--bail 1` | Holds: two red |
| A commit a pane asked for starts no chain of the daemon's, and unfinished records hold it | `trail/phases/phase-3.md`, the breaks of `m daemon` and of `mut-left` | `<mutate>` of `daemon-route.ts`, each of the two, over `daemon-route-commit-asked.test.ts` with `--bail 1` | Holds: two red |
| A change is taken back while it waits, and the session is told of its own agent | `trail/phases/phase-3.md`, the breaks of `route-change.ts` | `<mutate>` of `route-change.ts`, each of the two, over `route-change.test.ts` with `--bail 1` | Holds: two red |
| A session that runs the Owl Chain in a pane goes on at the changed route and reads the route Owlery holds, and one on the direct route follows no later change | `changelog.md:9`, `changelog.md:12` | `<run>` of `pane-chain-texts.test.ts` and `hooks-commands.test.ts` with `-t direct`, and both bullets read against `pane-chain.ts#carriedIn` and `chain-command-route.ts#directSays` | Holds: a pane on the direct route carries the direct head alone, and a session whose route became the direct one is told to call the chain command no more |
| The session is asked to tell of the new route where its own call waited for the commit | `changelog.md:9` | The bullet read against `chain-command-route.ts#atRoute` and `#changeCommitted` | Holds: a call that had the change committed prints `routeChanged`, whose `says` asks it, and no other call does |
| A first run of the gate that failed is kept over a change of the route, so the run once more stays the second | The case "keeps a first run that failed" of `apps/desktop/test/chain-command-route.test.ts`, and `trail/rounds/round-20.md` *Probes* | `<mutate>` of `chain-command-stages.ts`: the kept first run dropped, over `chain-command-route.test.ts` with `--bail 1` | Holds: red at that case, whose gate then passed in a third run |
| `markedWork` is a repository with a broad gate that leaves a mark, and `failsTwice` one whose gate fails at its first two runs | `apps/desktop/test/chain-command-route.test.ts:33`, `:35` | The commands below the two comments | Holds |
| Each other sentence phase 3 wrote or rewrote says what the code does | `docs/architecture.md` and `docs/architecture.ko.md`, lines 279, 552, 555 and 636, with the two `check:` lines; `changelog.md`; `skills/inspection/SKILL.md` of the role bundle; the comments and the messages of `apps/desktop/src`, `chain/routing.ts:17` among them; the comments and the titles of the changed test files | Each read against the code it names, and the ones the repair wrote read again | Holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The chain command of a pane asks the daemon whether a change of the route waits | `apps/desktop/src/daemon/chain-command-route.ts#atRoute`, which `owed`, `gate` and `body` of `chain-command-stages.ts` run inside, and `daemon-route.ts#RouteSubject.routeAsked` | Holds |
| Where one does, it starts no further step | `chain-command-route.ts#changeCommitted` and its look, which each of the three takes before it hands, runs or prints anything | Holds: no step starts at the old route. Where the change could be committed, the call goes on at the new route, and otherwise it starts nothing |
| It says so in words the session can act on | `chain-command-route.ts#changedSays`, `#heldRouteSays` and `#directSays`, `route-change.ts#heldSays`, and *The loop* of `skills/inspection/SKILL.md` | Holds |
| The change is then committed | `daemon-route.ts#RouteSubject.routeCommits`, and `daemon-work-items.ts#WorkItemsSubject.runsBeside` | Holds: it is committed while the session waits on its call, and what else works in the worktree still holds it |
| The session runs no review the person took out, and opens no pull request the person no longer wants | `chain-command-stages.ts#owed`, `#gate`, `#body` and `#destinationHere`, and the rows `cleared` and `reviewed` of the skill | Holds, but for a change that comes after `body` printed its file, which `changelog.md` names |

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
