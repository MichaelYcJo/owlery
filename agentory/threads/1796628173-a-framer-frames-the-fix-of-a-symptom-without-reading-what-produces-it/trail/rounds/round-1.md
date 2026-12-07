# Review round 1: 1796628173-a-framer-frames-the-fix-of-a-symptom-without-reading-what-produces-it

```iadd
target: 50f9a751 against origin/release/v0.5.0
```

The work item has no frame (`routing.md`, Planning: none), so stage 1 holds the diff to issue #1012 and to the texts that stand around each new rule: the repository's `CLAUDE.md`, `docs/architecture.md`, the bundle's framer definition with the bundle's `skills/implement/SKILL.md`, `skills/implement/framing.md` and frame templates, and the plugin's `skills/implement/SKILL.md` (AgenticSeal 0.51.4) that the plugin's framer runs under. No earlier round stands, so nothing is carried. The work item holds no phase record and no `gaps.md`, since the orchestrator built it.

## Findings

### 1. The rule says the frame frames what produces a symptom, then lets it keep to the symptom, and the two texts give two different answers to which plan the build builds while the narrowing row stands open

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/framer.md:196-202`, `CLAUDE.md:29`
evidence: executed `git grep -n -F "symptom" -- docs apps/desktop/role-bundle CLAUDE.md`; read `apps/desktop/role-bundle/agents/framer.md:156-159`, `apps/desktop/role-bundle/agents/framer.md:225-229`, `apps/desktop/role-bundle/skills/implement/SKILL.md:289-291`, `docs/architecture.md:271`, plugin `skills/implement/SKILL.md:475-486` (AgenticSeal 0.51.4)
```

Why it matters: the framer acts on this rule at every frame whose issue reports a failure, a delay, a load or a cost. As written, the rule has two readings. Under one, the framer narrows to the symptom by its own judgment. Under the other, the build works from a default that the frame never framed. These are the two misses #977 and #1011 showed.

Grounds:

- The bundle's rule makes framing the cause unconditional, and then assumes a frame that does otherwise. `framer.md:196-198` says "Where what produces it is not the symptom the issue names, the frame frames what produces it". What produces a symptom is never the symptom itself, so the condition holds for every issue that names only the symptom, and the sentence then means *always*. `framer.md:200-202` then opens "Where the frame keeps to the symptom". No sentence says when a frame may keep to the symptom, so the framer cannot tell whether narrowing is forbidden or allowed at its own judgment. The issue asked for one order: "the frame frames the source, or asks the owner in `frame/questions.md` before it narrows to the symptom". In that order, the narrowing comes only after the owner answers.
- The bundle's default names a plan that the frame does not hold. `framer.md:201-202` gives the narrowing row the default "the fix of what produces it". `framer.md:228-229` defines `Default until answered` as "the answer the work goes on with until somebody answers". `docs/architecture.md:271` says a run under `Automation` `yes` "goes on with the question's default", and "Past the batch no decision stops a work item". So when the frame keeps to the symptom and its row stands open, the work goes on with the fix of the cause. No *Scope* item and no phase of that frame builds that fix. The crafter therefore has two plans: the frame's symptom fix and the row's default. The bundle's `skills/implement/SKILL.md:289-291` says an `a person` row blocks the build. `docs/architecture.md:271` says no decision stops the work. The rule has to hold under both, and its default does not hold under either of them.
- The `CLAUDE.md` statement gives a third reading, and it contradicts the plugin's run. `CLAUDE.md:29` says "Where the frame keeps to the symptom, `frame/questions.md` puts that narrowing to the owner before the build starts". The orchestrator reads this as an order to hold the build until the owner answers. Under the plugin the repository runs, an `a person` row "does not block the build: the run builds on the row's default" where `Automation` does not read `no` (plugin `skills/implement/SKILL.md:481-484`), and this repository's routings read `yes`. `docs/architecture.md:271` says the same of Owlery's own run. The `CLAUDE.md` sentence names no default, while the bundle's sentence names one. A plugin framer that obeys `CLAUDE.md` writes whatever default it likes, so the two framers write different rows for the same symptom.
- `CLAUDE.md:29` also says "a frame that proposes one says what produces the delay or the failure", and it names no file. The bundle's statement names the row of *Alternatives considered*. The plugin's framer, which reads only the `CLAUDE.md` text through its spawn prompt, may put the sentence in any of the three files. The proofer and the inspector then cannot tell where to look for it.
- The search above printed `CLAUDE.md:29` and `apps/desktop/role-bundle/agents/framer.md:193-201` as the statements of the rule. Its other matches are the round template's `<symptom>` heading, which is another fact. A search on one word is a sample under contract rules 12 and 19. The fix below covers the two statements it found. The bundle's `skills/implement/framing.md:64-66` ("for a bug's cause, shown by the code read or by a probe that reproduces the bug, and not guessed") states the reading half of the rule for a bug, and does not contradict it. The fix leaves that text as it stands.

