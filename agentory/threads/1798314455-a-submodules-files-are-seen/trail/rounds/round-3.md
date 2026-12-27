# Review round 3: 1798314455-a-submodules-files-are-seen

```aicd
target: 77cf09539f9b5a5a3ba1b10ad7d39a9a9dc35185, fixes 07e190b1d..77cf09539
```

A verifying round. `scratch` below is the round's scratch directory. Its probes drive the chain command and the daemon's functions, bundled from a clone at the target, over real git 2.54.0, and for one row the functions of the base `51caadb8e`.

## Findings

### 1. Sentences of the changelog and one node of the flow are false in a state beside the one they name

```aicd
severity: should
kind: acted-on record
regression: round-2#2
location: `agentory/threads/1798314455-a-submodules-files-are-seen/changelog.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/user-flow.md`
evidence: executed `node scratch/test_tmp_6.cjs`, executed `node scratch/test_tmp_7.cjs`, read `apps/desktop/src/daemon/daemon-work-items.ts:64`, read `apps/desktop/src/daemon/stage-commit.ts:300-317`
```

Why it matters: the changelog becomes the release note. The sentences on the command and on the files the chain passes over came with the fix of round 2's finding 2; the others are older. The frame asks nothing of these words but that they hold, and the fix wrote the command's sentence for the refusal of a start alone.

| Sentence | The state beside it |
|---|---|
| changelog line 16, "The message gives a command that ends this", of a file a build wrote | The message that stops at such a file first is the broad gate's, and it gives none: "after the run the worktree holds a change no commit holds outside the work item's directory, at sub/x.o". The next start gives it (run) |
| line 16, "The chain also stops at a new file a build wrote" and "passes over every new file" | One git ignores there stops nothing. One that `git add` took inside the submodule still stops the chain after the command (run) |
| line 16, "The tabs and the delete dialog still name these files" | The Files tab marks the submodule, and lists the file in its folder with no mark |
| line 3, "Owlery said nothing of a file changed inside a git submodule" | The delete dialog of the base listed the submodule, `sub`, among the files with changes (run) |
| line 8, "nobody else can check out your branch without it" | The branch checks out. `git submodule update` then fails, and the submodule's folder stays empty (run) |
| line 12, "The archive dialog alone still has git look inside" | A `git add --all` of the worktree's changes looks inside a submodule with a changed file, and ran its monitor (run); `docs/architecture.md` names it and the merge of the base beside the archive |
| flow, the node `gone`, "and the branch are deleted" | A branch Owlery did not make stays, as the dialog says |

```
changelog.md, line 3, the first two sentences:
Issues #2019 and #2066: Owlery did not name a file changed inside a git submodule. The Changes tab and the Files tab showed the submodule as if nothing had changed, and the delete dialog named the submodule at most.

line 8, last sentence:
Owlery does not push a submodule's commit, and without it nobody else can fetch the submodule your branch names.

line 12, second sentence:
The archive dialog still has git look inside, and git then starts them.

line 16:
- The chain also stops at a new file a build wrote into a submodule, unless git ignores it there. When you start the chain again, the message gives a command that ends this, `git config submodule.<name>.ignore untracked`, which you run once in the repository. The chain then passes over every untracked file in that submodule without a word, in every work item of the repository, and a file you wrote yourself is among them. The Changes tab and the delete dialog still name these files. The same setting in `.gitmodules` is not enough, since a branch can write that file.

user-flow.md, node gone:
gone["The worktree and the submodule's repository in it are deleted, and the branch where Owlery made it"]
```

```aicd
verdict: fixed b906ad16c
answer: Each sentence and the node hold the text proposed.
```

## Confirmations

```aicd
confirms: round-2#1
```

What matched: the refusal in its three forms, each run through `start`, and each command it gave run by a shell and followed by a start that went on.

