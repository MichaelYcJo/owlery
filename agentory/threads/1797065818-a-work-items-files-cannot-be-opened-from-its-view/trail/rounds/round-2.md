# Review round 2: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

```iadd
target: 50fb1ef6, fixes 031123fb..50fb1ef6
```

This is the verifying round after round 1's fix pass. It reviews the fix diff `031123fb..50fb1ef6`: the fix `a4d603d0`, the orchestrator's correction row `d9b0ec78`, the closes `4f994d98` and the orchestrator's repair of round 1's nit `50fb1ef6`. The range holds no merge of the base. The issue was read with `gh issue view 180`. The runs took place in a clone of the branch made with `git clone --no-local` at `<round scratch>/clone`, at `50fb1ef6`, with the worktree's two `node_modules` folders copied in. The manifests are the same at the base and at HEAD.

Facts carried from round 1 and not re-established: where each subject lives (`file-reads.ts`, `files-view.ts`, `file-tree.ts`, `view/files.ts`), the openers' coordinates, and round 1's judgments of the four files `scripts/file-sizes-notice.mjs` names and of the four lines `case-candidates.mjs` prints. Both commands printed the same lines at `50fb1ef6` as at round 1's target, and the fix diff changes none of the files they name, so round 1's `One subject:` lines and its judgments of the candidates carry (rows of `## Probes`). Round 1's finding 2 stands closed `deferred #1207`, and this round does not write it up again. Round 1's rows of `## Not judged` on the race of `linkAmong` and `open`, and on the gated case on GitHub's runner, stand as round 1 wrote them, since the fix diff touches neither.

## Findings

### 1. The protocol's comment says the daemon answers an error for a `since` commit that git reads as a branch's or a tag's name, and the daemon answers `differs` null

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/shared/protocol.ts:188`
evidence: executed `git grep -n -F "reads as no ref" -- apps docs`, which printed `apps/desktop/src/shared/protocol.ts:188` alone; executed `node scripts/test-in-electron.mjs test/file-reads.test.ts test/diff-request.test.ts test/view-files.test.ts test/daemon-diffs.test.ts` in `apps/desktop` of the clone, 45 passed; read `apps/desktop/src/daemon/diff-request.ts:51`, `apps/desktop/src/daemon/file-reads.ts:186-206`, `apps/desktop/src/daemon/daemon-diffs.ts:147-152`, `apps/desktop/test/file-reads.test.ts:210-214`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/plan.md:82`
regression: round-1#4
```

Why it matters: the unit is the comment on the request `readWorktreeFile` in `protocol.ts:188`, which `a4d603d0` rewrote. The comment lists what the daemon answers with an `error`. The list ends with "a `since` that is no side `protocol-diff.ts#DiffSide` names: a commit by its hash of 4 to 64 hexadecimal digits that git reads as no ref, or a tree by its whole hash". Take a `since` of `{ commit: "beef" }`, where git reads `beef` as a branch's name. That `since` is no side by the comment's own definition, so the comment says the daemon refuses it with an `error`.

The daemon does not refuse it. `diff-request.ts#sideNamed` checks the digits alone (`diff-request.ts:51`) and takes the side. `file-reads.ts#heldBy` then calls `commitOf`, catches its refusal and reads the side as gone. So the answer is a `worktreeFile` with `differs` null (`file-reads.ts:197-204`). The case at `file-reads.test.ts:213-214` pins that null, and it passed in the run above. A client written to the comment waits for an `error` that never comes. #1083's framer reads H2 through this comment, so it would build that client.

The frame states the behaviour the code has. The H2 correction row (`frame/plan.md:82`) says that a name git reads as a ref leaves the side unreadable and `differs` null. The fix wrote a clause that makes the same name a refusal. The clause came from round 1's own paste-ready snippet for finding 4, which the fix pass took into its own words.

The search on the clause's words is a sample: a statement in other words escapes it. It printed `protocol.ts:188` alone. Two other statements of the fact agree with the code and need no change. `protocol-files.ts#WorktreeFileRead` says `differs` is null where the side can no longer be read, and the comment at `file-reads.ts:197` says such a name makes the side unreadable. `protocol-diff.ts:22` calls a `DiffSide`'s commit "whole". That holds for the sides the daemon itself sends, and a client that sends a whole hash is still taken, so it needs no change either.

