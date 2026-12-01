# Closing memo: 1795966756-the-question-rule-names-the-policy-root

## Not verified

| Item | Who must answer |
|---|---|
| closed The build: the whole suite, the typecheck over the repository and the broad gate at its head. The build ran `test/role-bundle.test.ts`, which pins the rule's words, alone under the machine's lock | answered by the orchestrator's broad gate, `trail/gate.md` `run: f39baaec against 8f2e6882`, whose suite (`pnpm -r run check`) runs the repository's typecheck and every layer's files, the built-app layer among them, and passed; and by PR #478's green `check` at its merge `63cd559b`, whose `unit` shards run the typecheck and the three layers and whose `app` job runs the built-app files. |
| closed Whether the orchestrator agent, on a real login in a repository whose `Policy root` is not `docs/`, reads that folder before it rules. The case holds the text the agent reads, not what a model does with it | a measurement no record asks for: it would decide whether the orchestrator agent follows the rule's text in a repository whose `Policy root` is not `docs/`. #51's real-login judgment runs in Owlery's own repository, whose policy root is `docs/`, so it cannot answer it; `test/role-bundle.test.ts` holds the text the agent reads, and no open issue, failed run or design of another work item rests on a real run, so nothing is opened. |

## Not done

- Nothing of the issue is left.
