# Grounding: the local check is the one the pull request runs

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, "The Owlery issue designs and does not port" | the table form of `## Rule changes` is weighed by a work item of its own, so `pr-check/` reads no new form here |
| `docs/roadmap.md` *Releases and the tracker*, "is filed where it meets one of the conditions below" | which part of *What the daemon could do beyond the issue* becomes an issue |
| `docs/testing.md` *The runs of a work item*, "The broad gate runs the documents' leg first" | the check stands after that leg and the notice, and before the gate reads its last run |
| `docs/architecture.md` *Overall layout* | the command is a module of its own under `scripts/` |

## Facts

`<scratch>` is this frame's scratch directory, and `<check>` the check's script in a clone taken there.

- What produces the symptom: two copies of the check. The plugin's preflight and its inspector run the plugin's copy, and the `records` job runs `pr-check/` of a clone of Owlery. No text and no script of this repository has a session run the second: `git grep -n "chain_check.py --baseline" -- . ':!agentory/threads'` prints the script's own usage line alone, `executed`. The producer stands in this repository as that missing run, and it is what the issue asks to change. The plugin's copy stands outside it.
- The copy the job runs is not the branch's `pr-check/` either. `.github/workflows/owlery-inspection.yml` clones the tag `v<version>`, or `release/next` where that tag does not stand. #1966's refused run printed "Remote branch v0.19.5-next not found in upstream origin" and went on with `release/next`, `executed` with `gh run view 51555711700 --log`.
- GitHub reads the workflow in the merge of the head and the base. Of the runs of `owlery-inspection.yml` whose step and head could both be read, one had a head whose workflow named another version than the base's, run 49665396885: its head named 0.8.0 and its job ran the step "the check, at Owlery 0.9.0". `executed`, comparing each run's step name from `gh api` with the workflow at its head.
- Before a pull request opens, the check prints a refusal as a notice and exits 0, since it finds no payload and no pull request. `executed`: on #1966's refused head under a branch name with no pull request, `python3 <check> --baseline <base>` printed the `## Rule changes` refusal and exited 0. With `GITHUB_EVENT_PATH` naming `{"pull_request":{"draft":false}}` it exited 1 with that refusal, the one the job gave, and at that pull request's last head it exited 0. So the command the issue's comments name does not hold by itself.
- `--inspecting` still refuses that record: `executed`, exit 1 on the same head with the payload. It prints the gate record and the inspection as notices, as `pr-check/skills/code-review/scripts/chain_check.py` states of it.
- A direct run in a clean clone left `__pycache__` in three folders under `pr-check/`, `executed` with `git status --short` after it. With Python's writing of bytecode turned off at the script's start, unless a prefix is set, the same run left none, and a run with `PYTHONPYCACHEPREFIX` still wrote its bytecode to the prefix, `executed` on a clone in `<scratch>`.
- Costs on the owner's Mac on 2026-12-24, `executed` once each: the refused clone of a tag that does not stand 0.5 s, the shallow clone of `release/next` 2.9 s, the check 1.2 s. The first two stand within the network and GitHub's service.
- `git merge-tree --write-tree <base> HEAD` gives the merge's tree, from which `git show <tree>:<path>` read the workflow, and writes no ref, `executed` with git 2.54. `pr-check/lib/shared_state.py` already uses it, and git older than 2.38 lacks it.
- `scripts/gate.mjs --decide` is loaded by a job of `check.yml` that installs nothing.
- `scripts/suite-reads.mjs` names the case files that reach a script by its path, and `ownPath` throws for one it does not name, so the new script and its case file take an entry there.
- No limit on a file's lines reaches `scripts/` or `pr-check/`: `scripts/file-sizes.mjs` names folders under `apps/desktop`.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| A rule alone: the orchestrator runs `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next` | before a pull request stands, that run prints a refusal and exits 0, and it runs the branch's copy, which a branch behind `release/next` or one that changes `pr-check/` holds in another state than the job's | it answers another question than the job's, and the comment that named the run in release 0.19.1 kept no later session from the same refusal |
| The command, with no leg in the gate | a session that forgets the rule meets the refusal on GitHub after the inspection, as #1882 and #1966 did | the gate is the one command each work item runs between its rounds and its inspection |
| The check as a notice of the gate that changes no exit code | the gate passes, its output is long, and the inspector is spawned on a record the job refuses | a refusal of the job's own check is exact, so it can stop the gate |
| The gate fails where the check could not run | a machine with no network cannot take a gate, though the suite needs none | the whole run before the pull request opens needs the network anyway and gives exit 2 there |
| The check as `Fast checks`, run at each builder's hand-back | a phase before the rounds has no round record, so each hand-back is refused | the records are whole only once the rounds end |
| A leg that compares the plugin's copy with `pr-check/` and says that they differ | they always differ, so the line says nothing about the branch at hand | the difference that matters is a refusal, which only the run gives |
| Making the job run the branch's own `pr-check/` | a pull request could loosen the check that judges it | the job's copy stays outside the branch, and *Scope* leaves the job as it is |
| `__pycache__` in `.gitignore` | the folders still stand in the worktree | the issue asks that none is left |
| A unit in `scripts/gate.mjs` for the command | the gate's root would hold the choice of the copy and the payload, and a session could not run it alone | a subject of its own takes a module of its own |
