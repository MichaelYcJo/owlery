# Review round 3: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

```iadd
target: e3eccbfa, fixes 50fb1ef6..e3eccbfa
```

This is the verifying round after round 2's fix pass. It reviews the fix diff `50fb1ef6..e3eccbfa`: the round 2 record `d8b20fe4`, the orchestrator's correction row and repair of round 2's nit `f2363741`, the fix `835bc6ef` and the close `e3eccbfa`. The range holds no merge of the base. The round read the issue with `gh issue view 180 --json body,comments`. It ran its checks in a clone of the branch made with `git clone --no-local` at `<round scratch>/clone`, checked out at `e3eccbfa`, with the worktree's two `node_modules` folders copied in. The manifests are the same at `50fb1ef6` and at `e3eccbfa`.

Some facts are carried from rounds 1 and 2 and not established again. These are where each subject lives (`file-reads.ts`, `files-view.ts`, `file-tree.ts`, `view/files.ts`), the openers' coordinates, and round 1's judgments of the four files `scripts/file-sizes-notice.mjs` names and of the four lines `case-candidates.mjs` prints. Both commands printed the same lines at `e3eccbfa` as at round 2's target, and the fix diff changes none of the files they name, so those judgments carry (rows of `## Probes`). Round 1's finding 2 stands closed `deferred #1207`, and this round does not write it up again. Round 1's rows of `## Not judged` on the race of `linkAmong` and `open`, and on the gated case on GitHub's runner, stand as round 1 wrote them, since the fix diff touches neither.

## Findings

### 1. A file past 2 MiB opened at a finding's line sends the person to their editor at that line, and the head no longer says the line may have moved

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/plan.md:84`, `apps/desktop/src/daemon/file-reads.ts:267`, `apps/desktop/src/renderer/files-view.ts:143`, `apps/desktop/src/renderer/files-view.ts:147`, `apps/desktop/src/renderer/view/files.ts:163`, `apps/desktop/src/renderer/view/files.ts:175`, `apps/desktop/test/view-files.test.ts:109`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:95`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:100`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:135`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:139`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/changelog.md:8`
evidence: executed `node scripts/test-in-electron.mjs test/file-reads.test.ts test/diff-request.test.ts test/view-files.test.ts test/daemon-diffs.test.ts` in `apps/desktop` of the clone, 45 passed, among them `file-reads.test.ts:207` and `file-reads.test.ts:209`, which expect `differs` null for a changed file past the bound; executed `git grep -n -F -e "says so where the file differs" -e "where the file differs from the side its line was read at" -e "다르면 그렇다고 말합니다" -e "다르면 그렇다고 말하는 문장" -e "the head says so" -e "the head says the line was read" -- docs apps agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view`; read `apps/desktop/src/renderer/files-view.ts:133-156`, `apps/desktop/src/renderer/view/files.ts:158-179`, `apps/desktop/test/view-files.test.ts:109-115`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/trail/phases/phase-1.md:18`, and `50fb1ef6:apps/desktop/test/file-reads.test.ts:207-209`, which expected `differs` true for the same file
regression: round-2
recurs: round-1#3
```

Why it matters: the unit is `file-reads.ts#readWorktreeFile`, whose guard `drawn` at `file-reads.ts:267` was added by the fix pass. The guard makes `differs` null for a file past `DIFF_FILE_BYTES`, a binary file and a link. The correction row at `frame/plan.md:84` asks for exactly that. Its grounds say that "a file drawn without lines asks nothing of it". The fix built the row, and the defect comes from that ground, which the target contradicts for a file past the bound.

