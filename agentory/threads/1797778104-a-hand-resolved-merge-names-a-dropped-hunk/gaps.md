# Closing memo: a hand-resolved merge names a dropped hunk

## Not verified

| Item | Who must answer |
|---|---|
| The desktop suite's other test files and the repository-wide checks over phase 1's change, beyond the four test files `node apps/desktop/scripts/tests-reading.mjs` printed for its paths and the app's typecheck, which the phase ran | the broad run: the orchestrator's `node scripts/gate.mjs`, after the rounds |

## Not done

- **No case holds the reading's defences against a repository's own configuration and a path's spelling.** `apps/desktop/src/daemon/merge-drops.ts` gives every diff `--no-ext-diff`, `--no-textconv`, `--no-relative`, `--no-renames`, `--diff-algorithm=myers` and `--inter-hunk-context=0`, gives the blame `--ignore-revs-file ""`, and gives git `--literal-pathspecs`, so that a repository's `diff.*` or `blame.*` settings, or a path that holds a pathspec's magic characters, change no hunk and no path the reading reads. Each case's world sets none of those settings and holds no such path, so a removal of any of the flags stays green. The grounds for leaving them: `frame/design.md` H1 and *User scenarios & acceptance* name none of these inputs, and a case for each needs a world of its own whose hunks the setting moves. A round that judges one of them owed names it.
