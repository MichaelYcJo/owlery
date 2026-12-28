# Phase 2: 1798314456-the-persons-git-configuration-is-met

## What this phase found

### Departures from the frame

- **The two stops name no kind of their own.** H3 gave them values of the field `stops` of #2016's work, one of them new. That field does not stand in the tree, and the orchestrator's spawn asked for the path the other stops take and for no kind. The settle's comes back from `daemon-release-settle.ts#startSettle` and the tag's from `release-close-github.ts#tagRelease`, each with `heldForPerson`. H3, a row of *Alternatives considered* and the first row of *Overlap with the release* say so now.
- **The kept judgment holds both commits of the settler, the unsigned one and the last signed one** (`JudgmentMadeEnd.signed`). H2 had the signed one take the other's place. With both, a push that arrived and read as failed still finds the settler's account at the next read, and a person who turns signing off has the unsigned commit pushed (B7).
- **A case left out reads otherwise than the frame said.** *Cases left out* had the person delete an unsigned branch of the settle, after which the next read makes a signed one. `release-settle.ts#settleStep` stops at a pull request closed without a merge, and GitHub closes a pull request with its branch, so that holds only where none was opened. The row and the bullet of `gaps.md` say so now.

### Gaps of the frame, filled

- **A settle whose commits were signed and that then fails, as at a push the remote refuses, counts as a failed try.** H4 spoke of a failed signature alone. The next read would then sign again and could ask the person every two minutes. The row gives the failure's words and says that Owlery tries again, and it calls nobody (`settleSays.failedSigned`). H4 states it. Judged against H4's own ground, that a signer can ask at each try. A tag that was signed stands in the clone, so the read after a refused push of it signs nothing.
- **A settle of the tip that stands on the remote is taken also while the next try is not due**, as H4 says of the tag. `release-settle-github.ts#pushSettle` reads the branch before it asks whether to sign.
- **The sentence says "Put right what git names, such as a locked or missing signing key"**, where H3 said that the person mends or unlocks the key. Git gives a signature no exit code of its own, so the same sentence stands over another failure of that command.

### Choices the plan left to the build

- The settle and the tag reach their every line through `bounded-git.ts#commitRunner`, which keeps all that git printed. `github.ts#whyFailed` and its callers are as they were.
- The tries are held in `daemon-release-close.ts#ReleaseCloseSubject`, one `release-signature-tries.ts#SignatureTries` for the settles and one for the tags, by the release's id.
- The three modules are `signed-tree-commit.ts`, which makes the commit, `signing-git.ts`, which reads the setting and runs the git that signs, and `release-signature-tries.ts`, which says when. `word-tries.ts#waitAfter` gives the wait to both users of its numbers.

### What git does, read by running it

- `git commit-tree -S` prints the signing program's words with `error: ` before them and no line of its own. `git tag -a` adds `error: unable to sign the tag` and `The tag message has been left in .git/TAG_EDITMSG`. The row shows that line too, though git 2.54.0 leaves no such file where the message came with `-m`.
- `tag.forceSignAnnotated` signs no tag here: with it on and a key that does not exist, `git tag -a` made the tag.

### Limits this leaves

- The reads of all releases run one after another, so a signing program that waits for the person holds the others' for up to five minutes a signature. The settle has two.
- A tag that fails to push without a signature to blame is tried at every read, as before.

### The cases shown able to fail

Each run below was also given `--out` with a scratch folder, which is left out here. When a try is due:

```
agentic mutate apps/desktop/src/daemon/release-signature-tries.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/release-signature-tries.test.ts" --replace 'this.now() < tried.due' 'false' --replace '        this.tries.delete(id);
        return make(null);' '        return make(null);' --replace '        this.tries.delete(id);
        return made;' '        return made;' --replace '(tried?.failures ?? 0) + 1' '1' --replace 'throw tried.stop' 'throw new Error("waits")'
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (31.1s)
```

The git that signs and the commits made with it:

```
agentic mutate apps/desktop/src/daemon/signing-git.ts --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/signed-tree-commit.test.ts" --replace '"--type=bool", ' '' --replace '"--default=false", ' '' --replace 'code === 0 && ended === null' 'true' --replace 'limitMs, ended: cli.ended' 'ended: cli.ended' --replace 'limitMs, ended: cli.ended' 'limitMs' --replace '.filter((line) => line !== "")' ''
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (2026.1s)
```

```
agentic mutate apps/desktop/src/daemon/signed-tree-commit.ts --cwd apps/desktop --timeout 1800 --tests "node scripts/test-in-electron.mjs test/signed-tree-commit.test.ts" --replace '["-S"]' '[]' --replace 'said.slice(said.lastIndexOf("\n") + 1)' 'said' --replace '"--format=%B"' '"--format=%s"' --replace '`${commit}^`]' '`${commit}`]'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (236.4s)
```

