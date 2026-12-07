# Review round 3: 1796628173-a-framer-frames-the-fix-of-a-symptom-without-reading-what-produces-it

```iadd
target: 5ea2de0a, fixes 39de7f5b..5ea2de0a
```

This is the verifying round. It reads the range from round 2's target `39de7f5b`: round 2's record (`7a269b0c`), the fix `92cf8630`, which changes the rule at `CLAUDE.md:29` and the rule paragraph at `apps/desktop/role-bundle/agents/framer.md:193-212`, and the close `5ea2de0a`. The work item still has no frame (`routing.md`, Planning: none), so the round holds the fixed texts to issue #1012, to the texts around them, and to the plugin's `skills/writing-style/SKILL.md` *에이전트와 검사가 읽는 글은 한 가지로만 읽히게 쓴다* (AgenticSeal 0.51.4). From rounds 1 and 2 this round carried coordinates only: where the two rules stand, `docs/architecture.md:271`, and the step round 2 asked about in its `## Not judged` row. It reached each verdict again at the target.

## Findings

### 1. The fixed rule offers the narrowing only where what produces the symptom "stands in the repository", so a framer cannot tell whether it may offer it where a run of the repository's own made the symptom, as in #1011

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/framer.md:207-208`, `CLAUDE.md:29`
evidence: executed `git grep -n -F "symptom stands in the repository" -- .`, `git grep -n -F "a run of the repository's own" -- . ':!agentory'`, `gh issue view 1012`; read `apps/desktop/role-bundle/agents/framer.md:196-212`, `CLAUDE.md:29`, `agentory/threads/1796628173-a-framer-frames-the-fix-of-a-symptom-without-reading-what-produces-it/trail/rounds/round-2.md:31`
regression: round-2#1
```

Why it matters: a framer reads this sentence at every frame whose symptom a run of the repository's own adds to. That is the kind of symptom the issue was filed for, the load of #1011 and the waits of #977. Under one reading the framer may offer the owner the narrowing to the symptom. Under the other it may not, and it frames the change of what produces the symptom with no row for the owner to answer. Two framers given the same issue then hand the owner two different batches.

Grounds:

- The unit is the rule paragraph that `92cf8630` rewrote. The work item has no frame, so the issue stands where a frame would. Its *What to do* item 1 lets the frame ask the owner wherever the source differs from the symptom: "the frame frames the source, or asks the owner in `frame/questions.md` before it narrows to the symptom". The fix took round 2's paste-ready text as written (the paragraph matches round 2's snippet byte for byte, executed by `diff`). That text names the case for the narrowing with a condition narrower than the one it names the case for framing the source. The defect came from that text, which round 2 wrote.
- The paragraph has three conditions. `framer.md:196-197` frames the source "Where what produces it stands in the repository, or a run of the repository's own adds to it". `framer.md:200-202` frames the fix of the symptom "Where what produces it stands outside the repository ... and no run of the repository's own adds to it". `framer.md:207-208` offers the narrowing "Where what produces the symptom stands in the repository". The third condition drops the clause "or a run of the repository's own adds to it". A reader that takes the first sentence's two clauses as two cases reads the third as covering the first case only. A reader that takes "stands in the repository" as short for the first sentence reads it as covering both.
- The first reading is the one the text's own author took. Round 2's grounds (`round-2.md:31`) say "#1011's load is the second case, since the suite's own run made it". The rule's own example at `CLAUDE.md:29` says the same of #1011: "where the suite's own run made the load". So under the author's reading, the narrowing cannot be offered in the very case the rule names as its example. Under that reading, a framer of a load or a delay that the suite's run makes frames the change of the suite's run, and the owner is never asked whether a wait would do. *You ask nobody anything* (`framer.md:156-159`) leaves the framer no other route to the owner.
- The build's plan does not differ between the readings, since the row's default is the frame as written. What differs is whether the owner's batch holds the question. That decides whether a large change of the run is built without the owner having the choice the issue gives the owner.
- `CLAUDE.md:29` holds the same three conditions, so the plugin's framer meets the same two readings. The search on the condition's words printed `CLAUDE.md:29` and `apps/desktop/role-bundle/agents/framer.md:208` as the statements of the rule. It also printed round 2's record at `round-2.md:31`, `:51` and `:61`, a record no later step acts on, which the fix does not owe. A search on one wording is a sample under contract rules 12 and 19, since a statement in other words escapes it. The fix below covers the two statements it found.

