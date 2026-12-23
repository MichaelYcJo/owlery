# Design: a merge a limit held goes back to the crafter

The tree as read at `8d525a3ee`.

Words used below. The **merge pass** is the crafter's session on a merge of the base that git could not make alone. The chain **rests on the limit** where the store holds its state as `rested` with `waits` as `usage`. The daemon stores that where a usage limit held a stage before it began, or ended it, and the limit names when it resets. The **attempt** is the head and the base's commit at which the watch last started a chain for a merge of the base. The watch starts nothing at the same two again.

## Scope

In:

1. **While the chain rests on the limit, the watch hands no merge over, and the pull request says that the merge goes to the crafter** (H1; A1, A4, A6). In `apps/desktop/src/daemon/daemon-bring-up.ts` and `apps/desktop/src/daemon/base-bring-up.ts`.
2. **A start of a chain that rested on the limit forgets the attempt** (A2, A3, A9, A13), so the next read of the watch hands the merge over. In `apps/desktop/src/daemon/daemon-chain-start.ts` and the wiring that names the act.
3. **"Start now" reaches the merge** (H2; A10). The decision stands in `apps/desktop/src/daemon/usage-hold.ts`, and the chain's run in `apps/desktop/src/daemon/daemon-chain-run.ts` asks it.
4. **The prompt of a merge pass names the files an earlier pass left uncommitted** (H3; A8). In `apps/desktop/src/daemon/merge-pass-stages.ts`.
5. **The docstrings that this work makes false, or that are false today.** `runChain` in `apps/desktop/src/daemon/daemon-chain-run.ts` says in two places that the chain rests, and `runMergePass` in `apps/desktop/src/daemon/daemon-merge-pass.ts` says it once. None of them says that the chain stops where the limit names no reset time. The comments on the attempt in `apps/desktop/src/daemon/daemon-bring-up.ts`, and those on how long "Start now" lasts in `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/daemon-usage-hold.ts`, change with items 2 and 3.
6. **Both editions of the architecture document**, by `## Rule changes`.

Out:

1. **A limit that names no reset time.** The chain stops, as `docs/architecture.md` states, because nothing would start it again by itself. The merge stays the person's, with the conflict sentence of today, until the head or the base moves, the person starts the chain or the daemon starts again (A7).
2. **A pass that failed for another reason**, a session the person, its time limit or its budget stopped among them. It keeps its stop and its attempt (A12).
3. **Taking back a merge under way that git refuses to take back**, as where the pass edited a file again after it had staged it, or edited, without staging it, a file git merged by itself. The merge stays under way for the person, and each start of the chain is refused with git's words, as today. The chain does not rest on such a merge: where a usage limit ended the pass, it stops at once with git's words in place of the rest, and so it does where the pass rewrote a commit of the branch, so H1 is not said and the pull request carries the conflict sentence where the merge is still owed.
4. **How soon the watch reads again.** The merge is handed over at the watch's next read after the chain's start, and not at the start itself (`frame/plan.md` *Alternatives considered*).

## User scenarios & acceptance *(mandatory)*

Each row starts from a cleared work item whose merge is Owlery's and waits only for the base's tip, and whose merge of the base stops in conflict. Its chain hands such a merge to the crafter, unless the row says otherwise.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 The rest | Given the chain rests on the limit after the merge pass was held or ended, when the watch reads the pull request, then the pull request says H1, no chain starts, the branch and the worktree are left as they are, and the work item holds no turn of its base, so another work item of that base can be brought up | daemon cases, one for a pass held and one for a pass ended |
| A2 The reset | Given A1 and the same head and commit of the base, when the limit no longer holds the chain, then the daemon starts the chain, and a later read of the watch hands the merge to the crafter with no act of the person. The pass, the verifying round and the later steps run as after any merge pass | a daemon case that runs to the pushed merge |
| A3 The hold goes before the reset | Given A1, when the person raises the share at which runs are held, or the work item takes an account that no value holds, then A2 holds from that change on, also where the watch made no read during the rest | the case of A2 takes one of these ways; a case with no read during the rest |
| A4 The base moves during the rest | Given A1, when the base gains a commit that still conflicts, then no chain starts and H1 names the paths of the new conflict. After the rest the crafter is handed the commit the base then holds, unless that commit adds a file at a path where the ended pass left an uncommitted one: git then refuses to begin the merge, and the chain stops with git's words. Where git can merge the new commit alone, the chain starts at once, as today, since that merge needs no session | cases of `BringUpSubject`, and the values in a logic case |
| A5 The head moves during the rest | Given A1, when a commit moves the branch's head, the person's own merge of the base among them, then H1 is not said once the watch reads a head at which the merge is no longer owed, and the chain's next start runs what the records owe there | the cases of the watch and of the chain that stand |
| A6 The daemon starts again | Given A1, when the daemon ends and another starts while the limit holds, then no chain starts, and the pull request says H1 from the watch's first read on. A2 holds from the reset on. A store an earlier build wrote reads the same | a daemon case |
| A7 No reset time | Given a merge pass that a limit ended and that names no reset time, then the chain stops and says so, and the next read at the same head and commit starts nothing and carries the conflict sentence of today | a daemon case |
| A8 A file left by the ended pass | Given a merge pass that the limit ended after it wrote a file no commit holds, when the merge is handed over again, then the prompt names that file as H3 states. A pass that commits it, or undoes it as a stage's draft, makes the merge, and the chain goes on. A path the pass leaves stops the chain, which names it | a daemon case, and a case of the prompt |
| A9 A second limit | Given A2, when a limit holds or ends the pass again, then A1 holds again and the merge goes back after that limit too. Owlery counts no such passes, as it counts none for any other stage | the case of A2 with a second limit |
| A10 "Start now" | Given A1 and the limit still holding, when the person presses "Start now", then a later read hands the merge to the crafter, and no stage of the run that takes it is held. Where a stage of that run reaches the limit, the chain rests again, and the next start is held | a daemon case |
| A11 The person takes the merge | Given A1, when the pull request merges, then the chain stops at its next start with today's sentence. When the person takes the merge back from Owlery, then no merge is handed over and H1 is gone at the next read | the cases of `apps/desktop/test/daemon-usage-hold.test.ts` and `apps/desktop/test/daemon-bring-up.test.ts` that stand |
| A12 A pass that failed | Given a merge pass that ended with no merge and no limit, then the chain stops, and the next read at the same head and commit starts nothing and carries the conflict sentence | the cases of `apps/desktop/test/daemon-merge-pass.test.ts` that stand |
| A13 The start is refused | Given A1, when the limit goes and the chain's start is refused, then the chain stops with why, as today. Each later read asks for the start again: the pull request carries the refusal, and once its cause is gone the merge goes to the crafter | a daemon case, or one of `BringUpSubject` |

