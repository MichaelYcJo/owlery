# Review round 1: 1798182931-a-person-starts-work-that-waits

```aicd
target: 9058fef56 against origin/release/next
```

The merge base is `3b49e005b`. The round ran in a clone at the target. No earlier round stands, so no fact is carried.

## Findings

### 1. A word whose commit a hook refuses can leave its line in `routing.md`, and the answer does not say so

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-wait-word.ts:201`, `apps/desktop/src/daemon/wait-word.ts:90`, `apps/desktop/test/daemon-wait-word.test.ts:131`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_wait.test.ts` with a `pre-commit` hook that appends a line to `routing.md` and exits 1; executed `git grep -n "commitRefusedSays\|files stand as they stood\|as they stood before the word" -- apps docs`
```

Why it matters: S6 of `frame/design.md` says that both files stand as they stood before the word where git refuses the commit, and the comment of `commitRefusedSays` says the same. A hook that rewrites a committed file and then refuses, as a formatter that runs before a failing lint does, breaks both. `takenBack` finds a text the word did not write, so it leaves `routing.md` as it stands.

In the run the plan named #7, #8 and #9 again, the chain rested on, and the dialog said that the build was not started. `routing.md` held, with no commit, "the build starts without waiting for #7 and #8". The answer named no file. The next press was refused: `routing.md` "holds a change no commit holds. Commit it or take it back first." A person who takes the first of those two commits a line that is false, and the inspector reads it. Where the person does nothing, the end of the wait stops the chain on a changed record, as the probe of a kill showed.

To leave the file is right, since the change can be the person's. What is missing is that the answer names it. The search printed `wait-word.ts:90`, `daemon-wait-word.ts` at its import, its comment and its call, and the case of S6. It searches for words, so it is a sample. The fix was run in the clone with that hook, and the answer named `routing.md`. The case itself was written after that run and was not run.

```ts
// apps/desktop/src/daemon/wait-word.ts
/** The refusal of a word whose commit git refused, with git's reason, and each file that does not stand as it stood before the word (`left`), as where a hook of the repository rewrote it before it refused: Owlery leaves such a file as it stands. */
export function commitRefusedSays(why: string, left: readonly string[]): string {
  const failed = `The build was not started without that work, since the commit that records it failed: ${why.trim()}`;
  return left.length === 0 ? failed : `${failed}\n${joinedWithAnd(left)} changed while the commit ran, so Owlery left ${left.length === 1 ? "it as it stands" : "them as they stand"}. Take the change back before the next try, since it can say that the build starts without that work.`;
}

// apps/desktop/src/daemon/daemon-wait-word.ts, in the catch of `committed`, after both files were taken back
const left = (["plan", "routing"] as const).filter((each) => textOrNone(join(worktree, paths[each])) !== files[each].text).map((each) => paths[each]);
return { refused: commitRefusedSays(error instanceof Error ? error.message : String(error), left) };

