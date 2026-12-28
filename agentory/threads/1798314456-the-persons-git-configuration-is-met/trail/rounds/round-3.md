# Review round 3: 1798314456-the-persons-git-configuration-is-met

```aicd
target: d67e9658c2224a493755515e5d55a0045d531539 against cdcd8f5fae5b6ddb2299972748c6406e961d80b8
```

A finding round over phase 2, the second pull request, which closes #2065. Rounds 1 and 2 read phase 1, which stands in the base.

## Findings

### 1. The row tells a person to turn `commit.gpgsign` off, and where the base requires signatures that leaves an unsigned settle Owlery never signs

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/release-close.ts:135`, `apps/desktop/src/daemon/release-settle.ts:321`, `apps/desktop/test/daemon-release-signature.test.ts:39`, `docs/architecture.md:682`, `docs/architecture.ko.md:682`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:21`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:24`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md:34`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/gaps.md:14`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_left_out.test.ts` (`## Probes`); executed `git grep -nE "turns the setting off for the repository|그 설정을 끄라고|no pull request was opened from it|stays so|turn .commit.gpgsign. off|goes on without a signature" -- docs apps/desktop agentory/threads/1798314456-the-persons-git-configuration-is-met`; read `apps/desktop/src/daemon/release-settle-github.ts:224`, `apps/desktop/src/daemon/release-settle.ts:226`
```

Why it matters: #2065 is about a base that requires signed commits, and the person who reads this sentence is often one whose git signs for that reason. The sentence offers two ways on as equals. The second one, run at the target, goes as follows:

1. The person turns the setting off. Owlery pushes the settle unsigned and opens its pull request.
2. GitHub refuses the merge. That it refuses is read of in the issue and was not run. Where Owlery holds the merge, the row says "Owlery's merge did not go through" with GitHub's words, and Owlery asks again at each read.
3. The person mends the key and turns the setting on again. Owlery takes the unsigned branch as the settle and starts no signing program (`release-settle-github.ts:224`).
4. The person deletes the branch, as #2065 says to. GitHub closes the pull request with it, and the row then says that the settle stopped, and to reopen the pull request or settle by hand (`release-settle.ts:226`). No signed settle comes for that tip.

A signed one came only once another commit moved the release's branch. Nothing the person reads says so, and nothing warned them at step 1.

This is also the answer to whether the deferral to #2006 in *Cases left out* stands. As written it does not. Its ground is that "an earlier version, or a setting the person turned on after the push, alone leads there". The merged version leads there by its own advice, so the third bar of the plugin's `skills/implement/frame-reading.md` *Each case left out is decided before the build* holds: the issue's harm comes in the case, and not only from a state an earlier version left. The last item of the issue's *Done when* says that "deleting the branch has the next read make a signed one". That is false wherever Owlery opened the pull request, which it does in the same read as the push. With the changes below the sentence no longer leads there unwarned, and what is left of the case can stay deferred on that ground.

The `git grep` printed the statements that `location:` names, the tag's sentence, which stays as it is, and lines about other things. It is a search by words, so a statement in other words can escape it. The issue's body holds the one more statement known, and the orchestrator corrects it before the inspection, which reads it.

```ts
// release-close.ts: a third parameter of `signatureSays`, with a sentence for it in the comment:
// "`offCosts` is what turning the setting off costs there, as a sentence after a space."
export function signatureSays(setting: string, { ended, lines }: { ended: string | null; lines: readonly string[] }, offCosts = ""): string {
  // the body as it stands, and at the end of the returned text:
  // `... and Owlery goes on without a signature at its next read.${offCosts}`
}

// release-settle.ts, in `settleSays.unsigned`:
signatureSays("commit.gpgsign", failure, " Leave it on where the release's branch requires signed commits: that branch may refuse a settle pushed unsigned, and Owlery adds no signature to one it has pushed.")

// daemon-release-signature.test.ts, `UNSIGNED`: the same sentence at its end. The tag's two sentences stay.
```

```text
docs/architecture.md, after "or turns the setting off for the repository.":
For the settle it also says to leave the setting on where the release's branch requires signed commits, since a settle pushed unsigned stays unsigned, also once the setting is on again.

docs/architecture.ko.md, after "이 저장소에서 그 설정을 끄라고 말합니다.":
settle의 문장은 릴리스 브랜치가 서명된 커밋을 요구하면 설정을 켜 두라고도 말합니다. 서명 없이 푸시한 settle은 설정을 다시 켜도 서명 없이 남기 때문입니다.

changelog.md:21, at the end:
Leave it on where your release branch requires signed commits, since that branch may refuse a settle pushed unsigned.

