# Review round 3: 1795908385-a-role-session-runs-tests-that-need-a-terminal

```iadd
target: c104d362, fixes d6134a83..c104d362
```

This round verifies the fixes of round 2. It reviewed `git diff d6134a83..c104d362`: one sentence of `apps/desktop/role-bundle/agents/crafter.md` and its pin in `apps/desktop/test/role-bundle.test.ts`, *Scope* item 6 and scenario 1 of `frame/design.md`, two rows of `gaps.md`, and the close blocks of `trail/rounds/round-2.md`. It read whole at `c104d362` `routing.md`, the three frame files, `gaps.md` and `changelog.md`, and `trail/rounds/round-2.md` for its coordinates. No `pr.md` or `pr.<lang>.md` stands at the target, and no `agentory/parity.json` is declared. The range holds no merge of the base. The reads and the one run were made in the branch's worktree, which `git status` showed clean before the run and after it.

Carried from round 2, not established again: the rows of round 2's `## Not judged` and round 1's rows it carried, the socket grant at `apps/desktop/src/daemon/adapters/claude.ts:156`, and the round-2 probes on `agentic mutate` and on `role:refusal:crafter` with a widened grant. The range changes none of the code those rows rest on.

The head commit ends the first sentence of scenario 1's *Verifiable how* cell with a full stop (`frame/design.md:72`, read). The next sentence, "A connect to a socket outside the scratch folder is refused, by a relative path and by a link alike.", is held by the crafter's refusal case at `role-session.test.ts:421-423`, as round 2 read it. Round 2 judged it only reads badly, and no finding stands on it.

## Findings

No finding is open. The range brings no new unit of code, and no sentence of the records it changed is wrong at the target.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: claimed in `cb36d7c4` that the sentence now says "only a file". `crafter.md:188-189` reads "Of the files you run, only a file the sandbox refuses in that form goes to the broad gate.", which has the one reading the frame gives it (`frame/design.md:57`, "Only a file the sandbox refuses in that form goes to the broad gate."), and the sentence after it, "write each file you leave", agrees with it (read). The pin at `role-bundle.test.ts:374` holds that whole sentence. The case reads the definition with each run of white space as one space (`role-bundle.test.ts:365`). Read that way, the definition at `61bcfb8d` lacks the pin's sentence and holds "only one the sandbox", and the definition at `c104d362` holds the pin's sentence and not the old words (executed, a `python3` read of `git show <commit>:apps/desktop/role-bundle/agents/crafter.md` with the case's flattening). So the pin fails against the definition the fix replaced, which agrees with the fix pass's red run. `role-bundle.test.ts` whole and alone at `c104d362` passed 25 of 25 (executed, `## Probes`). `git grep -n -F "only one the sandbox refuses" HEAD -- .` prints no line of `apps`, only `gaps.md:16`, which quotes the search as it ran at `61bcfb8d`, and lines of `round-1.md` and `round-2.md` that record what earlier passes wrote (executed, a sample).

```iadd
confirms: round-2#2
```
What holds: claimed in `61bcfb8d` that *Scope* item 6 is rewritten in place with round 2's paste-ready item. `frame/design.md:57` at `c104d362` is byte for byte the item in round 2's fix block (executed, `cmp` of the two lines, exit 0). The sentence "A test whose run meets one of those refusals is not worked around" is gone from the item. The correction stands in its place, the row's line is "the line of its run in that form", and the testing document's sentence follows the sentence it qualifies. `git grep -n -F "A test whose run meets one of those refusals" HEAD -- apps agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal ':!*/trail/rounds/*'` prints `role-bundle.test.ts:380` alone, the case's absence check, which stays (executed, a sample). Item 6 matches the definition: each file runs in the prompt's form (`crafter.md:181-182`), a socket refusal met without the form sends the file back (`:184-186`), and the testing document's list is quoted in place of a refused line (`:193-196`). The item's last sentence, on the crafter's scratch, matches `crafter.md:122-124` (read).

What matched: `gaps.md:15` is closed in place with the word `closed`, and its *Who must answer* cell cites round 2's `## Probes`, which holds both runs it names: 9 mutants, 9 red, and the failure at `role-session.test.ts:421` with the run folder added to `allowUnixSockets` (read). No row of `## Not verified` left the memo in the range (read, `git diff d6134a83..c104d362` of `gaps.md`).

What matched: `gaps.md:16` claims that the files `claude-adapter.test.ts`, `chain-command.test.ts` and `workflow.test.ts` did not run because none holds the changed sentence. `git grep -n -F "only one the sandbox refuses" 61bcfb8d -- apps` printed `role-bundle.test.ts:374` alone (executed). Of the three, `claude-adapter.test.ts:710` and `workflow.test.ts:49` name `agents/crafter.md` by its path alone, and none of the three holds "sandbox refuses" (executed, `git grep` at `HEAD`). The list of the three readers is carried from `gaps.md:12` and phase 2, not established again.

What matched: `changelog.md:8` states the rule as the definition now does, "Only a test whose run in that form still meets one of those refusals goes to the broad gate", and needs no change from the range (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the documents' leg at the target: `unverified`. This round ran `role-bundle.test.ts` once, alone, per contract rule 2 and the spawn | the branch at `c104d362` | the orchestrator, at the broad gate |
| `OWLERY_BACKGROUND=1 pnpm run test:app` at the target, which the spawn excluded | the branch at `c104d362` | the orchestrator |

With no finding open, what comes due is the orchestrator's broad run, and the inspector's spawn after it.

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs test/role-bundle.test.ts` in `apps/desktop` of the worktree at `c104d362` | exit 0, 1 file, 25 of 25 passed |
