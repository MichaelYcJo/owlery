# Review round 12: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 7bfb4903b, fixes c6b8cc9e4..7bfb4903b
```

The round judges the new words on what an end by force leaves running: `738c285b7`, the two pictures of `0cdaff956`, the frame's lines of `7bfb4903b` and the gate's record. It was read alone, with no run and no signal: the change to `apps/desktop/src` and `apps/desktop/test` is words, and the case that pins them runs in the broad run.

## Findings

None.

## Confirmations

Round 11 left no finding. It read that both editions of `docs/architecture.md` left out the state in which the system gives no list, and left that to #2227. The inspection withheld on it, rightly: the sentences there and in the dialog said without a condition that everything ends. They now carry the condition.

What matched, state by state, for the dialog (`apps/desktop/src/renderer/view/removal.ts#daemonSilent`), both editions of `docs/architecture.md`, `changelog.md`, `user-flow.md` and the frame's S22, S26, S27 and H3:

- A list that comes late. `apps/desktop/src/daemon/daemon-children.ts#childrenOf` gives null at its 2 seconds. `apps/desktop/src/main/held-daemon.ts#endHeldDaemon` and `apps/desktop/src/daemon/held-stop.ts#endHeld` then end the process alone. The words say so, with the two seconds in the documents and as "a Mac too busy to list its programs" in the dialog.
- A list that comes in part. The list is two readings, and where either gives nothing the whole is null, so this is the state above. A process that began between the two has no name, and is listed and ended all the same.
- A child of a child. The code lists what the daemon started itself. What such a process started is reached through its process group or by the hangup of its terminal, and a program that left both is not reached. The documents speak of "what the daemon had started", and the frame of what it "had started itself", so neither says more than the code does.
- A process that outlasts the first second. `endChildren` sends it SIGKILL after that second. No sentence needs a word on it.
- A process that has begun its own stop since the offer. `endHeldDaemon` waits for it and kills nothing, and its sessions end by the stop. The words hold.

What matched, for the two editions: the paragraph on a stop and the one on a daemon that does not answer say the same in English and in Korean, with the same two seconds, the same exception for a git that removes or makes a worktree, and the same agent that no window shows. The dialog's row of `docs/design.md` and `docs/design.ko.md` names in both what an end by force can leave running.

What matched, for a person who reads the dialog once: the sentence says first what the press does, then when it can fall short, and what is left then. "Unseen" is plain where it stands. It does not say how to find such an agent, and #2227 holds that. In both pictures the text stands whole, the list of sessions follows without a scroll, and both buttons are in view.

What matched, for the search: `docs/`, `apps/desktop/src`, `changelog.md`, `user-flow.md`, the frame and `gaps.md` hold no other sentence that says without the condition that an end by force ends every session or all that the daemon had started. The two that remain are the ordinary restart's and quit's "ends every running session" in `apps/desktop/src/renderer/view/removal.ts`. #2227 names both with the state in which they are untrue.

Cases that drive another program:

- none in `apps/desktop/test/held-daemon-app.test.ts` and `apps/desktop/test/view-removal.test.ts`: the changed lines are the text a case expects

The two commands of the repository's own rules on a review print no line that an earlier round did not judge.

## Nits

| What differs | Location |
|---|---|
| none | |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real agent's session goes on where the list does not come | `apps/desktop/src/main/held-daemon.ts#endHeldDaemon` | #2227 |
| The suite at the target | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| none | |