Take a finding in a file of 3 MiB, whose file the work item changed after the round. The person presses "Open file" on the finding's file. The Files tab opens the file with `line` set to the finding's lines and `since` set to the round's commit (S5). The file is past the bound, so the tab draws no text. `fileNotDrawnSays` (`view/files.ts:163`) tells the person: "is too large to draw here. Open it in your editor." The head's "Open in editor" opens the editor at `drawing?.lineInSight() ?? file.line?.first` (`files-view.ts:147`). No drawing exists, so that is the finding's line. So the finding's line still reaches the person, through their editor. Before this fix, `differs` was true for that file (`50fb1ef6:file-reads.test.ts:207-209`), and the head said "The line was read at `<commit>`, and the worktree's file differs from that one, so the line may stand elsewhere now." Now `differs` is null, `differsSays` returns null (`view/files.ts:176`), and the head says nothing. The person opens their editor at a line that may no longer be the flagged one, and nothing warns them. Phase 1 had compared a file past the bound on purpose (`trail/phases/phase-1.md:18`).

The same holds where "Open file" on a file of the Changes tab opens a file past the bound at the line of the selection (S4). A binary file has no line an editor opens at, so its silence costs the person nothing. A link opened at a line hands the line to the editor on the link's target, and whether its head should speak is the fix pass's judgment.

The cost the row bounds stays bounded with the fix below, since the window, not the daemon, says that no comparison was made. The other way is for the daemon to compare a file past the bound without holding it whole. That needs a reading of the path's attributes and of `core.autocrlf` before `--no-filters` may be used, and round 1's finding 1 shows what a comparison of the raw bytes gets wrong.

The statements of the fact the row changes were listed with the `git grep` on the evidence line. That search is a sample, since a statement in other words escapes it. The `to:` texts of `## Rule changes` at `frame/design.md:95` and `frame/design.md:100` say that the tab "says so where the file differs", and the Files tab rows at `frame/design.md:135` and `frame/design.md:139` say that a sentence stands under the head "where the file differs from the side its line was read at". The settle writes all four into `docs/`. `changelog.md:8` says the same in "where it differs from the commit, the index or the snapshot the line was read at, its head says so". Each is false at the target for a file past the bound, binary or a link. A correction row and the four `to:` texts are the orchestrator's to write. The changelog line is the fix pass's. Each of them owes a clause that names the files the head does not compare. The comment at `index.html:638` describes the head's sentence in general and stays true with the fix below.

```ts
// apps/desktop/src/renderer/view/files.ts:174, replacing differsSays
/** The sentence of the file's head where the worktree's file differs from the file the side it was opened from holds at its path, or holds none there, or where a file past the daemon's bound was opened at a line read at a side, which the daemon does not compare: where its line was read, and that the line may stand elsewhere now. Null where the read says the two are the same or compared none for another cause. */
export function differsSays(since: DiffSide | null, differs: boolean | null, line: boolean, pastBound = false): string | null {
  if (since === null) return null;
  if (pastBound && line && since !== "worktree") return `The line was read ${sideSays(since)}, and Owlery compares no file this large with that one, so the line may stand elsewhere now.`;
  if (differs !== true) return null;
  if (!line) return `The worktree's file differs from the one ${sideSays(since)}.`;
  return `The line was read ${sideSays(since)}, and the worktree's file differs from that one, so the line may stand elsewhere now.`;
}

// apps/desktop/src/renderer/files-view.ts:143
  const differs = differsSays(file.since, file.read?.differs ?? null, file.line !== null, file.read?.tooLarge === true);

// apps/desktop/test/view-files.test.ts, in the case at :109, after the line at :114
    expect(differsSays({ commit: SHARED }, null, true, true)).toBe("The line was read at `2222222`, and Owlery compares no file this large with that one, so the line may stand elsewhere now.");
    expect([differsSays({ commit: SHARED }, null, false, true), differsSays("worktree", null, true, true)]).toEqual([null, null]);
