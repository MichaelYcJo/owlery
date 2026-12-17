# Closing memo: the short-wait case asserts after a fixed time

## Not verified

| Item | Who must answer |
|---|---|
| The clone of the tag `v0.10.2` that the inspection workflow's pin makes: it fails while no tag stands, and the clone of the release branch succeeded. The orchestrator takes the run at the close of release 0.10.2, after it pushes the tag, and reads exit 0 and a tree holding `agentory`, `apps` and `docs`. This is a later act's run, applied first by that act | the orchestrator at the release's close, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives the later act |
| The broad gate over every test file, which `apps/desktop/package.json`'s change makes the listing of `tests-reading.mjs` (`frame/design.md` G12), and the heavy commands `install` and `test:app` | the orchestrator (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| The window that connects within seconds of a stage's push outside the suite (`frame/design.md` G4): no run on GitHub was made of it | the orchestrator at the pull request's own runs; Q1 of `frame/questions.md` stays with a person |

## Not done

Nothing the frame names was left. The suite's other fixed waits whose reason names an arrival, and the rule's condition "a head the daemon did not send", stay out of scope as `frame/design.md` *Scope* states.
