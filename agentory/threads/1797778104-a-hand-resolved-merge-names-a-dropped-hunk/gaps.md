# Closing memo: a hand-resolved merge names a dropped hunk

## Not verified

| Item | Who must answer |
|---|---|
| The desktop suite's other test files and the repository-wide checks over the change of phases 1 and 2, beyond the test files `node apps/desktop/scripts/tests-reading.mjs` printed for each phase's paths, the app's typecheck, the documents' check and the built-app suite, which the phases ran, and the eight built-app files that `trail/phases/phase-2.md` names as skipped whole there | the broad run: the orchestrator's `node scripts/gate.mjs`, after the rounds |

## Not done

- **No case holds the reading's defences against a repository's own configuration and a path's spelling.** `apps/desktop/src/daemon/merge-drops.ts` gives every diff `--no-ext-diff`, `--no-textconv`, `--no-relative`, `--no-renames`, `--diff-algorithm=myers` and `--inter-hunk-context=0`, gives the blame `--ignore-revs-file ""`, and gives git `--literal-pathspecs`, so that a repository's `diff.*` or `blame.*` settings, or a path that holds a pathspec's magic characters, change no hunk and no path the reading reads. Each case's world sets none of those settings and holds no such path, so a removal of any of the flags stays green. The grounds for leaving them: `frame/design.md` H1 and *User scenarios & acceptance* name none of these inputs, and a case for each needs a world of its own whose hunks the setting moves. A round that judges one of them owed names it.
- **No case ends `drops` while it runs.** A7 asks that a run ended while it runs leaves no ref, no staged content and no file of the worktree changed. The cases of `apps/desktop/test/chain-command-drops.test.ts` call the command in their own process and read the worktree after whole runs, so none ends a run partway. The grounds for leaving it: no command `drops` runs writes a ref, the index or a file of the worktree, as the case that reads the worktree after two whole runs shows for each of them, `git merge-tree --write-tree` writes objects alone, and the listing of the paths not staged takes no lock, so an end between two commands leaves what an end after the last leaves. The claim is read from the commands, not run. A round that judges a case owed names it.