```

```iadd
verdict: fixed dd05d3465
answer: Applied the paste-ready fix as written, after reading it against `frame/design.md` H2, S4 and S5 and the correction row of this pass: `differsSays` takes `pastBound` and, where a file past the bound is opened at a line read at a commit, the index or a snapshot, says that Owlery compares no file this large with that one and the line may stand elsewhere; `files-view.ts#drawFile` passes `file.read?.tooLarge === true`; the daemon's guard stays. A binary file and a link get no sentence, as the finding judges, and a `since` of the worktree gets none since nothing is compared. `changelog.md`'s sentence on the head now says so, in `00cb05bf1`. The class of `differsSays` is decided by one rule, the sentence of a file past the bound at a line read at a side first, then `differs` true with or without a line, else null, and each path has a case in `view-files.test.ts`: the line 110 to 113 cases hold `differs` true with a line and without; the line 114 case holds `differs` false, null and no side; the two lines added hold the past-bound sentence, a past-bound file with no line, and `since` the worktree. Shown red with `agentic red --from 5de0107f` over `view/files.ts` and `files-view.ts`: `view-files.test.ts` failed at the past-bound sentence line, "expected null to be 'The line was read at ...'", and passed at HEAD. The call's `tooLarge` wiring in `files-view.ts` has no case of the built app, which the new row of `gaps.md` `## Not verified` says. Statements: `git grep -n -F -e "says so where the file differs" -e "where the file differs from the side its line was read at" -e "the head says so" -e "compares no file this large" -- docs apps agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view` at `f0d01f1ff` prints `frame/design.md:62` (S5, "the head says so, as S4 does", in a frame statement this pass does not write), `design.md:95` and `:135`, which the orchestrator rewrote at `5de0107f` and which already name the past-bound sentence, `index.html:638`, which the finding judges true in general, and `round-3.md` lines. That list is a sample.
```

### 2. No case shows that git's comparison does not run for a file the tab draws no line of, and a reorder that runs it for every file passes the suite

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/file-reads.ts:268`, `apps/desktop/test/file-reads.test.ts:249`
evidence: executed `node scripts/test-in-electron.mjs test/file-reads.test.ts test/daemon-diffs.test.ts` in `apps/desktop` of the clone with `file-reads.ts:268` changed by `Edit` to compute `differsFrom` before the guard and return null where the file is not drawn, then restored: 24 passed; executed `git hash-object -- f.txt` and `git hash-object --no-filters -- f.txt` in a new repository under the round's scratch whose `.gitattributes` gives `*.txt` a clean filter that touches a file; executed the case below as `test/test_tmp_not_compared.test.ts` in `apps/desktop` of the clone, 1 passed; read `apps/desktop/test/file-reads.test.ts:249-271`
regression: round-2
recurs: round-1#1
```

Why it matters: the unit is `file-reads.ts#readWorktreeFile`, whose guard at `file-reads.ts:267-268` the fix pass added, and the case at `file-reads.test.ts:249`, which the fix pass rewrote from the link case. The correction row at `frame/plan.md:84` gives the guard its purpose: "the comparison through git's attributes runs only for a file of at most `DIFF_FILE_BYTES` whose text is drawn". The fix built that guard. The case it added pins only that `differs` is null. Its name also claims that it "does not run git's comparison for it", and nothing in the case reads whether git ran.

So the cost the row bounds has no case behind it. Take a later edit that computes the comparison next to `fileOf`, to read both at once, and nulls the result where nothing is drawn. Every case still passes: this round made that change in the clone, and the two files of the reads passed 24 cases. The daemon would again hold a file of 600 MiB whole in a git child at each read, which round 2 measured at 633 MB.

The round 1 link case was the case that held round 1's finding 1 at `file-reads.test.ts:254` of round 1's target, and the fix pass rewrote it in place. A clean filter that leaves a mark shows whether git cleaned the file: `git hash-object -- <path>` ran the filter and `--no-filters` did not (row of `## Probes`). The case below passed once against the target in the clone. With the guard reordered, the read of `large.txt` runs `hash-object`, so the filter leaves its mark, and the assertion after the two null reads fails. That part was read, not run.

