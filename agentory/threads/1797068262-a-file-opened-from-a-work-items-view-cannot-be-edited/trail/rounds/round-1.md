# Review round 1: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

```iadd
target: 6685c41f1 against origin/release/v0.7.0
```

This is the first round, so it carries no fact from an earlier one: each verdict below was reached at the target. Stage 1 read issue #1083 with its two comments, `routing.md`, the diff against `origin/release/v0.7.0` at `5b07cff9` and the code the diff calls, before any other record of the work item. The round ran in a clone of the branch at the target, with the worktree's dependency folders copied in.

## Findings

### 1. A save whose turn falls inside a chain's start runs beside the chain's first stage

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:207-216`, `apps/desktop/src/daemon/daemon-hand-git.ts:140-152`, `apps/desktop/src/daemon/hand-git-act.ts:137-148`
evidence: read `apps/desktop/src/daemon/daemon-chain-start.ts:207-216`, `apps/desktop/src/daemon/daemon-chain-start.ts:453-478`, `apps/desktop/src/daemon/daemon-hand-git.ts:161-179`, `apps/desktop/src/daemon/hand-git-act.ts:137-148`, `apps/desktop/src/daemon/stages-before-build.ts:132-145`, `apps/desktop/src/daemon/daemon-chain-run.ts:412-419`
```

Why it matters: `frame/plan.md` *Alternatives considered* rejects a narrower hold because "a save lands while a round or the broad gate reads the worktree". The build leaves a window where exactly that happens. `beginChain` (`daemon-chain-start.ts:207-216`) waits for the worktree's turn once, at line 209. It then awaits `whyNoChain` at line 210, which runs git several times (`uncommittedPaths`, `standsAt`, `baseReads` and others, lines 453-478). Only after that does line 215 put the work item into `this.chains`. A save that reaches `inTurn` while `whyNoChain` runs finds the turn free (`daemon-hand-git.ts:178`). Its `saveTurn` then reads `chains.has` as false (`hand-git-act.ts:144`, through `whatRuns`), so it writes and commits while the chain starts. When the work item's directory already stands, as at a press of "New inspection", the chain's first step takes no turn of its own (`stages-before-build.ts:136` returns before `commitRecords`). So the first stage reads a worktree that the save writes and commits under it. A save of a file that held uncommitted work also leaves an uncommitted change after `whyNoChain` has passed its check for one. That breaks the sentence of E20 that "until then the chain and the broad gate refuse the worktree". The flow is plausible: E4 puts "New inspection" in the file's head beside "Save", so a person can press it and then save a second edit within the time those git runs take. The same window holds for the Changes tab's stage, unstage and commit, which read through `actTurn` in the same turn (`hand-git-act.ts:121`). So the fix belongs at the chain's start, where it covers all four acts. The round confirmed this by reading. No probe opened the window, because a case would have to time a save against the git runs of `whyNoChain`.

```ts
// apps/desktop/src/daemon/daemon-chain-start.ts, in place of beginChain's body.
// Precondition: whyNoChain waits for no turn of `wordCommits` itself, or this deadlocks; at the target it waits for none.
private async beginChain(workItemId: number, worktree: string, byPerson: boolean, routeOnly = false): Promise<void> {
  await this.words.get(worktree);
  // The start reads and marks the chain inside the worktree's turn, so no hand act, a save among them, takes the turn between the read that finds nothing running and the mark that the chain runs.
  const started = (this.wordCommits.get(worktree) ?? Promise.resolve()).then(async () => {
    const why = await this.whyNoChain(workItemId);
    if (why !== null) throw new Error(why);
    const held = this.store.workItem(workItemId);
    if (!held) throw new Error(`no work item ${String(workItemId)}`);
    this.store.setWorkItem(workItemId, { chain: { state: "running", says: READING_SAYS, stages: held.item.chain?.stages ?? [], since: (this.options.now ?? Date.now)() } });
    this.chains.set(workItemId, Promise.resolve().then(() => this.runChain(workItemId, byPerson, routeOnly)));
  });
  // A refused start holds back nothing queued after it in the worktree.
  this.wordCommits.set(worktree, started.catch(() => undefined));
  await started;
}
```

The case that opens the window belongs in `apps/desktop/test/daemon-hand-save.test.ts`. It holds the start inside `whyNoChain`, for example with a `pre-commit`-style stand-in that a git read of the start waits on, or with a stand-in of the daemon's reads where the harness takes one. It sends a save while the start is held, and it reads the save refused with the chain's reason.

