# Closing memo: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

## Not verified

| Item | Who must answer |
|---|---|
| Q1 of `frame/questions.md`: a folder of 20,000 entries lists, from the press to its rows in the page, within what `apps/desktop/measurements/diff-view.md` read for the Changes tab. Phase 1 holds no tab to press; the daemon's part alone read 90 to 93 ms for 20,000 entries | The builder of phase 2, who has the built tab, on the row's default `Bound stands` |
| That a daemon of an earlier build refuses `readFolder` and `readWorktreeFile` with `unknown: true` and the tab says so (S9). The refusal is the dispatch table's own (`daemon-handlers.ts#dispatch`), and no case of this phase sends the two kinds to a daemon that lacks them | Phase 2's builder, in `test/view-files.test.ts` |
| The two requests as the window sends them, and the answers drawn in the page. Phase 1 holds no window code that sends or draws them | Phase 2's builder, in the case of `test/files-view.test.ts` that `frame/plan.md` *Phases* names for phase 2's real-path run |

## Not done

- **The Changes tab's reads still run `git diff` on the worktree's own index.** `apps/desktop/src/daemon/diff-reads.ts` states in its module comment that its reads write no index, and `git --no-optional-locks diff` rewrites a stale index on git 2.50.1 (`trail/phases/phase-1.md`). A refresh may hold `index.lock` for a moment, which an agent's concurrent `git add` could meet; this was read from how git works and not run. The phase changed no code of the Changes tab, which the frame does not scope. It stands for `agentory/follow-up.md` or an issue, whichever the orchestrator files.
- **No refusal of a folder that git ignores or that holds a repository.** S2 says neither opens, and the window keeps that; S10's list names no such refusal. The daemon lists them as any folder, bounded by the entry count.
- **A repository with a split index is not read by `readFolder`'s diff.** Git looks for the shared part of a split index beside the index file, and the copy stands in another folder. Whether any repository of the owner sets one was not checked.
