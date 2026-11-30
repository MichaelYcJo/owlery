# Review round 2: 1795962751-a-pane-with-the-plugin-asks-the-route-once

```iadd
target: bc4e8d6a, fixes b6fe0e02..bc4e8d6a
```

This round is a verifying round over round 1's fixes. The range `b6fe0e02..bc4e8d6a` holds four commits and no merge (executed: `git log --format='%h %s' b6fe0e02..bc4e8d6a`). The framer's fold `fa55f8c3` changed `frame/design.md` and `frame/plan.md`. The fix commit `2cf6edfd` changed `apps/desktop/src/daemon/pane-chain.ts`, `apps/desktop/test/pane-chain.test.ts` and `changelog.md`. `eace6ecf` added a row to `gaps.md`, and `bc4e8d6a` appended the close blocks to `trail/rounds/round-1.md`. Between `2cf6edfd` and `bc4e8d6a` only `gaps.md` and `round-1.md` changed (executed: `git diff --stat 2cf6edfd bc4e8d6a`), so the code at the target is the code of `2cf6edfd`. The base `origin/release/v0.3.0` stands at `1f591805`, the merge base of the target, after a fetch (executed). So no merge of the base follows round 1.

Facts carried from round 1 and not re-established: the plugin coordinates of the frame's *Grounding* (`hooks/hooks.json`, `lib/core.py#START`, `lib/optin.py#MARKER`, `hooks/ask-under-automation.py#MARKER`) hold for AgenticSeal 0.42.1, which is still the plugin's folder this round runs from. `chain-command.ts:560` prints `DIRECT_SAYS` on the direct route, and `chain-command.ts:592` makes `start` refuse that route. The seven importers of `pane-chain.ts` are the ones `trail/phases/phase-1.md` item 1 names. Re-derived this round: every verdict below, the narrowed sentence against `start` for each route, the four `from` texts of `## Rule changes` against both editions, and the other work items' frames on every remote branch.

The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `trail/phases/phase-1.md` and `trail/rounds/round-1.md` whole at `bc4e8d6a`. Both language keys of `agentory/config.json` read English, so no `pr.<lang>.md` is owed. No `agentory/parity.json` stands.

## Findings