## User flow

The work changes no flow a user follows: no press is added, moved or removed.

## What the daemon could do beyond the issue

- **Leave its base's turn to others while a limit holds it.** The daemon knows both facts. This is in scope, as A1.
- **Hand the crafter what the ended pass left.** In scope, as A8.
- **Start first, at a reset, the chain that others wait on.** #1357 holds it.
- **Raise a notification where a merge pass made no merge.** #1721 holds it. A pass that a limit held or ended, and that goes back by itself, should raise none.
- **Read the pull request at once when a chain that rested on the limit has started.** The merge would then not wait for the watch's next read, which can be up to 5 minutes away. No open issue holds it, and the hours of the rest outweigh it here.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The pull request's `held` sentence in A1: `Git cannot merge <base> into the branch alone, as it stops in conflict at <paths>. The merge goes to the work item's crafter once the usage limit its chain waits for lets the chain go on.` The base and the paths are written as the conflict sentence writes them, and ` at <paths>` is left out where git names none. It names no time, because the chain's own sentence does. Where the order of merges is said today after the pull request's sentence, it follows this one too. H1 is said only where the store holds the chain resting on the limit, git stopped that read's test of the merge in conflict, and the chain hands such a merge over. It then comes before the sentence that another work item is ahead. Where the worktree is gone the test cannot run, so H1 is not said. | the person, in the pull request's part of the work item's view |
| H2 | How long "Start now" lasts: the run the press starts, as today; and where that run started no session and came to rest at the end of its route, also the next run of the chain, whoever starts it. It then ends. It stands in the daemon's memory alone. | the person who presses; the chain's stages |
| H3 | A merge pass's prompt names each path outside the work item's directory that the worktree held uncommitted before this hand-over's merge began. It says that an earlier stage may have left them and so may the person, and that no party has read them. It tells the crafter to read each, to commit the change where it belongs to the merge, to undo it where it is plainly a stage's draft, to leave any other as it stands and name it, and to delete no file it cannot tell is a stage's. A path left so stops the chain for the person. Where there is none, the prompt is as today. | the crafter of the merge pass |

## Rule changes

Each row names both editions, and the build writes both.

| Rule | Document |
|---|---|
| Change: a merge pass that a usage limit held or ended is no failed try. While the chain rests, no merge that needs the crafter is handed over, the pull request says that the merge goes to the crafter once the limit lets the chain go on, and the work item holds no turn of its base. Where git refuses to take the merge back, or a commit of the branch was rewritten, the chain stops in place of the rest. Once the chain has started again, the merge is handed over at the same head and commit too, and the prompt names the paths H3 names. A limit that names no reset time stops the chain, and the merge is then tried again as after any pass that made no merge. | `docs/architecture.md`, *Code runs the order, the orchestrator judges*, the rule that opens "Where git cannot merge the base into the branch of a work item"; `docs/architecture.ko.md`, the same rule in its place |
| Change: the list of when a merge that did not go through is tried again names, beside the moves of the head and of the base, a person's start and the daemon's start, a start of a chain that rested on its account's usage limit. | the same documents and section, the rule that opens "Where a work item's merge that Owlery owes waits only for the head to hold the base's tip" |
| Change: the list of when a work item frees the turn of its base names a read that finds that its merge waits for its account's usage limit (A1). | the same documents, section and rule as the row above |
| Change: "Start now" lasts as H2 states. | `docs/architecture.md`, *Reading usage limits*, the rule that opens "Before each stage of the daemon's chain that runs a session"; `docs/architecture.ko.md`, the same rule in its place |

## Removes

- nothing
  why: the conflict sentence stays for A7 and A12, and no case is deleted.

Framed 2026-12-23 by framer, before the build.