The seams, over the daemon's cases:

```
agentic mutate apps/desktop/src/daemon/release-settle-github.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts -t 'B2|B4|another daemon'" --replace 'given.judged === undefined || sign === null ? given.judged' 'true ? given.judged' --replace 'await treeCommit(git, sign, {' 'await treeCommit(git, null, {' --replace 'given.onSigned?.(judged)' 'void judged' --replace '  if (before !== null) return before;
  return given.signing(' '  return given.signing('
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (588.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts -t 'B2|B4|B8|H4'" --replace 'if (error instanceof SignatureStop) return' 'if (error === null) return' --replace '...(error.heldForPerson ? { heldForPerson: true } : {})' '' --replace '(made.commit === judged || made.signed === judged)' 'made.commit === judged' --replace '"commit.gpgsign", reach.commitLimitMs' '"commit.gpgsign"'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (490.2s)
```

```
agentic mutate apps/desktop/src/daemon/release-close-github.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts -t 'the tag of a release'" --replace '(sign ?? git)([' '(git)([' --replace 'if (error instanceof SignatureStop) return' 'if (error === null) return'
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2092.2s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --cwd apps/desktop --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts -t 'signs the tag at once'" --replace 'this.tagSignatures.step(' 'this.settleSignatures.step('
red: the cases failed against the mutation (exit 1) (509.7s)
```

No run was taken of these, by the orchestrator's word that the machine's turn was needed elsewhere: the cases with the signing program started two seconds late, and the tag's five minutes taken out of `daemon-release-close.ts`, whose case passes. The two files of new daemon and process cases were run slowed once.

The daemon and process files that read the change and that the plan does not name, such as `daemon-release-hold.test.ts`, `daemon-release-number.test.ts`, `daemon-release-left-out.test.ts`, `daemon-releases.test.ts`, `settle-removal.test.ts`, `planted-gitlinks.test.ts`, `git-past-settings.test.ts` and the word's commits, were not run. They are the broad run's.

### The search for each fact changed

The fact of R2, how a settle makes its commits and when a failure is tried again. The search is the frame's:

```
git grep -nE "commit-tree|makes the commit from git's objects|git의 객체에서 만들|signed by your git|git identity in the repository's folder|makes the annotated tag|next read tries again|at the next read, and a tag|다음 읽기에서 이어지고" -- docs apps/desktop/src
```

What it printed beside the places the phase wrote stands as R2's rows say.

That a settle is unsigned, and what signs in a release:

```
git grep -noiE "(settle|release|tag)[^.]{0,120}(signed|unsigned|signature|gpgsign)|(settle|릴리스|태그)[^.]{0,80}서명" -- docs 'README*' apps/desktop/src apps/desktop/role-bundle
```

- `apps/desktop/src/daemon/adapters/claude-roles.ts`, `cut-stage-files.ts`, `daemon-chain-stage.ts`, `role-signing.ts` and `stage-outcome.ts` of `apps/desktop/src/daemon/`: a role session's commits, which stay unsigned.
- `apps/desktop/src/daemon/draft-releases.ts`, `apps/desktop/src/package/package.ts`, `apps/desktop/src/shared/notices.ts`, `apps/desktop/src/shared/releases.ts`, `docs/roadmap.md`, `docs/roadmap.ko.md` and the rule on updates in both editions of `docs/architecture.md`: the app's own signature by a Developer ID.

`settleCommit`, which the phase removed for `signed-tree-commit.ts#treeCommit`:

```
git grep -n "settleCommit" -- .
```

- `frame/grounding.md` and `trail/rounds/round-1.md` of this work item: each says what stood at its moment.

What the bound of a commit and the waits of the word's tries are used for:

```
git grep -nE "COMMIT_LIMIT_MS|commitLimitMs" -- docs apps/desktop/src
git grep -nE "word-tries|WORD_RETRY_M" -- docs apps/desktop/src
```

- `bounded-git.ts`, `daemon-adoptions.ts`, `daemon-hand-git.ts`, `daemon-repositories.ts`, `left-git.ts`, `merge-tree.ts`, `records-place.ts` and `worktree-stands.ts` of `apps/desktop/src/daemon/`: each says what the bound does in its own act, which did not change.
- `apps/desktop/src/shared/protocol.ts`: the commit of a decision the person reversed, which did not change.
- `carry-place.ts`, `daemon-hand-git.ts`, `daemon-parts.ts`, `daemon-route.ts`, `daemon-word.ts`, `daemon-work-items.ts`, `hand-git-act.ts`, `merge-holds.ts`, `route-change.ts`, `wait-word.ts` and `word-commit.ts` of `apps/desktop/src/daemon/`, and the `check:` line of the rule on the person's words in both editions of `docs/architecture.md`: the words' own tries, which did not change.