The fix below takes the issue's order. The frame frames what produces the symptom. Where the framer judges a narrowing worth offering, it offers the narrowing as a row with `a person` in its answerer cell. The default of that row is the frame as written, and the frame is narrowed only by a reframe once the owner answers. With that default, the open row has one reading in both kinds of run: the run that builds on the default and the run that blocks on the row.

`apps/desktop/role-bundle/agents/framer.md`, replacing lines 193 to 202:

```markdown
**A fix of a symptom is framed only after what produces the symptom is
named.** Where the issue reports a symptom, such as a failure, a delay, a
load or a cost, `## Grounding` names what produces it, read from the tree or
measured by a probe, before *Alternatives considered* weighs a fix. Where
what produces it is not what the issue asks to change, the frame frames the
change of what produces it, and the fix of the symptom alone is a `rejected`
row of *Alternatives considered*. A wait, a retry, a longer limit or a rerun
answers a symptom: a frame that proposes one says, in its row of
*Alternatives considered*, what produces the delay or the failure, and why
that is not changed instead. Where you judge that the person may want the
work kept to the symptom, a row of `frame/questions.md` whose `Who can
answer` cell reads `a person` offers that narrowing, and its `Default until
answered` is the frame as written. The frame keeps to the symptom only after
a reframe that the person's answer calls for.
```

`CLAUDE.md`, the second and third sentences of the rule at line 29, and the fourth sentence's clause naming where the frame says it:

```markdown
Where what produces it is not what the issue asks to change, the frame frames the change of what produces it. Where the framer judges that the owner may want the work kept to the symptom, a row of `frame/questions.md` whose `Who can answer` cell reads `a person` offers that narrowing, with the frame as written as its default, and the frame keeps to the symptom only after a reframe the owner's answer calls for. A wait, a retry, a longer limit or a rerun answers a symptom: a frame that proposes one says, in its row of *Alternatives considered*, what produces the delay or the failure, and why that is not changed instead.
```

```iadd
verdict: fixed 3d31cb01
answer: The paste-ready texts were taken as written: `apps/desktop/role-bundle/agents/framer.md` replaces the rule paragraph with the round's, and `CLAUDE.md` replaces the rule's second, third and fourth sentences with the round's. Each now has one reading: the frame frames the change of what produces the symptom; a narrowing to the symptom is offered as a row whose `Who can answer` cell reads `a person` and whose default is the frame as written; the frame keeps to the symptom only after a reframe the person's answer calls for. The search `git grep -n -F "symptom" -- docs apps/desktop/role-bundle CLAUDE.md` was run again at the fix and prints the two rule texts and the round template's `<symptom>` heading, the same set as the round's. The test files that read the two texts are run again by the orchestrator before the gate.
location: `apps/desktop/role-bundle/agents/framer.md`, `CLAUDE.md`
```

## Confirmations

What matched: the diff adds the rule to `CLAUDE.md` *Framing and research* (`CLAUDE.md:29`), with the owner's words and date, "The owner set this on 2026-12-07 (#1012)". The quote matches the issue's first quote of the owner word for word, so the issue's first *Done when* item is met. Read.

What matched: the diff adds the rule to `apps/desktop/role-bundle/agents/framer.md` *Rules* (`apps/desktop/role-bundle/agents/framer.md:193-202`), which meets the second *Done when* item's first half. The second half, that the role bundle's cases still pass, is the orchestrator's claim of 74 passed at `50f9a751`. This round did not run those cases. Read.

What matched: the third *Done when* item lies outside the diff. The issue's comment names AgenticSeal issue 1875, and `gh issue view 1875 -R MichaelYcJo/AgenticSeal --json title,state` shows it open, titled "fix: the framer frames the fix of a symptom without naming what produces it". Executed.

What matched: neither rule contradicts "You ask nobody anything" (`apps/desktop/role-bundle/agents/framer.md:156-159`). Both rules send the narrowing to a row of `frame/questions.md`, and neither has the framer ask anyone. The rules sit beside *Replacing a structure is weighed with keeping it* (`framer.md:187-191`) without conflict: that rule weighs replacing a structure against keeping it, and the new rule asks for the cause of a symptom before any fix is weighed. Read.

What matched: a cause that the framer can neither read from the tree nor measure, such as the load of a suite run that the framer may not start (`framer.md:150-152`), is already covered. *A question a command answers is answered by running it* (`framer.md:178-180`) has the framer write a row with its reason where no probe can run in its session. So the new rule needs no exit of its own for that case. Read.

What matched: every term the two rules use is either plain English or defined in the bundle: `## Grounding` (`templates/records/sdd-design.md:3`), *Alternatives considered* (`templates/records/sdd-plan.md:9`) and `frame/questions.md`. The one exception is "to a person" in `framer.md:201`, which stands for the cell value `a person` without spelling it. Finding 1's fix spells it. Read.

