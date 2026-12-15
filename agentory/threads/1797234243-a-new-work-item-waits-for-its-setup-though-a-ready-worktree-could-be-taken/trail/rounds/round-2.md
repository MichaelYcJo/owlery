# Review round 2: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

```iadd
target: 9f574166d, fixes 3272a767c..9f574166d
```

This is a verifying round. It read round 1's record first. Then it read the fix range `3272a767c..9f574166d`. That range holds the fix pass's own commits `4aaa9843b`, `c0ecc9268`, `dfccc600c`, `11a2225be`, `231928b3f`, `db9c8eedf` and `f54f6ef67`. It also holds the merge of `origin/release/v0.8.0` at `b02c51b6c`, which brought in #73 and #917, and the orchestrator's records commits `cd0937542`, `881d120c8` and `9f574166d`. The merge was read with `git show --cc b02c51b6c` and against both parents, as `skills/code-review/merge-round.md` has a round after a merge of the base read it. The text the merge brought in from the base was not reviewed, and this work item's diff and records were held against the merged tree.

The facts carried from round 1, and not established again, are coordinates only: where the keeper, the turns' keeper and the run of a ready setup live, and that the walk of the included paths runs in the daemon under Electron as Node (`apps/desktop/src/main/daemon-client.ts:108`). Every verdict below was reached at `9f574166d`. `<clone>` is a `git clone --no-local` of the worktree at `9f574166d` in the round's scratch folder, with the worktree's `node_modules` and `apps/desktop/node_modules` copied into it. The launcher reaches Electron and vitest through `require` from `apps/desktop`, and not through the `.bin` files that name the worktree's path.

## Findings

### 1. The rule the settle writes, and the release notes, say a ready setup takes no turn while another heavy command holds one, where the code gives it a turn beside another repository's ready setup

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md:114`, `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md:119`, `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/changelog.md:7`, `README.md:63`, `README.ko.md:63`
evidence: executed `git grep -n -F -e "another heavy command" -e "another one asks" -e "다른 무거운 명령" -- README.md README.ko.md docs apps/desktop/src apps/desktop/test agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/changelog.md` at `<root>`; read `apps/desktop/src/daemon/machine-turns.ts:228`, `apps/desktop/test/machine-turns.test.ts:305-313`, `frame/design.md:95` (H4), `frame/plan.md:110`
regression: round-1#2
```

Why it matters: the unit is the `add` operation on *Code runs the order, the orchestrator judges* in `frame/design.md` `## Rule changes`, in both editions, and the line of `changelog.md` on the ready setup's place. H4 says an ask at `ready` "is given its turn only while no turn at another place is held". The fix of round 1's finding 2 wrote that rule into the code, `c0ecc9268`. `9f574166d` and `f54f6ef67` then wrote it into the `add` and the changelog as "takes no turn while another heavy command holds one" (`다른 무거운 명령이 차례를 쥐고 있는 동안에는 차례를 받지 않습니다`), and the defect came from that wording. A ready worktree's setup is a heavy command by the same paragraph's opening sentence. But `MachineTurns.give` refuses a turn at `ready` only where a turn at another place is held (`machine-turns.ts:228`). So on a machine whose limit is two or more, a second repository's ready setup is given its turn beside the first one's. The case at `machine-turns.test.ts:305-313` shows this: once `build` ends, the later ask at `ready` gets its turn while the first turn at `ready` is still held.

The settle copies the `to:` text into `docs/architecture.md` and its Korean twin as a policy rule. A later builder or round then holds the code to that rule, and would refuse two ready setups beside each other, which H4 and the code allow. The changelog becomes the release notes and tells a person the same thing. The same paragraph's opening sentence, "gives the turn up whenever another heavy command asks", and `README.md:63` with its Korean twin, "gives the turn up whenever another one asks", state the other half of this fact too broadly: an ask at `ready` ends no turn held at `ready` (`machine-turns.ts#Turn`, and the correction row of `frame/plan.md` *Judgments of the run* on H4). That correction row corrects the frame's own sentences of that half. It names neither `changelog.md` nor the README. Round 1's fix pass read `README.md:63` as true. This round reads it as true for every ask but one at `ready`.

The search above is a sample of the fact's wordings, under contract rules 12 and 19. It printed the five places in `location:` and the plan's *Low priority* row. That row says "a turn at another place", which holds. It also printed lines of `daemon-gate.ts`, `heavy-runs.ts` and three test titles, which state other facts. The snippet below covers each of the five places.