Cases that drive another program:
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes the settle's commit signed": the reads of the remote's commit and of the starts stand on the settle pushed and its pull request opened, shown reached by the wait for the release's sentence that it waits for pull request #91.
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes a settler's commit and the settle's commit on it": the reads of both commits, the starts and the body stand on the same state, shown reached by the same wait.
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes the settler's commit alone, signed": the reads of the commit stand on the push, shown reached by the wait for the call of `pr create`, which comes after it; the read of the body stands on the body kept, shown reached by nothing.
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes and opens nothing where the key is gone": the first move of the clock stands on the failure counted, shown reached by the wait for its sentence, which is sent after it; each read that nothing started stands on a read of the close that began after the clock moved being over, shown reached by `readsMore`; the clock's move after the second try stands on that try counted, shown reached by the wait for the program's second start and then `readsMore`; the reads of the pushed commits stand on the pull request's sentence, shown reached by the wait for it.
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes nothing where the settler's commit was signed": the reads of the remote stand on the settle stopped, shown reached by the wait for its sentence.
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes the commit unsigned at the next read": the change of the setting stands on the failure counted, shown reached by the wait for its sentence; the reads of the remote stand on the pull request opened, shown reached by the wait for its sentence.
- `apps/desktop/test/daemon-release-signature.test.ts` "ends a signature that does not end at the commit's limit": the read of the remote stands on git ended, shown reached by the wait for the sentence that says so.
- `apps/desktop/test/daemon-release-signature.test.ts` "tries again at its first read where the daemon started anew": the second daemon stands on the first one ended, shown reached by its close awaited; the reads stand on the pull request opened, shown reached by the wait for its sentence.
- `apps/desktop/test/daemon-release-signature.test.ts` "says git's words where the setting does not read": the change of the setting stands on the sentence of the failed read, shown reached by the wait for it; the read of the commit stands on the pull request opened, shown reached by the wait for its sentence.
- `apps/desktop/test/daemon-release-signature.test.ts` "waits as after a failed signature where the remote refused": the removal of the remote's hook stands on the refusal counted, shown reached by the wait for its sentence; the read that nothing started stands on a later read of the close over, shown reached by `readsMore`; the last reads stand on the pull request opened, shown reached by the wait for its sentence.
- `apps/desktop/test/daemon-release-signature.test.ts` "takes a settle of the tip that another daemon pushed": the push stands on the failure counted, shown reached by the wait for its sentence; the reads stand on the pull request opened, shown reached by the wait for its sentence.
- `apps/desktop/test/daemon-release-signature.test.ts` "makes and pushes no tag where the signature fails": each move of the clock and each read stand on the states of the key's case, shown reached by the wait for the tag's sentence, by `readsMore` over the views of the release's pull request, and by the wait for the release closed.
- `apps/desktop/test/daemon-release-signature.test.ts` "tags unsigned at the next read": the change of the setting stands on the failure counted, shown reached by the wait for its sentence; the reads of the tag stand on the release closed, shown reached by the wait for it.
- `apps/desktop/test/daemon-release-signature.test.ts` "closes the release at the next read where the person pushed the tag": the tag stands on the failure counted, shown reached by the wait for its sentence; the read of the starts stands on the release closed, shown reached by the wait for it.
- `apps/desktop/test/daemon-release-signature.test.ts` "signs the tag at once where the release's settle still waited": the settle by hand stands on the settle's failure counted, shown reached by the wait for its sentence; the reads of the tag stand on the release closed, shown reached by the wait for it.
- `apps/desktop/test/daemon-release-signature.test.ts` "ends a tag's signature that does not end": the reads of the tag stand on git ended, shown reached by the wait for the sentence that says so.
- `apps/desktop/test/signed-tree-commit.test.ts` "ends a signature as the daemon closes": the abort stands on the signing program running, shown reached by the wait for the file it writes as it starts; the read of the failure stands on git ended, shown reached by its promise awaited.
- none in `apps/desktop/test/signed-tree-commit.test.ts` beside that case, `apps/desktop/test/release-settle-github.test.ts`, `apps/desktop/test/release-close-github.test.ts`: git and `ssh-keygen` run to their end within the call each case awaits; `apps/desktop/test/release-signature-tries.test.ts`: a unit on a clock of the case's own; `apps/desktop/test/signed-repositories.ts`: a line of its head alone