The fix names the case for the narrowing by the frame's outcome and not by a second copy of the condition, so the narrowing reaches every frame that frames the change of what produces the symptom, whichever of the first sentence's clauses put it there. It changes no sentence a case pins: no case of `apps/desktop/test` holds the rule's text (round 2's probe, and `git grep -n -E "takes the narrowing|stands outside the repository" -- apps/desktop/test` printed nothing there).

`apps/desktop/role-bundle/agents/framer.md`, replacing lines 207 and 208 from "Where what produces the" to "may want the":

```markdown
there why the work does not make that change. Where the frame frames the
change of what produces the symptom and you judge that the person may want the
```

`CLAUDE.md:29`, replacing the clause "Where what produces the symptom stands in the repository and the framer judges" at the start of the rule's fourth sentence:

```markdown
Where the frame frames the change of what produces the symptom and the framer judges
```

```iadd
verdict: fixed 6f9a3cef
answer: Taken as the finding's paste-ready fix: the narrowing sentence of `apps/desktop/role-bundle/agents/framer.md` and of `CLAUDE.md` now opens "Where the frame frames the change of what produces the symptom", so its condition is the result of the sentence before and no longer restates half of that sentence's condition. A cause a run of the repository's own adds to, as #1011's load, can now have its narrowing offered to the person.
location: `apps/desktop/role-bundle/agents/framer.md`, `CLAUDE.md`
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: round 2's finding 1 asked which plan a framer builds where what produces the symptom lies outside the repository. Its fix holds for that question. `framer.md:196-203` and `CLAUDE.md:29` now split on where the source stands, and the wait sentence (`framer.md:203-207`) asks for "why the work does not make that change" only of a frame that chooses a wait "in place of the change of what produces it". That fits both branches: a frame of a source outside the repository says the source stands outside, and a `rejected` row of a wait in the first branch owes no such reason. Read against #970's frame as round 2 named it, a cause on the hosted runner now takes the second branch and its longer limit, with one reading. A cause of two parts, one in the repository and one outside it, takes the first branch: its condition is joined by "or", and the second's excludes any source a run of the repository's own adds to, so the two do not both hold. `CLAUDE.md:29` now carries the `rejected` row, as the close claimed. The close also claimed the texts were taken as written: `diff` of round 2's snippet against `framer.md:193-212` printed nothing, and `grep -F` found round 2's `CLAUDE.md` snippet whole in `CLAUDE.md:29`. Executed and read. The narrowing sentence the same fix wrote is finding 1.

```iadd
confirms: round-2#2
```
What holds: neither text names a reframe now. `framer.md:211-212` reads "The work keeps to that symptom only where the person's answer to that row takes the narrowing", and `CLAUDE.md:29` reads the same with "the owner's". A grep for "reframe" over the rule paragraph and over `CLAUDE.md` printed nothing. The condition the sentence names is the person's answer to that row, and the step that writes the answer into a frame is left to the runner, which round 2's `## Not judged` row still asks the orchestrator about. Executed and read.

What matched: the fixed texts keep the issue's order for a source in the repository. The frame frames the source, and the narrowing waits on the owner's answer, as *What to do* item 1 of #1012 asks. The owner's quote and date at `CLAUDE.md:29` are unchanged from round 1's target. Read and executed (`gh issue view 1012`).