```iadd
verdict: fixed 5bd4cba94
answer: Fixed at the chain's start, as the row of 2026-12-13 of `frame/plan.md` *Judgments of the run* gives it, and this is the change that row has the fix pass name: `daemon-chain-start.ts#ChainStartSubject.beginChain` now queues its checks (`whyNoChain`) and the chain's entry into `chains` on the worktree's turn (`wordCommits`, which `daemon-hand-git.ts#HandGitSubject` holds as `turns`), and a start refused lets the turn go; the paste-ready body was taken with the release of a refused start written as the map's other writers write it. The class is every act that takes that turn and reads what runs in it, read from `HandGitSubject.inTurn` and the map's other writers at HEAD: the save, the stage and unstage (`changeIndex`) and the commit (`commitStaged`) go through `inTurn`, and the push reads nothing of what runs; the commits of a person's words (`daemon-word.ts#WordSubject.inWorktree` and `tryWord`), the routing's commit (`daemon-work-items.ts#WorkItemsSubject.commitWord`) and the send of line comments (`daemon-line-comments.ts`, through `inWorktree`) are now ordered after a start too. The precondition of the paste-ready fix holds at HEAD: none of the reads `whyNoChain` hands `chain-start-refusal.ts#whyNoStart` waits for the turn, and no caller of `beginChain` runs inside a turn of the map (each comes through `queueChange`, and the send of line comments starts the chain after its `inWorktree` resolved). The race's case is `daemon-hand-save.test.ts` "refuses a save that arrives while a chain's start reads whether the chain can start, since the start holds the worktree's turn from before those reads until the chain runs (E11, E20)": a `core.fsmonitor` stand-in holds the `git status` whose words are `commit-reads.ts#uncommittedPaths`'s, which the start runs among its checks, the case sends a save and reads the lists' answer while the start is held there, then releases it and reads the save refused with the chain's reason and the file as it stood. Seen red against the code before the fix: `agentic red --from 7cec3aa11 --tests "node scripts/test-in-electron.mjs test/daemon-hand-save.test.ts --testNamePattern=refuses.a.save.that.arrives.while.a.chain" src/daemon/daemon-chain-start.ts` printed `agentic red: red (exit 1 with the paths as 7cec3aa11 holds them, exit 0 at HEAD c3b9a7c44; 0 of 1 paths did not stand at 7cec3aa11, and 0 files of HEAD's were taken out; 6.0s)`, failing on `expected { type: 'worktreeFileSaved', …(5) } to be 'Nothing was saved: a stage of the wor…'`, the race's line. One case holds the turn for the three acts of `inTurn`, whose refusal while the chain runs `daemon-hand-git.test.ts` "refuses staging while the work item's chain runs" holds. Executed in `apps/desktop`: `node scripts/test-in-electron.mjs test/chain-start.test.ts test/chain-start-stopped.test.ts test/daemon-resume.test.ts test/daemon-new-inspection.test.ts test/daemon-hand-git.test.ts`, 5 files and 68 cases passed. The docstrings of the turn in `daemon.ts`, `daemon-hand-git.ts`, `daemon-word.ts` and `daemon-work-items.ts` now name the start among the turn's holders (`9d6881277` for the last two), and the changelog's first bullet says a start refuses those acts as a running chain does.
location: `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/test/daemon-hand-save.test.ts`, `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/changelog.md`
```

### 2. The check that the disk still holds the edit's start comes three git runs before the write

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/hand-save.ts:267-282`, `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/changelog.md:8`
evidence: read `apps/desktop/src/daemon/hand-save.ts:258-285`, `apps/desktop/src/daemon/hand-save.ts:98-104`, `apps/desktop/src/daemon/worktree-stands.ts:125-136`
```

Why it matters: E8 and the `chosen` row of `frame/plan.md` on what the edit started from have the daemon refuse a save, with nothing written, where the disk holds other bytes. The row that overwrites "whatever the disk holds" is rejected because "an agent's write to the file is lost with no sentence". `saveFile` compares the bytes at line 268. It then runs `whyReadOnly` (a walk of the folders and a read of `routing.md`), `whyNoSaveCommit` (two git processes, lines 98-104) and, for a save that commits, `whyNoCommit` (more git reads), and writes only at line 280. E12 lets a session start after the save's turn read the work item free, so an agent may write the file in that span, as may the person's own editor that "Open in editor" opened. Such a write is replaced with no sentence. A rename cannot compare and swap, so no fix closes the window whole. Reading the bytes again just before the write cuts it from several process starts to the length of one read. The changelog sentence "A save never overwrites a change it did not see" states the stronger claim, and the release notes and the pull request body copy it.

```ts
// apps/desktop/src/daemon/hand-save.ts, saveFile, right before `await writeWhole(...)` (and after finding 4's environment read).
// The bytes are read again after git's reads, so a write that landed while git read is refused and not replaced.
if (readOf(await bytesOf(full)) !== read) throw refusal(`\`${path}\` changed on disk since the edit began`);
```

```markdown
- **A save does not overwrite a change it saw.** The save carries what the edit started from, and the daemon reads the file again just before it writes and refuses the save, writing nothing, where the disk holds other bytes. ...
```

The second block replaces the opening of `changelog.md:8`. The rest of that bullet stands.

```iadd
verdict: fixed 02b1d4607
answer: `hand-save.ts#saveFile` reads the file's bytes again after git's reads and after the environment's read, just before `writeWhole`, and refuses with nothing written where they differ from `read` ("changed on disk since the edit began") or the file is gone ("is no file now, so the file the edit started from is gone"); the paste-ready line was taken with the gone file's arm added, since `bytesOf` of a removed file rejects with Node's words, which would reach the window as a refusal that names no file. The span of that read and the rename stays open, and the comment and the changelog say so. The race's case is `hand-save.test.ts` "refuses, with nothing written, a save whose file another writes or removes while the save's git reads run, so that write or removal stands (E8, E13)": a `core.fsmonitor` stand-in that `git status` of `whyNoSaveCommit` starts writes the file once, then removes it once, inside the window between the first comparison and the write. Seen red: `agentic red --from 0b5fdcedb --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --testNamePattern=another.writes.or.removes" src/daemon/hand-save.ts` printed `agentic red: red (exit 1 with the paths as 0b5fdcedb holds them, exit 0 at HEAD 02b1d4607; 0 of 1 paths did not stand at 0b5fdcedb, and 0 files of HEAD's were taken out; 2.6s)`, failing on `promise resolved "{ commit: null, …(1) }" instead of rejecting`, the save that replaced the other write. `agentic mutate src/daemon/hand-save.ts` over the two guards, each taken out, with `--tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --bail=1"`, printed `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.2s)`. The changelog's bullet "A save never overwrites a change it did not see" is rewritten in place as "A save refuses a file that changed on disk since the edit began", with the two reads and the span left open; the round's paste-ready wording "does not overwrite a change it saw" was not taken, since it reads as a claim about what the daemon saw and does not name the span. `git grep -n "never overwrites\|did not see"` over the tree, the round records aside, prints `agentory/README.md:49`, `daemon-word.ts:455`, `daemon-archive-panes.test.ts:49` and `daemon-client.test.ts:81`, each a sentence of another fact. No phase record and no frame line states the stronger claim; `frame/design.md` E8 and E13 and the `chosen` row of `frame/plan.md` on what the edit started from hold at HEAD.
location: `apps/desktop/test/hand-save.test.ts`
```

### 3. A path that names a closing record or a `.git` folder in other letters reads as editable, and its save writes the record

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/hand-save.ts:79-88`, `apps/desktop/src/daemon/chain/step.ts:282-285`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_save_probe.test.ts` in `apps/desktop` of the clone, case 3; read `apps/desktop/src/daemon/hand-save.ts:79-88`, `apps/desktop/src/daemon/chain/step.ts:282-285`
```

