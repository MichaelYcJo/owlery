# Review round 4: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 6070f66ee, fixes 34553159a..6070f66ee
```

The range holds the merge of `release/next` at `8be89fd8c`, which brought the first pull request of #2156. This round reads the merge's resolution and the branch's own commits, and not the text the merge brought. `<scratch>` in this record is the round's scratch directory, and `<clone>` is a clone at the target.

## Findings

### 1. The next release's note says two things that this work made untrue

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/changelog.md:17`, `agentory/threads/1798364833-a-reversal-reads-applied-once-it-is/changelog.md:5`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_staged.test.ts -t "ends the process at the stop"` in `<clone>/apps/desktop`, the archive's case with its read of the staged file hanging as at `8be89fd8c`: the stop took 5.2 s, the read no longer ran, and the log said `ended git cat-file`
```

Why it matters: `docs/roadmap.md:167` has a work item that makes a bullet of an earlier fragment of the same release untrue rewrite that bullet in its own pull request. Neither fragment is in a tag yet.

- #2156's fragment says that the read "of a file you staged in a work item you archive, can still be left running". This work's own fragment says at line 10 that such a read now ends. A person who reads the note finds both sentences and cannot tell which holds. The code has the second: `worktree-archive.ts#blobOf` runs through `execGit`.
- The fragment on a reversal says that git can refuse the commit of a reversal "as a hook can". Owlery makes that commit in the work item's worktree, where this work turns the hooks off. A person who relies on such a hook reads in one note that it stops the commit and in another place that it does not.

```markdown
1798557994, line 17:
- A git that reads a work item's records from its branch, as where the work item's folder is gone, can still be left running where it hangs.

1798364833, line 5, the third sentence:
Nobody is called for it, unless git refuses the commit, as it does where it cannot sign it.
```

```aicd
verdict: fixed f5025eed45b443642677fa82929fd2102336ee8f
answer: Both sentences read as the finding gives them. The search for a hook that refuses a commit of Owlery's over the fragments of this release found a third, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:16`, corrected in the same commit.
```

### 2. The new case of the hooks' names fails where a stand-in takes over two seconds to start

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/stop-reads.test.ts:136`, `apps/desktop/test/stop-reads.test.ts:139`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_late_a.test.ts -t "each caller then told"` in `<clone>/apps/desktop`, the case with a stand-in that takes 2.5 s to start at the late reading: `timed out after 30000 ms waiting for 6 readings that hang`
```

Why it matters: the reading that starts after the end of the reads is killed two seconds after its start. Its stand-in notes its process only after a shell started and a real `git config` ended (`hanging-hook.ts#gitThat`). On a loaded machine the kill can come first. Then five processes are noted for good, the wait for six runs out, and the case fails with nothing wrong in Owlery. The count of the late reading holds no fact the case states, because the reading's own answer says that the close ended it.

```ts
    expect(await read()).toEqual({ failed: true, said: closedOn("status"), printed: [] });
    // The late reading can be ended before its stand-in noted itself.
    const noted = hung().length;
    closeEnded();
    const last = read();
    await hang(noted + 1);
    killUnderWay();
    expect(await last).toMatchObject({ failed: true });
    expect([await ended(), namesUnderWay(), stoppedNames()]).toEqual([noted + 1, [], expect.arrayContaining(["git config"])]);
```

```aicd
verdict: fixed f5025eed45b443642677fa82929fd2102336ee8f
answer: As the finding gives it. The first case of the file held the same fault, a count of three where two programs are ended two and three seconds after their start, and reads now the number that noted themselves. The file passed at normal speed and under `OWLERY_TEST_SLOW=1`.
```

## Confirmations

What matched: each work still holds what it promises on the merged code. A reading of the hooks' names that hangs is ended with the reads and at the stop's bound, and no git of a linked worktree starts after it: `bounded-git.ts#environmentOf`, `github.ts#runProcess`, `worktree-snapshot.ts#run`, `worktree-bases.ts#askRemote` and `source-reads.ts#SourceReads.git` each answer with the failure. A `git worktree remove` whose reading was ended did not start, and the folder stood. The one start that goes on after an ended reading is `git-hooks.ts#withoutHooks`, for a take-back in the main checkout and for the look into a submodule. It names the hooks folder alone, as its comment and `gaps.md` *Not done* say.

