# Closing memo: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite, the repository-wide lint and the typecheck over the tree after the build and the rounds, which no agent runs | the broad run |

## Not done

- An interrupt, a `SIGTERM` or a `SIGHUP` that reaches the launcher after its vitest has ended, while it waits for the removal, does not end it, because its handlers of those signals stand from vitest's start on. The launcher ends once the removal has. Taking the handlers away at vitest's end would let such a signal replace vitest's exit code, so they stay.
- The folders that launchers left before this change stay, as `frame/design.md` *Scope* states.