// apps/desktop/test/daemon-wait-word.test.ts, beside the case of S6
it("names the file a hook rewrote before it refused the commit, and leaves it as it stands (S6)", async () => {
  const { worktree, word } = await waiting(cleanups);
  const hook = join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "pre-commit");
  writeFileSync(hook, `#!/bin/sh\nprintf 'formatted\\n' >> ${ROUTING}; echo "the lint fails" >&2; exit 1\n`);
  chmodSync(hook, 0o755);
  expect(await word([7])).toMatchObject({ type: "error", message: expect.stringContaining(`the lint fails\n${ROUTING} changed while the commit ran`) });
  expect(status(worktree)).toEqual([` M ${ROUTING}`]);
});
```

The fix also owes S6 of `frame/design.md`, which gains the same exception.

```aicd
verdict: fixed 9bf977e44
answer: written otherwise than the paste-ready fix, which leaves the false line in the file and names it. A refused word now takes its own change out of `frame/plan.md` and `routing.md`. Where the hook changed white space alone, each file is put back as it stood (`route-change.ts#takenBack`). Where the hook wrote words of its own, the word's words alone go, and the answer names the file. Where the word's words are not found once, the file stays and the answer says to read it before a commit. S6 of `frame/design.md` and `changelog.md` say so. The search of `evidence:` prints the import, the call and the comment of `commitRefusedSays`, which now holds, and this record. A change of the route goes through `takenBack` too, so white space a hook changed is put back there as well. Where the hook wrote words, the changed route stays in the file until the next try commits it, as before.
```

### 2. No case fails where a person's word no longer asks for the read of the wait

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-wait-word.ts:150`, `apps/desktop/test/daemon-wait-word.test.ts`
evidence: executed `agentic mutate src/daemon/daemon-wait-word.ts --replace '    this.uses.readAgain(asked.repository.id);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-wait-word.test.ts test/daemon-wait-stop.test.ts"`
```

Why it matters: `docs/architecture.md` *Code runs the order, the orchestrator judges* says that the daemon reads the wait again after the commit, and that this read starts the chain. With that call taken out, both files of cases pass. Phase 2 added a second way to the same read, at a new head that `ReadsSubject.readBranch` finds, and that way starts the chain in each case.

The second way does not cover the first. It asks for nothing where the daemon holds no earlier read of the branch (`held !== undefined`), as in the moment after its start, or where the read is not taken. A later edit that drops the call would leave such a word committed with the chain at rest, and no case would say so. The code at the target is right, and no person meets a fault today.

The case below was run in the clone. It passed at the target and failed with the call taken out, after 30 s of waiting for the build's session.

```ts
// apps/desktop/test/daemon-wait-word.test.ts
it("asks for the read of the wait by itself, where no read of the branch finds the commit", async () => {
  const { daemon, word, started } = await waiting(cleanups);
  // The read of a branch asks for the wait's read too, at a new head, so it finds none here.
  daemon["parts"].reads.readBranch = () => Promise.resolve(false);
  expect(await word([7, 8])).toMatchObject({ type: "done" });
  await until(() => (started.length > 0 ? true : undefined), "the build's session");
});
```

```aicd
verdict: fixed d6582d16b
answer: the case of the record was added to `apps/desktop/test/daemon-wait-word.test.ts` as it stands there. It passes, and fails with the call of `readAgain` taken out.
```

## Confirmations

What matched: the change does what the issue and its comment ask. The view lists each issue, the word and the stop are taken from it, the commit's line in `routing.md` names the day and the grounds, and the view stands in the screenshot run. Run in the built app and in a daemon, with the shots opened.

What matched: what worked before still works. A work item that rests on no such wait costs one test of its stored chain at a new head and no read of git or GitHub (`apps/desktop/src/daemon/daemon-reads.ts:382`). A chain that waits asks for one turn of its repository, which holds the queue only for the step that writes or starts.

What matched: the tests protect the change, but for findings 1 and 2. The other seams are held by the build's claims of phases 1 to 4.

A word and a stop together: with a commit hook of 2 s, two words and two stops sent at once gave one commit, one stop, two refusals and no start, and a restart of the daemon started nothing. No caller of `beginChain` starts a chain a person stopped without a press of theirs: the request's turn, the hold's turn and the restarts each ask for another state, and the bring-up frees a stopped holder.

What is written: grounds with line breaks, headings, pipes, a comment opener, fences, backticks and 5,000 characters, cut at 2,000, each gave one line that reads as text, and no line of the person's was lost from either file. A block in a form Owlery does not read, and a `routing.md` whose end hides text, are refused with nothing written.

Branch names between backticks: this is no finding. The sentence of the wait stood with raw backticks at the view's foot before this work. The pull request's part of the same view writes a commit that way (`apps/desktop/src/renderer/view/open-pull-request.ts`). `docs/design.md` asks for a code face only in the dialogs and parts it names.

"Continue chain" twice: this is no finding. In the built app both stood after a stop, at the inspection's place and over "Open pull request". Both are drawn by `apps/desktop/src/renderer/new-inspection.ts`, share one press and send one message. A press of the second rested the chain on its wait again, and both went. They stand so in the base too.

The window: with 30 issues, the place and the dialog kept their buttons in sight and their lists scrolled, also at twice the size. Escape gave the keyboard back to "Start without…". Each box is named by its row's words.

`changelog.md` and the two editions of `docs/architecture.md`, `docs/aicd.md` and `docs/design.md` were read sentence by sentence against the code. None says something false, and the editions say one thing.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` the start of a chain and what a refused start stores, to which the press that rests on the request belongs.

