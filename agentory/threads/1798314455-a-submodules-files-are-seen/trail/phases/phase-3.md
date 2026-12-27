# Phase 3: 1798314455-a-submodules-files-are-seen

## What this phase found

**Every place that asks whether a worktree holds a change no commit holds**, and what a submodule's changed file `sub/a.txt` does there. All of them read `apps/desktop/src/daemon/commit-reads.ts#uncommittedPaths`, which gives the file since this phase, and each does with it what it does with any other path (C1). None had to change.

| Place | What the file does there | What ends it |
|---|---|---|
| The chain's start: the window's (`daemon-chain-start.ts`, `chain-start-refusal.ts#whyNoStart`), the pane's (`chain-command-setup.ts#start`) | It is refused: "The worktree holds a change no commit holds, at sub/a.txt. A round reads a committed tree: commit the change or remove it first." A start that goes on from a stage's draft is not, as for any draft | A commit inside the submodule, after which the start names `sub`, and then a commit of `sub`; or the change undone. A case runs the whole way |
| The send of a line comment (`comment-send.ts#sendRefused`) | It is refused with the path and "Commit it or remove it" | the same |
| The end of a build, a round, a fix pass, a comments' pass, a gate failure's pass and a merge's pass, and the inspection's verdict (`stage-commit.ts#noChangeOutside`) | The stage ends without its record, and the sentence names the path | The next start names what ends it. A crafter can commit inside a submodule and names the drafts of the stage before in its prompt |
| The broad gate, before and after its command (`stage-records.ts#gateOwed`, `#recordGate`) | It does not run, or its run is not recorded, and the sentence names the path. A command that writes into a submodule a file git does not ignore there is so refused after each run | The commit, or a line of the submodule's ignore file |
| The frame's stages (`stages-before-build.ts#outsideFrame`) | They end, naming the path as one outside `frame/` | the same as at the start |
| The drafts named to a crafter's prompt (`build-stages.ts`, `comment-stages.ts`, `gate-failure-stages.ts`, `daemon-chain-run.ts` before a merge of the base) | It is one of the paths the prompt names | nothing is refused |
| The merge of the base itself (`take-base.ts#mergeBase`) | Nothing: it reads no such list | nothing is refused |
| The reads of the records' own paths (`cut-commit.ts`, `daemon-chain-stage.ts`, `daemon-wait-word.ts`, `stage-commit.ts` where a pass corrects a record) | Nothing: they pick the work item's own paths out of the list | nothing is refused |
| A press that commits what is staged or saves one file (`hand-commit.ts`, `hand-save.ts`) | Nothing: they read no such list, so the press goes through and the file stays | nothing is refused |

**The archive of a worktree that holds a folder git cannot open** was run once against the units, with an untracked folder of mode 000 and with a tracked one. The archive's plan offered the removal and said nothing of the folder. The store held the other changed files and not those in the folder. The removal then ended with "Git removed the folder in part", and git listed the worktree no more. The folder stood on the disk with its files, and a restore was refused, since something stood at the worktree's path. So nothing was deleted that no place held. But the plan left the folder out, and the way back was closed until a person moved the folder. The mend is as small as the delete's: `worktree-archive.ts#contentOf` reads the warning of the listing it already runs, and the archive keeps the folder and says why. `docs/architecture.md` says so where it describes the store. `frame/design.md` has no row for it. The orchestrator asked for it in this phase's spawn.

**Gaps of the frame this phase filled**, each for the round to read:

- "Open file" on a submodule whose commit moved led to a sentence that said the worktree held no file at the path. The read of a file now says that a folder stands there (`apps/desktop/src/shared/protocol-files.ts#WorktreeFileRead`, the optional `folder`), and the tab says "`sub` is a folder, as a submodule is, so the tab draws no lines of it." The orchestrator asked for it. A daemon of an earlier build sends no such field, and the old sentence then stands.
- A submodule the branch added keeps the mark A where a file inside it changed too, and one that git gives as deleted keeps D. Judged against `docs/design.md`, the Files tab, whose marks compare with the base.
- Where the tab reads no commit to mark against, a submodule has no mark either, and is not looked into. The bar says that nothing is marked.
- A folder above a submodule marked `?` is not marked as holding a change, since none is known. Judged against W3.
- The mark `?` stands in `--ink-muted`, as M does. The frame names no colour.

**The rule on the look** (`docs/architecture.md` and its Korean edition, *Agent adapters*) no longer says that the badges name no submodule whose files alone changed: a badge reads commits, so the sentence was about nothing a person sees there.

**The first read, of each sentence the work item wrote**, was made over `git diff origin/release/next...HEAD` outside `agentory/`, and over `changelog.md`. It corrected four sentences:

- `docs/design.md` said that every submodule with a changed file is marked M. It says so now of a submodule the base holds too.
- `docs/architecture.md` said that both tabs say what could not be read. The Files tab does only where it knows of no change there.
- The archive's rule spoke of every folder git cannot open. An ignored one is left out of the store as before, so the rule, the docstring and `changelog.md` leave it out.
- `docs/design.md` said of a submodule marked `?` that Owlery did not look in all of it. The mark stands where Owlery did not look inside or could not compare a file.

**The second read, of each fact the work item changed**, ran the searches of R1 to R4 of `frame/design.md` again at this phase's commits, and one more for the path that holds a folder:

