# Phase 4: 1795946049-the-orchestrator-judges-every-route

## What this phase found

### The frame, judged against the tree before the build

The phase was built on `bfce560e`. The frame and `trail/phases/phase-1.md` to `phase-3.md` were read at that commit.

- **`frame/design.md` *Scope* item 9 and *Data & interfaces* *The rule the orchestrator judges the route by* hold against the tree.** `role-bundle/agents/orchestrator.md` held the rule **The route is judged by what the review rounds would catch against what they cost** and the sentence "Name `whole` or `inspection` and nothing else: the review alone and the direct route are the person's choice, never yours, and Owlery refuses any other answer." `role-bundle/skills/inspection/SKILL.md` held the rows `route` and `reviewed` as *Grounding* quotes them. Phase 4's search printed the three lines opening with `<` that `trail/phases/phase-3.md` *What ran* names, and none opening with `>`.
- **`frame/plan.md` row 4's *Verified by* names `OWLERY_BACKGROUND=1 pnpm run test:app` at the phase's end.** The spawn of this phase withheld it, and `gaps.md` names it.
- **The lines of the frame that `trail/phases/phase-2.md` and `phase-3.md` name as contradicted by HEAD still stand unfolded.** They are `frame/design.md` *Scope* item 5's refusal of a worktree whose `decisions.md` differs from the head's, with *User scenarios* row 5's last sentence; *Scope* item 6's "after it commits the change"; the reader of the person's owed words, which the frame does not name; `docs/architecture.md` *Records are committed to the repository* and its twin; *Scope* item 8's list of the steps in the view alone; and `frame/plan.md` row 3 with *User scenarios* row 10, which name `test/inspection-state.test.ts` for `routeAt`. This phase changes none of them.

### Decisions settled while building

1. **The rule weighs the three grounds of *Data & interfaces*, and keeps #51's four conditions as the list under the third.** The second ground reads "Where a wrong result breaks a behaviour, data or a contract that another part or another program reads". The clause "that another part or another program reads" holds of all three. Grounds: read as "any behaviour", the second ground would send every change of behaviour to the whole Owl Chain, and the third ground could then never choose the inspection alone for a small, specified change that the repository's tests hold. Judged against `frame/design.md` *Data & interfaces* *The rule the orchestrator judges the route by* and issue #453's three grounds (`frame/design.md` *Grounding*, the row of #453).
2. **The example of `route: inspection` names a new change.** The old grounds named "One heading's words change in `src/renderer/view.ts`". Under the new rule's first ground, a heading's words are the person's eye and point to `direct`, so the example would teach the agent the judgment the rule now refuses. The new example is a rounding that a test holds, and its `grounds:` line opens with the ground that decided it, as the rule asks. Judged against the rule this phase writes.
3. **A second example shows `route: direct` with its `look:` line, and the case reads every route example through `chain.ts#routeJudgmentOf`.** The case asserts that the examples read as `inspection` with no look and `direct` with a look. So an example that the daemon's reader would refuse fails the case. Grounds: `frame/design.md` *Scope* item 9 asks that *The three forms of an answer* show `direct` with `look:`, and the reader is the one home of what an answer may hold. The paragraph after the examples states the reader's three refusals, in place of the removed sentence "Owlery refuses any other answer".
4. **The description and *Job* name the four routes in a sentence of their own**: "The route it judges is one of four: the whole Owl Chain, the inspection alone, the review alone and direct." The list of the three judgments keeps its commas. Grounds: `frame/design.md` *Scope* item 9 asks that both name the four routes. Written inside the list of three judgments, a list of four routes would give the reader two nested lists with one separator. Judged against `skills/writing-style/SKILL.md` *에이전트와 검사가 읽는 글은 한 가지로만 읽히게 쓴다*.
5. **The case pins the absence of the old sentence by "the person's choice" and "`whole` or `inspection` and nothing else", and not by the search's patterns.** The first run of phase 4's search after the build printed the case's own line of absences opening with `<`, since it held "the person's choice, never yours" and "Name `whole` or `inspection`". Such a line is of no kind `frame/design.md` *Kept lines* gives. Writing it into `frame/keep-4.txt` would add a kind, which is a departure from the frame. The wider words pin what *User scenarios* row 12 asks, that no sentence says the review alone and the direct route are the person's alone, and the search prints nothing. Judged against `skills/verify/SKILL.md` *An absence claim is only as good as the search behind it* and `frame/design.md` *Kept lines*.
6. **The row `reviewed` says what the step means at round 0 and at a round of 1 or more, and how the session knows a judged direct.** The session knows it from the `route` that `route` printed and from the `stands` that `choose-route` prints. Grounds: the routing's `route` block names no route (`record-blocks.ts#ROUTE_BLOCK`), the rows do, and `choose-route` reads the rows through `chain.ts#routeChoiceOf`, which gives `direct` for a judged direct from phase 3 on. Judged against `frame/design.md` *Scope* item 9.
7. **The route's rule says "This rule names no document of one repository, since it holds for every repository Owlery runs."** The rule names the policy documents the change touches, the records root and the routing's destination, and no path of one repository. The rule **A question is first decided from the code and the policy** still names `docs/` and the `agentory/` root's `config.json`. It is no part of *Scope* item 9, so this phase leaves it, and the hand-back names it for `agentory/follow-up.md`.
8. **`changelog.md` covers the four phases, holds no `### Process changes` table, and moves no version.** The work changes `apps/desktop/role-bundle/agents/orchestrator.md`, the definition the app ships for its orchestrator role, and no file that says how work runs in this repository, as `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/trail/phases/phase-2.md` decided for the crafter's definition. `frame/plan.md` *Operational impact* says the work moves no version.