```markdown
<!-- frame/design.md, `## Rule changes`, the first `add`, its `to:` -->
**A ready worktree's setup asks for its turn after every other heavy command, and gives the turn up whenever a heavy command other than a ready worktree's setup asks.** Its place, `ready`, comes after a command run in a folder no work item's records name. While it holds a turn, any such ask, whether it would wait or not, has the daemon end the setup's process at once, and the setup asks again at `ready` and takes no turn while a heavy command other than a ready worktree's setup holds one. Its turn counts in no other turn's count of the commands held beside it, so no check reads the machine as over its load for it. A command outside the daemon cannot ask at `ready`, since the daemon can end only a process it started. A person waits on no ready worktree until they press "New work item", so the setup costs no gate, review or build any time on a machine that runs one heavy command at a time.

<!-- frame/design.md, the second `add`, its `to:`: its first two sentences and the clause of the third -->
**준비해 둔 worktree의 설정은 다른 모든 무거운 명령 뒤에 차례를 청하고, 준비해 둔 worktree의 설정이 아닌 무거운 명령이 청하면 언제든 차례를 내놓습니다.** … 설정이 차례를 쥐고 있는 동안 그런 명령이 청하면, 그 명령이 기다리게 되든 아니든, 데몬은 설정의 프로세스를 바로 끝내고 설정은 `ready`에서 다시 청하되, 준비해 둔 worktree의 설정이 아닌 무거운 명령이 차례를 쥐고 있는 동안에는 차례를 받지 않습니다. …

<!-- changelog.md:7, its second sentence -->
It asks for its turn at a new place, `ready`, after every other heavy command, gives the turn up whenever a heavy command other than a ready setup asks, and takes no turn while such a command holds one, whatever the limit the Machine dialog sets.

<!-- README.md:63, the sentence on the turn -->
The command takes its turn after every other heavy command, gives the turn up whenever a heavy command other than a ready worktree's setup asks, and takes no turn while such a command holds one.

<!-- README.ko.md:63, the same sentence -->
이 명령은 다른 모든 무거운 명령 뒤에 차례를 받고, 준비해 둔 worktree의 설정이 아닌 명령이 청하면 언제든 차례를 내놓으며, 그런 명령이 차례를 쥐고 있는 동안에는 차례를 받지 않습니다.
```

The `## Rule changes` text is the frame's. The orchestrator writes it by a correction row or in place, as it wrote H4 at `9f574166d`. The changelog line is the builder's, and the README lines are the code's. `node scripts/documents-check.mjs` reads the README's twin.

```iadd
verdict: fixed 11571c7c3
answer: the five places take the round's text: both editions of the first `add`, `changelog.md` and both READMEs say a ready setup gives its turn up to, and takes no turn while, a heavy command other than a ready worktree's setup asks or holds one; the nit on plan row 120 is taken too.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `walkDigest` reads through `createRequire(process.execPath)("original-fs")`'s `promises` under Electron, and through `node:fs/promises` outside it (`apps/desktop/src/daemon/ready-made-from.ts:48`). The replaced reads handled five kinds of entry: an entry that does not stand, a file, a folder in name order, a link not followed, and a folder that cannot be listed. The `answer:` lists each kind with its case. The new case at `apps/desktop/test/ready-worktree-decisions.test.ts:145-160` copies Electron's `default_app.asar` and changes its time through `original-fs`, and fails where the walk reads the archive as a folder. The mutant `process.versions.electron === undefined` to `false` survived, and the round judges it equivalent, by reading. Every process of the repository that loads the daemon's code runs in Electron's Node: the daemon (`apps/desktop/src/main/daemon-client.ts:108`), the suite (`apps/desktop/scripts/test-in-electron.mjs:87`), the chain command and the runner (`apps/desktop/src/daemon/pane-chain.ts:94`, `:107`), and the package's check (`apps/desktop/src/package/package.ts:318`). Under the mutant the walk then reads through `original-fs` everywhere it runs, as it does now. The arm for a process outside Electron is code no process of the repository reaches. Its docstring says so as a precondition, so no reader is misled, and no finding stands on it. The copy of the included paths runs `cp` as a process (`apps/desktop/src/daemon/worktree-setup.ts#copyIncluded`), so Electron's reading of an archive as a folder does not reach the copy.

```iadd
confirms: round-1#2
```
What holds: `MachineTurns.give` gives no turn at `ready` while a turn at another place is held (`apps/desktop/src/daemon/machine-turns.ts:228`). Since `ready` is the last place, an ask at `ready` comes first in the order only where every ask that waits is at `ready`, so the `return` holds back no other ask. The new case at `apps/desktop/test/machine-turns.test.ts:316-331` holds the fix at a limit of two. The case at `:305` reads the later turn after `build` ends. The class comment of `MachineTurns` and `give`'s docstring state the rule. This round's finding 1 stands on the records that the fix's rewrite changed, and not on this code.

