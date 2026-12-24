# Review round 2: 1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition

```aicd
target: 5bc9fcf00, fixes d7dc08fc9..859c8bb47
```

## Findings

### 1. A finding that is put off, meets no condition and is already held by an open issue is closed to the report, and its close does not name that issue

```aicd
severity: should
kind: unforeseen defect
location: `CLAUDE.md:38`, `agentory/threads/1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition/frame/design.md:26`
evidence: executed `git grep -n -E 'follow-up issue|deferred #|that already holds it' -- CLAUDE.md docs/roadmap.md`
regression: round-1
```

Why it matters: the bullet *From round 3* of `CLAUDE.md` was rewritten in the fix pass's commit 859c8bb47. It gives two closes. A `should` that is put off "becomes an issue of this repository only where" the roadmap has it filed, and is closed `deferred #<issue>`. "Each other one is closed `deferred the orchestrator's report`". The roadmap has a third course: the orchestrator "adds what it found to an open issue that already holds it" (`docs/roadmap.md:140`), whether or not the finding meets a condition.

A finding that takes this course becomes no issue, so by the bullet's words its close names the report. The close block then does not say which issue holds the finding, and a session that reads the round record finds no issue for it. The clause the fix replaced closed every such finding with an issue's number. `CLAUDE.md:27` covers the same course for a frame's ideas, since the report names there "each issue it filed, added to or reopened".

The frame's S5 has a problem that an open issue holds added to that issue, and S8, which the fix pass added with the owner's decision, speaks of the condition alone. The fix wrote the bullet as S8 says, so the gap came from both. The search printed `CLAUDE.md:38`, `docs/roadmap.md:140` and the row of release 0.17.0 at `docs/roadmap.md:92`. It is a sample, and the two lines of the roadmap need no change.

```text
CLAUDE.md:38
  replace  has it filed, and is closed `deferred #<issue>`; each other one is closed
  with     has it filed, and is closed `deferred #<issue>`, as is one added to an open issue that already holds it; each other one is closed

frame/design.md:26, S8
  replace  when it meets a condition, then it is an issue and is closed `deferred #<issue>`; when it meets none, then
  with     when it meets a condition or an open issue already holds it, then it is an issue's and is closed `deferred #<issue>`; otherwise
```

```aicd
verdict: fixed 132b29462
answer: the bullet and S8 send a finding an open issue already holds to that issue, and its close names it.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `docs/roadmap.md:137` reads "be stopped", `docs/roadmap.ko.md:137` reads "멈추거나", and S2 of `frame/design.md` reads "a person or a chain stopped". Round 1's search, run again, prints test 5 alone in both editions, which stands. #1941's kind of defect now meets the condition.

```aicd
confirms: round-1#2
```
What holds: the first condition counts a defect or cost that a run shows in the method as met, the review chain's among them, at `docs/roadmap.md:136` and `docs/roadmap.ko.md:136`. `CLAUDE.md:33` and `docs/roadmap.md:172` stand unchanged and now agree with it, and S1 says the same.

What matched: whether the change does what the issue asks, read again with the item the owner added. `CLAUDE.md:38` holds a `should` that is put off, in every round, to the roadmap's conditions, and closes one that meets none to the report. The other three items hold at `docs/roadmap.md:134` to `:140`, their Korean twins and `CLAUDE.md:27`.

What matched: whether what worked before still works, apart from finding 1. A `must`, a first reopen and a regression are fixed as before, and the stop at a chain's third finding is unchanged.

What matched: whether the tests protect the change. The fix diff is prose alone and touches no seam, so it owes no break and no case.

What matched: whether the texts of the owner's decision say one thing. `CLAUDE.md:38`, the conditions' paragraph in both editions, and S6, S8, `## Rule changes`, R1 and `## Removes` of the frame agree, apart from finding 1. The exception for a finding closed `deferred #<issue>` is gone from both editions and from S6, and the same exception for an open row of a work item's records stands in all three.

What matched: whether another sentence of the tree still files every finding that is put off for a session under the plugin. I found none. The sentences on a follow-up issue in `docs/aicd.md`, `docs/architecture.md`, `docs/product.md` and `apps/desktop/role-bundle` speak of the chain that Owlery's daemon runs, and the row of release 0.17.0 in `docs/roadmap.md` states what that release did. The search is a sample.

The two commands the repository asks of a round name nothing to judge at this commit.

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
| `agentic close <scratch>/round-1.md <scratch>/closes.md`, `<scratch>` being this round's scratch directory, on a made record with one open `should` and the verdict `deferred the orchestrator's report` | exit 0; it placed the close block |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; it printed that no file grew past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, with no line printed |
