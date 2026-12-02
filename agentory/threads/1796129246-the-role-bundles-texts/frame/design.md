# Design: the role bundle's texts (#529, #541)

## Grounding

The tree as read at `34cc00aa`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | Owlery's code runs the broad gate: the daemon in a chain it runs, and the chain command in a pane. So the owner that *Scope* items 3 and 4 name is Owlery (A6 of `frame/plan.md`). |
| `docs/iadd.md` *What Owlery takes from each principle*, row 5 | The same owner, stated as "Owlery's code runs the broad gate and reads its exit code". |
| `CLAUDE.md` *Work items across sessions and machines*, the rule on heavy checks | A work item that commits no shot runs the screenshot run at no merge. The bundle's texts are brought to this rule, and no rule of the policy root changes (`## Rule changes`). |
| `docs/architecture.md` *Overall layout*, the rule on a file's size | A test file under `apps/desktop/test` stays under 1,000 lines, and a file past 800 lines is named for the proofer to judge. This bounds where *Scope* item 5 places its cases. |
| `docs/testing.md` *The runs of a work item* | A built-app file reads the built app, so a change of `apps/desktop/role-bundle/` owes the heavy command `test:app`. This fixes phase 1's *Verified by*. |

| # | Fact | Label and source |
|---|---|---|
| G1 | The statements of the heavy-runs rule in the bundle and in the daemon's prompts. Three state the merge's exception: `apps/desktop/role-bundle/agents/crafter.md` *Order of work* step 4; `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, in the paragraph after the table of what can fail; and the last sentence of the block that `heavyRunsLines` of `apps/desktop/src/daemon/chain/prompts.ts` writes. `crafter.md` step 9 cites step 4. One states the runs without the exception: the opening paragraph of `apps/desktop/role-bundle/skills/implement/fix-pass.md`. This list is a sample under contract rule 12, made by searching for the words `heavy run`, `heavy command`, `input changed`, `commits no shot` and `screenshot run`. | executed: `grep -rn -i` with those words over `apps/desktop/role-bundle` and `prompts.ts`; each hit read |
| G2 | The statements of who runs the broad gate. These name Owlery: `skills/verify/SKILL.md` in its opening paragraph and under the table of *Scope: cheap and often, broad and once*; `agents/inspector.md` *Job* and *Owlery holds that the gate passed on the audited commit's input*; `docs/forms/the-inspection.md`; the invariant table of `skills/core/SKILL.md`; the `gate` row of `skills/inspection/SKILL.md`, where the chain command runs it; `agents/crafter.md` *Rules*, *A test the sandbox refuses is left to the broad gate, and named.*, where the daemon runs it; and `README.md`. These name the orchestrator: the heading of rule 2 of `skills/agent-contract/SKILL.md`, and `agents/proofer.md` *Rules*, the paragraph *The broad gate is not yours, and its label is.*, which says "what comes due is the orchestrator's broad run". `prompts.ts` names no owner. This list is a sample under contract rule 12, made by searching for `broad gate`, `broad run` and `gate`. | executed: `grep -rn -i` with those words over `apps/desktop/role-bundle` and `prompts.ts`; each hit read |
| G3 | The bundle's orchestrator agent answers the judgments the daemon asks of it and runs no command that asks for permission, and Owlery's code runs the order of the chain, the gate's stage among it. So no launch has the orchestrator run the gate. | read: `apps/desktop/role-bundle/agents/orchestrator.md` *Job* |
| G4 | `agents/crafter.md` *Never* holds "Name any party as the runner of the broad gate." AgenticSeal 0.45.0's crafter holds the same line, and rule 2's body has the hand-back name the broad gate itself as the answerer. The line governs what the crafter writes and gives the gate to no role. | read: `apps/desktop/role-bundle/agents/crafter.md` *Never*; AgenticSeal 0.45.0 `agents/crafter.md` *Never* |
| G5 | The bundle words the case of `## Scope confirmation` without a rung: "Where a work item has no `plan.md`, `## Scope confirmation` holds the one line that replaces it." No other text of the bundle holds `rung` or `ladder`. | read: `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*; executed: `git grep -n -i -e ladder -e rung -- apps/desktop/role-bundle` |
| G6 | No program reads `## Scope confirmation` or the gaps template. Only the crafter's definition and the implement skill name the template. | executed: `git grep -n -i -e second-rung -e 'rung work' -e 'Scope confirmation' -- . ':!agentory/threads/'`, and `git grep -n sdd-gaps` over `apps`, `pr-check` and `scripts` |
| G7 | A crafter at a fix pass is launched as the bundle's agent `crafter`, whose definition is `agents/crafter.md`. Its rules file holds `skills/core/SKILL.md`, `skills/agent-contract/SKILL.md`, `skills/implement/SKILL.md` and `skills/implement/fix-pass.md`, and not `skills/verify/SKILL.md`, which it reads in the bundle's folder where a step asks. So a citation of `agents/crafter.md` step 4 from `fix-pass.md` points to the definition that session runs as. | read: `apps/desktop/src/daemon/adapters/claude-roles.ts`; the case of `apps/desktop/test/claude-roles.test.ts` that lists each stage's documents |
| G8 | The texts that change are pinned as follows. `apps/desktop/test/role-bundle.test.ts` pins fix-pass.md's present sentence, and `crafter.md` steps 4 and 9. `apps/desktop/test/role-bundle-review.test.ts` asserts that `docs/forms/the-inspection.md` lacks "the orchestrator's broad run". `apps/desktop/test/chain-prompts.test.ts` pins the prompt's sentence. No case pins rule 2's heading, the template's placeholder or proofer's sentence. | executed: `grep -rn` for each changed text over `apps/desktop/test` |
| G9 | At `34cc00aa`, `role-bundle.test.ts` holds 787 lines and `role-bundle-review.test.ts` holds 143. | executed: `wc -l` |
| G10 | The bundle's `README.md` *Where the files come from* says that no text of the bundle outside its notice cites a file the bundle does not hold. So the new text of `fix-pass.md` cites a bundle file and no unit of the daemon's code. #564's citations command reads the files under `apps/desktop/role-bundle` (its `frame/design.md` H1, read at `origin/refactor/564-importers-and-comments-still-name-the-old-paths` on 2026-12-01). | read |
| G11 | The search of phase 1 prints three lines at `34cc00aa`, and each is a line that *Scope* items 2, 3 and 4 change: the template's placeholder, rule 2's heading and proofer's sentence. So the search can fail, and it keeps no line. | executed: the search phase 1's *Verified by* cell in `frame/plan.md` names, at `34cc00aa` |
| G12 | `Check inputs` of `agentory/config.json` selects `apps/desktop/role-bundle/` for `test:app`, and selects no path this work changes for `screenshots`. | read: `agentory/config.json` |