changelog.md:24, whole:
- **A settle that already stands on the remote unsigned stays so,** also where you turned the setting off and on again. Owlery takes it as it is and signs nothing on it. Where your release branch refuses it, close its pull request. Then settle the records by hand, or add a commit to the release branch, after which Owlery makes a new settle and signs it.

frame/design.md:34, the end of the fourth cell, and gaps.md:14, its last clause; the last item of #2065's *Done when*, in place of "deleting the branch has the next read make a signed one":
Where no pull request was opened from the branch, deleting it has the next read make a signed one. Where one was, the settle stops for that tip, and a new commit on the release's branch, with that pull request closed, has Owlery make a signed one.

frame/design.md:34, the *Decision* cell, the ground:
an earlier version, a setting the person turned on after the push, or one turned off against the sentence's warning, alone leads there
```

```aicd
verdict: fixed f3f832601
answer: The settle's sentence ends with the warning, by the parameter `offCosts` of `signatureSays`, and the tag's two sentences stay. Every text the finding gives was read against `release-settle.ts#settleStep` and `release-settle-github.ts#pushSettle` and taken as given, and the last item of #2065's *Done when* is the orchestrator's. Two places the finding does not name state what the sentence says and were changed too: H3 of the frame's handovers and the box of `user-flow.md` for the setting turned off. `UNSIGNED` in `daemon-release-signature.test.ts` holds the whole sentence. One mutant, `${offCosts}` taken out of the returned text, is red: the case "pushes the commit unsigned at the next read" waits for that sentence until its limit. The `git grep` of `evidence:`, run again at the fix, still prints these. `docs/architecture.md:682` and `docs/architecture.ko.md:682`, `release-close.ts:137`, `UNSIGNED` and `changelog.md:21` and `:24` stand with the warning, or with what comes of such a settle, beside them. The tag's sentence at `daemon-release-signature.test.ts:314` stands, as the finding says. `docs/design.md:475`, `comment-events.ts`, `cut-commit.ts` and the other test files it prints speak of other things.
location: `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md:75`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/user-flow.md:12`
```

### 2. A case reads the pull request's body before the stand-in has kept it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/daemon-release-signature.test.ts:152`, `apps/desktop/test/daemon-release-signature.test.ts:155`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts`, with `sleep 2` before the stand-in keeps the body (`## Probes`); read `apps/desktop/test/release-settle-world.ts:146`
```

Why it matters: the case "pushes the settler's commit alone, signed" waits until the call `pr create` is noted. The stand-in for `gh` notes a call as it starts and keeps the body's file later in the same call. So the read of the body at line 155 stands on a state nothing in the case waits for. With the stand-in 2 s slower the case fails with `ENOENT` on the body's file, and the other fifteen cases of the file pass. On a loaded machine it can fail with no defect in the code. The commit's own reads hold, since the push comes before the call. `trail/phases/phase-2.md` says of this case that the wait comes after the push, which is true and leaves the body out.

The mended case passes under the same delay. The search `git grep -n -A8 "until(() => (w.opened"` over `apps/desktop/test` finds this pattern before a read of a body in this case alone.

```ts
    // in place of line 152: the sentence is kept once `pr create` has ended
    await run.release((release) => release.close?.says === settleSays.waits(91, BRANCH));
```

```aicd
verdict: fixed f3f832601
answer: The case waits for the sentence that names the settle's pull request, which is kept once `pr create` has ended. With `sleep 2` in the stand-in before it keeps the body, the case passes, as it failed under that delay in the round. The item of `trail/phases/phase-2.md` on this case left the read of the body out, which was false of its own commit, and now says that nothing showed that state reached there. Cases that drive another program: `apps/desktop/test/daemon-release-signature.test.ts` "pushes the settler's commit alone, signed": the reads of the commit at lines 154 and 155 and of the body at line 156 stand on the settle pushed and its pull request opened, shown reached by the wait for the row's sentence at line 153; none in the file's other cases, of which the constant `UNSIGNED` alone changed, with no act, read or wait moved
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: A1's case calls `pushedWhile` over the log of a remote's branch whose name is outside ASCII (`apps/desktop/test/git-past-settings.test.ts:184`, `:258`, `:358`). With `--encoding=UTF-8` taken from that log alone the case now fails, at `pushedWhile`. The fix is the addition that round gave, so its title is true.

What matched: whether the change does what the issue asks. Yes in each of these cases, but for the way on in finding 1: the settle's commit on the tip; a settler's commit with the settle's own on it; a settler's commit alone; a key that is gone, for either commit; a program that does not end; a setting that is off, unset, or no boolean. The file `daemon-release-signature.test.ts` holds each, with a real `ssh-keygen`, and was run with the signing program 2 s late to start and 2 s late to end.

