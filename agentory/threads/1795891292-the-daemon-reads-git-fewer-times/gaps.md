# Closing memo: the daemon reads git fewer times

## Not verified

| Item | Who must answer |
|---|---|
| The broad gate at the build's last commit: the whole suite, the repository's typecheck and the documents' leg. Phase 1 ran its set file by file and typechecked only the files it changed and what they import, with a `tsconfig.json` in its scratch folder | the orchestrator |
| The read of the branches on a real git older than 2.41. The case puts a stand-in first on `PATH` that refuses the atom with git's sentence and exit 128, and no older git was run | the orchestrator, or a person with such a git |

## Not done

- **A branch that is gone still costs the fallback at every read of its repository.** The one process fails while any open work item's branch is gone (`trail/phases/phase-1.md` *The frame, judged before the build*, the second bullet). Reading the refs first and then counting with atoms of commit ids alone would avoid it, at two processes for every read. `frame/plan.md` *Alternatives considered* rejects that read as the first one, so the phase built the design's read and leaves the choice to the orchestrator.
