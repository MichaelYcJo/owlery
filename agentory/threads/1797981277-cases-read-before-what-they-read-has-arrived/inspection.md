# Inspection: 1797981277-cases-read-before-what-they-read-has-arrived

In the commands below, each runs in `apps/desktop` of a clone at the audited commit, made for this inspection. "The two cases" are the archive's case of `test/daemon-work-items-archive-panes.test.ts` and the case of a client that left of `test/daemon-panes-sessions.test.ts`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| S1: the archive's case before the change fails where the pane prints late | `trail/phases/phase-1.md`, S1 and S2, seen red | `node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts test/daemon-panes-sessions.test.ts -t "archives a work item whose pane runs only\|keeps a session alive when its client leaves"`, with both files as the base holds them and `sleep 1;` put before each print | holds: failed at its read of the replay with `expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`, the message issue #1155 reports |
| S2: the case of a client that left, before the change, fails where the pane prints late | `trail/phases/phase-1.md`, S1 and S2, seen red | the same run | holds: failed with `expected 'first\r\n' to contain 'second'` |
| S1 and S2 as changed pass with the same delay before the print | `trail/phases/phase-1.md`, S1 and S2 as changed | the same command, with both files as the audited commit holds them and `sleep 1;` put before each print | holds: exit 0, both cases passed |
| S3: the new case fails where the session's kill drops what nobody has read | `trail/phases/phase-1.md`, S3, a mutation claim | `node scripts/test-in-electron.mjs test/pty.test.ts -t "gives the output nobody has read"`, with `this.proc.kill();` of `src/daemon/pty.ts` replaced by `(this.proc as any).destroy();` | holds: the case failed with `expected '' to contain 'unread'` |
| The fixed wait of 500 ms, with its comment, is gone | `frame/design.md` *Removes* | `git grep -n "a line printed while no client is connected\|pause(500" -- apps docs` | holds: no line stands in `apps/desktop/test/daemon-panes-sessions.test.ts`, and the other lines belong to other cases |

The cases were also read for when they act. The archive's case sends its first archive after the daemon's message that carries the line. The case of a client that left lets the pane print after the first socket reads closed, and connects again after the pane's own file says it printed. The new case kills after the process's file stands. None rests on a span of time. The runs left no path in the clone's `git status`.

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1155: what makes the kept output hold only its exit line is named from the case and the output store | `apps/desktop/test/daemon-work-items-archive-panes.test.ts:44`, `changelog.md`, and `watchProcess` of `apps/desktop/src/daemon/daemon-panes.ts` | holds: the case asked for the archive before the pane had printed. The daemon appends each line to the kept output before it sends it, and the delayed run above gives the reported message. The new case shows that a kill loses no unread output |
| #1155: the case reads only what the pane guarantees | `apps/desktop/test/daemon-work-items-archive-panes.test.ts:45` | holds: the case waits for the line in an `output` or a `replay` message before its first archive |
| #1277: the case waits for the note's content, or the stand-in writes the note whole in one step | `apps/desktop/test/diff-view.test.ts` and `apps/desktop/test/files-view.test.ts`, the stand-in editor of each | holds at HEAD without a change here: `581a65dd1` (pull request #1599) has each stand-in write a file beside the note and rename it into place |
| #1277: the other cases that wait on a stand-in's note by `existsSync` are read for the same race | the lines of `git grep -n -E "until\(.*existsSync\|within\(.*existsSync" -- apps/desktop/test`, a sample of the class, and the writers in `archive-earlier-daemon`, `daemon-restart`, `daemon-panes-claude`, `role-bundle-app` and `suite-environment` | holds: round 1 records its reading of them, and each writer opened here renames its file into place |

The rule both editions of `docs/testing.md` *Waits* gained was read against the code. The new case of `apps/desktop/test/pty.test.ts` and the case of `apps/desktop/test/screenshots-folder.test.ts` that blocks its thread both keep it. Each sentence of `changelog.md` was read against HEAD and the issues, and none is contradicted. It leaves #1757 open, as the issue is.

## Notes

No note.

```aicd
target: 1128fb0a4de6c57189d0847432b800a37325aaa5 against origin/release/next
Verdict: cleared
```
