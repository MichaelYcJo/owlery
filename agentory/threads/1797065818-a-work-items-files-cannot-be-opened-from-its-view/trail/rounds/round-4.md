# Review round 4: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

```iadd
target: c7650696, fixes e3eccbfa..c7650696
```

This is the verifying round after round 3's fix pass. It reviews the fix diff `e3eccbfa..c7650696`. That diff holds the round 3 record `272432ad`, the orchestrator's correction row and decision row `5de0107f`, the fix `dd05d346`, the changelog line `00cb05bf`, the `gaps.md` row `f0d01f1f`, the closes `a233b433` and the rewrite of S4 `c7650696`. The range holds no merge of the base. The round read the issue with `gh issue view 180 --json body,comments`. It ran its checks in a clone of the branch made with `git clone --no-local` at `<round scratch>/clone`, checked out at `c7650696`, with the worktree's two `node_modules` folders copied in. The manifests are the same at the base `42fe9ffd` and at `c7650696`.

Some facts are carried from rounds 1 to 3 and not established again. These are where each subject lives (`file-reads.ts`, `files-view.ts`, `file-tree.ts`, `view/files.ts`), the openers' coordinates, and round 1's judgments of the four files `scripts/file-sizes-notice.mjs` names and of the four lines `case-candidates.mjs` prints. Both commands printed the same lines at `c7650696` as at round 3's target. The fix diff changes none of the files the first names and none of the cases the second names, and the cases it adds or changes print no line, so those judgments carry (rows of `## Probes`). Round 1's finding 2 stands closed `deferred #1207`, and this round does not write it up again. Round 1's rows of `## Not judged` on the race of `linkAmong` and `open`, and on the gated case on GitHub's runner, stand as round 1 wrote them, since the fix diff touches neither. The phase records are unchanged in the fix diff, and this round carries round 3's reading of them.

## Findings

### 1. No case holds that the Files tab passes a file's size to the head's sentence, so a call that drops it passes every case and loses the warning again

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/files-view.ts:143`, `apps/desktop/src/renderer/view/files.ts:174`, `apps/desktop/src/renderer/view/files.ts:175`, `apps/desktop/test/view-files.test.ts:109`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/gaps.md:12`
evidence: executed `node scripts/test-in-electron.mjs test/view-files.test.ts` and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts` in `apps/desktop` of the clone with `file.read?.tooLarge === true` at `files-view.ts:143` replaced by `false` through `Edit`, 13 and 9 passed, the built `dist/renderer.js` holding the broken call; executed the fix below applied in the clone, `node scripts/test-in-electron.mjs test/view-files.test.ts` 13 passed, and with the call then given `null` in place of `file.read`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts` 1 failed at `files-view.test.ts:392`; executed `git grep -n -F -e "file.read?.tooLarge" -e "differsSays(" c7650696 -- apps docs agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view`; read `apps/desktop/src/renderer/files-view.ts:132-156`, `apps/desktop/src/renderer/view/files.ts:158-181`, `apps/desktop/test/view-files.test.ts:98-117`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:61`
regression: round-3#1
recurs: round-3#1
```

Why it matters: the unit is the call to `differsSays` in `files-view.ts#drawFile` at `files-view.ts:143`, which the fix `dd05d346` changed to pass `file.read?.tooLarge === true` as a fourth argument. The correction row at `frame/plan.md:85` says that the window says no comparison was made where a file past `DIFF_FILE_BYTES` is opened at a line read at a side. S4 at `frame/design.md:61` states it in place, and its *Verifiable how* cell names `apps/desktop/test/files-view.test.ts`. The fix built the sentence inside `differsSays` and pinned it there. It then passed the size from the call as a separate flag, with a default of `false`. No case reads that flag at the call, and the defect comes from that split.

The cases of `view-files.test.ts:115-116` call `differsSays` with the flag typed in by hand. The built-app cases of `files-view.test.ts` open no file past the bound. This round replaced the flag at the call with `false`, which is the defect round 3's finding 1 named. Then the 13 cases of `view-files.test.ts` and the 9 of `files-view.test.ts` passed, with the built renderer holding the broken call (rows of `## Probes`). The flag's default of `false` makes the drop silent: a later edit of the call that leaves out the fourth argument still type-checks. So a person who opens a file of 3 MiB at a finding's line again gets no warning, and nothing in the suite fails.

