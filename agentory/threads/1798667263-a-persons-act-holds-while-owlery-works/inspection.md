# Inspection: 1798667263-a-persons-act-holds-while-owlery-works

The tables are the inspection of phase 2 alone, issue #2198, at the commit the newest block names. The blocks before it are phase 1's, issue #2194. `<clone>` is a clone of the inspector's own at that commit. `<run>` is `node scripts/test-in-electron.mjs` in `<clone>/apps/desktop`, and `<mutate>` is `agentic mutate` in `<clone>`, with the cases named as its `--tests`. `<base>` is eb33db3dab74e5126f7e81e9cbfb04d460a6f7a2.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases that carry #2198 in the six files fail with the sources of the base | `trail/phases/phase-2.md`, the paragraph "Seen red against the base" | `<run> <files> -t 2198`, with `apps/desktop/src` as `<base>` holds it, `<files>` being the six | Holds: 26 cases selected, 26 failed. The case of a rename behind a commit got the rename's `done` beside the held commit |
| The cases of the fixes of rounds 5 to 7 hold what each fix changed | the closes of `trail/rounds/round-5.md`, `trail/rounds/round-6.md` and `trail/rounds/round-7.md` | The same run over `chain-act-refused.test.ts`, `daemon-archive-panes.test.ts` and `daemon-work-items-archive-panes.test.ts` | Holds: 7 cases selected, 7 failed |
| A rename takes the turn, and a delete takes it before its first read and again after the sessions have ended | `trail/phases/phase-2.md`, the breaks of `m acts`; the close of round-5#1 | `<mutate>` of `daemon-work-items.ts`: the rename out of the turn, the delete's last turn out, its first wait out, over `daemon-branch-rename.test.ts`, `daemon-work-items-archive.test.ts` and `daemon-work-items-archive-panes.test.ts` with `-t 2198 --bail 1` | Holds: each of the three red, at the case that names it |
| A delete does not undo an archive that the person was answered meanwhile | the close of round-7#1 | The same call, with the delete's question taken out | Holds: red. The delete was answered as done after the archive |
| An archive that removes the folder waits twice, and does not undo a restore answered meanwhile | the closes of round-5#1 and round-7#1 | `<mutate>` of `daemon-archive.ts`, each of the three taken out, over `daemon-archive.test.ts` and `daemon-archive-panes.test.ts` with `-t 2198 --bail 1` | Holds: three red |
| A refusal in the dialog's foot moves no scroll, and a focused field stands over the place | the close of round-5#2 | `<mutate>` of `dialog.ts`: the exclusion in `refusalsInSight`, and the height `roomOfEnds` sets, over `dialog-wait-app.test.ts` with `--bail 1` | Holds: two red, at `stays` and at `reached` |
| round-9#1: a commit asked for while a rename waits is made after it on the branch of the new name, and one asked for while a delete waits is made before it and has the delete refused | `trail/rounds/round-9.md` finding 1, `changelog.md:7` | `<run>` of a scratch case: a push that a hook holds, the act sent behind it, then `commitStaged` | Holds: the rename was made and then the commit, on the new branch. The delete was refused, and the commit and the folder stood |
| A person's word sent during a rename or a delete waits for it | `docs/architecture.md:92` | `<run>` of a scratch case: a pane that outlives a hangup, a delete that names it, and a `reverseDecision` once the pane said that it was hung up | Does not hold: the daemon already held the work item for the delete, and it answered the word as done and had written it while the pane still ended. The delete was then refused, with "What the delete would remove has changed. Read it again." |
| Each act whose dialog says that it waits waits for the changes of its repository | `apps/desktop/src/renderer/dialog-wait.ts:17` | `<run>` of a scratch case: a rename of the name alone and an archive that keeps the folder, each sent while a push was held in the worktree; `daemon-work-items.ts:433` and `daemon-archive.ts:358` for the repository's order | Does not hold: both were answered as done beside the held push, and neither enters the order of the repository's changes |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The rename takes the worktree's turn, so no commit of Owlery's runs while it does | `apps/desktop/src/daemon/daemon-work-items.ts#renameWorkItem`, `apps/desktop/src/daemon/daemon-word.ts#WordSubject.onWorkItem`, and each caller of `inWorktree` | Holds: the turn lasts from the rename's first read of git to the store's new name |
| The case of `daemon-word-own-routing.test.ts` no longer meets the staged deletion | The same, and `daemon-branch-rename.test.ts`, "waits for the commit under way, whose index then holds no record as deleted" | Holds: a commit that is under way ends before the rename begins, and the index then holds no change |
| A commit that fails in that moment takes the records out of the index, and the next commit of the person loses them | `apps/desktop/src/daemon/worktree-stands.ts#commitPaths` | Holds: the reset stands, and no commit of Owlery's reaches it while `HEAD` names no branch |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md`, "A word sent during a delete is refused once the delete has ended" | It holds for a word sent once the delete holds its last turn. One sent while the delete waits or ends the sessions is written at once |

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
