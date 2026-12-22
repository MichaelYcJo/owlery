# Closing memo: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the tree after the build and the rounds, which no agent runs | the broad run |
| The run of phase 2's *Verified by* cell over the machine's own `/tmp`. Phase 2 took it with the built chain command, whose `GATE_FOLDER_PARENT` named a scratch folder | before the preflight: the orchestrator, as AgenticSeal's `skills/implement/before-the-preflight.md` *Orchestrator: the runs on the real path* states |

## Not done

- An interrupt, a `SIGTERM` or a `SIGHUP` that reaches the launcher after its vitest has ended, while it waits for the removal, does not end it, because its handlers of those signals stand from vitest's start on. The launcher ends once the removal has. Taking the handlers away at vitest's end would let such a signal replace vitest's exit code, so they stay.
- The folders that launchers and runners left before this change stay, as `frame/design.md` *Scope* states.
