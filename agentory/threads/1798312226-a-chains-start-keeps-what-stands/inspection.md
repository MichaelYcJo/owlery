# Inspection: 1798312226-a-chains-start-keeps-what-stands

`<scratch>` below is the inspector's scratch directory. The machine's test slots were taken, so no suite command ran: the units ran there bundled with esbuild, from a clone of the branch and one of the base. The clone of the branch stood at `fe21efeb8`, after which no line of code or of a test changed but the comment at the head of `apps/desktop/src/daemon/pane-agents.ts`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Seen red: after round 1's record names a commit, a merge of the base `release/1.0+rc` reads as a build before the change and not after it, as with `main` | `trail/phases/phase-2.md`, *Seen red* | `node <scratch>/test_tmp_base_base.mjs <scratch>` and `node <scratch>/test_tmp_base_head.mjs <scratch>`, `buildAt` over a repository of each base name | holds: `true` at the base, `false` at HEAD; `main` gives `false` at both |
| Seen red: a pane's environment names the branch and not the commit | `trail/phases/phase-2.md`, the break in `daemon-panes-claude.test.ts` | the same, `PanesSubject.paneBase` | holds: the commit at the base, `release/1.0+rc` at HEAD |
| `paneAgentWorks` counts the agents of the asked work item's panes alone | `trail/rounds/round-1.md`, the `answer:` of finding 2 | the same at HEAD | holds: `true` for the pane's work item, `false` for another |
| An agent that was left in the background stays through the end of a turn and an interruption, leaves at a list that does not name it, leaves where the session begins anew and comes back at its next tool call | `trail/phases/phase-3.md`, *Seen red* | `node <scratch>/test_tmp_probe.mjs`, `agentsTold` and `PaneAgents` | holds. A turn that an API error ended changes nothing |
| A start is refused over an uncommitted `inspection.md`, with the file named | `trail/phases/phase-1.md`, *Seen red* | the same, `whyNoStartOver` | holds |
| Beside a verdict nobody committed, "Send comments" goes through, and the start that follows is refused with why | `changelog.md:8` | the same, `sendRefused` and `whyNoStartOver` beside a loose `inspection.md`; `node <scratch>/test_tmp_offer.mjs`, `sentSays` | holds |
| Where the kept commit does not read, a round's record that a settlement closes is still taken up | `docs/architecture.md:528` | `node <scratch>/test_tmp_probe.mjs`, `whyNoStartOver` with an unreadable kept file | holds. The records of an unfinished gate were read in `loose-records.ts#ownLeft` |
| The close of `round-4#1`: lines 8, 9, 10 and 20 of `changelog.md` say nothing the code contradicts in the states the finding names | `trail/rounds/round-4.md`, the `answer:` of finding 1 | `node <scratch>/test_tmp_offer.mjs`, `inspectionOffer` with no verdict, a stopped, a running and a waiting chain, and each verdict, and `restartsFrom` after a changed route; the rest read in `comment-send.ts`, `loose-records.ts`, `daemon-word.ts` and `daemon-bring-up.ts` | holds |
| The close of `round-4#2`: the flow starts at a work item that still owes an inspection, so its "no" takes in no cleared verdict | `trail/rounds/round-4.md`, the `answer:` of finding 2 | the same, `inspectionOffer` over a cleared and a lapsed inspection | holds: a cleared one is offered nothing and stands outside the first box, a lapsed one is offered "New inspection" |
| The first judged clause of a small change, for `c20d2c734` | `skills/implement/start-of-a-run.md`, *A small change* | `git show c20d2c734` | holds: it changes texts alone, and one comma of `docs/architecture.ko.md`, so no behaviour is left without a case |
| The second judged clause, for `c20d2c734` | the same | the same | holds: no format another program reads changes |
| The run beside a real agent in the built app | `gaps.md`, block 4 | read of `drive.ts`, `run.sh` and `evidence.log`; not run again | holds: every point printed beside what it read, exit 0 after 142 s |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #2054: a verdict that stands only in the worktree is not written over by a start | `loose-records.ts`, asked by `chain-start-refusal.ts#whyNoStart`, `chain-command-setup.ts#start` and `chain-command-stages.ts#owed`; every start of the daemon goes through `daemon-chain-start.ts#beginChain` | holds |
| #2054, excepted: a change while the chain runs, and a change of the record a cut stage left | the issue's edit of 2026-12-27 04:31 KST, before the branch's first commit outside `agentory/` at 12:41 | holds |
| #2054: the view and the start come from one reading | `inspection-state.ts#verdictAt`, sent as `recorded.verdict` by `daemon-work-items.ts#workItemOf` | holds |
| #2054: the other records are read for the same loss, and a case holds each | `loose-records.ts#writtenWhole`; `loose-records.test.ts`, one case for each of six kinds; `comment-send.ts` for the batch | holds |
| #2055: each reader reads the branch against the base branch, whatever its name | `chain/odd-base.ts#readFor` and its callers; each remaining call of `roundBase` hands the stored bases beside it | holds |
| #2055, excepted: a base force-pushed off the recorded commit | the issue's edit of the same time | holds |
| #2055: a case for the sentence after a clearance, the pane's chain and the crafter's range, each red on the old code | `daemon-odd-base.test.ts`, `daemon-panes-claude.test.ts`, `chain-odd-base.test.ts` | holds |
| #2050: each start is refused, and says why, while an agent of a pane's session has not ended | `pane-agents.ts`, `chain-start-refusal.ts#paneAgentWorksSays` | holds |
| #2050, excepted: a session typed into a terminal pane, and a command that runs an agent | the issue's edit of the same time | holds |
| #2050: the refusal ends when the agent ends, when it is stopped and when the pane closes, and never lasts for good | `pane-agents.ts`; `evidence.log`, steps 2 to 4 | holds: a stop is seen at the next turn that finishes, and the pane's close ends it at any time |
| #2050: a run with a real session shows which hooks fire, before the build | `frame/questions.md` Q1, answered at 04:46; `claude-background-agents.json` | holds |
| The release note | `changelog.md`, each sentence against the code | holds |

## Notes

No note.

```aicd
target: 88d761dc304961173a86d297587b2b47be021a2f against 51caadb8e5fe70001bee0e208f7ccc468ec25603
confirms: round-4#1
confirms: round-4#2
Verdict: cleared
```