## Scope

In:

1. `apps/desktop/role-bundle/skills/implement/fix-pass.md`, the opening paragraph under *implement, the fix pass*. The clause on the heavy runs that the pass's prompt ends with cites `agents/crafter.md` step 4 for which runs the pass owes. It no longer states that set itself (A1 of `frame/plan.md`). Scenario S1.
2. `apps/desktop/role-bundle/templates/records/sdd-gaps.md` *Scope confirmation*. The placeholder states its case as a work item with no `plan.md`, in the words of G5, and names no rung. Scenario S2.
3. `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, the heading of rule 2. It names Owlery as the broad gate's owner, the owner `skills/verify/SKILL.md` already names (G2). Scenario S3.
4. `apps/desktop/role-bundle/agents/proofer.md` *Rules*, the paragraph *The broad gate is not yours, and its label is.* What comes due after a round that leaves nothing open is Owlery's run of the broad gate, then the inspector's stage. The paragraph no longer names an orchestrator's broad run. This is the second instance of #541's class that G2 lists. Scenario S3.
5. Cases that hold S1 to S3, in `apps/desktop/test/role-bundle.test.ts` as #541's *Done when* asks. The present pin of fix-pass.md's sentence (G8) is rewritten in place.

Out, with why:

- `skills/verify/SKILL.md`. It already names Owlery in both places it names an owner (G2), so #541's second *Done when* item asks nothing of it beyond the case.
- `agents/crafter.md` step 4, step 9 and *Never*'s line on the broad gate's runner; `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*; and `prompts.ts`. Step 4, the verify skill and the prompt already state the exception, and step 9 cites step 4 (G1). The *Never* line gives the gate to no role, so it agrees with rule 2's new heading (G4). `frame/plan.md` A4 weighs keeping these statements against replacing them.
- The policy root and `CLAUDE.md`. They already state both rules (*Grounding*). This work brings the bundle to them.
- The bundle's `README.md`, whose notice says the taken documents still name the orchestrator's acts. Other sentences, as in `skills/core/SKILL.md`, still do, so the notice stays true.
- A mechanism that finds every statement of one rule across the bundle's texts. Whether two sentences state one rule is meaning, which no script reads. *What the daemon could do beyond the issue* names it as an issue to file.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The fix pass's heavy runs | Given a crafter at a fix pass that reads `skills/implement/fix-pass.md`. Then the paragraph names the heavy runs its prompt ends with by citing `agents/crafter.md` step 4. It holds no statement of the owed runs that leaves out the merge's exception, so the paragraph and step 4 give one reading. | A case of `role-bundle.test.ts` that reads `fix-pass.md` in the tree, seen red against the text at `34cc00aa` |
| S2 The gaps template | Given a crafter that writes `gaps.md` from `templates/records/sdd-gaps.md`. Then the placeholder of `## Scope confirmation` names its case as a work item with no `plan.md`, and holds no `rung`. | A case of `role-bundle.test.ts` that reads the template in the tree; the search of phase 1 |
| S3 One owner of the broad gate | Given a role session that reads rule 2 of `skills/agent-contract/SKILL.md`, `skills/verify/SKILL.md` and `agents/proofer.md`. Then each names Owlery where it names who runs the broad gate, and no text of the bundle names the orchestrator as that owner. | A case of `role-bundle.test.ts` that reads the three files in the tree; the search of phase 1 |
| S4 An older build | Given a role session of a build from before this work. Its bundle holds the old texts, and no program reads them (G6), so nothing else differs. | No case: nothing to hold |