The answer of round 3's finding 1 says the call has no case, and the `gaps.md` row at `gaps.md:12` says the same and names this round as one party that reads the call. A row of `## Not verified` names who answers it. It puts no case behind the call. The run on the real path of the sentence as the built page draws it stays the orchestrator's, as that row says.

The fix below gives the call no flag to drop. `differsSays` takes the read itself and reads both `differs` and `tooLarge` from it. The replaced lines decide four kinds of input: no side, a read not yet answered (`file.read` null, which made `differs` null and the flag false), a file past the bound at a line read at a side other than the worktree, and `differs` true with a line or without. The function below keeps each of them. The call then passes `file.read` whole. A break of that call that passes `null` fails the built-app case at `files-view.test.ts:392`, which this round ran with the fix applied (row of `## Probes`). The size is read inside the function, whose cases below hold it.

The statements of the call's arguments were listed with the `git grep` on the evidence line. It printed `files-view.ts:143`, `view/files.ts:175`, `view-files.test.ts:110-116`, `gaps.md:12` and lines of `round-3.md`, a record no later step acts on. That search is a sample, since a statement in other words escapes it. The row at `gaps.md:12` says that `drawFile` "passes `file.read?.tooLarge` to `differsSays`". With the fix that clause is false, and the fix pass rewords it to say that `drawFile` passes the read whole. The rest of the row stays: no case of the built app opens a file past the bound.

```ts
// apps/desktop/src/renderer/view/files.ts:174, replacing differsSays and its comment
/** The sentence of the file's head, from the worktree's file as the daemon read it: where the file differs from the file the side it was opened from holds at its path, or holds none there, or where a file past the daemon's bound was opened at a line read at a side, which the daemon does not compare: where its line was read, and that the line may stand elsewhere now. Null where no side was named, the read has not answered, or the read says the two are the same or compared none for another cause. */
export function differsSays(since: DiffSide | null, read: Pick<WorktreeFileRead, "differs" | "tooLarge"> | null, line: boolean): string | null {
  if (since === null || read === null) return null;
  if (read.tooLarge && line && since !== "worktree") return `The line was read ${sideSays(since)}, and Owlery compares no file this large with that one, so the line may stand elsewhere now.`;
  if (read.differs !== true) return null;
  if (!line) return `The worktree's file differs from the one ${sideSays(since)}.`;
  return `The line was read ${sideSays(since)}, and the worktree's file differs from that one, so the line may stand elsewhere now.`;
}

// apps/desktop/src/renderer/files-view.ts:143
  const differs = differsSays(file.since, file.read, file.line !== null);

// apps/desktop/test/view-files.test.ts:110-116, the body of the case at :109; `read` is the record of the describe at :99
    const differing = { ...read, differs: true };
    const pastBound = { ...read, tooLarge: true };
    expect(differsSays({ commit: SHARED }, differing, true)).toBe("The line was read at `2222222`, and the worktree's file differs from that one, so the line may stand elsewhere now.");
    expect(differsSays("index", differing, true)).toBe("The line was read in the index, and the worktree's file differs from that one, so the line may stand elsewhere now.");
    expect(differsSays({ tree: BASE }, differing, false)).toBe("The worktree's file differs from the one in the turn's snapshot `1111111`.");
    expect(differsSays("worktree", differing, false)).toBe("The worktree's file differs from the one in the worktree.");
    expect([differsSays({ commit: SHARED }, { ...read, differs: false }, true), differsSays({ commit: SHARED }, read, true), differsSays(null, differing, true), differsSays({ commit: SHARED }, null, true)]).toEqual([null, null, null, null]);
    expect(differsSays({ commit: SHARED }, pastBound, true)).toBe("The line was read at `2222222`, and Owlery compares no file this large with that one, so the line may stand elsewhere now.");
    expect([differsSays({ commit: SHARED }, pastBound, false), differsSays("worktree", pastBound, true)]).toEqual([null, null]);
