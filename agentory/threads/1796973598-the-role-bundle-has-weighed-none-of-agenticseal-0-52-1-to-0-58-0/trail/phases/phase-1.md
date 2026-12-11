# Phase 1: 1796973598-the-role-bundle-has-weighed-none-of-agenticseal-0-52-1-to-0-58-0

## What this phase found

### Choices taken from rows left to the build

These are for the proofer, from the three `left to the build` rows of `frame/plan.md` *Alternatives considered*.

- **Where each new sentence stands.**
  - `skills/implement/framing.md`: the three checklist items follow **What a check of the tree holds a phase's commit to.** as the checklist's last items. The two sentences on the work item's own pull request and on Claude Code's run close the later-act part of the paragraph opening **A phase is verified by its suites, and each promise by a run on the real path.** Step 4's clause on a symptom replaces "a bug's cause" in place.
  - `agents/framer.md`: the two new sentences stand inside the rule opening **A fix of a symptom is framed only after what produces the symptom is named.** The sentence on a producer no read shows follows the rule's first sentence. The sentence on a producer the issue asks to change follows the sentence on a producer inside the repository.
  - `templates/records/sdd-plan.md`: the clause on a commit stands in the placeholder of *Overlap with the release*.
  - `docs/forms/the-rule-changes.md`: the sentence on two designs closes the `from` bullet.
  - `skills/implement/SKILL.md`: the rule on a new case replaces the bold-lead paragraph of *2. Implement test-first, and let each rule name its test*. The phase record's paragraph of *3. The SDD file set* is rewritten in place.
  - `skills/verify/SKILL.md`: the rule on a suite's command is a paragraph of its own. It stands after the note under the table of *Scope: cheap and often, broad and once* and before **A test file reads a path when its cases open it, import it or load it, directly or through another test file.**
- **Words that are not AgenticSeal's.** Each stays inside what its *Scope* item states.
  - The number item's examples of a limit add "a machine's cores", which `CLAUDE.md`'s rule of #1070 names. AgenticSeal's "parallel jobs" reads "jobs at once".
  - The commit item has the framer run `git for-each-ref` "before your session ends", where AgenticSeal says "before you commit the frame". Grounds: Owlery commits the framer's files after its session (`agents/framer.md` *Job*).
  - The later-act sentences name Claude Code where AgenticSeal says "the harness". They give the run to the person, as *Scope* item 1 states, since the session that takes the run starts an agent.
  - The verify paragraph leaves out AgenticSeal's count of calls from its #1926. That count is AgenticSeal's measurement, which `frame/design.md` *Grounding* keeps apart from Owlery's.
  - `skills/implement/SKILL.md` writes "the choice of the party that builds" where AgenticSeal writes "the builder's". Grounds: no other sentence of the bundle's skill names a party as the builder, and its case refuses a sentence addressed to you.
- **How a text cites another.** Each citation is by its lead. The framer's rule is cited by its opening sentence. The checklist item is cited by its bold lead inside its section.
- **Where the cases stand.**
  - S2, S3 with S13, and S5 are three new cases at the end of `apps/desktop/test/role-bundle-frame.test.ts`.
  - S4 joins the case on a fix pass's read in `apps/desktop/test/role-bundle-review.test.ts`, which held the cited lead before.
  - S6 is one assertion in the crafter's case of `apps/desktop/test/role-bundle-texts.test.ts`, beside the other sentences of `skills/verify/SKILL.md` that case reads.
  - Every file stays under the guide of 800 lines:

```
node scripts/file-sizes-notice.mjs --grew cc36ab87
No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with cc36ab87.
```

### Gaps of the frame filled, and departures