What matched: no git is counted against a wrong limit. The time of the reading counts against the git's own limit in `execGit`, `commitRunner` and `runProcess`, and an ended reading is told with the limit of the caller's git. Two callers in one worktree each hold their own limit, and no ended reading is kept for a later git.

What matched: `daemon-stop-hangs.test.ts` still holds S8, S12 and S15 of #2156. The archive has written its store and not its manifest, the read that hangs is one of a file and not of a git, which is S12's own example, and the log's one line names no path. The optional words in its pattern let a git that began before the pipe stood be named, and the cut stays asserted. `daemon-two-repositories.test.ts` still holds the late commit: git runs the signing program after it took `index.lock` and before it makes the commit, as the hook did. Each case fails where its behaviour is taken out (`## Probes`).

What matched: the two editions of the stop's rule in `docs/architecture.md:65` say one thing. `record-at-commit.ts#printed` is the one start of git, of those that let the event loop turn, that names itself nowhere. `docs/architecture.md:165` holds for each git in a linked worktree. The bullet at `changelog.md:10` and the two new bullets of `gaps.md` hold against the code.

Cases that drive another program:

- `apps/desktop/test/daemon-stop-hangs.test.ts` "ends the process at the stop's limit while an archive": the stop at :185 stands on the archive's file read that hangs after the staged file is stored, shown reached by the wait at :184 and by the pipe that stands before that read's git gave its answer; the reads at :186 stand on the daemon's end, shown reached by `stopDaemon` at :185; the read of the store's removal stands on the next daemon's recovery, shown reached by the wait at :194
- `apps/desktop/test/daemon-two-repositories.test.ts` "leave no commit under way and no lock of git's": the close at :157 stands on both hooks at work, shown reached by the waits at :154 and :156; the read of the lock at :161 stands on a commit that is being signed, shown reached by the wait at :159; the reads at :164 stand on the close's end, shown reached by the wait at :163
- `apps/desktop/test/stop-reads.test.ts` "is ended with the reads, each caller then told": the end of the reads at :126 stands on four readings that hang, shown reached by the wait at :124; the kill at :137 stands on a last reading that hangs, shown reached by the wait at :136, whose count finding 2 is about

`case-candidates.mjs --new origin/release/next` prints the nine lines rounds 1 to 3 judged, and no new one. The case of `role-session.test.ts` that is `gated` runs the real CLI. The titles that read alike hold one fact for different stages. The case of `finding-step-merge.test.ts` that is `unasserted` fails by its wait for the merge.

One subject: `apps/desktop/src/daemon/github.ts` it still holds the runs of `gh` and of git beside them; this range adds the end a reading gives.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` it still holds the start of a chain, and this range does not change it.

One subject: `apps/desktop/test/role-session.test.ts` it still holds the cases of one role session, and this range does not change it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the type check and the documents' check at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node --experimental-transform-types --import <scratch>/reg.mjs test_tmp_hooks.mjs` in `<clone>/apps/desktop`: a linked worktree and a stand-in git whose `config` takes 1 s or hangs, over `execGit`, `runProcess`, `commitRunner`, `snapshotWorktree` and `withoutHooks` | with a limit of 3 s each git was ended 3.0 s after the call, the reading's second counted in; a reading ended at its limit or by the end of the reads started no git after it; `git worktree remove` did not start and the folder stood; `withoutHooks` gave the hooks folder off alone; of two callers at once, the one with 0.5 s was ended and the other answered |
| `agentic mutate src/daemon/stop-limit.ts`, over `daemon-stop-hangs.test.ts -t "ends the process at the stop"`: the stop's bound a minute later; the process ended by `process.exit` in place of a kill | both red: `Owlery's background process did not stop` |
| `agentic mutate src/daemon/daemon.ts`, over `daemon-two-repositories.test.ts -t "leave no commit under way"`: the close no longer waits for `wordCommits.underWay()` | red: a `git commit` under way and its lock standing after the close |
| `agentic mutate src/daemon/git-hooks.ts`, over `stop-reads.test.ts -t "is ended with the reads, each caller"`: the reading names no end; a late reading has its whole limit | both red |
| `node scripts/test-in-electron.mjs test/test_tmp_late_b.test.ts -t "each caller then told"`: finding 2's fix with the same slow stand-in | passes |
