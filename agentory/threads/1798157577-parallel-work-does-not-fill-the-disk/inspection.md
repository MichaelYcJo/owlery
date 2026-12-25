# Inspection: 1798157577-parallel-work-does-not-fill-the-disk

`<clone>` is a clone of the repository at the audited commit in the inspector's scratch folder. Each mutant ran there through `agentic mutate`, with the cases named as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A folder a living process names stays | `trail/phases/phase-1.md` *Mutants* | the read of the command lines taken out of `apps/desktop/src/daemon/scratch-folders.ts`, `scratch-folders.test.ts` | holds: red at the case L2 |
| No look touches a folder of a session of this daemon | `trail/phases/phase-1.md` *Mutants* | the read of `given` taken out of `leftIn`, `scratch-folders.test.ts` | holds: red at the case L4 |
| No folder goes while an earlier daemon may run | `trail/phases/phase-1.md` *Mutants* | the ask of `earlierEnded` taken out of `lookOnce`, `scratch-folders.test.ts` | holds: red at the case of an earlier daemon that may still run |
| The bounds of the refusal of "Disk kept free" | `trail/phases/phase-2.md` *Mutants* | 0 refused in `apps/desktop/src/shared/machine.ts#capRefusal`, `machine.test.ts` and `view-machine.test.ts` | holds: red at the cases N3 |
| Each sentence on the free disk rounds down | `trail/rounds/round-1.md` finding 2, `answer:` | `Math.floor` made `Math.round` in `apps/desktop/src/shared/machine.ts#freeWords`, the same two files | holds: red at the reading's sentence and the worktrees' proposal |
| The start of the reads after a changed number is pinned | `trail/rounds/round-1.md` finding 4, `answer:` | `settleDiskReads` taken out of `takeCaps`, `disk-hold.test.ts -t D6` | holds: red, the hold still told with the disk free again |
| The ask of the queue after a window's read is pinned | `trail/rounds/round-1.md` finding 4, `answer:` | the `queueMicrotask` taken out of `readMachineNow`, `disk-hold.test.ts -t D6` | holds: red, the hold not told |
| The session of a release's number carries its release | `trail/rounds/round-1.md` finding 1, `answer:` | `release.id` taken out of the call in `apps/desktop/src/daemon/daemon-release-number.ts#begin`, `daemon-release-number.test.ts -t D11` | holds: red at the case D11 |
| A role session's shared clone works beside the refused credentials | `gaps.md` item 2 | `OWLERY_ROLE_REFUSAL=inspector node scripts/test-in-electron.mjs test/role-session.test.ts --reporter=default` in `<clone>/apps/desktop` | holds: 1 passed, 5 skipped. The proofer's and the framer's runs were not taken again |
| Each `to:` of the frame stands once in its document, and each `from:` once in the base | `trail/rounds/round-5.md` *Probes* | each `to:` of `frame/design.md` *Rule changes* counted at `a5173840e` and each `from:` at `21c89107b` | holds: each count is 1 |
| No document or frame keeps the old reason of the hold | `trail/rounds/round-5.md` *Probes* | `git grep -n -F -e 'each may clone the repository' -e '세션마다 저장소를 복제할 수 있기'`, the rounds' records left out | holds: nothing found |
| The removes of the frame | `frame/design.md` *Removes* | `git grep -n -E 'makeScratch\|KEEP_FREE_BYTES\|1-before' -- . ':(exclude)agentory/threads'`, and a search for sentences on an earlier daemon's scratch folder | holds: nothing found of the units; no sentence says that such a folder stays for good |

The mutants and the inspector's run were taken at `ea4a844e7`. At `a5173840e` the files they broke hold the same code, and only a comment of `apps/desktop/src/daemon/scratch-folders.ts` changed; the comment names each caller of the look.

No case that was run left a path in the clones' `git status`.

## The change against the issue

The issue has no *Done when*. Its list names what the daemon "could do", so an entry the diff leaves out is no departure from a decision.

| Item of the issue | Read against | Result |
|---|---|---|
| Title: parallel work fills the volume and nothing in Owlery sees the disk fall | `apps/desktop/src/daemon/scratch-folders.ts`, `apps/desktop/src/daemon/disk-hold.ts`, the `git clone --shared` of `apps/desktop/src/daemon/daemon-role-sessions.ts#withScratch` and of the role bundle | holds |
| Read the free disk while agents and heavy commands run | `apps/desktop/src/daemon/daemon-machine.ts#diskHolds`, `#readHeldDisk` | holds in part: the disk is read before each start of a session and every 15 seconds while it holds one back, and not while agents or heavy commands run with nothing waiting |
| Hold the start of a new heavy command, a role session or a creation, and say so in the line and the Machine dialog | `apps/desktop/src/daemon/daemon-role-sessions.ts#beginHeadless`, `#drainQueue`; `apps/desktop/src/renderer/view/line.ts#machineWaits`; `apps/desktop/src/renderer/view/machine.ts#queueLabel` | holds for role sessions. Heavy commands and creations are not held, which `changelog.md` tells the person |
| Name in the Machine dialog what holds the disk, by size | the diff of `apps/desktop/src/renderer/` | not in the diff |
| The first comment's *Done when*, on a refused removal at a start | the second comment, which moves it to #1327 | not this work's |
| The changed documents against the code | `docs/architecture.md` and `docs/architecture.ko.md` *Memory design*, against `apps/desktop/src/shared/machine.ts:17` and `apps/desktop/src/daemon/role-grants.ts#GRANTS` | holds at `a5173840e`: the disk kept free is out of the list of limits read from the machine and has a sentence of its own, 10 GB on every machine, and the hold's reason names the sessions whose commands have a scratch folder, which every role but the orchestrator has. At `ea4a844e7` the list was false |
| The release note | each sentence of `changelog.md` against HEAD | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-3.md` *Mutants*, "No case tells either line apart from that" | the case D6 of `apps/desktop/test/disk-hold.test.ts` is red with each of the two lines taken out alone |
| `trail/phases/phase-3.md`, the foot's sentence it quotes | HEAD's sentence also says "not counting what macOS can clear by itself" |

```aicd
target: ea4a844e7fcc3b5bdcee36a780286fa5acc06e57 against b7ab18e64084b3339c344be27be1555a797272d6
Verdict: withheld reason: `docs/architecture.md:773` and `docs/architecture.ko.md:773`, which the build's list rewrote, say that how much of the worktrees' disk is kept free is proposed from the machine's memory, cores and free disk and was built by release 0.0.4, while `apps/desktop/src/shared/machine.ts:17` proposes 10 GB on every machine and this change adds the limit
```

```aicd
target: a5173840e7910b92bcef95b182bb07daf419897d against 21c89107be15714005ac740918cd8414b30348eb
Verdict: cleared
```