```ts
// apps/desktop/test/file-reads.test.ts:8, the import
import { existsSync, mkdirSync, readFileSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";

// apps/desktop/test/file-reads.test.ts, after the case at :249
  it("runs no git comparison for a file it draws no line of, so a clean filter of the path runs for a drawn file alone (scenario 4)", async () => {
    const { worktree, place } = await workItem("Not compared");
    // Outside the worktree, so the filter's mark is no entry of it. The path holds no single quote, which the filter's shell line would need escaped.
    const ran = join(worktree, "..", "clean-ran");
    git(worktree, "config", "filter.mark.clean", `touch '${ran}'; cat`);
    const commit = committed(worktree, "filtered", { ".gitattributes": "*.txt filter=mark\n*.bin filter=mark\n", "binary.bin": "a\0b", "large.txt": "y".repeat(DIFF_FILE_BYTES + 1), "small.txt": "one\n" });
    written(worktree, { "binary.bin": "c\0d", "large.txt": "y".repeat(DIFF_FILE_BYTES + 2), "small.txt": "two\n" });
    rmSync(ran, { force: true });
    expect((await readWorktreeFile(place, "large.txt", { commit })).differs).toBeNull();
    expect((await readWorktreeFile(place, "binary.bin", { commit })).differs).toBeNull();
    expect(existsSync(ran)).toBe(false);
    expect((await readWorktreeFile(place, "small.txt", { commit })).differs).toBe(true);
    expect(existsSync(ran)).toBe(true);
  });
```

```iadd
verdict: fixed dd05d3465
answer: Applied the paste-ready case as written in `file-reads.test.ts`, with `existsSync` added to the import; a clean filter whose command touches a file outside the worktree shows whether git cleaned the file. Passes at HEAD. Shown red by taking the guard apart with `Edit`: computing `differsFrom` before the guard and returning null where `drawn` is false failed the case at `file-reads.test.ts:282`, "expected true to be false", the first assertion that the filter left no mark after the reads of `large.txt` and `binary.bin`; `file-reads.ts` restored by `git checkout`, `git status --porcelain` empty. The class of `readWorktreeFile`: it throws for a link among the folders of the path, answers `none` where nothing stands at the path, answers the link's target for a link, reads a file whole at most `DIFF_FILE_BYTES` and gives `differs` from `differsFrom`, and gives null for a binary file, a file past the bound and a link without running git. Each path has a case: `file-reads.test.ts` holds the read of the file, the link among the folders and the missing file in the cases before `:207`, the unmerged path at `:241`, and the cases of `:249` and the new one hold the three null paths and that git does not run for them. The cases run 46 passed over `file-reads`, `diff-request`, `view-files` and `daemon-diffs`, and 9 over `files-view` with `OWLERY_BACKGROUND=1`.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the comment on `readWorktreeFile` at `protocol.ts:188` now gives an `error` only for a `since` that is no side: a commit by 4 to 64 hexadecimal digits, or a tree by its whole hash. It says that a `since` git cannot read, or whose name git reads as a branch's or a tag's, is answered with `differs` null. That is what `diff-request.ts#sideNamed` and `file-reads.ts#heldBy` do. The case of the `beef` branch at `file-reads.test.ts:213-214` passed among the 45 (executed). `git grep -n -F "reads as no ref" -- apps docs` prints nothing at the target (executed). The comments of `file-reads.ts`, `protocol-files.ts` and `protocol.ts` agree on when `differs` is null (read).

What matched: whether the fix does what the issue asks. #180's *Done when* items 3 and 4 still hold: the tree, the openers and the line opened. The 45 cases of the reads and the words passed, and the 9 of the built app (executed). The fix changes what the head says for a file it does not draw, which is this round's finding 1.