```

```iadd
verdict: deferred #1208
answer: The orchestrator defers it to #1208: the finding stands at the third finding of the chain round-1#3, round-3#1, round-4#1, and the repository's `CLAUDE.md` *Review* sends an open `should` from round 3 on at such a chain to a follow-up issue, as the decision row of `5de0107f` stated before this round. #1208 carries the round's proposed change, `differsSays` reading the daemon's answer whole, and the case it owes.
```

## Confirmations

```iadd
confirms: round-3#2
```
What holds: the case at `file-reads.test.ts:272` now reads whether git ran its comparison, through a clean filter that touches a file outside the worktree. This round ran again the break on round 3's evidence line. It computed `differsFrom` before the guard in `file-reads.ts#readWorktreeFile` and returned null where nothing is drawn. Then `file-reads.test.ts` and `daemon-diffs.test.ts` ran 1 failed and 24 passed, the failure at `file-reads.test.ts:282`, "expected true to be false" (executed, row of `## Probes`). With the guard as it stands, the case passed among the 46 (executed). Round 3's finding 2 carries a `recurs:` line, so the close owes each path into and out of `readWorktreeFile`. The answer lists the link among the folders, nothing at the path, the link's target, a file read whole with `differs` from `differsFrom`, and the three null paths without git. Each has a case in `file-reads.test.ts` (read). A path that holds a folder, a socket or a pipe takes the same branch as nothing at the path (`file-reads.ts:263-265`), so it is no path of its own.

What matched: whether the fix does what the issue asks. #180's *Done when* items 3 and 4 still hold: the tree, the openers and the line opened. The fix restores the warning round 3's finding 1 found lost: a file past the bound opened at a line read at a commit, the index or a snapshot gets a sentence that no comparison was made (`view/files.ts:177`, read). The 46 cases of the reads and the words passed, and the 9 of the built app (executed).

What matched: whether what worked before still works. `file-reads.test.ts`, `diff-request.test.ts`, `view-files.test.ts` and `daemon-diffs.test.ts` passed 46 cases in the clone. With `OWLERY_BACKGROUND=1`, the built-app file `files-view.test.ts` passed 9, among them the sentence that the worktree's file differs from round 1's commit at `files-view.test.ts:392` (executed). `differsSays` still returns null for no side and for `differs` false or null without the flag, which the case at `view-files.test.ts:114` holds (read).

What matched: whether the tests protect the fix, with the seams the fix diff touches broken. The fix diff splits no module and removes, moves or narrows no case. It adds a wiring at `files-view.ts:143`, which this round broke: no case failed, which is finding 1. The order of the guard and the comparison that round 3 broke is now held, as the confirmation above states.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the broad gate stay `unverified` here. This round ran only the narrow files named in `## Probes`. | `apps/desktop` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`, at the top of the branch's worktree | exit 0, the same four lines as rounds 1 to 3: `index.html` 1710 from 1675, `renderer.ts` 836 from 830, `shared.ts` 812 from 797, `test/screenshots-views.ts` 954 from 931 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, at the top of the branch's worktree | exit 0, the same four lines as rounds 1 to 3: `gated` `files-view.test.ts:284`, `paired` `diff-view.test.ts:344` with `files-view.test.ts:310`, `paired` `daemon-diffs.test.ts:197` with `daemon-diffs.test.ts:214`, `unreached` `screenshots.ts:12` |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts test/diff-request.test.ts test/view-files.test.ts test/daemon-diffs.test.ts`, in `apps/desktop` of the clone | 4 files, 46 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, in `apps/desktop` of the clone | 9 passed |
| `node scripts/test-in-electron.mjs test/view-files.test.ts`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, in `apps/desktop` of the clone, with `file.read?.tooLarge === true` at `files-view.ts:143` replaced by `false` through `Edit`; the built `dist/renderer.js` held the call with `false` | 13 passed, then 9 passed |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts test/daemon-diffs.test.ts`, in `apps/desktop` of the clone, with the last line of `file-reads.ts#readWorktreeFile` replaced through `Edit` by a line that computes `differsFrom` whenever `since` is not null and a line that returns it only where `drawn` holds; then the line restored through `Edit` | 1 failed, 24 passed: "expected true to be false" at `file-reads.test.ts:282` |
| `node scripts/test-in-electron.mjs test/view-files.test.ts`, in `apps/desktop` of the clone, with finding 1's fix applied through `Edit` to `view/files.ts`, `files-view.ts` and `view-files.test.ts` | 13 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, in `apps/desktop` of the clone, with finding 1's fix applied and the call at `files-view.ts:143` then given `null` in place of `file.read`; then the three files restored with `git restore`, and `git status --porcelain` printed nothing | 1 failed, 8 passed: the failure at `files-view.test.ts:392` |
