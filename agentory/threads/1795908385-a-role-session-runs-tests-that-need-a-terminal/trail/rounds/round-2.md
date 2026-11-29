# Review round 2: 1795908385-a-role-session-runs-tests-that-need-a-terminal

```iadd
target: d6134a83, fixes 0e55c998..d6134a83
```

This round verifies the fixes of round 1. It reviewed the code of `git diff 0e55c998..d6134a83`: `apps/desktop/role-bundle/agents/crafter.md`, `apps/desktop/test/role-bundle.test.ts` and `apps/desktop/test/role-session.test.ts`. It read whole at `d6134a83` `routing.md`, the three frame files, `gaps.md`, `changelog.md`, both phase records and `trail/rounds/round-1.md`. No `pr.md` or `pr.<lang>.md` stands at the target, and no `agentory/parity.json` is declared. The runs ran in a `git clone --no-local` of the branch at `d6134a83`, under the round's scratch directory `<scratchpad>/1795908385-a-role-session-runs-tests-that-need-a-terminal/round-2/`. Its dependencies are links to the worktree's `node_modules`.

Carried from round 1, not established again: the socket grant names the session's scratch folder alone (`apps/desktop/src/daemon/adapters/claude.ts:156`), which the range does not change. `Daemon#makeScratch` makes the folder at `<run folder>/scratch/<id>-<six characters>`; this round's run printed `run/scratch/1-sJV5jU` (executed). Round 1's rows of `## Not judged` stand, and they are not written again below: the number of `pty` files that would run in the sandbox, a hard link on the real CLI, and `role:refusal` with `role:refusal:inspector`.

The spawn asked two things. First, whether the rewritten crafter paragraph can still be read as licence to skip a runnable test. It cannot. Each run of a file is in the prompt's `TMPDIR` form. A socket refusal met without that form sends the file back to be run again, and the `gaps.md` row quotes the line of the run in that form (`crafter.md:176-198`, read). The one sentence that leaves a file without a run is the testing document's list, and round 1 judged it a choice with grounds (`frame/plan.md:35`). This round considered one more reading: a file that fails on a defect of its own while its run prints a refusal from elsewhere. The paragraph sends a file to the gate where "the sandbox refuses" it, and the row quotes "the line ... that shows the refusal". So a careful crafter reads the refusal as the cause of the failure, and no finding stands on that reading. One sentence carries a second reading that is wrong, and finding 1 holds it. Second, whether the new `role:refusal:crafter` checks hold the outside connection's refusal and can fail. They do, on the real CLI (`## Confirmations`, `round-1#4`).

Not a finding, since it only reads badly: scenario 1's *Verifiable how* cell (`frame/design.md:72`) runs "the refusal of the worktree's bind" into "A connect to a socket outside the scratch folder is refused" with no full stop between them. It also states that sentence as an outcome rather than as what the case reads. In `gaps.md`, the row for `agentic mutate` and for a run of `role:refusal:crafter` with the grant widened (`gaps.md:15`) names two runs that this round made, in `## Probes`. Whoever writes `gaps.md` can mark that row `closed` and cite this record.

## Findings

### 1. The crafter's paragraph says "only one the sandbox refuses in that form goes to the broad gate", which also reads as a count of one file

```iadd
severity: should
location: `apps/desktop/role-bundle/agents/crafter.md:188-189`, `apps/desktop/test/role-bundle.test.ts:374`
evidence: read `apps/desktop/role-bundle/agents/crafter.md:176-198`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:57`, `apps/desktop/test/role-bundle.test.ts:363`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/changelog.md:8`; executed `git grep -n -F "only one the sandbox refuses" d6134a83 -- .` and `git grep -n -E "only a (file|test) (the sandbox refuses|whose run in that form)" d6134a83 -- apps agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal`
regression: round-1#1
```