### Each case shown red

The three cases were shown red against `bfce560e`'s documents, with this phase's test file and before either document was edited (executed):

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts -t "the step \`reviewed\` means|holds the orchestrator's definition for its three judgments"`: 2 failed and 26 skipped. "what the step `reviewed` means" failed on line 195, the row `reviewed`'s new sentence. "holds the orchestrator's definition for its three judgments" failed on line 274, the *Job*'s list of the judgments. The pin of the row `route`'s new sentence stands in the second case after those lines, and R08 below shows it red.
- The two pins of the four routes' sentence were added after `bcf04723` and run before the documents named the routes: `-t "holds the orchestrator's definition for its three judgments"` failed on line 299, "The route it judges is one of four".

Every sentence the cases pin as new behaviour was then broken by `agentic mutate`, one call each, with `--tests` naming the case alone with `-t` (executed). R01 to R10 ran at `bcf04723` and R11 at `8cd67ba0`, and each line number is the test file's at the commit its call ran at. Each line gives the break, the case that went red and its failing line:

- R01: "holds for every repository Owlery runs." made "holds for this repository.": line 297, the sentence that the rule names no document of one repository.
- R02: the head **Who decides that the work is done.** removed: line 297.
- R03: "Choose `direct` only where the first two grounds both point to it." removed: line 297.
- R04: "Where the person delegated the merge to Owlery" made "Under a delegated merge": line 297.
- R05: the `look:` line of the `direct` example removed: line 303, where `routeJudgmentOf` refuses with "a judgment of direct names what the person looks at on a `look:` line, and the answer holds none".
- R06: "The review alone and the direct route are the person's choice." added before **The rounds are converging**: line 299, the absence of "the person's choice".
- R07: the `direct` example's `route: direct` made `route: review`: line 303, where `routeJudgmentOf` refuses a `look:` line under `review`.
- R08: the row `route`'s sentence on the step removed: line 343.
- R09: the row `reviewed`'s sentence on a judged direct removed: line 195.
- R10: the row `reviewed`'s "At round 0, the route takes no review round either." removed: line 195.
- R11: the *Job*'s "the review alone and direct" made "and the review alone": line 299.

Each of the 11 breaks read `red`, its baseline passed, and `git status --short` showed the two documents as committed after the last one (executed). The script and each run's output stand in this phase's scratch directory, `mutate.py`, `mutate-summary.txt` and `mutate/R01.txt` to `mutate/R11.txt`.

### What ran

Each run was from `apps/desktop`, one command at a time, and each after `ps` showed no other worktree's `agentic gate`, screenshot run or test run (executed).

- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts`: 28 passed, at the tree `bcf04723` commits, and again at the tree `8cd67ba0` commits. The file's built-app cases ran among the 28, the case that builds the bundle twice and compares it with `role-bundle/` among them.
- `node scripts/test-in-electron.mjs test/workflow.test.ts`: 9 passed, at each of the same two trees. The file reads the frontmatter of `agents/orchestrator.md` through `workflow.ts#loadWorkflow`, and this phase changes that frontmatter's description. It is the one `logic` file that reads a changed path.
- `tsc -p <scratch>/tsconfig.json`, a scratch config over `test/role-bundle.test.ts` alone: exit 0.
- `node scripts/documents-check.mjs` from the repository's top: "The documents' leg passed: 8 documents, each with its Korean twin."
- Phase 4's search against `frame/keep-4.txt`, at the tree `8cd67ba0` commits: it printed nothing and exited 0. The phase removed the three lines that opened with `<`, which no keep file held, and wrote no line of a kept kind, so the keep file is unchanged.

The other test files that open the bundle's folder, `test/claude-adapter.test.ts`, `test/chain-command.test.ts`, `test/pane-chain.test.ts` and `test/heavy-run.test.ts`, were not run, since the spawn named `test/role-bundle.test.ts` and the `logic` files alone. `gaps.md` names them.