```ts
// apps/desktop/src/shared/protocol.ts:188
  // Asks for the file a work item's worktree holds at a path, as the disk holds it now, and whether it differs from the file `since` holds there, `since` null where the window asks for no comparison (`protocol-files.ts#WorktreeFileRead`). The daemon answers with a `worktreeFile`, and with an `error` for an id it lists no work item under, a worktree that is gone, a path refused as a `readDiffFile`'s path is or with a link among the folders above it, and a `since` that is no side `protocol-diff.ts#DiffSide` names: a commit by its hash of 4 to 64 hexadecimal digits, or a tree by its whole hash. A path that holds no file, or a folder, is answered with `text` null. A `since` whose commit or tree git cannot read, or whose name git reads as a branch's or a tag's, is answered with `differs` null. A link at the path is never followed: its answer names the path it holds. A daemon of an earlier build answers with an `error` whose `unknown` is true.
```

```iadd
verdict: fixed 835bc6ef1
answer: Held. The comment of `readWorktreeFile` in `apps/desktop/src/shared/protocol.ts` now lists only a `since` that is no side as an `error` (a commit by 4 to 64 hexadecimal digits, or a tree by its whole hash) and says a `since` whose commit or tree git cannot read, or whose name git reads as a branch's or a tag's, is answered with `differs` null, which `file-reads.test.ts` pins at its `beef` branch. The paste-ready line was written in the pass's own words, since it also states the correction row's rule: `differs` is null as well where `text` is null because the file is binary, past the bound or a link. That rule is built in `file-reads.ts#readWorktreeFile`, which runs `differsFrom` only for a file whose text is drawn, and it is stated in the comments of `file-reads.ts`, `protocol-files.ts` and `protocol.ts`. `differsFrom` lost its link branch, which nothing reaches now. Cases: the case of scenario 4 expects null for the file past the bound, and a new case holds a link, a binary file and a file past the bound at null and a regular file against a stored link at true. Shown red with only the guard `named === null && !body.binary && !body.tooLarge` replaced by `true`: both cases fail with "expected true to be null". Phase 1's record states the old rule of its own commit and stands as it reads. The evidence's command `git grep -n -F "reads as no ref" -- apps docs` prints none now. The kept paths of the replaced comparison are held by the cases that passed before: a file under no attribute, a changed CRLF file, a failed hash and the index and tree sides. The pass ran `agentic mutate` on no unit: the guard is one condition, shown red by its removal. Suites run: `test/file-reads.test.ts`, `test/diff-request.test.ts`, `test/view-files.test.ts`, `test/daemon-diffs.test.ts` 45 passed; `OWLERY_BACKGROUND=1 test/files-view.test.ts` 9 passed.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `file-reads.ts#differsFrom` hashes the file with `git hash-object -- <path>` (`file-reads.ts:217`), so the path's attributes clean it as they do for `git diff`. The commit side, the tree side and the index side all go through that one call, and the folder's marks come from `git diff`, which cleans the same way. The comments at `file-reads.ts:251` and `protocol-files.ts:35` state it. The case at `file-reads.test.ts:227` passed. With only `--no-filters` put back in the clone, it failed at `file-reads.test.ts:234` with "expected true to be false", the assertion on the unchanged file against its commit (executed, rows of `## Probes`). The answer lists what the replaced call handled: a file under no attribute, a file past the bound, a link and a failed hash. Each holds by the case it names, all among the 45 passed. What the answer says of the cost is a row of `## Not judged`.

```iadd
confirms: round-1#3
```
What holds: `view/files.ts#fileNotDrawnSays` says "The worktree holds no file at `<path>` now: the work item deleted it, or it went after the folder was read." (`view/files.ts:164`), and the comment of `opensAsFile` agrees (`view/files.ts:66`). The cases at `view-files.test.ts:105` and `files-view.test.ts:229` pin the sentence. They passed: 45 passed in the four files of the reads and the words, and 9 passed in `files-view.test.ts` in the built app (executed). `git grep -n -F "Refresh to read" -- apps agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame` prints `view/diff.ts:122` alone, the Changes tab's sentence on another subject (executed).

```iadd
confirms: round-1#4
```
What holds: the comment at `protocol.ts:188` now answers the three points of round 1's finding. A path that holds no file is answered with `text` null, a link at the path is not followed, and a commit is taken by 4 to 64 hex digits. `COMMIT_HASH` stands once, exported from `diff-reads.ts:47`. `diff-request.ts:8` imports it, and `git grep -n COMMIT_HASH -- apps` prints the definition, its use in `commitOf`, the import and its use in `sideNamed` (executed). The new clause on a name git reads as a ref is this round's finding 1.

What matched: whether the fix does what the issue asks. #180's *Done when* item 4 opens a file at its line from a finding, and the head then says whether the line may have moved. That sentence is now true where `git status` reads the file unchanged, and a deleted file's place no longer sends the person to a Refresh that answers nothing (executed, the cases named in the confirmations above).

