# Grounding: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The daemon reads a repository's keys and hands a role what they name; the role judges what a failure asks. So the daemon names the command and the crafter runs it |
| `docs/aicd.md`, the list item on `agentory/config.json` | Each key and its readers stand there, so H1 does too |
| `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is Owlery's* | No agent runs the broad gate. The exception has to be written into that rule, or a crafter declines the prompt's order by rule 3 |

## Facts

- `executed` at `424a56711`: `node scripts/documents-check.mjs` exits 0 in 0.09 s, and `node scripts/file-sizes.mjs` in 0.05 s. The typecheck of the desktop project takes 31 s, and a crafter owes it already by contract rule 2.
- `read`: the broad gate runs `scripts/documents-check.mjs` first and stops where it fails (`docs/testing.md`, the paragraph opening "The broad gate runs the documents' leg first").
- `read`: the file-size rule is held by `apps/desktop/test/file-sizes.test.ts`, which the command of `Tests reading paths` already lists for a change under the folders it covers. So this repository's value needs the documents' check alone.
- `read`: `heavyRunsLines` ends the prompts of `buildPrompt`, `fixPassPrompt`, `commentsPrompt` and `failurePrompt`, and `apps/desktop/src/daemon/build-stages.ts#heavyRunsOf` reads what it says from `config.json` at the branch's head.
- `read`: `apps/desktop/src/daemon/records-place.ts#testsReadingOf` reads a key that holds one command line, with a sentence where the value does not read.
- `read`: AgenticSeal's `c6ce8f4f` weighed the same rule for its own crafter.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The daemon runs the command itself after each crafter's stage and hands a failure on | A formatter's one-line failure starts a second session, which reads the work from the start to repair what the first one had open | The exit code is as exact in either place, and nothing gates on it. The session that made the change repairs it at the least cost, and the broad gate still reads the same checks with code |
| The command as an entry of `Heavy commands` | It would wait for the machine's turn at each hand-back behind another work item's suite | A command that ends in seconds needs no turn |
| A list of commands under the key | A crafter would have to run each, and a report would need one line for each | One command line chains its checks, as the broad gate's value does. The rule says what to run after the first failure |
| The daemon refuses a value that is also a heavy command's command line | A value that wraps the same suite in another script passes the comparison | A guard that reads one spelling answers little; the rule of H1 states what the value may not be |
