# Inspection: 1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition

`<scratch>` below is the inspector's scratch directory.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The documents' leg passes, each document with its Korean twin | `trail/phases/phase-1.md`, *What this phase found* | `node scripts/documents-check.mjs` | holds: exit 0, "8 documents, each with its Korean twin" |
| R1's search prints no statement of the old rule outside the rows the design says stand | `trail/phases/phase-1.md`, *What this phase found* | `git grep -nE 'beyond the issue\|tests? [5-7]\|backlog: (ideas\|later)\|follow-up issue\|in the method is filed\|review chain is filed' -- CLAUDE.md docs apps/desktop/role-bundle` | holds: each line is a rewritten one, or one of the rows that stand: the milestone table and tests 6 and 7, past releases, a defect of the method, and the chain Owlery's daemon runs |
| A finding closes with `deferred the orchestrator's report`, the spelling `CLAUDE.md` *Review* now gives | `trail/rounds/round-2.md`, `## Probes` | `agentic close <scratch>/open.md <scratch>/good.md`, on a copy of round 2 with its close removed | holds: exit 0, the close block placed. The same command with `verdict: reported` exits 1, so the check can fail |
| Removed: the sentence that files every other part of a frame's ideas, with its copy of tests 5 to 7 | `frame/design.md` `## Removes`, row 1 | `git grep -F -e 'files the rest as' -e 'For each other part it first searches' -- ':!agentory/threads'`, and a wider search of the Markdown files for sentences that file an issue | holds: the words are gone, and the search, a sample, met no sentence that still files every idea |
| Removed: the clause that files a follow-up issue for each open `should` from round 3 on | `frame/design.md` `## Removes`, row 2 | `git grep -F 'files a follow-up issue in this repository for each open' -- ':!agentory/threads'` | holds: no line at HEAD, one in `CLAUDE.md` at the base |
| At 581e8e021, the items of `## Rule changes` hold the rules the documents hold | `frame/design.md` `## Rule changes`, `frame/plan.md` *Judgments of the run*, the row on its form | `python3 <scratch>/items.py <the work item's directory>`, which reads each item's `from` and `to` against the section it names at HEAD and at the base, with leading blanks dropped | holds: each `to` stands once at HEAD and not at the base, each `from` once at the base and not at HEAD, and an altered `to` is not found. The items taken back from HEAD give the base's text of both roadmap editions, so no change of either is left out |
| At 581e8e021, the rule on `CLAUDE.md` *Review* still stands in the frame | `frame/design.md`, S8, *Scope* item 3 and `## Removes` row 2 | read at HEAD against `CLAUDE.md:38` | holds: the three agree with it |
| At 581e8e021, the pull request check reads the items | `frame/plan.md` *Judgments of the run*, the row on its form | `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>` | holds: exit 1 for the lapsed inspection alone. The `records` job at f7d6de13b had refused the table with "`## Rule changes` does not parse" |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the roadmap and its Korean edition say when an issue only `backlog: ideas` or `backlog: later` would take is filed | `docs/roadmap.md:134` to `:140`, `docs/roadmap.ko.md:134` to `:140` | holds: the three conditions stand in both editions with one meaning. The first counts a defect or cost a run shows in the method as met whatever it cost, which keeps the standing rule of `CLAUDE.md` *Framing and research* that files each such defect |
| *Done when* 2: what meets none is one line of the report, and is filed once the owner says so | `docs/roadmap.md:134` and `:140`, `docs/roadmap.ko.md:134` and `:140`, `CLAUDE.md:27` | holds |
| *Done when* 3: a review's `should` that is put off meets the same conditions, and one that meets none is closed to the report | `CLAUDE.md:38`, `docs/roadmap.md:134` | holds: no new issue is filed for such a finding, and it is closed `deferred the orchestrator's report`. One that an issue already holds is added there and its close names that issue |
| *Done when* 4: each framer is still asked for its ideas, the cheap ones inside the scope are still taken, and the rest go through that rule | `CLAUDE.md:27` | holds |
| The counts and the owner's words the issue gives | `docs/roadmap.md:140`, `docs/roadmap.ko.md:140`, `CLAUDE.md:38` | holds: 790, 703, 28, 20 of 157 and 8 of 546, and each quotation, are the issue's |
| The release note | `changelog.md` against HEAD and the issue | holds: its three conditions, the line of the report and the close of a `should` are what `docs/roadmap.md:134` to `:140` and *Done when* 3 state |

## Notes

No note.

```aicd
target: c7094b3c7598bdbc346dfbc271ebfd188ec182c6 against b3a992390289723448b5c8d550f505152c78816d
Verdict: cleared
```

```aicd
target: 581e8e02121498ac30def01a1fb62e1c6f153880 against b3a992390289723448b5c8d550f505152c78816d
Verdict: cleared
```
