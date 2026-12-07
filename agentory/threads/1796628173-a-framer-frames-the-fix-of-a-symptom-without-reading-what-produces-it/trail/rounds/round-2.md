# Review round 2: 1796628173-a-framer-frames-the-fix-of-a-symptom-without-reading-what-produces-it

```iadd
target: 39de7f5b, fixes c18f957d..39de7f5b
```

This is the verifying round. It reads the diff of the fix `3d31cb01` and of the close `39de7f5b`, which change two texts: the rule of `CLAUDE.md:29` and the rule paragraph of `apps/desktop/role-bundle/agents/framer.md:193-206`. The work item still has no frame (`routing.md`, Planning: none), so the round holds the fixed texts to issue #1012, to the texts around them, and to the plugin's `skills/writing-style/SKILL.md` *에이전트와 검사가 읽는 글은 한 가지로만 읽히게 쓴다* (AgenticSeal 0.51.4). From round 1 this round carried only coordinates: where the two rules stand, the bundle's `skills/implement/SKILL.md:289-291`, `docs/architecture.md:271`, and the plugin's `skills/implement/SKILL.md:475-486`. It reached each verdict again at the target.

## Findings

### 1. The fixed rule still gives a framer two plans where what produces the symptom lies outside the repository, because one sentence rejects every fix of the symptom alone and the next has a frame choose a wait

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/framer.md:196-206`, `CLAUDE.md:29`
evidence: executed `git grep -n -F "symptom" -- docs apps/desktop/role-bundle CLAUDE.md`, `gh issue view 1012`; read `apps/desktop/role-bundle/agents/framer.md:196-206`, `CLAUDE.md:29`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/frame/plan.md:39`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/frame/design.md:44`
regression: round-1#1
```

Why it matters: the framer reads this rule at every frame whose issue reports a failure, a delay, a load or a cost. Where what produces the symptom is out of the work's reach, the rule gives two plans. A framer that takes the first plan frames a change it cannot build, and a framer that takes the second chooses a wait on its own judgment. The second plan is the miss #1012 exists to stop.

Grounds:

- The paragraph changed by `3d31cb01` is the unit. The work item has no frame, so the issue stands where a frame would. Its *What to do* item 1 says "the frame frames the source, or asks the owner in `frame/questions.md` before it narrows to the symptom". The fix took round 1's paste-ready text as written, and the defect came from that text, which round 1 wrote.
- Two sentences of the fixed rule conflict. `framer.md:197-199` says that where what produces the symptom is not what the issue asks to change, "the frame frames the change of what produces it, and the fix of the symptom alone is a `rejected` row". `framer.md:205-206` adds that the frame keeps to the symptom "only after a reframe". `framer.md:199-202` then says "a frame that proposes one [a wait, a retry, a longer limit or a rerun] says, in its row of *Alternatives considered*, what produces the delay or the failure, and why that is not changed instead". The clause "why that is not changed instead" fits only a frame that chooses the wait in place of the change of what produces it. That is the frame the two earlier sentences forbid. A rejected row of a wait has no such reason to give, because its frame does change what produces the symptom.
- The conflict decides a real frame. Release 0.5.0's #970 met a cause outside the repository. `frame/design.md:44` (G10) found that the hosted runner runs a file about twice as slowly as the owner's Mac. `frame/plan.md:39` chose a longer limit, one 30 s bound for each wait, and gave the runner's speed as its reason. Under the fixed rule, one reading makes that limit a `rejected` row and has the frame frame a change of a host the repository does not run. The other reading lets the frame choose it with the reason it gave. Before the fix, `framer.md` at `50f9a751` let a frame keep to the symptom ("Where the frame keeps to the symptom"), and the wait sentence agreed with it. The fix made both stricter and left the wait sentence as it was.
- `CLAUDE.md:29` holds the same three sentences, so the plugin's framer meets the same two plans. `CLAUDE.md:29` also lacks the `rejected` row that `framer.md:198-199` asks for. So a plugin frame and a bundle frame record the dropped fix of the symptom differently, and a reader of one cannot find it where the other puts it. The fix below gives both texts the row.
- The search above printed `CLAUDE.md:29` and `apps/desktop/role-bundle/agents/framer.md:193-205` as the statements of the rule. Its other matches are about a finding's `<symptom>` heading or a finding's symptom, which is another fact: `apps/desktop/role-bundle/docs/forms/the-round-record.md:10`, `:14`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:257`, `apps/desktop/role-bundle/templates/records/sdd-round.md:9`, `docs/design.md:461` and `docs/iadd.md:114`. A search on one word is a sample under contract rules 12 and 19. The fix covers the two statements it found.

The fix uses a condition the framer can read from the tree: whether what produces the symptom stands in the repository, or a run of the repository's own adds to it. #1011's load is the second case, since the suite's own run made it, so the rule still frames its source. Where what produces the symptom lies outside the repository, the frame frames the fix of the symptom, and its row says where the source stands. The last sentence of the snippet is finding 2's fix as well.

`apps/desktop/role-bundle/agents/framer.md`, replacing lines 193 to 206:

```markdown
**A fix of a symptom is framed only after what produces the symptom is
named.** Where the issue reports a symptom, such as a failure, a delay, a
load or a cost, `## Grounding` names what produces it, read from the tree or
measured by a probe, before *Alternatives considered* weighs a fix. Where
what produces it stands in the repository, or a run of the repository's own
adds to it, and it is not what the issue asks to change, the frame frames
the change of what produces it, and the fix of the symptom alone is a
`rejected` row of *Alternatives considered*. Where what produces it stands
outside the repository, such as a host or a service the repository does not
run, and no run of the repository's own adds to it, `## Grounding` says
where it stands, and the frame frames the fix of the symptom. A wait, a
retry, a longer limit or a rerun answers a symptom: its row of
*Alternatives considered* says what produces the delay or the failure, and
a frame that chooses one in place of the change of what produces it says
there why the work does not make that change. Where what produces the
symptom stands in the repository and you judge that the person may want the
work kept to the symptom, a row of `frame/questions.md` whose `Who can
answer` cell reads `a person` offers that narrowing, and its `Default until
answered` is the frame as written. The work keeps to that symptom only
where the person's answer to that row takes the narrowing.
```

`CLAUDE.md`, replacing the second, third and fourth sentences of the rule at line 29, from "Where what produces it" to "why that is not changed instead.":

```markdown
Where what produces it stands in the repository, or a run of the repository's own adds to it, and it is not what the issue asks to change, the frame frames the change of what produces it, and the fix of the symptom alone is a `rejected` row of *Alternatives considered*. Where what produces it stands outside the repository, such as a host or a service the repository does not run, and no run of the repository's own adds to it, `## Grounding` says where it stands, and the frame frames the fix of the symptom. Where what produces the symptom stands in the repository and the framer judges that the owner may want the work kept to the symptom, a row of `frame/questions.md` whose `Who can answer` cell reads `a person` offers that narrowing, with the frame as written as its default, and the work keeps to that symptom only where the owner's answer to that row takes the narrowing. A wait, a retry, a longer limit or a rerun answers a symptom: its row of *Alternatives considered* says what produces the delay or the failure, and a frame that chooses one in place of the change of what produces it says there why the work does not make that change.
```

```iadd
verdict: fixed 92cf8630
answer: The paste-ready texts of this finding were taken as written into `apps/desktop/role-bundle/agents/framer.md` (the rule paragraph whole) and `CLAUDE.md` (the rule's sentences after its first, up to "Twice a frame fixed the symptom"). The rule now splits on where what produces the symptom stands: in the repository, or added to by a run of the repository's own, the frame frames the change of it and the fix of the symptom alone is a `rejected` row; outside the repository with no run of the repository's own adding to it, `## Grounding` says where it stands and the frame frames the fix of the symptom. `CLAUDE.md` now carries the `rejected` row as `framer.md` does. The five test files that read the two texts are run again by the orchestrator before the gate.
location: `apps/desktop/role-bundle/agents/framer.md`, `CLAUDE.md`
```

### 2. The fixed rule narrows the frame "after a reframe that the person's answer calls for", where the bundle's reframe follows only a review round and the plugin folds an owner's answer instead

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/framer.md:205-206`, `CLAUDE.md:29`
evidence: executed `git grep -n -i -E "reframe" -- apps/desktop/role-bundle/agents/framer.md apps/desktop/role-bundle/skills/implement/SKILL.md`, `git grep -n -i "reframe" -- apps/desktop/role-bundle/agents/orchestrator.md apps/desktop/role-bundle/skills docs/architecture.md docs/iadd.md`; read `apps/desktop/role-bundle/agents/framer.md:252-259`, `apps/desktop/role-bundle/agents/framer.md:292-293`, `apps/desktop/role-bundle/skills/implement/SKILL.md:307`, `apps/desktop/role-bundle/agents/orchestrator.md:413-444`, `docs/architecture.md:423`, plugin `skills/implement/fold-and-reframe.md:8-19` (AgenticSeal 0.51.4)
regression: round-1#1
```

Why it matters: the rule's last sentence names the step that lets the frame keep to the symptom. In both runners, that word names a different step. A framer at a review round's reframe can read the sentence as leave to narrow the frame on an answered row that no finding names. An orchestrator can read it as a call for a reframe, a step its runner does not run on a person's answer.

Grounds:

- The unit is the paragraph `3d31cb01` changed, as in finding 1. At `50f9a751` the rule named no step: "a row of `frame/questions.md` puts that narrowing to a person". The fix took round 1's text "The frame keeps to the symptom only after a reframe that the person's answer calls for" (`framer.md:205-206`). The defect came from that text, which round 1 wrote.
- In the bundle a reframe is defined as the review chain's step. `framer.md:258-259` opens the rule "Where your prompt is the reframe after a round". The mark the reframe adds is `Reframed <date> by framer, after round <N>.` (`framer.md:292-293`). `skills/implement/SKILL.md:307` writes that line "for each time the review chain sent the work item back". The only party that starts one is the orchestrator's fold of a round's findings (`agents/orchestrator.md:413-444`, `docs/architecture.md:423`). The search above found no reframe that a person's answer starts. `docs/architecture.md:423` has the batch's answers start the work items, and names no rewrite of the frame between them. The searches are a sample: a step named in other words would escape them, and the row of `## Not judged` below asks the orchestrator about it.
- In the plugin that `CLAUDE.md:29` binds, the owner's answer comes back as a fold. Plugin `skills/implement/fold-and-reframe.md:8-19` says "A decision made after the frame is committed comes back to you as a fold", and "A decision the owner made ... [is] folded as they were made". There, the reframe is the review chain's `regression:` route (`fold-and-reframe.md:3-5`).
- So the sentence uses a term the repository defines in a second meaning. The plugin's `skills/writing-style/SKILL.md` *에이전트와 검사가 읽는 글은 한 가지로만 읽히게 쓴다* says a term the repository defined is used only in its defined meaning. The fix names the condition, the person's answer to the row, and leaves the step that writes an answer into a frame to the runner that has one.

`apps/desktop/role-bundle/agents/framer.md`, replacing the sentence at lines 205 and 206 (finding 1's snippet ends with the same sentence):

```markdown
The work keeps to that symptom only
where the person's answer to that row takes the narrowing.
```

`CLAUDE.md:29`, replacing the clause "and the frame keeps to the symptom only after a reframe the owner's answer calls for" (finding 1's snippet ends its third sentence with the same clause):

```markdown
and the work keeps to that symptom only where the owner's answer to that row takes the narrowing
```

```iadd
verdict: fixed 92cf8630
answer: Taken with finding 1's texts, which hold this finding's paste-ready clause: both texts now say the work keeps to the symptom only where the person's answer to that row takes the narrowing, and neither names a reframe.
location: `apps/desktop/role-bundle/agents/framer.md`, `CLAUDE.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: round 1's finding 1 asked which plan the build builds while the narrowing row stands open. Its fix holds for that question. Both texts now give the row the default "the frame as written" (`framer.md:204-205`, `CLAUDE.md:29`), so a run that builds on the default and a run that blocks on an `a person` row build the same plan. `CLAUDE.md:29` now names the default and *Alternatives considered* as the place of the wait's reason, which round 1's third and fourth grounds asked for. The two texts agree sentence for sentence, except the `rejected` row that `CLAUDE.md:29` lacks, which finding 1 covers. The terms `Who can answer`, `a person` and `Default until answered` match the column headers of the bundle's `templates/records/sdd-questions.md:3` and of the plugin's, and `rejected` is a *Verdict* word of both `templates/records/sdd-plan.md:11`. The unit's other two readings are findings 1 and 2. Read.

What matched: the close claimed that the search `git grep -n -F "symptom" -- docs apps/desktop/role-bundle CLAUDE.md`, run at the fix, "prints the two rule texts and the round template's `<symptom>` heading, the same set as the round's". At the target the search prints `CLAUDE.md:29` and `apps/desktop/role-bundle/agents/framer.md:193-205` (the rule), and also `apps/desktop/role-bundle/docs/forms/the-round-record.md:10`, `:14`, `apps/desktop/role-bundle/skills/code-review/SKILL.md:257`, `apps/desktop/role-bundle/templates/records/sdd-round.md:9`, `docs/design.md:461` and `docs/iadd.md:114`. So the close's list is short of four files, and round 1's probe row was short of three of them. None of the files outside its list states the rule: each is about a finding's heading or a finding's symptom. So the close's conclusion holds, that the two rule texts are the only statements the search finds, and no reader acts otherwise on the shorter list. Executed.

What matched: the fix keeps the issue's order for a source in the repository. The frame frames the source, and the narrowing waits on the owner's answer, which *What to do* item 1 of #1012 asks. The owner's quote and date at `CLAUDE.md:29` are unchanged from round 1's target. Read and executed (`gh issue view 1012`).

What matched: no case pins the text of either rule. `git grep -n -i -E "symptom|what produces" -- apps/desktop/test` printed only cases about a finding's symptom. So the fix changed no pinned sentence, and the opening sentence that a case could pin, `framer.md:193-194`, did not change. Round 1 named the missing pin. Executed.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.5.0.", so this round has no file to judge. Executed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the role bundle's cases and the other test files pass at the target. The orchestrator's claim is 74 passed at `39de7f5b`, and this round ran none of them, since no finding needed one | `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/workflow.test.ts`, `apps/desktop/test/citations.test.ts` | the orchestrator |
| The broad gate at the head the inspection reads. It is labelled `unverified` | `node scripts/gate.mjs` | the orchestrator |
| Which step of Owlery's chain writes a person's answer to an `a person` row of the batch into a committed frame, where the answer differs from the row's default. This round found none, and the gap reaches every such row, not only this rule's. Whether it is filed as an Owlery issue, as `CLAUDE.md` *Framing and research* asks of a defect in the method, is the orchestrator's | `docs/architecture.md:423`, `apps/desktop/role-bundle/agents/framer.md:258-259` | the orchestrator |
| Whether AgenticSeal issue 1875 carries the rule as fixed here, and findings 1 and 2 with it | AgenticSeal issue 1875 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F "symptom" -- docs apps/desktop/role-bundle CLAUDE.md` | printed `CLAUDE.md:29`, `apps/desktop/role-bundle/agents/framer.md:193-205`, and lines about a finding's symptom in `the-round-record.md`, the bundle's code-review `SKILL.md`, `sdd-round.md`, `docs/design.md` and `docs/iadd.md` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; named no file |
| `git grep -n -i -E "reframe" -- apps/desktop/role-bundle/agents/framer.md apps/desktop/role-bundle/skills/implement/SKILL.md` | printed only reframes after a round: `framer.md:127`, `:137`, `:143`, `:252-259`, `:292-294` and `SKILL.md:307`, beside the new sentence at `framer.md:206` |
| `git grep -n -i "reframe" -- apps/desktop/role-bundle/agents/orchestrator.md apps/desktop/role-bundle/skills docs/architecture.md docs/iadd.md` | printed `orchestrator.md:443`, `SKILL.md:307`, `framing.md:4`, `:195` and `docs/architecture.md:423`, each a reframe after a round's findings |
| `git grep -n -i -E` over `apps/desktop/test` with the pattern that joins "symptom" and "what produces" as alternatives | printed only cases about a finding's symptom; no case pins either rule |
