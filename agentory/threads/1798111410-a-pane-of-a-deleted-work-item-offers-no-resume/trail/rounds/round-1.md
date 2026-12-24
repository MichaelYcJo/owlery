# Review round 1: 1798111410-a-pane-of-a-deleted-work-item-offers-no-resume

```aicd
target: c28c1a7314eae59033dd849c62493b9087c4cf7d against release/next
```

## Findings

### 1. Two of the new cases fail on right code where the machine stalls: one has to resume a pane within 400 ms, the other has to end a delete within 3 s

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-resume.test.ts:592`, `apps/desktop/test/daemon-resume.test.ts:593`, `apps/desktop/test/daemon-resume.test.ts:505`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_stall.test.ts -t "removal that keeps the work items"` (the first row of `## Probes`); read `apps/desktop/src/daemon/daemon-panes.ts:63`, `docs/testing.md` *Waits*
```

Why it matters: the release repairs cases of this kind (#1008, #1961), and this change adds two. `docs/testing.md` *Waits* says that a case whose fact turns on a timer of the daemon holds what the timer waits on rather than reading the wall clock.

- **The case of a refused act** ("offers the resume of an ended pane again") starts the daemon with `endWaitMs: 400`. It waits until it sees the hold, sends a `resume`, and expects a refusal. In the arm of the removal that keeps the work items, the hold and the timer of 400 ms begin together. Where the process stalls past that time before the case's next read, the removal is refused, lets go of its hold, and the `resume` is then taken. With a stall of 500 ms put right after the hold, the case failed with `expected 'done' to be 'error'`. The two arms that delete stand on the same timer, begun after the read of the loss. I did not probe those two. No run of this round failed without the injected stall.
- **The case of a delete** ("offers nothing on a pane a delete ended") names no `endWaitMs`, so the daemon's own 3,000 ms holds. The case ends a pane, waits for its lists, sends a `resume`, waits for its answer, releases the shell, and expects the delete to end with `done`. All of that has to fit in the 3 s, or the delete is refused. This half is read, not run. The case beside it of the two removals gives `STATE_MS` for this reason, and says so.

The first case does not need the `resume` in the middle. That nothing resumes during the hold, and that the lists then carry no offer, is held by the two cases before it for all three acts. Without those lines, the case still failed when the lists after a removal's refusal were taken out, and when the hold was never let go (the fourth row of `## Probes`).

```ts
// The case of a delete, in place of `await resuming(at, staying.shell)`:
    // No pane outlives the wait: the case lets the held one end.
    const { d, c } = await resuming(at, staying.shell, { endWaitMs: STATE_MS });

// The case of a refused act: `holds` leaves the table and the case's arguments.
  it.each([
    { act: "delete", says: "A session did not end in time, so nothing was deleted. Try again." },
    { act: "removal that keeps the work items", says: "A session did not end in time, so nothing was removed. Try again." },
    { act: "removal that deletes the work items", says: "Resumed 1: A session did not end in time, so nothing was deleted. Try again." },
  ] as const)("offers the resume of an ended pane again, in lists sent after the refusal, where a $act that held its work item is refused, and resumes it then (#1952)", async ({ act, says }) => {

// In its body, from the line after the act is sent to the line before `await settled(c)`:
    expect(await answer(c, 3)).toEqual({ type: "error", requestId: 3, message: says });
    const refused = c.messages.findIndex((m) => m.type === "error" && m.requestId === 3);

// The import, where nothing else in the file reads `stateUntil`:
import { pause, STATE_MS } from "./waits";
```

```aicd
verdict: fixed abaea61f6
answer: the case of a refused act no longer resumes the pane inside the wait of 400 ms, and the case of a delete gives the daemon `STATE_MS`, so its steps no longer have to fit in 3 s; `apps/desktop/test/daemon-resume.test.ts` passed whole, 21 cases
```

## Confirmations

What matched: the change does what both issues ask. The offer reads the delete and the removal (`apps/desktop/src/daemon/conversation-start.ts:92`), a refused act sends the lists again, and a `resume` during a removal that keeps the work items is refused (`apps/desktop/src/daemon/work-item-start.ts:49`). The case of #1961 passed with each read of git 700 ms slower, and failed at its wait of 30 s where the lists never carried the verdict.

