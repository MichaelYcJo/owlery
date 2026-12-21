# Inspection: 1797838316-a-killed-gates-notes-and-failures-folders-stay

This run audited `73203d612` against `origin/release/next` at `0f12e4ff3`, after the verdict block at `175203742` below. It read that block's reason and what changed since it, as the inspector's rule *The inspection covers HEAD, and a re-run audits what came after* gives. `<root>` is the repository's top. The rows of the audit of `175203742` stand in this file at commit `2edc5c5a2`. `git -C <root> log --ignore-submodules=none --no-merges --name-only 175203742..HEAD ^0f12e4ff3` listed two commits. `2edc5c5a2` touches only `trail/gate.md` and `inspection.md`, which are closing records. `73203d612` touches `apps/desktop/src/daemon/chain-command-stages.ts`, `frame/plan.md` and `trail/phases/phase-1.md`. Neither touches a path under `trail/rounds/`, so no round record was written after the block, and this run is no first run.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The repair changes only the comment of `gate`, so no claim of the earlier audit that rests on the code is touched | `73203d612`, the hunk at `chain-command-stages.ts:484-492` | `git -C <root> diff --stat 175203742..73203d612 -- apps`, and the same diff with `-U0`, filtered for added or deleted lines that are not ` * ` comment lines | holds: one file, 6 lines added and 3 deleted, and the filter printed no line, exit 1. Each mutant, the `seen red` claims and the probe of the earlier audit ran against code this commit leaves as it was. None is re-run |
| The counted clause of *A small change* holds for the commits after round 1 | `skills/implement/orchestration.md` *A small change* | `python3 skills/code-review/scripts/chain_check.py --baseline 0f12e4ff3 --root <root> --inspecting`, which reads that clause through `lib/small_change.py` | holds: exit 0. It names no confirmation owed and no finding. Its lines name the gate's record and `inspection.md` as behind HEAD, and those arms print and do not fail under `--inspecting` |
| The first judged clause: a test holds the changed behaviour | `73203d612` | none: read | holds: the commit changes no behaviour. Every line it adds or deletes is a line of a comment, so no case is owed for it. Read |
| The second judged clause: the change alters no format another program reads | `73203d612` | none: read | holds: a comment is no message, stored file or field a check reads. The citation it adds, `chain-command-signals.ts#signalEndSays`, names a function that stands at `chain-command-signals.ts:42`. The broad run at `73203d612` passed. Read |
| The named test files pass at the change | `trail/phases/phase-1.md` *The suite's runs* | none: the `Broad gate` key's command runs their suite | holds: the broad run of `trail/gate.md` at `73203d612`, the audited commit, ran the typecheck and 110 test files for the change since its run at `175203742`, and passed. The record names no file `failing in one run of two` and holds no `on-base:` line |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The reason of the block at `175203742`: the docstring of `gate` said the run is refused with the signal's sentence before the chain command ends by the signal | `chain-command-stages.ts:484-492` at HEAD; `chain-command-signals.ts:63-70`; `chain-main.ts:22`, `chain-main.ts:31-39` | holds: the docstring now says that the command's group is ended and the folder removed, that the signal is said on the error output through `signalEndSays`, that nothing is committed, and that the command then ends by that signal. It also says that the raise waits for no refusal, so the refusal's sentence reaches the error output only where it comes first. The code matches each part. `ending` says `signalEndSays` through `say`, which the entry writes to the error output. It raises once every held end has settled, and the hold's end is the stop and the folder's removal. The entry's `raise` kills the process without waiting for `gateRun`'s throw. `gate` throws, or the process ends, before `recordGate` is called, so nothing is committed |
| Other statements of the same fact: `changelog.md`, `docs/architecture.md`, `chain-main.ts`, `chain-command-signals.ts` and the cases | `git -C <root> grep -n -i` for `which ended the command`, `refused with the signal`, `signal's sentence`, `signalEndSays`, `ends by that signal` and `then ends by` outside `agentory/threads/`, and `refus` in `changelog.md`. A sample under rule 12 and rule 19 | holds: neither `changelog.md` nor `docs/architecture.md:459` says that the refusal is printed at a signal. `chain-main.ts` and `chain-command-signals.ts` say that the command ends once what the run holds has ended. The name of the case at `chain-command-gate-folders.test.ts:69` says the run is refused with the signal's sentence. The case drives `chainCommand` through a context whose `raise` only records the signal, and there `gate` returns that refusal, so the name holds for what it drives |
| The repair against the issue's decisions: a handler removes the folder at a signal, and the next run or the daemon's start removes what a killed run left | issue #615, body and comments; `73203d612` | holds: the repair changes no behaviour, and the issue asks for no refusal's sentence at a signal |
| A commit after round 1 that touches a path outside the work item's records and that no finding names: `73203d612` | `skills/implement/orchestration.md` *A small change*, the rows of `## Claims re-run` above | holds: the commit agrees with the issue, and the counted clause and both judged clauses hold |
| The sentences `73203d612` adds to `changelog.md` | `git -C <root> diff --ignore-submodules=none 175203742..HEAD -- agentory/threads/1797838316-a-killed-gates-notes-and-failures-folders-stay/` | holds: the commit leaves `changelog.md` as it was, and the sentences of it read in the audit of `175203742` read the same against HEAD |
| `## Removes` of `frame/design.md` and the removals the changelog names | `frame/design.md` *Removes*: `nothing` | holds: nothing to confirm |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md` *What this phase found*, the bullet *The words, and a second signal*, as `73203d612` rewrote it | HEAD matches it: the signal is raised once the stop and the removal end, and the raise waits for no refusal. Its count of 6 drives in 16 matches the probe of the audit of `175203742`. Read |
| `frame/plan.md` *Judgments of the run*, the row `73203d612` adds | HEAD matches it. The opening comment of `turn-socket.ts` says that a connection that closes ends its ask or its turn, which is what the row cites. Read |
| `routing.md` | The rows' route, through the review chain to a pull request, still fits the diff, since the repair changes one comment. Read |

```aicd
target: 175203742 against 0f12e4ff3
Verdict: withheld reason: the docstring of `gate` at apps/desktop/src/daemon/chain-command-stages.ts:484-489, the crafter's, says that at a signal "the run is refused with the signal's sentence and commits nothing, and the chain command then ends by that signal", but chain-command-signals.ts:69 raises the signal once the hold's stop and removal settle, and chain-main.ts:36 then kills the process, without waiting for gateRun's finally (turn.end) or its refusal; an executed probe of the chain-command-gate-folders.test.ts signal case raised before the command settled in 10 of 16 runs (5 of 8 with a turn socket answering, 5 of 8 without), so the refusal sentence is usually never written
```

```aicd
target: 73203d612 against 0f12e4ff3
Verdict: cleared
```