What matched: whether what worked before still works. The four files of the reads, `file-reads.test.ts`, `diff-request.test.ts`, `view-files.test.ts` and `daemon-diffs.test.ts`, passed 45 cases in the clone. With `OWLERY_BACKGROUND=1`, the built-app file `files-view.test.ts` passed 9 (executed). The fix diff removes the branch of `differsFrom` that compared a link's path with a side's link. Nothing reaches it now, since `own` is a file or null (`file-reads.ts:264`). The behaviour it held, `differs` for a link, is now null by the correction row, and finding 1 weighs it.

What matched: whether the tests protect the fix, with the seams the fix diff touches broken. The seam is the guard `drawn` at `file-reads.ts:267`, which joins `fileOf`'s answer to the comparison. Each of its three conditions was removed alone in the clone. Each break failed a case, at `file-reads.test.ts:258`, `:259`, and `:207` with `:260` (rows of `## Probes`). The close of round 2 calls the guard one condition, and it is three, each shown red. The order of the guard and the comparison is no case's, which is finding 2.

The cost round 2 left in `## Not judged` is now bounded. `hash-object` runs only for a file `fileOf` read whole at no more than `DIFF_FILE_BYTES` (`file-reads.ts:223-243`, `:267`). A file that grows past the bound between that read and `hash-object` is cleaned once at its new size. That takes a write to the file in the milliseconds between, and the next read of the tab answers the file as too large and runs no comparison, so it is no finding. Round 2's row on a clean filter that stores what it cleans is answered by the correction row, which keeps *Scope* item 1 to the worktree, its index and its refs. The module comment at `file-reads.ts:5-7` still says a read writes "no file", wider than the row. It guides whoever next edits the module, and no step acts on it.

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
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`, at the repository's top | exit 0, the same four lines as rounds 1 and 2: `index.html` 1710 from 1675, `renderer.ts` 836 from 830, `shared.ts` 812 from 797, `test/screenshots-views.ts` 954 from 931 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, at the repository's top | exit 0, the same four lines as rounds 1 and 2: `gated` `files-view.test.ts:284`, `paired` `diff-view.test.ts:344` with `files-view.test.ts:310`, `paired` `daemon-diffs.test.ts:197` with `daemon-diffs.test.ts:214`, `unreached` `screenshots.ts:12` |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts test/diff-request.test.ts test/view-files.test.ts test/daemon-diffs.test.ts`, in `apps/desktop` of the clone | 4 files, 45 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, in `apps/desktop` of the clone | 9 passed |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts --testNamePattern="where no line of it is drawn"`, in `apps/desktop` of the clone, with `named === null && ` taken out of `file-reads.ts:267` by `Edit` | 1 failed, 15 skipped: "expected true to be null" at `file-reads.test.ts:258` |
| The same command, with `!body.binary && ` taken out of `file-reads.ts:267` by `Edit` | 1 failed, 15 skipped: "expected true to be null" at `file-reads.test.ts:259` |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts`, in `apps/desktop` of the clone, with ` && !body.tooLarge` taken out of `file-reads.ts:267` by `Edit` | 2 failed, 14 passed: "expected true to be null" at `file-reads.test.ts:207` and at `file-reads.test.ts:260` |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts test/daemon-diffs.test.ts`, in `apps/desktop` of the clone, with `file-reads.ts:268` replaced by `Edit` with a line that computes `differsFrom` whenever `since` is not null and returns it only where `drawn` holds; then `file-reads.ts` restored by `Edit`, and `git status --porcelain` printed no line for it | 2 files, 24 passed |
| In a new repository under the round's scratch, with `.gitattributes` holding `*.txt filter=mark`: `git -c filter.mark.clean="touch <marker>; cat" hash-object -- f.txt`, then the same with `--no-filters` and a second marker | the same hash both times; the first marker stood after the first command, and the second did not stand after the second |
| `node scripts/test-in-electron.mjs test/test_tmp_not_compared.test.ts`, in `apps/desktop` of the clone, the case of finding 2 written as a file of its own with the file's helpers copied in, run once | 1 passed |
| `git grep -n -F "reads as no ref" -- apps docs`, at `e3eccbfa` | no line, exit 1 |
