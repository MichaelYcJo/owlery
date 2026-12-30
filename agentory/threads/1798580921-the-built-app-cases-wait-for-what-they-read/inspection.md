# Inspection: 1798580921-the-built-app-cases-wait-for-what-they-read

The inspection holds phase 1 alone, the first pull request, which closes #305. The probes ran in clones of the inspector's own at the audited commit, in `apps/desktop`; `<scratch>` is the inspector's scratch directory.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The case of #305, on a size between the terminal's close and the told exit, is red against the code before the change | `trail/phases/phase-1.md:26-31` | `agentic red --from 2c3b17365 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/pty.test.ts test/daemon-panes-sessions.test.ts test/daemon-creation-panes.test.ts -t '#305\|the system refuses'" src/daemon/pty.ts src/daemon/daemon-panes.ts src/daemon/daemon-creation.ts` | Holds: red with the base's three files on `ioctl(2) failed, EBADF`, green at HEAD |
| The two cases on a start the system refuses are red against the code before the change | `trail/phases/phase-1.md:43-45` | the same run | Holds: the start was never answered, and the creation was never answered as made. Both are green at HEAD |
| With the session's own test taken out, the case "takes a size sent for a session whose process exited" fails on `EBADF` | `trail/phases/phase-1.md:33-39` | `agentic mutate src/daemon/pty.ts` with `if (this.closed()) return;` taken out, over `test/pty.test.ts` and `test/daemon-panes-sessions.test.ts` with `-t '#305\|whose process exited\|gives a running session'` | Holds: that case and #305's are red, each with `ioctl(2) failed, EBADF` in the output, and the case of a running pane is green |
| The case "gives a running session's program the size a client sends" is red where every size is dropped | `trail/rounds/round-1.md`, the answer of finding 1 | the same call, second mutant: `if (this.closed() \|\| cols > 0) return;` | Holds: that case alone is red |
| The size ends the daemon at the base and not at HEAD, in the built app | `trail/phases/phase-1.md:19-24` | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_real.test.ts`, a probe under `<scratch>` that opens up to 60 panes of `/usr/bin/true` while the page's width changes, once with `src` of 2c3b17365 and once at HEAD | Holds: at the base the daemon ended at the 10th pane with `ioctl(2) failed, EBADF` under `PanesSubject.resize` in its log, and the wait failed with "the window never showed 10 tabs; the page loaded anew under the case, …, by a reload the page asked for". At HEAD 60 panes opened, the daemon was the same process, and the page had not loaded anew |
| A start the system refuses is said in the status line, and a creation opens the work item with an ended tab that says why; the daemon goes on | `trail/phases/phase-1.md:47-51`, the paragraph that answers round 2's finding | the same probe's second case, with the clone's `spawn-helper` not executable during both presses | Holds: the status line at the window's bottom left held the sentence, and the strip kept one tab. Create opened "Refused one" with one tab, whose pane showed the sentence in the captured page. With the helper executable again a second tab opened, the daemon was the same process and the page had not loaded anew. With `src` of 2c3b17365 the first press ended the daemon |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1: the cause of the fourth tab's wait under load is read, from the shell's start and the tab's draw, not guessed | the built-app rows above; `apps/desktop/src/daemon/pty.ts:140-144`; `apps/desktop/src/renderer/stage.ts:127-128` | Holds: the window sends a size as each pane takes its place, scenario 14's panes run `/usr/bin/true` and end at once, and a size between the terminal's close and the told exit threw and ended the daemon. The probe at the base gave the very message of the failure of 2026-12-27 |
| *Done when* 2: the case waits on what it reads, with no longer blind wait and no lesser assertion | `apps/desktop/test/machine-dialog.test.ts:435-439`, which the diff leaves as it was | Holds: the case waits for each tab. The daemon was changed, and no wait and no assertion of the case |
| The comment of 2026-12-18, whose second failure is quoted without the clause on the page | the comment's own text; `apps/desktop/test/built-app.ts#until` | Decides nothing against the close: the comment quotes the message in part and says nothing of an absent clause, and its first failure of the same run carries it. A later failure of scenario 14 without that clause would be another cause, and a new issue |
| The comment of 2026-12-27: which close of the connection brought the reload | the first built-app row above | Holds: the daemon's end. A late hello's close is not needed to explain it |
| The release note, `changelog.md` | the built-app rows above; `apps/desktop/src/renderer/index.html:1334-1335`; `apps/desktop/src/main/daemon-client.ts#daemonForLoad`; `apps/desktop/src/renderer/removal.ts` | Holds: each sentence is true at HEAD, in plain words. The older process stays only while something runs, as the note says, and the dialog of "Restart Daemon…" names what runs first |
| Documents and docstrings of the diff | `git diff 2c3b17365...HEAD -- docs`, which is empty; the comments of `pty.ts`, `daemon-panes.ts`, `daemon-creation.ts` and `daemon-run.ts` | Holds: no document changed and none states the old behaviour, so no Korean edition is owed. node-pty throws `posix_spawnp failed.` where no terminal opens as well as where no process starts, as `refusedSays` says |

## Notes

No note.

```aicd
target: 60b9b24090555fb0e907863165798b106670a615 against 2c3b17365d8c8d49b79a64664ee09c0bd9c8d23a
Verdict: cleared
```