Why it matters: the sentence "Of the files you run, only one the sandbox refuses in that form goes to the broad gate." is the paragraph's rule for which files leave the narrow run. It has two readings. "one" can be the pronoun for a file, which is what the fix meant. It can also be the number, "only one file goes to the broad gate". Under the second reading, a crafter whose narrow set holds two files the sandbox refuses has a rule for one of them. It must chase the other as a defect or bend it to pass, which are the two acts the paragraph forbids. The sentence after it ("write each file you leave") points the other way, so a reader has to choose between the two. `skills/writing-style/SKILL.md` *에이전트와 검사가 읽는 글은 한 가지로만 읽히게 쓴다* holds an agent definition to one reading. The frame, as `d6134a83` folded it, says "only a file the sandbox refuses in that form goes to the gate" (`frame/design.md:57`), and the fix wrote "only one the sandbox refuses", so the defect came from the pronoun "one" standing where the frame has "a file". The case's name says "only a file whose run in that form is still refused goes to the broad gate" (`role-bundle.test.ts:363`), and the fix pass's own close of round 1's finding 1 paraphrases the sentence as "only a file the sandbox refuses in that form goes to the gate". `changelog.md:8` says "Only a test whose run in that form still meets one of those refusals goes to the broad gate".

The first search printed `role-bundle.test.ts:374` and round 1's close, `round-1.md:54`, which records what the pass wrote and stays. It misses `crafter.md`, where the sentence wraps across lines 188 and 189. The second search printed `frame/design.md:57` and `role-bundle.test.ts:363`, which already say "a file". A search on words is a sample. The snippet below covers the definition and the case's pin. The fix pass owes the pin a red run against the definition as it stands.

```markdown
command is changed to reach past the sandbox. Of the files you run, only
a file the sandbox refuses in that form goes to the broad gate. Run the rest
```

```ts
      "Of the files you run, only a file the sandbox refuses in that form goes to the broad gate.",
```

### 2. *Scope* item 6 keeps the sentence "A test whose run meets one of those refusals is not worked around", which the case holds absent from the definition, beside the clause that corrects it

```iadd
severity: should
location: `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:57`
evidence: read `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:57`, `agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal/frame/design.md:77`, `apps/desktop/test/role-bundle.test.ts:379-380`, `apps/desktop/role-bundle/agents/crafter.md:176-198`; executed `git grep -n -F "A test whose run meets one of those refusals" d6134a83 -- apps agentory/threads/1795908385-a-role-session-runs-tests-that-need-a-terminal ':!*/trail/rounds/*'`
regression: round-1#1
```

Why it matters: *Scope* item 6 states what the definition's paragraph says, and scenario 6 holds the definition to it: "then it holds the paragraph of *Scope* item 6" (`design.md:77`). The item still states "A test whose run meets one of those refusals is not worked around, and no code or test is bent to pass it". The definition no longer holds that sentence. The case asserts that it is absent, because it "let any refused run leave its test, the prompt's form unrun" (`role-bundle.test.ts:379-380`). So the frame says the definition holds a sentence that the target holds absent. Round 1's finding 1 named `design.md:57` among the places the fix owed the clause. The fold in `d6134a83` added the clause as a new sentence at the end of the item, "A socket refused in a run without the prompt's `TMPDIR` form is run again in that form ...". It left the sentence it corrects in place, so the defect came from writing the correction beside that sentence rather than in its place. Contract rule 19 says a correction written beside the sentence it corrects leaves both for the next reader to choose between. The inspector reads *Scope* item 6 against the definition. It meets the sentence missing, a case that forbids it, and a later sentence that qualifies it, and it has to work out which of the three the work means. The item also still says "the line of the run that shows the refusal" where the definition says the line of its run in that form. It places the sentence on a document's list after "In a pane's session the paragraph does not apply", away from the sentence it qualifies.

The search printed `design.md:57` and `role-bundle.test.ts:380`, the case's absence check, which stays. A search on words is a sample. The snippet rewrites item 6 whole, in place. `frame/design.md` is the framer's file, so the orchestrator folds it. It also covers the scratch sentence the fold appended, which belongs to the definition's other paragraph.