Why it matters: E20 rests on "an edit of a closing record is never saved" (E3, *Scope* item 1), because a commit that changes a closing record alone lapses nothing (G4). `whyReadOnly` compares the path with the closing records' names and with `.git` exactly, letter for letter (`hand-save.ts:81-82`, `step.ts:284`). The file system of a default macOS volume ignores case. The probe made a work item whose `inspection.md` reads "Verdict: withheld" and read `agentory/threads/1-item/INSPECTION.md` with `editOf`. The answer was `readOnly: null, commits: true`. `saveFile` then wrote "Verdict: cleared" to the file. Git refused only the commit, with `pathspec ':(literal)agentory/threads/1-item/INSPECTION.md' did not match any file(s) known to git`. The record stands rewritten on disk, and, by G4, a later commit of it alone, from the Changes tab or a shell, lapses nothing. The window's tree never lists such a path. A path from a record that #180's openers pass to the tab, or a client's request, does reach it. The class is every name `whyReadOnly` matches exactly: the closing records and a `.git` part. A `.GIT` part names no file in a linked worktree, whose `.git` is a file, and does name one where the worktree's `.git` is a folder.

```ts
// apps/desktop/src/daemon/hand-save.ts; add `readdir` to the import from "node:fs/promises".
// Precondition: names are compared in Unicode's composed form (NFC), since git on macOS prints paths composed while a folder may hold a name decomposed; without it a Korean name a listing gave would be refused.
/** The first part of a path, joined from the worktree's top, that names an entry of its folder in letters other than the folder's own, as a file system that ignores case finds it; or null where every part names its entry as the folder holds it, or a folder cannot be read. */
async function namedOtherwise(worktree: string, parts: readonly string[]): Promise<string | null> {
  for (let at = 0; at < parts.length; at++) {
    const names = await readdir(join(worktree, ...parts.slice(0, at))).catch(() => null);
    if (names === null) return null;
    const part = parts[at]!.normalize("NFC");
    if (!names.some((name) => name.normalize("NFC") === part)) return names.some((name) => name.normalize("NFC").toLowerCase() === part.toLowerCase()) ? parts.slice(0, at + 1).join("/") : null;
  }
  return null;
}

// whyReadOnly, as its first check:
const otherwise = await namedOtherwise(worktree, parts);
if (otherwise !== null) return `\`${path}\` names \`${otherwise}\` in letters other than its folder's, so Owlery saves no file by it`;
```

The case belongs in `apps/desktop/test/hand-save.test.ts`, beside the case of E3 at its line 131. It reads `${DIRECTORY}/INSPECTION.md` and `.GIT/` as read-only, and a save of the first as refused with nothing written. The fix pass also adds the new reason to the list in the docstring of `whyReadOnly` and to `readOnly` in `apps/desktop/src/shared/protocol-files.ts`.

```iadd
verdict: fixed 23e2301da
answer: The comparison is one rule: `chain/step.ts#closingRecord` and the pull request check (`pr-check/skills/code-review/scripts/chain_check.py#closing_records`, a set of `<item>/<name>` the paths `git diff-tree` and `git diff --name-only` print are looked up in) both compare git's paths letter for letter, and git prints the names the folders hold. So `closingRecord` and the `.git` check stay as they are, and `hand-save.ts#whyReadOnly` first holds the client's path to the names its folders hold: a part that names an entry of its folder in other letters than the folder holds it by, compared with its case aside and both in Unicode's composed form, makes the file read-only with "`<path>` names `<parts up to it>` in other letters than its folder holds it by, so Owlery saves no file by that path", and `saveFile` refuses it with nothing written, since it calls `whyReadOnly` before any write. The paste-ready `namedOtherwise` is a function the frame holds nowhere, so its loop stands in `whyReadOnly`'s body, which the tree holds, and a folder that cannot be listed or a part no entry answers ends the comparison and leaves the checks after it, where the paste-ready helper returned null for the whole path. The class, from the comparisons `whyReadOnly` makes at HEAD: the closing records and a `.git` part, which the first check now precedes, and `repositoryAbove`, which asks the volume through `lstat` and so compares as the volume does. This is a reason of H2's `readOnly` beyond E3's list, a gap of the frame filled as phase 1 filled the `.git` part's, read by the proofer; `trail/phases/phase-1.md` *What H2's `readOnly` names beyond E3* stands as of its commit, and HEAD adds this reason. The case is `hand-save.test.ts` "reads a path that names a file or a folder in other letters than its folder holds it by as read-only, a closing record and a `.git` folder among them, refuses its save with nothing written, and reads a name its folder holds in another Unicode form as editable (E3, E8)", written for a Mac's volume, which ignores case. Seen red: `agentic red --from 02b1d4607 --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --testNamePattern=in.other.letters.than.its.folder" src/daemon/hand-save.ts` printed `agentic red: red (exit 1 with the paths as 02b1d4607 holds them, exit 0 at HEAD 23e2301da; 0 of 1 paths did not stand at 02b1d4607, and 0 files of HEAD's were taken out; 2.1s)`, failing on the read of `INSPECTION.md`. A first `agentic mutate` over the new lines left three mutants green (the part's composed form, and each `break` made a `return null`); `97f1d422c` adds a part in the decomposed form before a part in other letters, a part no entry answers, and a folder that cannot be listed, and `agentic mutate src/daemon/hand-save.ts` over those three and the comparison with case aside, with `--tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --bail=1"`, then printed `agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.6s)`. The round's question under *Not judged*, whether the Changes tab stages or commits a closing record alone, no longer decides how far such a record travels: the save writes none. The docstrings of `whyReadOnly` and of `protocol-files.ts#FileEdit` name the reason, and the latter also names the file whose save git cannot say commits or not, which its list lacked.
location: `apps/desktop/src/shared/protocol-files.ts`, `apps/desktop/test/hand-save.test.ts`, `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/changelog.md`
```

### 4. A commit that cannot start, after the write, is answered as a refusal of a file it wrote

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/hand-save.ts:280-284`, `apps/desktop/src/daemon/hand-save.ts:144-155`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_save_probe.test.ts` in `apps/desktop` of the clone, case 1; read `apps/desktop/src/daemon/worktree-stands.ts:125-136`, `apps/desktop/src/renderer/file-edit.ts:347-356`
```