What matched: the two texts agree clause for clause apart from the order of the narrowing sentence and the wait sentence, and the words "the person" and "you" of the bundle's definition against "the owner" and "the framer" of `CLAUDE.md`. Each word is the one its file uses elsewhere. Read.

What matched: `routing.md` still agrees with the diff: two rule paragraphs, one in `CLAUDE.md` *Framing and research* and one in the bundle's framer *Rules*, and nothing else outside the work item's directory (`git diff 39de7f5b..5ea2de0a --stat` printed `CLAUDE.md`, `apps/desktop/role-bundle/agents/framer.md` and round 2's record). The work item holds no `gaps.md` and no `changelog.md` at the target. Executed.

The chains of findings, counted as the bundle's `agents/orchestrator.md:318-351` and the plugin's `skills/code-review/orchestration.md` *A chain of findings that reaches its third finding stops the fixes* define them: round 1's finding 1 carries no line, round 2's findings 1 and 2 each carry `regression: round-1#1`, and this round's finding 1 carries `regression: round-2#1`. A `regression:` line joins nothing, and no finding carries a `reopens:` or a `recurs:` line, since every place they name is a paragraph of text and not a function or a method. So every chain is one finding long, and no open finding stands at a chain's third finding. The `CLAUDE.md` *Review* rule on a chain's third finding therefore does not narrow the next fix pass. The second signal does not hold either: this round leaves one `should` open, where round 2 left two. All four findings stand in the one rule paragraph, and each of the last three was written by the paste-ready text of the round before it.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.5.0.", so this round has no file to judge. Executed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the role bundle's cases and the other test files pass at the target. The orchestrator's claim is 74 passed at `5ea2de0a`, and this round ran none of them, since no finding needed one | `apps/desktop/test/role-bundle-frame.test.ts`, `apps/desktop/test/role-bundle.test.ts`, `apps/desktop/test/role-bundle-app.test.ts`, `apps/desktop/test/workflow.test.ts`, `apps/desktop/test/citations.test.ts` | the orchestrator |
| The broad gate at the head the inspection reads. It is labelled `unverified` | `node scripts/gate.mjs` | the orchestrator |
| Which step of Owlery's chain writes a person's answer to an `a person` row of the batch into a committed frame, where the answer differs from the row's default. Carried from round 2, which found none; the fixed sentence now rests on that answer | `docs/architecture.md:271`, `apps/desktop/role-bundle/agents/framer.md:211-212` | the orchestrator |
| Whether AgenticSeal issue 1875, open at this round, carries the rule as fixed here, and finding 1 with it | AgenticSeal issue 1875 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | exit 0; named no file |
| `diff` of round 2's `framer.md` snippet against `framer.md:193-212` | printed nothing; the paragraph is round 2's text |
| `grep -c -F -f` of round 2's `CLAUDE.md` snippet against `CLAUDE.md` | 1; the snippet stands whole in `CLAUDE.md:29` |
| `git grep -n -F "symptom stands in the repository" -- .` | printed `CLAUDE.md:29`, `apps/desktop/role-bundle/agents/framer.md:208`, and `round-2.md:31`, `:51`, `:61` |
| `git grep -n -F "a run of the repository's own" -- . ':!agentory'` | printed `CLAUDE.md:29` and `apps/desktop/role-bundle/agents/framer.md:197` |
| `git grep -n -E "takes the narrowing\|stands outside the repository" -- apps/desktop/test docs CLAUDE.md apps/desktop/role-bundle` | printed `CLAUDE.md:29` and `apps/desktop/role-bundle/agents/framer.md:212`; no case of `apps/desktop/test` |
| `git grep -n -i reframe -- CLAUDE.md`, and `grep -n -i reframe` over `framer.md:193-212` | printed nothing |
| `gh issue view 1875 -R MichaelYcJo/AgenticSeal --json title,state,updatedAt` | open, titled "fix: the framer frames the fix of a symptom without naming what produces it" |