What matched: whether what worked before still works. With the setting off, `treeCommit` gives the same arguments through the same git as before, with one read of the setting before them, and the message is the same text. The tag's command is unchanged. A tag that stands on the remote or in the clone is still found before the setting is read (`apps/desktop/src/daemon/release-close-github.ts:223`). `readSettleHead` and `settleOf` read a parent and a tree, so a signed settle is taken as an unsigned one is.

What matched: whether the tests protect the change. Each break in `## Probes` turned a case red at the unit it broke, and the build's breaks cover the other seams. The mutant the build left, the tag's limit taken out of `daemon-release-close.ts`, is red.

What matched: the gap the build filled in H4 is filled rightly. A settle that was signed and whose push failed has to sign again, so a next try at every read would ask the person every two minutes. Counting it is held by the case "waits as after a failed signature where the remote refused", which goes red where such a failure is not counted. The sentence gives the push's words, says why the wait is long, and does not call the person, as a failed push did not before.

What matched: the merge `d67e9658c` lost nothing of the two documents joined by hand. Against the base, both editions of `docs/architecture.md` differ by this work's own sentences alone, and the two editions say one thing. `node scripts/documents-check.mjs` passes.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so there is none to judge.

Cases that drive another program:
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes the settle's commit signed": the reads at lines 121 to 125 stand on the settle pushed and its pull request opened, shown reached by the wait for the row's sentence at line 120
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes a settler's commit and the settle's commit on it": the reads at lines 134 to 142, the body among them, stand on the same state, shown reached by the wait at line 133
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes the settler's commit alone, signed": the reads of the commit at lines 153 and 154 stand on the push, shown reached by the wait for the call of `pr create` at line 152; the read of the body at line 155 stands on the body kept by the stand-in, shown reached by nothing: finding 2
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes and opens nothing where the key is gone": the clock's move at line 173 stands on the failure counted, shown reached by the wait at line 167; the reads at lines 175 and 184 stand on a read of the close begun after the move being over, shown reached by `readsMore` at lines 174 and 183; the move at line 181 stands on the second failure counted, shown reached by the waits at lines 178 and 180; the reads at lines 187 to 190 stand on the pull request opened, shown reached by the wait at line 186
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes nothing where the settler's commit was signed": the reads at line 201 stand on the settle stopped, shown reached by the wait at line 199
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes the commit unsigned at the next read": the setting's change at line 210 stands on the failure counted, shown reached by the wait at line 209; the reads at line 212 stand on the pull request opened, shown reached by the wait at line 211
- `apps/desktop/test/daemon-release-signature.test.ts` "ends a signature that does not end": the read at line 222 stands on git ended, shown reached by the wait at line 220
- `apps/desktop/test/daemon-release-signature.test.ts` "tries again at its first read": the second daemon stands on the first one closed, shown reached by its close awaited at line 231; the reads at line 235 stand on the pull request opened, shown reached by the wait at line 234
- `apps/desktop/test/daemon-release-signature.test.ts` "says git's words where the setting does not read": the reads at line 245 and the change at line 246 stand on the failed read, shown reached by the wait at line 243; the read at line 248 stands on the pull request opened, shown reached by the wait at line 247
- `apps/desktop/test/daemon-release-signature.test.ts` "waits as after a failed signature where the remote refused": the hook's removal at line 261 stands on the refusal counted, shown reached by the wait at line 259; the reads at line 263 stand on a later read over, shown reached by `readsMore` at line 262; the reads at line 266 stand on the pull request opened, shown reached by the wait at line 265
- `apps/desktop/test/daemon-release-signature.test.ts` "takes a settle of the tip that another daemon pushed": the push at line 279 stands on the failure counted, shown reached by the wait at line 274; the reads at line 281 stand on the pull request opened, shown reached by the wait at line 280
- `apps/desktop/test/daemon-release-signature.test.ts` "makes and pushes no tag where the signature fails": the clock's move at line 317 stands on the failure counted, shown reached by the wait at line 311; the reads at line 319 stand on a later read over, shown reached by `readsMore` at line 318; the reads at lines 322 and 323 stand on the release closed, shown reached by the wait at line 321
- `apps/desktop/test/daemon-release-signature.test.ts` "tags unsigned at the next read": the setting's change at line 331 stands on the failure counted, shown reached by the wait at line 330; the reads at lines 333 and 334 stand on the release closed, shown reached by the wait at line 332
- `apps/desktop/test/daemon-release-signature.test.ts` "closes the release at the next read where the person pushed the tag": the tag at line 342 stands on the failure counted, shown reached by the wait at line 341; the read at line 344 stands on the release closed, shown reached by the wait at line 343
- `apps/desktop/test/daemon-release-signature.test.ts` "signs the tag at once": the settle by hand at line 360 stands on the settle's failure counted, shown reached by the wait at line 353; the reads at lines 362 and 363 stand on the release closed, shown reached by the wait at line 361
- `apps/desktop/test/daemon-release-signature.test.ts` "ends a tag's signature that does not end": the reads at line 372 stand on git ended, shown reached by the wait at line 370
- `apps/desktop/test/signed-tree-commit.test.ts` "ends a signature as the daemon closes": the abort at line 113 stands on the signing program running, shown reached by the wait at line 112; the read at line 114 stands on git ended, shown reached by its promise awaited there
- none in `apps/desktop/test/signed-tree-commit.test.ts` beside that case, `apps/desktop/test/release-settle-github.test.ts`, `apps/desktop/test/release-close-github.test.ts`: git and `ssh-keygen`, each run to its end inside the call the case awaits; `apps/desktop/test/release-signature-tries.test.ts`: a unit on a clock of the case's own; `apps/desktop/test/signed-repositories.ts`: a line of its head alone

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the head, labelled `unverified` in the closing memo | `agentory/threads/1798314456-the-persons-git-configuration-is-met/gaps.md` *Not verified* | the orchestrator, at the broad run |
| Whether GitHub refuses a merge of an unsigned settle into a branch that requires signatures, and by which merge method. The issue read of it, nobody ran it, and finding 1 leans on it only for its second step | `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/plan.md` *Phases*, phase 2 | the orchestrator, where it wants the run; the frame says none is owed |