Why it matters: H3 makes a refusal the protocol's `error`, and E8 says a refusal writes no byte. `saveFile` writes at line 280, and only then reads the login shell's environment and starts `git commit` (line 284). `commitRunner` calls `spawn` inside its promise (`worktree-stands.ts:136`), so a start that throws rejects the save. The probe saved `notes.txt` with the message `a\u0000b`. `saveFile` threw "The argument 'args[2]' must be a string without null bytes", and the disk held the new text, `M notes.txt`. The window takes that `error` as a refusal (`file-edit.ts:348-356`). It keeps the text unsaved and shows Node's sentence, which does not say that the file was written. The read that follows finds the disk changed from the edit's start, so the head then says the file "changed on disk since the edit began", a change the person's own save made. An environment read that rejects falls in the same place. The class is every step of `saveFile` that can throw after `writeWhole`: the environment read and the start of the commit.

```ts
// apps/desktop/src/daemon/hand-save.ts, saveTaken, after the message's type check:
if (message.includes("\u0000")) return refused("the message holds a NUL character, which git takes in no commit message");

// saveFile: read the environment before the write, so its failure writes nothing, and answer a commit that cannot start as a save that committed nothing.
const env = uncommitted === null ? await place.environment() : null;
// (finding 2's read of the bytes again stands here)
await writeWhole(full, Buffer.from(text, "utf8"), stat.mode & 0o7777).catch((error: unknown) => {
  throw refusal(`\`${path}\` could not be written: ${error instanceof Error ? error.message : String(error)}`);
});
if (uncommitted !== null || env === null) return { commit: null, uncommitted: sentenceOf(uncommitted ?? "nothing was committed") };
return commitOne(worktree, path, message, { ...bounds, env }).catch((error: unknown) => ({ commit: null, uncommitted: `git commit did not start: ${error instanceof Error ? error.message : String(error)}` }));
```

The window then reads such an answer as E7's: "Saved, and the commit was refused", with the sentence as git's output. The case belongs in `apps/desktop/test/hand-save.test.ts`, beside E7's at its line 236. The fix pass also updates the docstring of `saveFile` at lines 241-257, which lists what it throws.

```iadd
verdict: fixed 0b5fdcedb
answer: The class, read from `saveFile`'s lines after `writeWhole` at the round's target: the environment's read, which now runs before the write and refuses with "the environment the commit runs with could not be read: <its words>"; and `commitOne`, whose `headOf` cannot reject (`gitIn` gives `execFile`'s failure to its callback) and whose `commitRunner` rejects only where `spawn` throws, which `commitOne` now answers as a save that committed nothing, "git commit did not start: <Node's words>", so the window reads it as E7's refused commit with the file written. A message holding a NUL character, the throw the round's probe met, is refused in `saveFile` beside the empty message, where the save would commit, and not in `saveTaken` as the paste-ready fix had it, since `saveTaken` cannot tell whether the save commits and a save that commits nothing reads no message. The paste-ready fix's `uncommitted ?? "nothing was committed"` arm, which no input reaches, is not taken: `saveFile` carries the commit's environment or the sentence of why nothing commits in one value. These are refusals beyond E8's list, a choice of the `left to the build` row of `frame/plan.md` on each input a save refuses that E8 does not name, read by the proofer; `trail/phases/phase-1.md` lists those of its commit, and HEAD adds these two. The case is `hand-save.test.ts` "refuses a save that would commit, with no byte written, where its message holds a NUL character or the commit's environment cannot be read, and answers a commit git cannot start as one that committed nothing, with the file written (E7, E8)". Seen red: `agentic red --from c3b9a7c44 --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --testNamePattern=NUL.character.or.the.commit" src/daemon/hand-save.ts` printed `agentic red: red (exit 1 with the paths as c3b9a7c44 holds them, exit 0 at HEAD 0b5fdcedb; 0 of 1 paths did not stand at c3b9a7c44, and 0 files of HEAD's were taken out; 2.3s)`, failing on `expected [Function] to throw error including 'Nothing was saved: the message holds …' but got 'The argument \'args[2]\' must be a st…'`. `agentic mutate src/daemon/hand-save.ts` taking out the NUL refusal, the catch of a git that cannot start and the environment's refusal, with `--tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --bail=1"`, printed `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.6s)`, and the mutant that reads the environment after the write printed `red: the cases failed against the mutation (exit 1) (3.5s)`, failing on `expected 'never\n' to be 'one\ntwo\n'`, the file as it stood. The docstrings of `saveFile` and `commitOne` say what each throws and answers, and the changelog's bullet on the hand commit names the commit git cannot start and the two refusals.
location: `apps/desktop/test/hand-save.test.ts`, `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/changelog.md`
```

### 5. The helper of the Korean editor case exports a selector nothing reads

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/korean-file-edit.ts:23-26`
evidence: executed `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` (line `unreached export apps/desktop/test/korean-file-edit.ts:26 SAID`) and `grep -rnw SAID apps/desktop/test apps/desktop/src`, which names line 26 alone among the uses of this constant
```

Why it matters: `SAID` is defined at line 26 and read by no line of the repository, including its own module. Its comment at line 23 names "the file's head sentence of the last save" as one of the three selectors. A reader of the helper takes it for a part the case reads. `docs/testing.md` *The layers* counts code no run reaches as dead.

```ts
/** The drawing's text and "Save", in the Files tab. */
export const CONTENT = "#files .file-text .cm-content";
export const SAVE = "#files .file-head button.save";
```

```iadd
verdict: fixed c3b9a7c44
answer: `SAID` and its words in the comment are taken out of `korean-file-edit.ts`; `grep -rn "\bSAID\b" apps/desktop/test apps/desktop/src` then printed `route-change.test.ts` and `merge-pull-request.test.ts` alone, each a constant of its own file, and `pnpm run typecheck` in `apps/desktop` exited 0. The removal adds no behaviour and takes no case.
```

### 6. E15's kept text going at an archive or a deletion, and kept across a close of the window, is held by no case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/file-edit.test.ts:478`, `apps/desktop/src/renderer/renderer.ts:372`, `apps/desktop/src/renderer/file-edit.ts:388-390`, `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/gaps.md:8-9`
evidence: read `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/trail/phases/phase-3.md` (the call of `forgetEdits` in `takeLists` and its loop survived their mutants), `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/frame/plan.md:78`, `apps/desktop/test/file-edit.test.ts:478`
```

Why it matters: E15 is an acceptance row. It promises that the unsaved text is kept when "the window is closed and shown again", and that "a work item's kept text goes when the work item is archived or deleted". Phase 3's record shows that removing `forgetEdits(held.workItems)` from `renderer.ts:372` survived `file-edit.test.ts`, and so did its loop, and that no case closes the window and shows it again. Phase 3's *Verified by* cell in `frame/plan.md:78` gives the build these runs and names no run of these two clauses for the orchestrator or a person. So the two rows of `gaps.md` that hand them to the orchestrator do not make them a run after the rounds. A break of the archive's release would keep a deleted work item's text in the page for as long as the window lives, which *Memory design* forbids, and nothing would fail.

The fix adds cases to `apps/desktop/test/file-edit.test.ts`, after E15's case at line 478. One archives the work item while an edit of it is kept, with the Changes tab in front, and reads that the tab "Files" of the restored work item carries no mark and opens no file. One deletes a second work item with an edit kept and reads, through the page, that `unsavedIn` of its id is false. One closes the window by the menu's "Close Window", or through the main process where the harness reaches it, shows it again, and reads the text and the mark. Where the harness cannot close and show the window, the orchestrator's correction row gives that clause's run to the orchestrator in phase 3's *Verified by* cell, and the row of `gaps.md:8` then stands as it is written.

```iadd
verdict: fixed 7937fa2b3
answer: Two cases join `file-edit.test.ts` after the E15 cases, and its app now starts with the main process's inspector open. "keeps an unsaved text, with its mark on the tab "Files", across a close of the window and a show of it again (E15)" keeps an edit while the Changes tab is in front, hides the window through the main process with the page's throttling on, reads the page hidden, shows it, and reads the mark and the text drawn again unsaved: an app a case starts runs in the background, where a close closes the window and quits (`background.ts#closeHides`), so the case hides the window as `main.ts`'s `close` handler does on macOS, and the press of "Close Window" itself goes to a row of `gaps.md` *Not verified*. A second hide in the same case never showed the page hidden in one run, so the case hides once. "lets go the unsaved text kept for a work item once it is archived, so its view, restored, shows no mark on the tab "Files" and no file open (E15)" archives the work item with its folder kept through the case's client while its edit is kept, restores it, and reads the view of the same id. No case deletes a work item with an edit kept, since the page draws nothing of a deleted work item through which a case could read its kept text; the release reads the lists alone, an archive and a deletion alike, and a row of `gaps.md` *Not verified* names it. Shown red with `agentic mutate` in `apps/desktop`: `--replace '  forgetEdits(held.workItems);' ''` on `src/renderer/renderer.ts` and `--replace '  for (const id of keptGo(kept.keys(), listed)) kept.delete(id);' ''` on `src/renderer/file-edit.ts`, each with `--tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --bail=1 --testNamePattern=lets.go.the.unsaved.text.kept"`, each printed `red: the cases failed against the mutation (exit 1) (11.7s)`, failing at `file-edit.test.ts:624`, the mark read after the restore; the hidden `visibilitychange` handler of `renderer.ts` given `forgetEdits([])`, with `--testNamePattern=across.a.close.of.the.window`, printed `red: the cases failed against the mutation (exit 1) (11.4s)`, failing at `file-edit.test.ts:587`, the mark read after the show. Executed in `apps/desktop` at `7937fa2b3`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts test/korean-file-edit.test.ts test/korean-file-edit-run.test.ts`, 3 files passed, 47 cases and 1 skipped, and `OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/file-edit.test.ts`, 17 cases passed. `gaps.md` closes its two rows by that run and opens one for the press of "Close Window" and one for the deletion. `trail/phases/phase-3.md` stands as of its commits where it says no case runs a window closed and shown again, that the loop of `forgetEdits` is reached by no case of the app, and that the call in `takeLists` survived; at HEAD the two cases above hold them. The changelog's bullet on the kept edit names the close and the archive or deletion.
location: `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/changelog.md`
```

## Confirmations

What matched: whether the change does what the issue asks. *Done when* 1: a file of a free work item takes typing and saves, and a file of a held one opens read-only and says why. *Done when* 2: a saved edit of a clean tracked file is a hand commit that lapses the inspection and offers "New inspection", and a save of an ignored `.env` commits nothing and lapses nothing. Executed: the eight files of the change's own run passed, 96 cases, the cases of `apps/desktop/test/file-edit.test.ts:190`, `:231`, `:288` and `:392` and of `apps/desktop/test/daemon-hand-save.test.ts:202` among them. Read: the issue's "a saved edit of a tracked file becomes a hand commit" leaves open what a save does to a tracked file that held other uncommitted work. The frame's `chosen` row has such a save write and not commit (`frame/plan.md:32`), and the round reads that as within the issue's ask.

What matched: whether what worked before still works. The round broke each seam the diff touches, one at a time in the clone, and a case failed at each: the wiring of `whatRuns` into the hand acts moved to `WorkItemsSubject.whatRuns` (`apps/desktop/src/daemon/daemon.ts:606`); the Files tab's leaving moved before the place is hidden (`apps/desktop/src/renderer/work-item-view.ts:214`); and the marked lines of the read-only drawing after `linesMarked` was split out of `drawText` (`apps/desktop/src/renderer/diff-editor.ts:320-324`). Executed, as `## Probes` names.

What matched: whether the tests protect the change, apart from the cases findings 1 to 4 and 6 owe. Read: E14's case at `apps/desktop/test/file-edit.test.ts:572` asserts the order `compositionstart`, `compositionend`, `save`, so it holds the wait for the composition that phase 4's replayed case did not hold. E20's case reads the inspection after each of a refused save of a closing record, a save of an ignored file, a save of a file with uncommitted work and a save that commits.

The case at `apps/desktop/test/file-edit.test.ts:343` claims in its title that "Save" waits "until the file is read after it". Phase 2's record shows that the mutant taking `!current.readAfterSave` out of `canSave` survived that case, so the title claims more than the case pins. No frame fact states that wait, so the gap takes no finding.

One subject: `apps/desktop/src/renderer/index.html` stays the window's page, its markup and its style, with no logic: the change adds the dialog that asks before another file opens over an edit and the style of the file's head, and `scripts/file-sizes.mjs` lists the file as an exception for that reason.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's connection, its table of the daemon's messages and the wiring of its parts: the change adds one import, the save's two handlers and the call that lets go of kept edits where the lists arrive, each a line of that wiring, and the edit's own logic stands in `apps/desktop/src/renderer/file-edit.ts`.

One subject: `apps/desktop/test/screenshots-views.ts` still holds how the screenshot run brings each view to the front: the change adds the two views of the edit through `editViews`, whose own steps stand in `apps/desktop/test/screenshots-edit.ts`.

Case candidate: `gated apps/desktop/test/korean-file-edit.test.ts:38` stands, since the replayed group runs in every run of the suite, where `OWLERY_KOREAN_TYPED` is unset.

Case candidate: `gated apps/desktop/test/korean-file-edit.test.ts:84` stands, since `korean:typed` in `apps/desktop/package.json` runs the file under `OWLERY_KOREAN_TYPED=1`, the run a person takes at each release.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:109 pressSave` stands: the module's own `replayedItem` and `typedItem` call it, and only the keyword `export` is unused.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:115 untilSaved` stands, for the same reason: the module's own steps call it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:120 bytesOf` stands: the module reads the file's bytes through it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:123 worktreeOf` stands: `startEditor` in the module calls it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:18 WINDOW_EDITOR` stands: the module's `NOTE` at line 131 reads it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:195 freshFile` stands: the module's item steps call it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:203 FileRead` stands: it types the answer of `replayedItem` in the module.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:21 FILE` stands: the module names the file it writes and saves through it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:231 PERSON_MS` stands: `typedItem` waits for the person by it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:24 CONTENT` stands: the module's steps and `TEXT` read it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:25 SAVE` stands: `pressSave` presses it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:26 SAID` is finding 5: nothing reads it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:28 REFRESH` stands: `freshFile` presses it.

Case candidate: `unreached export apps/desktop/test/korean-file-edit.ts:68 TEXT` stands: the module reads the drawing's text by it.

Case candidate: `unreached export apps/desktop/test/screenshots-edit.ts:10 EditView` stands: it types the two views that `editViews` gives in its own module.

Case candidate: `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` stands: an export from before the change, which `shots` in its own module reads, and to which the change adds `file-edit` and `file-held`.

The suite's label is honest. `gaps.md` *Not verified* gives the whole suite, which `apps/desktop/package.json` and `pnpm-lock.yaml` make every test file's, to the orchestrator's first broad gate, and no phase record calls it passed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a macOS Korean input source ends a composition when the keyboard leaves the drawing, so that a save asked mid-syllable writes it once (E14 at a real input source) | `apps/desktop/src/renderer/diff-editor.ts:432-451`, `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/frame/questions.md` Q3 | the person who takes `korean:typed` at the release |
| The whole suite and the typecheck at the target | `agentory/config.json` *Broad gate* | the orchestrator, at the first broad gate |
| Whether the Changes tab refuses to stage or commit a closing record alone, which decides how far finding 3's written record can travel | `apps/desktop/src/daemon/index-acts.ts`, `apps/desktop/src/daemon/hand-commit.ts` | the fix pass of finding 3, or a later round |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/hand-save.test.ts test/daemon-hand-save.test.ts test/file-edit.test.ts test/view-file-edit.test.ts test/hand-git-act.test.ts test/file-reads.test.ts test/korean-file-edit-run.test.ts test/files-view.test.ts`, in `apps/desktop` of the clone at the target | 8 files passed, 96 cases, exit 0 |
| The same launcher over `test/daemon-hand-save.test.ts test/daemon-hand-git.test.ts`, with `daemon.ts:606` broken to `whatRuns: () => ({ chain: false, works: false, paneStage: null })` through the `Edit` tool, then restored | 3 cases failed: "refuses a save while the work item's chain runs and once it is archived", "keeps a save whose turn read the work item free when a session of it starts during the save's commit" and "refuses staging while the work item's chain runs"; exit 1 |
| The same launcher over `test/files-view.test.ts test/file-edit.test.ts`, with the line `if (placeInFront !== "files") dropFiles();` taken out of `work-item-view.ts#showView`, then restored | 3 cases failed: #180's S8 case of `files-view.test.ts` and both E15 cases of `file-edit.test.ts`; exit 1 |
| The same launcher over `test/diff-view.test.ts test/files-view.test.ts`, with `drawText` given `linesMarked(state, null)`, then restored | 2 cases failed: the finding's file opened at its marked line in `files-view.test.ts`, and a finding's place in `diff-view.test.ts`; exit 1 |
| `node scripts/test-in-electron.mjs test/test_tmp_save_probe.test.ts`, run once in `apps/desktop` of the clone, three cases on a work item made by `branchedWorktree` | Case 1: a save of `notes.txt` with the message `a\u0000b` threw "The argument 'args[2]' must be a string without null bytes", and the disk held the new text, ` M notes.txt`. Case 2: a save of `local.json`, tracked and named by `.gitignore`, answered "Git ignores `local.json`, so nothing was committed.", and `git status` printed ` M local.json`. Case 3: `editOf` of `agentory/threads/1-item/INSPECTION.md` gave `readOnly: null, commits: true`, the save wrote "Verdict: cleared" and git refused the commit's pathspec, so the head did not move |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`, at the worktree's top | `index.html` 1740 from 1710, `renderer.ts` 840 from 836, `screenshots-views.ts` 959 from 954, each past the guide of 800 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, at the worktree's top | 2 `gated` lines and 16 `unreached` lines, each answered under `## Confirmations` |