What holds of the merge against fix 2, read: #917's hold of a build asks for no turn on the machine. `chain-turn.ts#stepAct` rests the chain `rested` with `waits: "prerequisites"` and holds no turn while it waits. Its `takes base` merges the base in the worktree's turn of commits (`daemon-chain-run.ts`, `take-base.ts#mergeBase`), which is no turn of `MachineTurns`. `git grep` of `.ask({` and `turnGiver` under `apps/desktop/src/daemon` lists the gate, the turn socket and the ready setup as the only askers. So a build that the hold starts reaches the machine only through the heavy commands it runs through the runner, which ask at `build`. Each such ask ends a ready setup that holds a turn, and keeps the next ask at `ready` waiting until its turn ends. The hold's fetch of a base (`take-base.ts#fetchForHold`) runs through the daemon's keeper of fetches, whose listener refreshes the ready worktree (`daemon.ts:344`). A refresh remakes the worktree only where the base's commit moved, as a fetch of the form does.

```iadd
confirms: round-1#3
```
What holds: `settle` holds the ready worktree with "The main checkout could not be read for the ready worktree: " and the error's message where `readSetup`, `madeFromNow` or `listed` throws (`apps/desktop/src/daemon/ready-worktree.ts:363-390`). Each read of the main checkout in `settle` stands inside one of the two guards. The hold drops through `removeReady`, which logs a failed removal and throws nothing, so the hold reaches `held` where git cannot run in the main checkout too. `take` already reads `filesNow` under a `catch` (`ready-worktree.ts:242`). The fix replaced no mechanism, so it owed no list of what replaced code handled.

```iadd
confirms: round-1#4
```
What holds, read through `skills/code-review/when-a-case-acts.md`: each act of the case that turns keeping off now follows a wait, through the harness's `until`, for git to list the locked worktree (`apps/desktop/test/menu-dialogs.test.ts:219`, `:236`). Each wait for a removal therefore reads a removal. A turn-on runs in a step of the keeper after the turn-off's step, which awaits the removal in the queue of changes (`ready-worktree.ts:184-200`, `:416-441`). So no listing that a wait reads can be a worktree an earlier turn-on left. No act of the case stands on a state it has not seen reached.

```iadd
confirms: round-1#5
```
What holds: the case at `apps/desktop/test/ready-setup-run-pty.test.ts:120-153` starts a daemon in its own process with the start the daemon uses, under `SHELL=/bin/zsh` and a home of its own, which the cleanup restores. It waits for the command's id, through a wait for a file the command writes, closes the daemon, and reads that the shell is gone and that `heavy-runs.jsonl` holds the ready run's line. `db9c8eedf` took out the `readyStart` option, which `DaemonOptions` does not declare. The merge's resolution of `Daemon.close` (`apps/desktop/src/daemon/daemon.ts:864`, `:878`) keeps `readyEnded` in the awaited list beside #917's `prerequisites.turning`. The round broke that resolution, and the case failed (`## Probes`).

What matched: the change does what issue #135 asks, as round 1 read it, and the fixes narrow none of it. A ready worktree whose included paths hold an archive is no longer remade at each start. A setup no longer starts again beside the command it gave way to. A read that throws now says why in the settings row.

What matched: what worked before still works after the merge. The merge resolved five files, and the round read each against both parents. `agentory/config.json`'s `screenshots` entry keeps #919's `screenshots-release.ts`, #73's `screenshots-usage.ts` and this work's `screenshots-ready.ts`. `Daemon.close` awaits both `prerequisites.turning` and `readyEnded`. `daemon-creation-panes.test.ts` expects both #73's `handsLimits` and this work's `readyWorktree`. `screenshots-views.ts` keeps both sides' imports. In `screenshots.ts`, `VIEWS` holds #73's `usage` and this work's `settings` and `machine`, in the order of the docstring, which holds both sides' clauses. None of #73's or #917's code reads `readyWorktree`, `takenReady` or the place `ready`, by `git grep` over `apps/desktop/src` at the target.

What matched: the tests protect the fix diff. The seams of the fix diff are `walkDigest`'s choice of reads, `give`'s new `return`, `settle`'s two guards, and the merge's resolution of `Daemon.close`. The fix pass's `agentic mutate` and `agentic red` claims hold the first three, read as claims. The round broke the fourth.

