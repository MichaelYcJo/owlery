# Review round 1: 1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition

```aicd
target: d7dc08fc9 against origin/release/next
```

## Findings

### 1. The condition on what the code shows leaves out a person or a chain that is stopped and can go on only by hand

```aicd
severity: must
kind: unforeseen defect
location: `docs/roadmap.md:137`, `docs/roadmap.ko.md:137`, `agentory/threads/1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition/frame/design.md:20`
evidence: executed `gh issue view 1965 --json body`, `gh issue view 1941 --json body`, `git grep -n -E 'no way forward|나아갈 길' -- CLAUDE.md docs agentory/threads/1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition/frame`
```

Why it matters: the first *Done when* item of issue #1965 has an issue filed where the code shows that a person or a chain can "lose work or money, be stopped, be told something false about the work". The build writes "be left with no way forward" in place of "be stopped", and the Korean edition writes "더 나아갈 길 없이 멈추거나". Those words are the ones test 5 uses for a defect that must go (`docs/roadmap.md:130`), and they are narrower. A chain that stops until a person repairs something is stopped, and it has a way forward.

Issue #1941 is such a case. Its body says that the chain "stops until a person puts the file right", and that this was read in the code and not run. Nobody met it, so the first condition does not take it. Read by its words, the second does not take it either. The next defect of its kind would become a line of the report, although the issue asks for it to be filed.

The frame carries the same narrowing in S2 (`frame/design.md:20`, "no way forward"), and neither *Alternatives considered* nor `frame/grounding.md` gives a reason for it. The search printed the three places of the location line, and test 5 in both editions, `docs/roadmap.md:130` and `docs/roadmap.ko.md:130`. Test 5 stands as it is, because it says which defect must go. The search is a sample: it finds these words and not the fact said in others.

```text
docs/roadmap.md:137
  replace  be left with no way forward, be told something false
  with     be stopped, be told something false

docs/roadmap.ko.md:137
  replace  더 나아갈 길 없이 멈추거나
  with     멈추거나

frame/design.md:20, S2
  replace  shows lost work or money, no way forward, a false state of the work
  with     shows lost work or money, a person or a chain stopped, a false state of the work
```

```aicd
verdict: fixed 859c8bb47
answer: the second condition takes a person or a chain that is stopped, in both editions of the roadmap and in S2.
```

### 2. Two standing rules file every defect of the method, and the new conditions hold some of them back

```aicd
severity: must
kind: unforeseen defect
location: `docs/roadmap.md:136`, `docs/roadmap.ko.md:136`, `docs/roadmap.md:140`, `CLAUDE.md:33`, `docs/roadmap.md:172`, `docs/roadmap.ko.md:172`
evidence: executed `git grep -n -E 'shows in the method is filed|defect of the review chain is filed|리뷰 체인의 결함은' -- CLAUDE.md docs`
```

Why it matters: `CLAUDE.md:33` says that a defect or cost a work item's run shows in the method "is filed as an Owlery issue", with no condition. `docs/roadmap.md:172` says that a defect of the review chain "is filed in both repositories". The new paragraph says that its conditions hold "for each issue the orchestrator files", and the issues it leaves outside them (`docs/roadmap.md:140`) are those that tests 1 to 5 take, those cut from decided work, and those a step of the process has to name. A defect of the method is none of these.

So the texts part where a run shows a defect of the method that cost nothing in that run and need not go, such as two rules a session noticed disagree before it acted on either. `CLAUDE.md:33` files it. The new paragraph files it only where it "cost time, money or work", or where its code shows one of the listed harms. A session that reads both has two answers. The frame does not decide between them: S6 and Q1 speak of deferred findings alone, and R1's search holds none of the words of these two rules.

The fix below keeps the owner's rule of 2026-11-29, that a lesson of a run is not lost, in the way the third condition already keeps `CLAUDE.md:30` on a reported gap. Where the orchestrator means the conditions to reach these defects too, the two standing rules are the sentences to change instead. The rule that an issue is filed for each test file past its budget (`docs/testing.md:138`) needs no change, since such a file was met in a run and cost time. The search is a sample, and I also read the lines of `docs/`, `CLAUDE.md` and `apps/desktop/role-bundle/` that speak of filing an issue.

```text
docs/roadmap.md:136, at the end of the bullet "It was met"
  add  A defect or cost that a work item's run shows in the method, the review chain's among them, counts as met, whatever it cost.

docs/roadmap.ko.md:136, at the end of the bullet "실제로 겪었습니다"
  add  작업의 실행이 드러낸 방법의 결함이나 비용은, 리뷰 체인의 것까지, 무엇을 잃었든 겪은 것으로 봅니다.
```

```aicd
verdict: fixed 859c8bb47
answer: the first condition counts a defect or cost a run shows in the method as met, in both editions, so the two standing rules hold as they are. The same commit holds a decision of the owner made after the round: S8 and the bullet of `CLAUDE.md` on the findings put off.
```

## Confirmations

What matched: whether the change does what the issue asks, apart from finding 1. The conditions of a problem that was met and of an owner who asks stand at `docs/roadmap.md:136` and `:138`, the report's line and the filing on the owner's word at `:134` and `:140`, and `CLAUDE.md:27` still asks each framer for its ideas, takes the cheap ones and sends the rest through the rule.

What matched: whether what worked before still works, apart from finding 2. Tests 1 to 7 and the milestones' rows are unchanged, a gap a person reports is still filed as `CLAUDE.md:30` says, and the follow-up issues of round 3 (`CLAUDE.md:38`) stand outside the conditions at `docs/roadmap.md:140`.

What matched: whether the tests protect the change. The diff is prose alone and touches no seam, so it owes no break and no case.

What matched: whether the two editions state one rule. I read `docs/roadmap.md:134` to `:142` beside `docs/roadmap.ko.md:134` to `:142`, sentence by sentence. The conditions, the search, the exceptions, the owner's words and the figures agree, and finding 1 stands in both.

The two commands the repository asks of a round name nothing to judge: no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide, and the command for new cases printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether an orchestrator files by the conditions and reports the rest in a real run | `gaps.md` `## Not verified`, row 1 | the orchestrator of the first framed work item after the merge |
| The broad gate at the work item's last commit, labelled `unverified` | `gaps.md` `## Not verified`, row 2 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; it printed that no file grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, with no line printed |