One subject: `apps/desktop/src/daemon/repositories.ts` the store and the fields it knows, of which two are new.

One subject: `apps/desktop/src/renderer/index.html` the page's elements and their styles, where each part of the window stands.

One subject: `apps/desktop/src/renderer/renderer.ts` the root that hands each message to the part that takes it, and it gained two calls.

One subject: `apps/desktop/test/chain-prompts.test.ts` the prompts and subjects of the chain, and it gained one subject in a list.

One subject: `apps/desktop/test/screenshots-app.ts` the scene's app and its stored work items, and it gained one.

One subject: `apps/desktop/test/screenshots-views.ts` the table of the run's views. The new view's steps stand in a file of their own.

One subject: `apps/desktop/test/view-line.test.ts` the words of a work item's line and of its notices, and it gained the notice left out for a person's stop.

The lines of `case-candidates.mjs --new`:

- `paired`, whose member here is `apps/desktop/test/prerequisite-hold.test.ts:160`: it stands. It is the one case that reads the sentence of `notStartedSays`, and the others of the group only have its shape.
- `unasserted`, `apps/desktop/test/daemon-wait-word.test.ts:84`: it stands. It asserts through `refused` of the same file, which compares the answer, the head, the status, the chain and the sessions.
- `unreached`, the export `VIEWS` of `apps/desktop/test/screenshots.ts`: it stands. The command a person runs reads it, and this work only added a name to it.

## Nits

| What differs | Location |
|---|---|
| The cases of S10 and S11 stand in `apps/desktop/test/daemon-wait-stop.test.ts`, and the cells name `apps/desktop/test/daemon-wait-word.test.ts` | `agentory/threads/1798182931-a-person-starts-work-that-waits/frame/design.md` *User scenarios & acceptance* |
| Item 6 names the files the `check:` lines name, without `apps/desktop/test/daemon-wait-stop.test.ts` | `agentory/threads/1798182931-a-person-starts-work-that-waits/frame/design.md` *Scope* |
| The *Verified by* cell of phase 2 names `apps/desktop/test/daemon-wait-word.test.ts` for S10 and S11 | `agentory/threads/1798182931-a-person-starts-work-that-waits/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck | row 4 of `gaps.md` | the broad run |
| The pictures of the other views, which phase 4 compared with shots of an older base | `trail/phases/phase-4.md` | the orchestrator, at its screenshot run |
| The process of an earlier release's daemon beside this window: read from the code and from S12's case, and not run | `apps/desktop/src/renderer/view/wait.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `test_tmp_words.test.ts`: texts of grounds, plan and routing given to `wordWritten` | No line of either file lost but the block's own. Refused, among others: a block with another field, with commas or with two spaces, one inside a tilde fence, an indent or a list, and a routing that ends in an open comment, an open fence or an HTML block |
| `test_tmp_wait.test.ts`: two words and two stops at once under a commit hook of 2 s, then a restart | One commit, one stop, two refusals, no session, and the chain still stopped after the restart |
| The same file: a `pre-commit` hook that writes to `routing.md` and refuses | Finding 1 |
| The same file: a `post-commit` hook of 2 s | `done`, and nothing left uncommitted |
| The same file: a stop, then an open question of the work item's own | "Continue chain" is refused with "Answer them first". The answer starts nothing, and the next press is taken |
| The same file: both files changed with no commit, as a kill leaves them, then the merge of the last issue | The word is refused and names both files. At the merge the chain stops and names the plan "and 1 more", with no session |
| The same file: the worktree's folder moved away, and the branch renamed by hand | The word is refused with the reason. The stop is taken. With the folder back, a press rests the chain on the wait with its two issues |
| `test_tmp_wait-app.test.ts` with `OWLERY_BACKGROUND=1`: 30 issues, twice the size, Escape, and the two "Continue chain" | As *Confirmations* gives it |
| `agentic mutate` with `readAgain` taken out of `written` | Survived: finding 2 |
| `agentic mutate` with `readBranchNow` taken out of `written`, on `daemon-wait-word.test.ts` and `wait-app.test.ts` | Survived. The interval's read brings the same head, so the call only makes the window faster, and no finding stands on it |
| The fix of finding 1 and the case of finding 2, in the clone | The answer of the refused word named `routing.md`. The case passed, and failed with the call taken out |