- A new file: in a submodule the branch itself added, in one whose repository ignores nothing, and in submodules at `it's (a) lib`, `a "b" $c` and `päth/ünï`, each both named and not named by `.gitmodules`, with a file `new 'file' $x.o`. A submodule added and not committed stops at `.gitmodules` first, as any uncommitted file does, and names the file inside once the submodule is committed.
- A tracked change: a removed file, a renamed one and one that `git add` took say "commit it there, or take the change back", and give no command.
- A folder: a repository nobody added inside the submodule, with a commit and with none. `git add` there takes a link to its commit or fails, so "a commit there holds none of its files" is right, and the command ends the refusal.

The cases of `submodule-changes.test.ts` hold the new file at both depths, the tracked file commit by commit, and the folder of a submodule that was not made ready.

```aicd
confirms: round-2#2
```

What matched: the refusal, the changelog, the flow, both editions of `docs/architecture.md` and `gaps.md` say that the setting takes the person's own new files too, and that the chain does not name what it passed over. Finding 1 holds what is wrong beside that.

What matched: every other sentence of `changelog.md` and `user-flow.md`, each read with the states beside it. Among them, run: the chain starts over a submodule whose `.git` names nothing or is empty, whose folder git cannot open and whose index is damaged; an archive keeps the folder of a worktree whose submodule was deinitialized, or whose folder holds a file, and not of one that was never made ready; the base offered to remove a worktree with a tracked and with an untracked folder git cannot open, and the target keeps both and names the folder. Owlery's push sends no submodule's commit, even where the person's git is set to push them: that push fails.

What matched: the paragraphs of both editions of `docs/architecture.md` and `docs/design.md` and the comments this work wrote. "The Changes tab, the Files tab and a delete's loss name them" stands in `docs/architecture.md:158`, and the head of `submodule-loose.ts` says the same: the Files tab lists the file in the submodule's folder and marks the submodule, so the sentence holds, loosely. The two comments round 2's hand-back named are right now.

What matched: the bar of the shots reads "1 submodule changed inside" over the place with its two files, and the delete dialog names both files, the submodule and "Force delete".

What matched: the merge of the base brought `b5b2fc223` with no conflict and no text of the merge's own. Nothing it brought contradicts this work's diff or records.

What matched: does what worked before still work, and do the tests protect the change. The one unit the fixes changed is `insideSays`. Read and not broken by a run: a command given for a tracked file, the outer submodule named for the inner one, and the sentence of a folder each stand against a case of `submodule-changes.test.ts` that states the whole sentence.

What matched: the two commands of `CLAUDE.md` *Review*. `case-candidates.mjs --new` prints the two lines of round 1, and both stand for the reasons given there: `submodule-look.test.ts:146` needs macOS's own file names, and `VIEWS` of `screenshots.ts:13` stands at the base.

Cases that drive another program: none in `apps/desktop/test/submodule-changes.test.ts`: the daemon's functions, the chain command in the case's own process and a shell's command, each run to its end

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the lint and the typecheck pass at the merged tree | `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scratch/test_tmp_6.cjs`: the refusals of the three forms, over the submodules and files named above | each command ends its refusal; a submodule at `-dash` cannot be made, since git refuses to add it |
| the same, `untracked` set and a new file, then `git add` of it inside the submodule | starts; then refused, "commit it there, or take the change back" |
| the same, a submodule git or Owlery cannot read in four ways | the chain starts each time |
| the same, a submodule's monitor planted | not run by the chain's read, by "Stage file" on the moved submodule or by a merge that moves nothing there; run by the archive's read |
| the same, the archive over four states of a submodule, and the base's and the target's over a folder git cannot open | as the confirmations say |
| the same, the base's loss over `sub/a.txt` changed | `sub` among the files with changes |
| the same, a clone of a branch whose submodule's commit was never pushed | the branch checks out; `git submodule update --init` exits with 128 |
| `node scratch/test_tmp_7.cjs`: a broad gate whose command writes `sub/x.o`, then `start` | the gate's stop names the file and no command; the start's refusal gives it |
| the same, `git add --all` of a submodule with a changed file, its monitor planted | the monitor and the hook ran |
| `sh scratch/test_tmp_8.sh`: a push of a commit by its hash with `push.recurseSubmodules` at `on-demand` | git fails, and the submodule's remote gets nothing |