- **A further statement of *Scope* item 6's rule.** `skills/verify/SKILL.md` *2. Able to fail* said a new test was observed failing against the pre-change code. That statement covers no test of a unit the change adds. Neither *Scope* nor *Grounding* fact 9 names it. The build added the break of such a unit to that sentence, citing *A unit: a break by hand*. Grounds: contract rule 19. Reader: the proofer.
- **A further pin, and a removal the frame did not name.** `apps/desktop/test/role-bundle-shared-skills.test.ts` pinned the old placeholder sentence of `templates/records/sdd-plan.md` *Overlap with the release*, "stated with the date or the commit it was read at". `frame/design.md` `## Removes` and *Grounding* fact 9 name three bundle test files, and not this one. The phase's set of test files that read the changed paths failed on it. Commit `2ba877a1` rewrites the pin to the new sentence, as *Scope* item 14 has each rewritten sentence's pin rewritten. Reader: the proofer.
- **Left standing: the contract's rule 15.** `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` rule 15 names two ways to show a case red: against the old code, or with the sentence the case pins deleted. It does not name a break of a unit the change adds. The rule does not contradict *Scope* item 6, since it forbids no break. A reader of rule 15 alone still finds the break nowhere. `frame/design.md` *Scope*, Out, says the contract takes no sentence, so the build left it. Reader: the proofer, and the orchestrator, which decides whether a correction row is owed.
- **The case on who acts in the review skill strips no cited lead now.** That case in `role-bundle-review.test.ts` took the old crafter lead out of `skills/implement/fix-pass.md` before it searched for "you". The lead of H6 holds no "you", so the strip went. Reader: phase 3's builder. Phase 3 rewrites the title of `skills/code-review/SKILL.md`, which the same case pins.

### Seen red

The nine cases this phase added or rewrote in the three bundle test files were seen red against the bundle's texts as `cc36ab87` holds them. The test files stood at `d993839b`. The texts were reached as contract rule 22's first way states, with a scratch index: `restore --source=cc36ab87 -- apps/desktop/role-bundle` before the run, and `restore --source=HEAD` after it. The run printed `Tests  9 failed | 54 passed (63)`.

```
pnpm run test test/role-bundle-frame.test.ts test/role-bundle-review.test.ts test/role-bundle-texts.test.ts
 ELIFECYCLE  Test failed. See above for more details.
```

The rewritten pin in `role-bundle-shared-skills.test.ts` was seen red the same way. Only `apps/desktop/role-bundle/templates/records/sdd-plan.md` was restored, and the test file stood at `2ba877a1`. The run printed `Tests  1 failed | 9 passed (10)`.

```
pnpm run test test/role-bundle-shared-skills.test.ts
 ELIFECYCLE  Test failed. See above for more details.
```

The phase adds no unit of code. It changes texts and the cases that read them, so no break by hand is owed.

### The suites at `2ba877a1`

Each command ran in `apps/desktop`. The test files are the 58 files outside the layer `app` that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths `git diff --name-only cc36ab87 HEAD` named. That listing also named five built-app files, and `test:app` ran them.

```
pnpm run test $(cat <scratch>/unit-files.txt)
  logic, process, daemon, pty: 64.7 s across, 427.7 s of files 8 at once, a bound of 53.5 s and 11.2 s above it; the last to start test/daemon-role-sessions-panes.test.ts at 50.2 s, the longest test/chain-command-stages.test.ts, 53.6 s
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
  app: 102.1 s across, 478.5 s of files 6 at once, a bound of 79.8 s and 22.3 s above it; the last to start test/memory.test.ts at 74.7 s, the longest test/work-item-form-choice.test.ts, 35.4 s
```

```
pnpm run typecheck
> tsc --noEmit
```

The first command exited 0 with `Test Files  58 passed (58)`, and the second exited 0 with `Test Files  39 passed | 5 skipped (44)`. `test/screenshots.test.ts` was among the skipped files. It runs only under the screenshot command, and the `screenshots` entry of `Check inputs` selects no path this phase changed. The typecheck exited 0.

### Census of the old lead

The old crafter lead stands in no tracked file outside the work item's directory. The search below joins each file's lines, since a citation can wrap across lines, and printed nothing at `2ba877a1`:

```
for f in $(git ls-files | grep -v '^agentory/threads' | grep -E '\.(md|ts|mjs|json|py)$'); do perl -0777 -ne 'my $t=$_; $t=~s/\s+/ /g; print "$ARGV\n" if $t=~/Before you hand back, your range/' "$f"; done
```

Before the first edit, at `cc36ab87`, the same loop with a count in place of the file's name named seven files: `apps/desktop/role-bundle/agents/crafter.md`, `apps/desktop/role-bundle/agents/orchestrator.md`, `apps/desktop/role-bundle/skills/implement/SKILL.md`, `apps/desktop/role-bundle/skills/implement/fix-pass.md`, `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle-review.test.ts` and `apps/desktop/test/role-bundle-texts.test.ts`. So the search finds the lead where the lead stands.

### For the next phases

- The lead of H6 stands in `agents/crafter.md`, and every citation of the crafter's rule names it.
- The case on citations in `role-bundle-texts.test.ts` passes at `2ba877a1`.