What matched: whether what worked before still works. The four files of the reads, `file-reads.test.ts`, `diff-request.test.ts`, `view-files.test.ts` and `daemon-diffs.test.ts`, passed 45 cases in the clone. The built-app file `files-view.test.ts` passed 9 (executed).

What matched: whether the tests protect the fix, with the seams the fix diff touches broken. The fix diff moves `COMMIT_HASH` out of `diff-request.ts` into an export of `diff-reads.ts`. The two copies were the same string, so the move owes no case written new (`skills/code-review/SKILL.md` *Probes and regression tests*, the *Regression test* row). The diff removes and narrows no case: the two expectations it changes carry the new sentence. The build's `seen red` claim for the new case held when this round ran it (row of `## Probes`).

What matched: the new case at `file-reads.test.ts:227` covers what the other cases of "the file the worktree holds" do not: a path under an attribute that converts its line endings (read `file-reads.test.ts:190-240`).

## Nits

| What differs | Location |
|---|---|
| The Korean edition of the Files tab's `docs/design.ko.md` row still puts the sentence that the file differs before "Open in editor" ("그 줄을 읽은 쪽과 파일이 다르면 그렇다고 말하는 문장이 `--state-waiting`으로, 그다음 주 단추가 아닌 단추 "Open in editor"가 섭니다"). `50fb1ef6` moved that sentence under the head in the English row alone, and the page draws it on a line of its own under the path and "Open in editor". | `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:139` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The cost of hashing a file through its attributes. The close of round 1's finding 1 says that with a filter git reads the file whole, and no case measures it. A probe with git 2.50.1 hashed a file of 600 MiB under `* text=auto`. With `--no-filters` git's peak memory was 4.6 MB; without it, 633 MB. With no attribute it was 4.7 MB. So above git's `core.bigFileThreshold`, 512 MiB by default, a file under a line-ending attribute is held whole in git's process for each read of `differs`. The probe measured no file under that threshold. The round did not weigh whether a git child holding such a file for a moment is a spend `docs/architecture.md` *Memory design* bounds. `gaps.md` `## Not verified` holds no row for it. | `apps/desktop/src/daemon/file-reads.ts:217` | the orchestrator |
| Whether the module comment of `file-reads.ts`, "writing nothing: no file", and *Scope* item 1's "writes nothing to the worktree, its index or its refs" hold where a path's attribute names a filter whose clean command stores the file, as a large-file store's does in its own folder under the git directory. `readWorktreeFile` now runs that command at each read of `differs`. `readFolder`'s `git diff` could run it before this fix. The round ran no such filter. | `apps/desktop/src/daemon/file-reads.ts:6`, `apps/desktop/src/daemon/file-reads.ts:217` | the orchestrator |
| The suite, the typecheck and the broad gate stay `unverified` here. This round ran the narrow files named in `## Probes` and no other. | `apps/desktop` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`, at the repository's top | exit 0, the same four lines as round 1: `index.html` 1710 from 1675, `renderer.ts` 836 from 830, `shared.ts` 812 from 797, `test/screenshots-views.ts` 954 from 931 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, at the repository's top | exit 0, the same four lines as round 1: `gated` `files-view.test.ts:284`, `paired` `diff-view.test.ts:344` with `files-view.test.ts:310`, `paired` `daemon-diffs.test.ts:197` with `daemon-diffs.test.ts:214`, `unreached` `screenshots.ts:12` |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts test/diff-request.test.ts test/view-files.test.ts test/daemon-diffs.test.ts`, in `apps/desktop` of the clone | 4 files, 45 passed |
| `node scripts/test-in-electron.mjs test/file-reads.test.ts --testNamePattern="as git cleans it"`, in `apps/desktop` of the clone, with `"--no-filters"` put back into the call of `file-reads.ts:217` by `Edit`, then restored by `git checkout` | 1 failed, 15 skipped: the case failed at `file-reads.test.ts:234` with "expected true to be false" |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, in `apps/desktop` of the clone | 9 passed |
| In a new repository under the round's scratch, with `.gitattributes` holding `* text=auto` and a file `big.txt` of 629,145,600 bytes: `/usr/bin/time -l git hash-object --no-filters -- big.txt`, then the same without `--no-filters`, then without it under an empty `.gitattributes` | the same hash both times; peak resident memory 4,587,520 bytes with `--no-filters`, 633,372,672 without it, and 4,669,440 with no attribute |
| `git grep -n -F "reads as no ref" -- apps docs`, at `50fb1ef6` | one line, `apps/desktop/src/shared/protocol.ts:188` |