What matched: `routing.md` agrees with the diff. It names two rule paragraphs, one in `CLAUDE.md` *Framing and research* and one in the bundle's framer *Rules*, plus an AgenticSeal issue that the orchestrator files and names on #1012. The diff holds both paragraphs and nothing else outside the work item's directory, and the issue comment names the AgenticSeal issue. Read and executed (`git diff 4d092f20..50f9a751 --stat`).

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.5.0.", so this round has no file to judge. Executed.

No case pins the new rule of the bundle's framer. `apps/desktop/test/role-bundle-frame.test.ts:45-64` lists the opening sentences of some framer rules, *Replacing a structure is weighed with keeping it* among them, and the new rule's opening sentence is not in that list. Several other rules of the definition are unpinned too, such as *You ask nobody anything*. The work item has no frame, so no frame fact makes the missing pin a finding, and this round names it here only.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the role bundle's cases and the other test files pass at the target; the orchestrator's claim is 74 passed, and this round ran none of them | `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/workflow.test.ts`, `apps/desktop/test/citations.test.ts` | the orchestrator |
| The broad gate at the head the inspection reads; it is labelled `unverified` | `node scripts/gate.mjs` | the orchestrator |
| Whether the AgenticSeal issue's text carries the same rule as this diff, and whether finding 1 applies to it | AgenticSeal issue 1875 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; named no file |
| `git grep -n -F "symptom" -- docs apps/desktop/role-bundle CLAUDE.md` | printed `CLAUDE.md:29`, `apps/desktop/role-bundle/agents/framer.md:193-201` and the round template's and round form's `<symptom>` heading lines |
| `gh issue view 1875 -R MichaelYcJo/AgenticSeal --json title,state` | open, titled "fix: the framer frames the fix of a symptom without naming what produces it" |