What matched: no hold outlives its act. The hold of a removal that keeps the work items is let go in a `finally` around the only thing it awaits (`apps/desktop/src/daemon/daemon-repositories.ts:207`), and the holds of the two deletes in a `finally` each. Each is taken after the last check that can refuse with no hold, and each error after it goes through the one `catch` that sends the lists. On success nothing is awaited between the end of the hold and the work items leaving the lists. The three acts run in the daemon's one queue of changes, so no act lets go of another's hold.

What matched: every start reads the hold. `start`, the setup's second run, `resume`, a conversation brought in, a role session, a stage of a chain, the broad gate, the pull request stage and the top of a chain's turn each ask `whyNoRun`, and those that await something ask it again after. A change of a pane's account does not ask it. It is refused all the same, since the removal marks each running pane as ended before it waits, and the change reads that mark after its own wait (`apps/desktop/src/daemon/daemon-panes.ts:438`). A creation waits behind the removal in the queue.

What matched: what worked before still works. A removal is still refused where a session runs that the person was not told of and where a pane outlives the wait. The one behaviour that changed beside it is the one the issue asks for: a pane started during the removal is refused, where it made the removal fail.

What matched: the tests protect the seams the diff touches. The build's claims hold the wiring of the two sets into the resume, the read of the hold and the lists after each refusal. This round broke the two wirings of the hold in `apps/desktop/src/daemon/daemon-wiring-work-items.ts`, and a case failed at each.

What matched: nothing of a mutation run stands in the tree. The whole diff of `apps/desktop/src` was read, and `git diff ab3908bd1 c28c1a731 -- apps docs` prints one rewrapped comment of `apps/desktop/src/daemon/daemon-chain-start.ts` and nothing else.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves a judgment to write.

The build's choices for the rows `left to the build` hold. A set of its own for the removal gives a sentence that is true of work that stays on disk. One read, `leaving`, serves the offer, since both acts give the same absence. The cases stand beside the ones of the refused archive.

The new sentence of `docs/design.md`, that no bar is drawn during a delete or a removal, holds in the window: it opens no view of an archived work item, whose pane still carries `archived`. The one overlap is a work item whose archive is still ending its sessions as its repository's removal begins. The bar then says that it is archived for those seconds.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite with the built-app files, the repository-wide lint and the typecheck: `unverified`, and `gaps.md` says so | `agentory/threads/1798111410-a-pane-of-a-deleted-work-item-offers-no-resume/gaps.md` | the orchestrator, at the broad run |

## Probes

`<shim>` is a folder of the round's scratch directory that holds a `git` which waits 700 ms before every command but `add`, `commit`, `worktree`, `branch`, `init` and `config`. Each command ran in a clone at the target, the `node` ones in `apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_stall.test.ts -t "removal that keeps the work items"`, a copy of `daemon-resume.test.ts` in which `add` of the daemon's set `removing` also asks, through `setImmediate`, for a busy loop of 500 ms | failed: `expected 'done' to be 'error'`, at the answer of the `resume` sent during the hold. An earlier run of the copy with the loop after the case had seen the hold passed in all three arms |
| `PATH=<shim>:$PATH node scripts/test-in-electron.mjs test/test_tmp_slow.test.ts test/test_tmp_never.test.ts -t "carries only the fields"`, two copies of `daemon-creation-panes.test.ts`: `slow` writes the verdict 300 ms after the lists carried the first commit, `never` writes none | `slow` passed; `never` failed after 30,000 ms, naming the wait for the two commits and the verdict |
| `agentic mutate apps/desktop/src/daemon/daemon-wiring-work-items.ts` with `removing: root.removing` replaced by `removing: new Set()`, first for the work items and then for the repositories, over `daemon-resume.test.ts` and `daemon-repositories-panes.test.ts` with `-t 1952 --bail 1` | 2 mutants, 2 red: "refuses a removal where a pane's process has not exited within the wait" (`started` in place of the refusal) and "offers nothing on the ended panes of every work item of a repository" (`done` in place of the refusal) failed at each |
| `agentic mutate apps/desktop/src/daemon/daemon-repositories.ts` with `if (begun) this.broadcastInbox();` replaced by `if (deleted > 0) this.broadcastInbox();`, and with `for (const id of ids) this.removing.delete(id);` taken out, over `test_tmp_fixed.test.ts`, the file with finding 1's change of the case of a refused act, `-t again --bail 1` | the baseline passed; 2 mutants, 2 red, each at the lists after the refusal |