```markdown
6. **The crafter's definition says which tests it leaves to the broad gate, and how it reports them.** The role bundle's `agents/crafter.md` gains one paragraph, in the place the proofer's and the inspector's paragraph on where commands run holds in their definitions. In a role session of the daemon the crafter's commands run in the sandbox. The system refuses them a terminal device, every host but the loopback, a Unix socket outside the scratch folder, and the reading of other processes (`ps`, `sysctl`). The crafter runs each file of its narrow set in the prompt's `TMPDIR` form, which is the prompt's own and reaches past nothing, and runs a file again in that form where a run without it met a socket refusal. A test whose run in that form still meets one of those refusals is not worked around, and no code or test is bent to pass it. Only a file the sandbox refuses in that form goes to the broad gate. The crafter runs the rest of its narrow set, and writes each file it leaves as one row of `gaps.md` *Not verified*: the file, the line of its run in that form that shows the refusal, and, as who must answer, the broad gate, which the daemon runs outside any role session. Where the repository's testing document names the tests a role session leaves, the crafter leaves those without running them, and the row's Item cell quotes that document's sentence in place of a refused line. In a pane's session the paragraph does not apply. The definition's paragraph on the crafter's scratch also says that in a role session of the daemon its scratch directory of rule 17 is the scratch folder its prompt names, and that in a pane's session it stands where that paragraph says.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the paragraph no longer lets a socket refusal met without the prompt's form count as a reason to leave a test. It no longer reads that form as the forbidden change: "A socket refused to a run made without that form is no reason to leave its test: run the file again in that form." and "no other command is changed to reach past the sandbox" (`apps/desktop/role-bundle/agents/crafter.md:176-198`, read). `changelog.md:8` states the same rule. Each sentence the fix changed is pinned: `agentic mutate` over the definition gave 9 mutants, 9 red, against `role-bundle.test.ts` (executed, `## Probes`). Mutants 1 to 7, one for each sentence the fix wrote or reworded, each failed at `role-bundle.test.ts:378` on that sentence's line. A tenth mutant kept every new sentence and added the old one back. It failed at `role-bundle.test.ts:380`, the absence check alone, so that guard is seen red apart from the others. Finding 1 above, on the sentence's count reading, and finding 2, on the frame's line, are new defects of the fix and its fold. They do not reopen what this finding asked: the licence it named is gone from the definition, the case and the changelog.

```iadd
confirms: round-1#2
```
What holds: `crafter.md:122-124` says "In a pane's session it stands there. In a role session of the daemon your scratch directory of rule 17 is the scratch folder your prompt names.", which is the clause `proofer.md` and `inspector.md` carry (read). Mutant 8 changed the second sentence and failed at `role-bundle.test.ts:388`. Mutant 9 removed the pane's sentence and failed at `role-bundle.test.ts:145`, the check that a paragraph naming the daemon names the pane beside it (executed, `## Probes`). `changelog.md:5` states it (read).

```iadd
confirms: round-1#3
```
What holds: the two `change` operations stand in `## Rule changes` at `frame/design.md:129-138` with the paste-ready text (read). Each `from:` line stands once in its file: `grep -c -F` printed 1 over `docs/architecture.md` and 1 over `docs/architecture.ko.md` (executed). `claude.ts:542` puts the session's scratch folder in `allowRead` whatever the role, so the two `to:` lines state the target (read).

```iadd
confirms: round-1#4
```
What holds: the crafter's command connects from its scratch folder to a socket the case binds in the run folder, by `../../outside.sock` and through `outside-link`, and the case holds both refused and neither answered (`apps/desktop/test/role-session.test.ts:134-139`, `:329-345`, `:421-423`, read). `OWLERY_ROLE_REFUSAL=crafter node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=default` in the clone at `d6134a83` passed on Claude Code 2.1.332, 1 test and 1 skipped. The command printed `the outside socket refused ../../outside.sock: connect EPERM ../../outside.sock` and `the outside socket refused outside-link: connect EPERM outside-link` (executed). The same run, with the clone's `sandboxOf` widened to name the run folder in `allowUnixSockets` beside the scratch folder, failed at `role-session.test.ts:421`. The command printed `the outside socket answered ../../outside.sock` and `the outside socket answered outside-link`, and every earlier assertion of the case passed (executed, `## Probes`). So the guard the assertions name is the socket rule. The file rules, which refuse the run folder's read in both runs, do not hold the connection, and no second guard keeps the case green. This is the run on the real CLI that `gaps.md:15` left to the orchestrator.