## Data & interfaces

The work has no handover. Its results are texts that agents read, and the rows above state each. No program reads them (G6).

## What the daemon could do beyond the issue

1. **Carry a round's `## Not judged` rows to an issue.** #529 was found after the rounds' cap and stood as a row of `## Not judged` in #472's round 2 until it was filed by hand. The daemon reads every round record on the machine. It could list the `## Not judged` rows of a work item at its merge and propose an issue for each row that no issue names. Not in scope: an issue to file.
2. **Name the other statements of a rule a change touches.** Both defects here are one rule stated in several texts, with one statement left behind. When a diff changes a sentence of the bundle, the daemon could hand the round's proofer the other bundle files that share its distinctive words, from `git grep`. Whether they state the same rule stays the proofer's judgment. Not in scope: an issue to file.
3. **Check a citation of a heading inside the bundle.** #564's command checks citations of code units. The bundle's texts also cite a heading in italics, or a numbered step, of another bundle file, and this work adds one. The daemon could check that each cited heading stands in the file named, as it builds a role's rules file. Not in scope: an issue to file.
4. **Count the inspection's findings by bundle file.** #541 came from an inspection's note that two texts read apart. Across releases, the daemon could tally such findings by the bundle file they name, and point the settle at the files that keep drifting. Not in scope: an issue to file.

The cheap part inside this issue's scope is a case that reads every file of the bundle for the orchestrator's ownership of the gate, beside the three files that *Scope* item 5 reads. `frame/plan.md` A13 leaves that choice to the build.

## Rule changes

- nothing
  why: The policy root and `CLAUDE.md` already state both rules: Owlery's code runs the broad gate, and a work item that commits no shot runs the screenshot run at no merge. This work brings the role bundle's texts to them.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The statement of which heavy runs a fix pass owes, which lacks the merge's exception | `apps/desktop/role-bundle/skills/implement/fix-pass.md` *implement, the fix pass* | `agents/crafter.md` *Order of work* step 4, which the clause cites (*Scope* item 1) |
| The pin of that statement | `apps/desktop/test/role-bundle.test.ts` | A pin of the citation (*Scope* item 5) |
| The words `second-rung work only` | `apps/desktop/role-bundle/templates/records/sdd-gaps.md` *Scope confirmation* | The case in the bundle's words (G5, *Scope* item 2) |
| "the orchestrator's" as the broad gate's owner | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is the orchestrator's* | Owlery, as `skills/verify/SKILL.md` names it (*Scope* item 3) |
| "the orchestrator's broad run" | `apps/desktop/role-bundle/agents/proofer.md` *Rules* | Owlery's run of the broad gate (*Scope* item 4) |

Framed 2026-12-01 by framer, before the build.
