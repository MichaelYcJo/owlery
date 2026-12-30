# Review round 5: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: d05fdb11f, fixes 6070f66ee..d05fdb11f
```

A verifying round over round 4's two fixes, `f5025eed4`. The range also holds the work item's records and a merge of `release/next` with #2177, which changes the suite's launcher and no file of the daemon and had no conflict; its text is not reviewed here. `<clone>` in this record is a clone at the target.

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: each of the three sentences is true of the merged tree. A git that reads a work item's records from its branch is `record-at-commit.ts#printed`, which names itself nowhere, so the stop leaves one that hangs. The commit of a reversal and the commit that gives a file back are Owlery's own commits in the work item's worktree, where no hook runs, and a program that cannot sign makes git refuse either. No other fragment of a release still open says that a hook refuses a commit of Owlery's, or that a read of an archive is left running.

```aicd
confirms: round-4#2
```
What holds: both cases compare with the programs that noted themselves, so an end before the note fails neither. The first still fails where the end of the reads ends no git, and where a late git has its whole limit (`## Probes`). The second keeps each act and answer that round 4's two breaks turned red, and its last reading has to note itself before the kill. In the first case the count is now `hung().length` on both sides, so it cannot differ. The three answers carry the subject: the sentence of the close for the git under way and for the late one, and the sentence of its own limit for the one after the close. The wait in `ended()` still fails where a program outlives its git.

Cases that drive another program:

- `apps/desktop/test/stop-reads.test.ts` "is ended with the sentence that says why": the end of the reads stands on a git that hangs, shown reached by the wait for the first noted program before it; the read of the ends stands on no program still running, shown reached by the wait in `ended`
- `apps/desktop/test/stop-reads.test.ts` "is ended with the reads, each caller then told": the kill at the stop's bound stands on a last reading that hangs, shown reached by the wait for one program more than had noted themselves before it

## Nits

| What differs | Location |
|---|---|
| The answer counts the third fragment among those of the open release. `v0.22.0` already holds it, and a note takes only the fragments its own range adds (`release-note.ts#addedOf`), so its new sentence ships in no later note. The sentence is true, and nothing is owed. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/trail/rounds/round-4.md:35` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the type check and the documents' check at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate src/daemon/bounded-git.ts` in `<clone>/apps/desktop`, over `stop-reads.test.ts -t "is ended with the sentence that says why"`: a late git has its whole limit; a git names no end for the end of the reads | the case passes unbroken; both breaks red |