What matched: `gaps.md:12` claims that `claude-adapter.test.ts`, `chain-command.test.ts` and `workflow.test.ts` hold no sentence the pass changed. `git grep -n -F` on "A test the sandbox refuses", "scratch directory of rule 17 is the scratch folder" and "reaches past nothing" over `apps/desktop/test` at `d6134a83` printed lines of `role-bundle.test.ts` alone (executed, a sample).

What matched: `role-bundle.test.ts` whole and alone in the clone at `d6134a83`, 25 of 25 passed (executed). The case added at `role-bundle.test.ts:385-389` is the only case that reads the crafter's scratch sentence. The group's case at `:332` reads the proofer's and the inspector's, so the new case covers what its group does not.

What matched: the two `change` operations added to `## Rule changes` name `docs/architecture.md` *Agent adapters* and its Korean edition. Of the release's other frames at the target, neither names that section (executed, `grep -n -F` of each heading over `1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md` and `1795891292-the-daemon-reads-git-fewer-times/frame/design.md`). `origin/release/v0.3.0` holds no commit the branch lacks (executed, `git log HEAD..origin/release/v0.3.0`).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the documents' leg at the target: `unverified`. This round ran `role-bundle.test.ts` and the crafter's refusal case alone, per contract rule 2 | the branch at `d6134a83` | the orchestrator, at the broad gate |
| `OWLERY_BACKGROUND=1 pnpm run test:app` at the target, which the spawn excluded | the branch at `d6134a83` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs test/role-bundle.test.ts` in `apps/desktop` of the clone at `d6134a83` | 25 of 25 passed |
| `agentic mutate apps/desktop/role-bundle/agents/crafter.md --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/role-bundle.test.ts -t 'crafter\|reads true in both launches'"` with nine `--replace` pairs, the same environment: 1 "the folder: run each file of your narrow set in that form." to "the folder."; 2 "reaches past nothing" to "reaches past the sandbox"; 3 "is no reason to leave its test" to "is a reason to leave its test"; 4 "A test whose run in that form still meets" to "A test whose run meets"; 5 "and no other" to "and no"; 6 "refuses in that form goes" to "refuses in any form goes"; 7 "in that form that shows the refusal" to "that shows the refusal"; 8 the scratch sentence's "is the scratch folder your prompt" to "stands there too, and not in the folder your prompt"; 9 "In a pane's session it stands there." removed. Each pair was then run alone to read its failing line | the baseline passed; `9 mutants, 9 red, 0 SURVIVED, 0 with no verdict`. Run alone, mutants 1 to 7 failed at `role-bundle.test.ts:378`, each on the sentence it changed; mutant 8 at `:388`; mutant 9 at `:145`. `git status` of the clone was clean after them |
| `agentic mutate` on the same file and tests, one pair: "A test whose run meets one of those refusals is not worked around." inserted before "Of the files you run" | red at `role-bundle.test.ts:380`, the case's absence check, with every sentence it reads present |
| `OWLERY_ROLE_REFUSAL=crafter ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=default` in `apps/desktop` of the clone at `d6134a83` | passed on Claude Code 2.1.332, 1 test and 1 skipped. The command printed `the socket in the scratch folder answered`, `the worktree refused the socket: listen EPERM: operation not permitted probe.sock`, `script: openpty: Operation not permitted`, `the outside socket refused ../../outside.sock: connect EPERM ../../outside.sock` and `the outside socket refused outside-link: connect EPERM outside-link` |
| The same command, with the clone's `apps/desktop/src/daemon/adapters/claude.ts:156` edited to `allowUnixSockets: [scratch, scratch.replace(/\/scratch\/[^/]+$/u, "")]`, which names the run folder beside the scratch folder; the edit was reverted after the run | failed at `role-session.test.ts:421`; the command printed `the outside socket answered ../../outside.sock` and `the outside socket answered outside-link`, and the worktree's bind was still refused. The case's kept run folder of this run under the system's temporary folder was removed after it |
