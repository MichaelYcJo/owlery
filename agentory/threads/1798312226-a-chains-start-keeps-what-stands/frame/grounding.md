# Grounding: a start of the chain keeps what stands

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on a judgment of the route written into `routing.md` and not committed: "Any other uncommitted change of the file is a person's, so the chain neither writes over it nor commits it, and stops with a sentence that names the file" | *Scope* item 1 refuses and commits nothing, and L5 has `owed` refuse, as it does there |
| `docs/architecture.md` *Options for launching Claude Code*, the rule "No tool of the app updates the approval line or records a cost.": "The daemon draws the approval line from the work item's committed records" | *Scope* item 2 changes the read of the verdict and not the rule |
| `docs/architecture.md` *Records are committed to the repository*: "Whether an inspection is cleared is read from the branch's head commit alone, and the pull request check reads the same records" | *Scope* item 2 takes the head's verdict, and H3 keeps a word that the check on GitHub reads |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule "A chain's base follows the records, and a branch that left its base is refused." | B6: a round 1 record that names another base than the stored one still rules |
| `docs/architecture.md` *Overall layout*: "Agent state is judged from events, never guessed from what the terminal screen prints." | *Scope* item 4 reads hooks, and the session log where no hook speaks, and neither the screen nor a time limit |
| `docs/architecture.md` *Overall layout*: "The daemon keeps the Mac from idle sleep while an agent works." | A8 |
| `docs/architecture.md` *Overall layout*: where a new subject's code stands | The two modules of *Scope* items 1 and 4 |

## Facts

What produces each symptom:

- **#2054.** The start asks git which files are uncommitted and drops every one inside the work item's directory (`apps/desktop/src/daemon/chain-start-refusal.ts`, `apps/desktop/src/daemon/chain-command-setup.ts`). The stage that records a verdict builds the file from the text the head holds and writes it whole (`apps/desktop/src/daemon/stage-records.ts`). The offer reads the verdict from the worktree (`apps/desktop/src/daemon/chain-records.ts`, `apps/desktop/src/shared/new-inspection.ts`).
- **#2055.** One function answers which word a `target:` line may hold, and its callers hand that word to git as the base (`apps/desktop/src/daemon/chain/standing.ts`). For an odd name the word is the commit the work started from, so what a merge brought from the base since then reads as the branch's own.
- **#2050.** The daemon knows of an agent of a pane only by the tool events that carry the pane's id. It registers no event of an agent's start or end (`apps/desktop/src/daemon/hooks.ts`), and the session's `Stop` sets the pane to finished whatever still runs (`apps/desktop/src/daemon/agent-events.ts`, `apps/desktop/src/daemon/daemon-panes.ts`).

What the scope, the decisions and the phases stand on:

- The records a stage writes whole from the head's text are the ones of *Scope* item 1. Listed by reading each call that commits or writes a record: executed, `git grep -n 'commitRecords(' -- apps/desktop/src/daemon` and `git grep -n 'writeRecordFile(' -- apps/desktop/src/daemon`, each file it names then read. `decisions.md`, `trail/refusals.md` and a plan's Status cell are read from the worktree and written back with the change, `routing.md` is refused over a person's change, and the stages of the frame and of a build refuse or hand on what stands loose, so none of these loses a text. The send of line comments writes a whole record too, under the number after the highest batch the head holds (`apps/desktop/src/daemon/daemon-line-comments.ts`, `apps/desktop/src/daemon/comment-send.ts`), and refuses over a loose file outside the directory alone, so L8 has the same cause.
- The daemon's chain keeps, in the run folder, the commit of a frame, build, round, fix-pass or inspection stage that was cut, and finishes it at its next run. It keeps none of a gate stage (`apps/desktop/src/daemon/stage-commit-kept.ts`, `apps/desktop/src/daemon/cut-commit.ts`). A settlement or a weighing that was cut is found again by its decision in `decisions.md` (`apps/desktop/src/daemon/judgment-left.ts`), with its round's record possibly loose. L4 stands on these.
- The daemon already reads the verdict the head holds at each read of a branch, for the marks of the work item's commits (`apps/desktop/src/daemon/inspection-sheet-records.ts`, `apps/desktop/src/daemon/daemon-reads.ts`). So *Scope* item 2 starts no git command of its own.
- git reads the two bases apart as the issue says. executed, in a scratch repository whose base branch is `release/1.0+rc`: after a merge of that branch, `git diff --name-only $(git merge-base HEAD <the start's commit>) HEAD` prints `other.txt` and `work.txt`, and the same with the branch's name prints `work.txt` alone. `git rev-parse --verify` took each of the names `a+b`, `a@b`, `a#b`, `a,b`, `a!b` and `a-`.
- The chain command already takes an odd name from `OWLERY_BASE` or `--base`, reads the branch by it, and names it by its commit in round 1's record (`apps/desktop/src/daemon/chain-command-here.ts`). H2 stands on it.
- The check on GitHub reads the base from the pull request, and takes from the verdict's word only the commit after its last `@` (`pr-check/skills/code-review/scripts/chain_check.py`, `pr-check/lib/base_gained.py`). The daemon's reader of the word does the same (`apps/desktop/src/daemon/inspection-records.ts`). H3 stands on it.
- `apps/desktop/test/chain-standing.test.ts` holds today's reading of a round 1 record that names the commit as a build, which B2 turns round.
- Claude Code's hooks reference, https://code.claude.com/docs/en/hooks.md, read 2026-12-27: `SubagentStart` runs when an agent is spawned or resumed, `SubagentStop` when it has finished responding, and both carry `agent_id`. The input of `Stop` holds `background_tasks`, a list of what still runs, each with an `id`, a `type` such as `subagent`, `workflow`, `teammate`, `shell` or `monitor`, and a status. The reference does not say what fires when an agent is stopped, nor whether an entry's `id` is the agent's `agent_id`. `frame/questions.md` Q1 asks both.
- executed: `claude --version` printed 2.1.341 on 2026-12-27.
- Panes end with their daemon, and the settings file with the hooks is written at the daemon's start (`apps/desktop/src/daemon/hooks.ts`), so O1 meets no pane of an earlier build.
- Each change of a pane's state ends in one broadcast that asks every waiting chain again (`apps/desktop/src/daemon/daemon-chain-run.ts`). A2 stands on the same broadcast at a change of the agents.
- `scripts/file-sizes.mjs` refuses a file of `apps/desktop/src` or `apps/desktop/test` past 1000 lines. executed, `wc -l`: `apps/desktop/src/daemon/daemon-chain-run.ts` holds 952, `apps/desktop/src/daemon/daemon-chain-start.ts` 870 and `apps/desktop/src/daemon/daemon-panes.ts` 838, so what items 1 and 4 add stands in their new modules.
- The pull requests, branches and issues named in `frame/plan.md` *Overlap with the release* were read on 2026-12-27 with `gh issue view`, `git fetch` and the other worktrees.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| The chain commits the loose verdict first and appends to it, as the issue offers | An unfinished or hand-written verdict becomes a committed one with Owlery's trailers. A loose `cleared` one would clear a branch no inspector of the run saw | Owlery cannot tell who wrote the text or whether it is whole, and the policy's precedent for `routing.md` neither commits nor writes over it |
| The symptom alone, #2054: guard only the write of `inspection.md` | The start runs a round, a gate and an inspector, and then has nowhere to write the answer. The other records are lost as before | The refusal belongs before the first session is paid for |
| Copy the loose text into the run folder and write over it | The person's verdict stands where nobody looks, and the view says nothing of it | It keeps the text and still loses it for the person |
| Refuse over every loose file of the work item's directory | A person's answer whose commit is on its way, a frame's draft or a phase's draft would refuse the start that takes them up | Those files lose nothing at a start, by the first fact above |
| Let the offer keep the worktree's verdict, and have the start read the worktree too | The chain would act on a verdict that no commit holds, and the check on GitHub would not see it | The policy reads an inspection from the head alone |
| The symptom alone, #2055: correct the three sentences the view says after a clearance | Rounds, the pane's chain and the crafter's range still read the base's files as the work's | The one reading under them all is what is wrong |
| Widen what a `target:` line takes to every name git takes | The copies of the check on GitHub that repositories already hold, and earlier builds, refuse such a record at every round | The record's grammar is shared with programs this work does not ship to |
| Forbid a base branch with an odd name | A person whose release branches are so named cannot use Owlery there | The issue asks for any name |
| The symptom alone, #2050: wait some seconds after the pane's last event before a start | An agent that thinks or runs one long command is silent for longer than any such wait | It answers the symptom with a time, and the hooks can say which agents run |
| Count an agent as working by the session's tool events alone, without its start and end | The start stands open between two events, which is the defect | It is today's reading |
| Hold until the pane closes, once any agent was started there | A session that uses agents would block its work item's chain for as long as it is open | "It never holds a work item for good" |
| Set the pane's shown state to working while its own agent runs | The session waits for the person's next message then, so the inbox would hide a pane that is ready | The state says what the session does, and a second fact is needed beside it |
| Put the two judgments into `apps/desktop/src/daemon/chain-start-refusal.ts` and `apps/desktop/src/daemon/daemon-panes.ts` | The chain command would import the daemon's start to ask about loose records, and the pane's file nears its limit | Each is a subject of its own |
| Three work items, one for each issue | Three frames, three chains of review and three merges for changes that share the start's refusal and one policy section | One work item holds them, and no phase stands on another, so a phase whose turn comes late can leave for a work item of its own |