## Probes

Each was run in a clone in the round's scratch folder, at the target unless the row says otherwise.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_left_out.test.ts`, first case: a failed signature, the setting turned off, the unsigned settle pushed with its pull request, then the key mended and the setting on again | the branch stayed at the unsigned commit and no signing program started. With the branch deleted and its pull request closed, two more reads pushed nothing, and the row said "was closed without a merge, so the settle stopped". A new commit on the release's branch had the next read push a signed settle and open another pull request |
| the same file, second case: the same start where Owlery holds the merge and GitHub refuses it | the row said "Owlery's merge did not go through", with the refusal's words and that Owlery asks again at each read, and the commit stayed unsigned with the setting on again |
| the same file, third case: B9 with a settler's commit whose signature failed, and the daemon started again | the first daemon started one session and the second one more, and the settle was pushed signed |
| `node scripts/test-in-electron.mjs test/test_tmp_restart.test.ts`: B9's "at the base", a settler's commit made, its push refused, and the daemon ended | `at the base:` one session in the first daemon and one in the second, `at the target:` the same, with the same sentence between |
| `node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts test/signed-tree-commit.test.ts`, the signing program 2 s late to start and 2 s late to end | 22 passed. `release-signature-tries.test.ts` starts no program, so nothing of it can be slowed |
| `node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts`, with `sleep 2` in the stand-in for `gh` between the note of `pr create` and the keeping of its body | 15 passed, 1 failed: "pushes the settler's commit alone, signed", `ENOENT` on the body's file |
| the same delay, `-t "commit alone"`, with the fix of finding 2 | passed |
| `agentic mutate` on `daemon-release-close.ts`, `-t 'B8\|B4 to B6\|ends a tag'`: the tag's `this.options.commitLimitMs` taken out | red: "ends a tag's signature that does not end", whose sentence never came |
| the same call: `commitLimitMs` not handed to the settle | red: "ends a signature that does not end at the commit's limit" |
| the same call: the settle's tries on the machine's clock in place of the daemon's | red: "pushes and opens nothing where the key is gone", whose second try never started |
| `agentic mutate` on `release-signature-tries.ts`, `-t 'remote refused'`: a failure that is no signature's not counted | red: "waits as after a failed signature where the remote refused", the program started twice where once was due |
| `agentic mutate` on `release-settle-worktree.ts`, `-t 'both signed'`: the settler's message with no blank line before its trailer | red: "pushes a settler's commit and the settle's commit on it, both signed" |
| `agentic mutate` on `git-past-settings.ts`, `test/git-past-settings.test.ts`: `--encoding=UTF-8` taken from the log `pushedWhile` reads | red: A1's case, `pushedWhile` read `null` where the commit was due |
| `node scripts/documents-check.mjs` | passed, 8 documents |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