None. The fix diff opens no finding, and each of round 1's closes holds.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the fix commit `2cf6edfd` narrows the head's sentence at `apps/desktop/src/daemon/pane-chain.ts:59` to "on every route but the direct one the chain command writes the work item's `routing.md` from it". The case at `apps/desktop/test/pane-chain.test.ts:35` pins the same string. The narrowed sentence is true for each route `choose-route` keeps. `start` refuses only `direct` (`apps/desktop/src/daemon/chain-command.ts:592`). For the review route, the route left to the orchestrator and the routes of the whole chain, it goes on to `declaredDirectory` (`apps/desktop/src/daemon/chain-command.ts:605`) and writes the routing (read). The framer's fold `fa55f8c3` carries the narrowing into `frame/design.md:29`, `:59`, `:90` and `:95`. The fix commit carries it into `changelog.md:5`. Each matches round 1's paste-ready text (read, in the word diff of `b6fe0e02..bc4e8d6a`). Round 1's search, run again at `bc4e8d6a`, prints those seven places of this work, each narrowed. It also prints round 1's own lines, the lines of other work items and of other code that the close names, and nothing new (executed: the `git grep` of round 1's finding 1 `evidence:` line). As round 1 said, that search is a sample. The paneHead docstring at `apps/desktop/src/daemon/pane-chain.ts:36-46` states no write of `routing.md`, so it owes no change (read).

The close's claim that the changed case pins the clause was shown again. In the round's clone at `bc4e8d6a`, the clause "on every route but the direct one " was deleted from `pane-chain.ts:59`. Then `node scripts/test-in-electron.mjs test/pane-chain.test.ts -t paneHead` exited 1 with 1 failed and 8 skipped, at `test/pane-chain.test.ts:33:40`, the `toEqual` of the last three lines (executed). That is the guard the case names. The file was then restored. Without the deletion, `node scripts/test-in-electron.mjs test/pane-chain.test.ts test/chain-command.test.ts` exited 0 with 2 files and 52 cases passed (executed). That matches the close's count at `2cf6edfd`.

```iadd
confirms: round-1#2
```
What holds: the fold `fa55f8c3` dates the plugin's behaviour in both `add` texts. `frame/design.md:99` now reads "in its release 0.42.1 as read on 2026-11-29, printed", with "told", "asked", "wrote", "enabled that release held" and "named". `frame/design.md:104` reads the same in Korean. Each is round 1's paste-ready text, and the rest of each paragraph stands as it was (read, in the word diff). The fold also dates *Alternatives considered* row 4 at `frame/plan.md:20`, as the close says. The close's `location:` line names `changelog.md:3`, which the fix commit `2cf6edfd` changed and not the fold. That line now reads "which in its release 0.42.1, as read on 2026-11-29, asked the route and wrote `routing.md`", and "enabled" (read). Round 1's search, run again at `bc4e8d6a`, prints `changelog.md:3`, `frame/design.md:99` and `:104`, all dated. It prints `frame/design.md:13` and `frame/plan.md:9`, which round 1 left as dated frame sections. It also prints `frame/plan.md:57` and `pr.md:6`, which match only on "asked the route", a word this round added. Those two state Owlery's defect, not the plugin's behaviour (executed). The close keeps `frame/questions.md:13` as Q1's question, not a statement of the plugin, and this round agrees (read).

What matched: the fix pass claimed that `frame/plan.md` *Phases* row 1's *Verified by* cell names no command for `test/chain-command.test.ts`, which imports `DIRECT_SAYS` from `pane-chain.ts`, and that the pass ran it. The import stands at `apps/desktop/test/chain-command.test.ts:12`, and the cell at `frame/plan.md:31` does not name the file (read). `trail/phases/phase-1.md` item 6 records the same omission as a departure, with the command the phase ran. The set a phase and a fix pass run is stated by `docs/testing.md:99`, "the files they changed and the files that read what they changed", and not by the cell. Phase 1's row is closed at `b01496e8`, and no phase is left for a crafter to plan from it. The two parties that built against it each ran the file. So this round weighs the cell as no finding. Whether the pass ran it is the pass's claim. This round's own run of the two `process` files at `bc4e8d6a` exited 0 with 52 passed (executed).

What matched: `eace6ecf` adds the `gaps.md:10` row. It labels the unit suite, the built-app suite, the broad gate and the whole project's typecheck at `2cf6edfd` as unverified, with the orchestrator at the broad gate as the answerer. Its list of the files the pass ran agrees with round 1's finding 1 close block (read). The label is honest. No party has run a broad command on the branch since `b01496e8`, and this round ran none.

What matched: the fold's new row of *Judgments of the run*, at `frame/plan.md:58`, keeps the three commits without an `IADD-Routing:` trailer that round 1's *Not judged* named. It gives its grounds: a rewrite would orphan the commits that round 1's `target:` and phase 1's Status name. `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared*, in the paragraph the row cites, says a work item's branch "is not rebased for any reason, because a rebase orphans the commits every round record names on its `target:` line". `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* holds the paragraph on the fold that the row cites (read, in the plugin's folder). The row says "the chain check refuses none of them". `chain_check.py --worktree` at `bc4e8d6a`, run before this record was written, printed no line about a trailer (executed). That answers round 1's *Not judged* row on the trailers.

What matched: each `from` of `## Rule changes` still stands once in its edition at the target (executed: `grep -c -F` on `frame/design.md:79`, `:84`, `:89` and `:94`, which printed 1 in the edition each names). After `git fetch --all --prune`, no frame on any remote branch but this one holds a `from` sentence of these four (executed: `git grep -l -F` with four phrases of them, over `agentory/threads/*/frame/design.md` at each remote branch). The fix diff changes only `to` texts.

What matched: `pr.md` quotes *Scope* items 1, 2 and 5 and *Judgments of the run* row 1. Each quote is still the text at its coordinate, since the fold changed the body of *Scope* item 1 and not its bold opening, and it appended the new judgment row after row 1 (read).

Two readings this round weighed and did not open as findings. First, where a `routing.md` already names the branch, `choose-route` prints its route (`apps/desktop/src/daemon/chain-command.ts:545-550`) and `start` writes no second routing. The narrowed sentence then says the chain command writes the routing from a route that a routing already holds. A session that acts on it still writes no `routing.md` of its own, so it does what the head asks. Second, `frame/design.md:29` now joins the clause "on every route but the direct one the chain command writes its `routing.md` from it" to the item with commas. It reads awkwardly but states the fact correctly.

This round leaves nothing open. What comes due is the orchestrator's broad run, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The unit suite, the built-app suite, the broad gate and the whole project's typecheck at `bc4e8d6a`. `gaps.md:7` and `gaps.md:10` label them `unverified`. This round ran two `process` files and no broad command (contract rule 2). | `gaps.md:7`, `gaps.md:10` | the orchestrator, at the broad gate |
| `daemon-word.test.ts` (`pty`) and `role-bundle.test.ts` (built app) at the target. The close of round 1's finding 1 says each ran alone under the machine's lock at `2cf6edfd`, and the code has not changed since. This round did not run them again, since the round's own run of the clause was enough to answer the close. | the close block of `trail/rounds/round-1.md` finding 1 | the orchestrator, at the broad gate |
| Whether a session in a real pane with the plugin enabled puts only the call `choose-route` printed and writes no `routing.md` before `start`. This is the issue's *Done when* 1. | `frame/questions.md:13` (Q1), `gaps.md:9` | the orchestrator, in the built app |
| `apps/desktop/test/pane-session.test.ts` under `pnpm run pane:run`. The machine rule of this round's spawn forbids that run. | `gaps.md:8` | the orchestrator |
| Whether the orchestrator filed the issues that `frame/design.md` *What the daemon could do beyond the issue* names. This is carried from round 1, where #467 stood for the `No default` spelling. This round did not search for the other three. | `frame/design.md:69-72` | the orchestrator, and the inspector |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/pane-chain.test.ts test/chain-command.test.ts`, in `apps/desktop` of a `git clone --no-local` of the branch at `bc4e8d6a` whose `node_modules` link to the worktree's | exit 0: 2 files and 52 cases passed in 32.6 s |
| The same clone with "on every route but the direct one " deleted from `src/daemon/pane-chain.ts:59` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/pane-chain.test.ts -t paneHead`, then `git checkout -- apps/desktop/src/daemon/pane-chain.ts` | exit 1: 1 failed and 8 skipped, at `test/pane-chain.test.ts:33:40`; the file was restored and `git status --short` showed only the two `node_modules` links |
| `git grep -l -F` on four phrases of the `from` sentences, over `agentory/threads/*/frame/design.md` of each remote branch after `git fetch --all --prune` | only this work item's frame on its own branch |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, before this record | exit 0; it named the verifying round owed for round 1's finding 1, the missing gate record and the missing inspection, and no refusal about a trailer. Run again with this record in the worktree, it exited 0 and named only the missing gate record and inspection |
