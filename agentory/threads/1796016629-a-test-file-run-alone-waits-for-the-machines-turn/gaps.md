# Closing memo: 1796016629-a-test-file-run-alone-waits-for-the-machines-turn

## Not verified

| Item | Who must answer |
|---|---|
| The whole suite and the repository-wide typecheck at the head of the build, phase 1's files among them | the orchestrator, at the broad gate |
| A command of a role session's sandbox can bind and reach the loopback port of the turn, so a heavy run there waits as anywhere and does not start through E6 | the orchestrator, at the next real run of a role session (`frame/questions.md` Q2) |
| macOS shows no firewall dialog when a heavy run listens on 127.0.0.1 | the orchestrator, at the first heavy run after the build on a machine whose firewall is on |
| The cases of `apps/desktop/test/suite-turn.test.ts` hold on GitHub's macOS runner, where each `unit` shard starts them beside the shard's other files | `check`, at the pull request |
| In a run whose every connection to the port is refused, the line-wait timer of each new connection may stop the run before the close arm reads the time. So mutant t14, which removes that arm, survives, and no case tells the two stops apart | the proofer, by reading `takeTurn`'s close arm in `apps/desktop/scripts/suite-turn.mjs` |
| The sentence of `CLAUDE.md` *Work items across sessions and machines* and the second sentence of rule 2 of the role bundle's contract cite `docs/testing.md` *The runs of a work item* for a launcher's turn that section does not state until the settle writes it from `frame/design.md` *Rule changes* | the settle, at the release |

## Not done

- `release()` before `process.exit` in `test-in-electron.mjs#main` has no case. The process's exit frees the port whether or not it runs, so no launcher-level case can tell it apart. `takeTurn`'s release, which an in-process caller needs, is held by the case "takes the turn a run of its own process lets go".
