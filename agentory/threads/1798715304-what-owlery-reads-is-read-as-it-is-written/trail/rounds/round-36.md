# Review round 36: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: ed62edb2b, fixes 0031ec496..ed62edb2b
```

The fixes of round 35 in `b1877934a`, and the merge `ed62edb2b`, which brings phase 5 of #2224 (#2289). Both closes hold, the two parts meet nowhere that git did not see, and nothing is open.

## Findings

None.

## Confirmations

```aicd
confirms: round-35#1
```
What holds: `apps/desktop/src/daemon/daemon-pull-request.ts` holds 1,000 lines, and `file-sizes.test.ts` passes over the merged tree. What the comment said stands at `ShellPath` and at `commandEnvironment`. #2289 does not change the file.

```aicd
confirms: round-35#2
```
What holds: with each stand-in shell 11 seconds late, the two cases pass. `loginPath`, `findClaude` and the adapter of the alias case are each given `STATE_MS`.

What matched: whether a gate still gets the login shell's `PATH` from `ShellPath`. The chain's gate takes its environment from `PullRequestSubject.commandEnvironment` (`apps/desktop/src/daemon/daemon-gate.ts:391`), which reads `ShellPath` (`apps/desktop/src/daemon/daemon-pull-request.ts:286`). The variables of the run's folder, `OWLERY_GATE_WAITS` among them, are laid over it and name no `PATH`. The chain command's gate in a pane asks no login shell and keeps the pane's own `PATH`, as it did before either part.

What matched: whether the time that lookup takes counts against the gate's limit. It does not, as both parts have it. The `PATH` is read before the run's folder is made, before the gate asks for its turn and before the command starts, and `gateLimit` starts after `startGate` (`apps/desktop/src/daemon/daemon-gate.ts:450`). So a login shell that hangs holds a gate back for its own ten seconds and the end of the shell, and takes nothing of the 60 minutes. `OWLERY_GATE_WAITS` is set after that read, so the login shell Owlery asks for a gate is not handed the file either.

What matched: whether the merge lost or changed what either side decided:

- **The files both sides changed** are `daemon.ts`, `gate.ts`, `gate.test.ts`, `scripts/suite-reads.mjs` and the two editions of `docs/architecture.md`. In all but `gate.test.ts` this part's changed lines are the same against the new base as against the old one.
- **The import line of `gate.test.ts`** names what its cases use. `GATE_LIMIT_MS` left with #2289 for `gate-limit.test.ts`, which holds it at 60 minutes, and `PATH_SCRIPT` and `loginPath` left with this part for `login-shell.test.ts`.
- **`docs/architecture.md`**: this part changed the sections on role sessions, on `gh` and on setups, and #2289 the paragraph on a gate's run. Neither says what the other contradicts.
- **`gate-folder.ts`, `gate-limit.ts` and `chain-command-here.ts`** read nothing of the login shell.

What matched: whether the records a later step acts on hold against the merged tree. The new row of `gaps.md` states the limit as round 35 ran it. `pr.md` closes #2099 and #2236 and no other issue.

`case-candidates.mjs --new origin/release/next` prints the lines round 35 judged, and no new one. The judgments stand, since no case they name changed.

Cases that drive another program: none in `apps/desktop/test/claude-program.test.ts` and `apps/desktop/test/sample-gh.test.ts`: a shell the case starts and whose end it waits for; `apps/desktop/test/gate.test.ts`: an import line.

One subject: `apps/desktop/test/built-app.ts` every unit of it starts, drives or ends the built app for a case, and the lines this work adds name the stand-in of its login shell.

## Nits

| What differs | Location |
|---|---|
| "where your login shell is no zsh" also names bash and ksh, where Owlery found `claude` before. In its place: "where your login shell is fish, nushell, tcsh or csh" | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/pr.md:4` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the lint over the merged tree | `apps/desktop/test/gate.test.ts:13` | the broad run, which the orchestrator takes |

## Probes

The two runs of `<t>` ran in a clone at the target, and the three scripts, which write nothing, in the branch worktree. `<t>` is `node scripts/test-in-electron.mjs`, started in `apps/desktop`.

| Command | Result |
|---|---|
| `<t> test/sample-gh.test.ts test/claude-program.test.ts -t "tree's own where the daemon\|alias that leads into"`, each shell 11 seconds late | exit 0, both cases passed |
| `<t> test/file-sizes.test.ts` | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `built-app.ts` alone, 970 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, the lines of round 35 |
| `node scripts/documents-check.mjs` | exit 0 |
