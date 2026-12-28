# Inspection: 1798364829-a-chain-that-stopped-reads-as-it-is

## Claims re-run

The rows are of the second part, phases 2 and 3, and were run at `3444478e5`. One commit follows it, git's own merge of the base with nothing resolved by hand. It changes no unit the rows break and no case or helper they run, and the gate passed at it. Each command ran in `apps/desktop` of a clone of the inspector's own. `test_tmp_inspector.test.ts` is the inspector's own probe, on a real daemon, real git and the suite's stand-in for an agent.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of a word around a build are red against the code before the phase | `trail/phases/phase-3.md`, the run of `agentic red` | `node scripts/test-in-electron.mjs test/chain-word-during-build.test.ts test/chain-start-beside.test.ts`, with `apps/desktop/src` as `f2dfb428b` holds it | holds: each case of the first file fails, and in none does the chain get past the build |
| The three cases of S10 and S11 read `stopped` where the chain runs, and the case of two windows passes against the code before the phase | `trail/phases/phase-2.md`, the run of `agentic red` | the same | holds: the three fail, the first two on `stopped` in place of `running`, and the case of two windows passes |
| A start that does not refuse over a run fails the case of two windows | `trail/phases/phase-2.md`, the second mutation run | `agentic mutate src/daemon/daemon-chain-start.ts`, with `test/chain-start-beside.test.ts -t 'press of either of two windows'` | holds: red |
| The act that stores a refusal fails a case where it reads no run, reads no close, or is given a refusal that is no `ChainRuns` | `trail/phases/phase-2.md`, the mutation runs of the act | the same file, each break alone, with `-t 'asked for by itself'` | holds: each red on the stored state or on the answer of the act |
| A case fails where `commitWords` has the turn read again though the word still reads as owed, where it ignores the wait after a refused commit, and where its commit leaves out the routing or the framer's row | `trail/phases/phase-3.md`, the mutation run of `src/daemon/daemon-word.ts` | `agentic mutate src/daemon/daemon-word.ts`, each of the four breaks alone, with the case each is about | holds: each red |
| Each of the two asks before a build is needed | `trail/phases/phase-3.md`, the mutation run of `src/daemon/daemon-chain-run.ts` | `agentic mutate src/daemon/daemon-chain-run.ts`, each ask taken out alone | holds: each red |
| `round-5#1`: the commit of a waiting word takes `decisions.md` as it stands, a changed `routing.md` with it, and the frame's `questions.md` where the word answers a framer's question, and the build is not refused over what stands in them beside the word | `trail/rounds/round-5.md`, the `answer:` of finding 1; `changelog.md`, *What to know* | `node scripts/test-in-electron.mjs test/test_tmp_inspector.test.ts` | holds: a framer's answer took a foreign line of `questions.md` and one of `routing.md` into its commit, and a reversal took one of `routing.md` and a session's decision, and each chain reached round 1. A reversal beside a changed `questions.md` leaves that file out and the build stops over it, and so does each of the three files changed with no word waiting. The close's other changes are of the frame, of `gaps.md` and of two titles of cases, so it changes no behaviour and no format another program reads |
| S13 and S17 in the built app with a real crafter's session | `gaps.md`, row 4 | the run's `evidence.log` and `run.sh` read, and not run again; after `2d61edc85` the branch's own commits change records and two titles of cases | holds: the reversal has its commit, of `decisions.md` alone, before the session's, the phase's record commit holds the step `taken`, and round 1 began with no word waiting |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A word the person gives while a chain starts is committed, and the chain goes on | `apps/desktop/src/daemon/daemon-chain-run.ts` `runBuild`, `apps/desktop/src/daemon/daemon-word.ts` `commitWords`, `apps/desktop/src/daemon/build-stages.ts` `wordPaths` | holds, and also between two stages and while the build's session works. Where git or a hook refuses the commit, the build goes on and its record carries the word, but for an answer that rewrote `routing.md`, over which the build stops until a commit holds it, as `docs/architecture.md` and `changelog.md` say |
| A case holds an answer, a decision turned over and a step marked taken, each during a start | `apps/desktop/test/chain-word-during-build.test.ts`, "given while the chain starts" | holds: one case takes the three in turn. It is red without the change, where it ends at the first of them, the reversal |
| A start refused because the chain already runs stores nothing over it, and a case holds it | `apps/desktop/src/daemon/chain-restart.ts` `refusalStored`, `apps/desktop/src/daemon/daemon-chain-start.ts` `storeRefusal`; `apps/desktop/test/chain-start-beside.test.ts` | holds: each start that stores its refusal stores it there, and the daemon's own runs decide, with nothing awaited before the write |
| Each start of a chain takes its turn of the same queue, or says why not | the callers of `beginChain`; `docs/architecture.md`, "A chain's start takes the worktree's turn", and the comment of `startBringUp` | holds: each start is asked for in the queue of the repository's changes but the bring-up, whose reason, a step of that queue that can take minutes, stands in both editions and in the comment |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md`, *R2 when a person's word is committed while the chain runs*, the row of `apps/desktop/test/chain-start.test.ts` | The title it quotes reads "commits no person's word by itself while the chain runs and a round comes next, between two stages too" since `3efa9baa2` |

```aicd
target: b625246b5a05633d1b94b825b6c99646aba5443d against 1af83c5267af0e623077caf17f4170939941cd01
Verdict: cleared
```

```aicd
target: 09f5f3975bd9a8e5f9f088e9628cfe460bfcae0c against 4e65a7958ff1ebc4af0a6c07abad0c4e8cb6eb70
confirms: round-5#1
Verdict: cleared
```