What matched: the six Night watch shots retaken at `cd0937542` were opened. `settings` shows the box ticked, `pnpm install` under it and "Waiting to be set up, for less than a minute.". `machine` lists `.owlery-ready-` and a suffix, waiting at `ready` after the test that runs and the install that waits. `inbox` shows the preview's sentence "The setup ran ahead, in a worktree the repository kept ready.". Each shot carries #73's usage meter in the sidebar's foot, which the merge brought. `gaps.md` holds no link to them, and needs none: the plugin's `agentic pr-body` writes one link for each file of `screenshots/` from git, at the commit that last changed it (`lib/screenshots.py`), and that commit is `cd0937542` for each.

What matched: each `from:` of the `change` operations of `## Rule changes` stands once in `docs/` at the target, by `git grep -c -F` of each: `docs/architecture.md` once for each English `from:`, and `docs/architecture.ko.md` once for each Korean one. Each section the operations name stands as a heading of its file: *Code runs the order, the orchestrator judges* and *Memory design* at lines 380 and 592, *State lives in three places* at 293, their Korean twins at the same lines, and *Foundation…* in `docs/product.md` and `docs/product.ko.md` at line 20.

What matched: the statements of the frame rewritten at `9f574166d` hold against the target, except the `add` of finding 1. H2's `held` names a main checkout that could not be read, as `settle` holds it. H4 gives an ask at `ready` no turn while a turn at another place is held, as `give` does. The acceptance row *Low priority* and the plan's row *Low priority* say the same. The plan's row *What the ready worktree was made from* names `original-fs` and the 317 ms take measured before that fix.

One subject: `apps/desktop/src/daemon/daemon.ts` the root still builds and wires each subject, and the fix range adds only the merge's await of #917's turn beside the keeper's close, which decides nothing of either.

One subject: `apps/desktop/src/renderer/index.html` the file is the window's one page of markup and styles, and the fix range adds only the merge's join of #73's usage panel with this work's settings row.

One subject: `apps/desktop/src/renderer/renderer.ts` the file is the renderer's entry that wires the window's modules and draws the lists, and the fix range changes it only through the merge of #73's wiring.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the file holds the built app's dialogs that the menus open, and the fix range adds two waits to the case of the repository's settings dialog.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed no line, so no case this change adds or changes is a candidate to judge.

## Nits

| What differs | Location |
|---|---|
| The last row's grounds say that "a build the hold starts asks at `build`". A build stage asks for no turn of the machine. The heavy commands it runs through the runner ask at `build`, and the row's conclusion, that the hold shares no place with the ready setup, holds. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/plan.md:120` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this pull request owes the operations of `## Rule changes` written into `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md`, carried from round 1 as its question. Each `from:` still stands once at the target. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/frame/design.md` `## Rule changes` | the orchestrator |
| `docs/design.md` *A pull request that changes the window carries its screenshots* says `agentic pr-body` copies the links from the work item's `gaps.md` *Not done*. The plugin's `lib/screenshots.py` writes them from git, and no work item of the release writes them in `gaps.md`. The sentence came with the base, and this work does not change it. | `docs/design.md:576` | the orchestrator, for an issue |
| The suite of `apps/desktop`, its typecheck and the documents' leg over the whole tree. `gaps.md` *Not verified* labels them for the broad gate, which is honest. The round ran one break and no run whose only question was whether the build's cases pass. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator, in its runs on the real path and then its broad run, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* orders them |
| The runs on the real path that `gaps.md` *Not verified* leaves open: the bound's end of the process through the built daemon, the turn at `ready` at a limit above one, and the held state's sentence in the built window. | `agentory/threads/1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken/gaps.md` *Not verified* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | Named `apps/desktop/src/daemon/daemon.ts` (996 lines, 992 at the merge base), `apps/desktop/src/renderer/index.html` (1864, 1853), `apps/desktop/src/renderer/renderer.ts` (865, 864) and `apps/desktop/test/menu-dialogs.test.ts` (811, 758), each past the guide of 800. Each holds one subject (`## Confirmations`). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Printed no line and exited 0. |
| Break of the merge's resolution of `Daemon.close`: `readyEnded` taken out of the awaited list at `apps/desktop/src/daemon/daemon.ts:878` by `Edit` in `<clone>`, then `node scripts/test-in-electron.mjs test/ready-setup-run-pty.test.ts -t close` in `<clone>/apps/desktop`, then the `Edit` restored | `Tests  1 failed | 2 skipped (3)`: the case "is ended by the daemon's close…" failed at `ready-setup-run-pty.test.ts:151`, `expect(stands(pid)).toBe(false)`, `expected true to be false`. The launcher waited 0.0 s for the machine's slots. |