```
git grep -n -i -e "git removes no worktree" -e "holds an initialized submodule" -- apps/desktop docs
git grep -n -i -e "files alone" -e "enters no submodule" -e "no submodule whose" -- apps/desktop docs pr-check ':!docs/roadmap.md'
git grep -n -e "서브모듈 안" -- docs
git grep -n -e '`--force` only' -e 'only for a forced' -e 'with `--force`' -- apps/desktop docs
git grep -n -i -e "looks inside each" -e "look inside each" -e "look inside a submodule" -- apps/desktop docs
git grep -n -i -e "holds no file, or a folder" -e "or a folder, is" -e "no file at" -- apps/desktop/src apps/desktop/test docs
```

The first prints nothing. What the others leave standing:

- `apps/desktop/src/daemon/submodule-pointers.ts`, "And a read enters no submodule (#470)": git's own read enters none, and the look is said to be read apart, for the four uses it has now.
- the same file, "names no submodule whose files alone changed": it speaks of every read but those four, and names `chain-command-drops.ts#unstagedOf`.
- `apps/desktop/test/submodule-pointers.test.ts`, the listing `drops` prints, and `apps/desktop/test/planted-gitlinks.test.ts`, the snapshot of a turn: the frame has both as `stands`.
- `docs/architecture.ko.md`, "crafter의 명령은 워크트리나 그 서브모듈에서": the frame has it as `stands`.
- `docs/architecture.ko.md` and `docs/design.ko.md`, "서브모듈 안에서 바뀐 파일은" and the Changes tab's row: they state the new rule.
- `apps/desktop/src/daemon/worktree-loss.ts`, "`remove`, and with `--force` only where `force` is true", and `pull-request-send.ts` on `git add`: the frame has both as `stands`.
- `apps/desktop/src/daemon/worktree-archive.ts`, "so this git looks inside each", and `apps/desktop/test/submodule-pointer-cases.ts`, "a read that has to look inside a submodule among them": the archive still does.
- each other line speaks of no submodule and of no path the Files tab opens.

**Further statement of a rewritten fact**: `apps/desktop/src/shared/protocol.ts` said of a path that holds a folder that it is answered as one that holds nothing, and says now that `folder` is true.

**The screenshots** were not taken again. The run's views of the Files tab hold no submodule. The page's stylesheet has the colour of a mark in one rule where it had it in the rule of M, with the same value.

Each unit the change adds and each seam it touches was broken alone, in a clone under `<scratch>`, as in phase 2: each break stands in the source behind a switch, and a copy of the case's file sets it. The breaks are, in `commit-reads.ts`, the paths inside left out, and a submodule that was not read named itself; in `file-reads.ts`, one not looked inside taken for a changed one, a clean one taken for one not looked inside, a look with no commit to mark against, the mark of an added submodule overwritten, `unread` left out, another mark than `modified`, and the folder left unsaid; in `view/files.ts`, the mark `?` and the sentence on a folder; in `worktree-archive.ts`, the reason; in `file-tree.ts`, the mark's word in the row; and in `files-view.ts`, the folder dropped on the way to the tab. Each copy failed at an assertion on the unit it breaks.

```
cd <scratch>/clone/apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 14 copies>
 Test Files  14 failed (14)
```

The new cases of `submodule-changes.test.ts` and the changed ones of `submodule-pointers.test.ts` were `seen red` against the code before the phase. `<src>` stands for the files of `apps/desktop/src` that `git diff --name-only 70409a04a a7ebe0c4` names.

```
agentic red --from 70409a04a --timeout 10800 --tests "<scratch>/redcases.sh test/submodule-changes.test.ts test/submodule-pointers.test.ts" <src>
agentic red: red (exit 1 with the paths as 70409a04 holds them, exit 0 at HEAD a7ebe0c4; 0 of 11 paths did not stand at 70409a04, and 0 files of HEAD's were taken out; 1614.6s)
```

**The files run**, at `b8bd0fcdb`: the 102 files of the layers `logic`, `process`, `daemon`, `pty` and `app` that name a unit, a message, a sentence or a view this phase changed, or that count the git processes a read starts, with `citations.test.ts` and `files-view.test.ts` among them. `tests-reading.mjs` prints most of the suite for the change, since it holds `protocol.ts`. The rest is the broad run's, whose row of `gaps.md` stands. Both runs on the real path are among these: `submodule-window.test.ts` in the built app, and the chain command's `start` over real git in `submodule-changes.test.ts`.

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 102 files>
 Test Files  102 passed (102)
      Tests  1659 passed (1659)
```

In the first run of the built app the case of `submodule-window.test.ts` failed: the Changes tab opens on the branch's changes again after another tab was in front, and the case waited for the source it had chosen before. The case chooses it again since.

Cases that drive another program:

- `apps/desktop/test/submodule-window.test.ts` "shows on the changes not staged a submodule whose file alone changed": as phase 2's record states it, with these acts more. The click of the tab "Files" (line 115) stands on the submodule's place drawn with nothing left to read, shown reached by the wait of line 99; the read of the row (line 116) stands on the row with a mark, shown reached by the wait of line 111; the way back to the Changes tab (line 118) chooses its source anew and waits as at the first time (lines 97 and 99); the press of "Open file" (line 145) stands on the place with the hunk of the moved commit, shown reached by the wait of line 127; the read of the sentence and of the row (line 147) stands on the file's head and its sentence, shown reached by the wait of line 146
- none in `apps/desktop/test/submodule-changes.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`, `apps/desktop/test/file-reads.test.ts`, `apps/desktop/test/worktree-archive.test.ts`: the daemon's functions and the chain command over real git, each awaited to its end; `apps/desktop/test/view-files.test.ts`: the window's words from a value
