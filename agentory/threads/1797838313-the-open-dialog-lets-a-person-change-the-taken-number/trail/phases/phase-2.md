# Phase 2: 1797838313-the-open-dialog-lets-a-person-change-the-taken-number

## What this phase found

**What phase 3 reads.** These stand, each with its cases in `apps/desktop/test/daemon-release-number.test.ts` or `apps/desktop/test/release-number.test.ts`:

- `AnswerReleaseNumber` is a member of `ClientMessage` in `apps/desktop/src/shared/protocol.ts`. The daemon trims the field's text at both ends too, so a window that sends it untrimmed is read the same.
- A word the daemon takes is answered with the lists, sent to every client, and with no message of its `requestId`. The window learns that the word held from the lists: the release's `version` is the word and its `numberTaken.word` is a time.
- A refusal is an `error` of the `requestId` that holds one sentence: a sentence of `WORD_REFUSED` in `apps/desktop/src/daemon/release-number.ts`, which phase 1 wrote. A read of the tags that fails gives `WORD_REFUSED.unread` with git's words, or with "Owlery keeps no repository of the release". A daemon whose options do not turn the number on answers `WORD_REFUSED.noRelease` or `WORD_REFUSED.turnedOff` from the table of handlers (`apps/desktop/src/daemon/daemon-handlers.ts`). An earlier build answers with `unknown: true` (R4), as for any kind it does not know.
- The close's sentence of the wait is `NUMBER_SAYS.waitsForWord(version)` in `apps/desktop/src/daemon/release-number.ts`: `The close waits for your word on the release's number in the dialog "Open a release": take <version> or give another number there, and the close goes on with it.` The row's hint of R2 is phase 3's own text.
- The window can tell that a release takes the word only through `takesWord` of `apps/desktop/src/shared/protocol-release.ts` (H3). The close's sentence is not a signal of it.

**Departures from the frame, and decisions.**

- *Removes*, second row. Each case of a release whose merge the person kept that asserted that the close goes on after the step now holds that behaviour by one of the two ways the row names. The case of N6 takes `OWLERY` and waits for the release to read `closed`. The cases of N9, of N7 and N9, of N4's second half and of N13 and N14 keep the person's merge. Each now waits for the sentence of the wait, then sends the person's word with the number the release took, and then asserts the step it asserted before: the settle's sentence, or the sentence of a pull request open into the branch. The cases of N9 and of N7 and N9 also assert the wait itself (W1): no settle's branch before the word. Their titles name W1 and W3. Judged against `frame/design.md` *Removes* and W1.
- W7, two words at once. The first build judged each word alone, and judged the release again after its read of the tags. One run of the case of W7 kept the second word and refused the first, since the two reads of the tags end in no set order. Decision: the words of one release are read one after another, in the order they came (`daemon-release-number.ts#ReleaseNumberSubject.answerReleaseNumber`). Grounds: W7 says the daemon takes the first. Judged against `frame/design.md` W7. Only a case where the reads are held can show this, so the case that holds it calls the subject on its own, with the remote's upload-pack held through `remote.origin.uploadpack`. The daemon's case of W6 and W7 still sends the two words end to end.
- After its read of the tags, a word judges the release again as the store then holds it. Grounds: the close's step may take the number of a release whose merge Owlery has during that read. A word kept then would change the number after the close went on (W6's "one with Owlery's merge whose step has run"). Judged against `frame/design.md` W6 and H3.
- Gap filled: a word taken while the step reads what its judgment is given. The frame names a word before the step (W4) and a word while a judgment runs (W5), and no word between the two. Decision: the step reads the store again after its reads of git, and gives null with no session where the release now holds a number. The close then goes on as W4 states. The reader is the round.
- W5. The judgment's answer is not taken because `releases.ts#ReleaseStore.takeNumber` refuses a release that holds a `numberTaken`, and the word writes one. The build adds no flag for it. The word stops the session as a request stops one. Until the stopped session has ended, the subject still counts the judgment as under way. So a read of the close in that time keeps the sentence `NUMBER_SAYS.proposing`, and the read that follows the session's end goes on under the word. No case shows that interval, and `gaps.md` `## Not done` names it. The reader is the round.
- The word's read of the tags runs through `githubCli`, as the close's reads do, with the new `does` "take the word on the release's number". So a machine whose login shell holds no `gh` refuses the word with that sentence under `WORD_REFUSED.unread`. The close of the same release needs `gh` too. The read is `release-close-github.ts#remoteTagCommit` for the one tag `v<number>`, and lists no other tag.
- W1 and W3, the rename after the word. A read of the close that was under way when the word came made no rename at its start, and goes on under the word to the settle. The rename then comes at the next read. The case of W1, W3 and W10 waits for the settle's sentence and for the renamed title together. Judged against `frame/design.md` W3 and #1673's M5, under which a rename holds nothing of the close.
- *Rule changes*: the five `change` pairs and the `add` pair on `docs/architecture.md` and `docs/architecture.ko.md` are written, each `to` as the design states it. Each `add` stands at the end of its section's own text, after the paragraph of the number, as `skills/settle/rule-changes.md` places an `add`. Its check line names `apps/desktop/test/view-release.test.ts`, whose cases of the row phase 3 writes.

**The census of the places that state the facts the work changes** (the frame's `left to the build` row). It is a sample of spellings: `git grep -n -I -E "version alone|takes its number once|goes on with the close|the close goes on there|버전으로만" -- apps/desktop/src apps/desktop/role-bundle docs CLAUDE.md README.md`, and `git grep -n -I -E "close goes on|goes on in the same read" -- apps/desktop/src apps/desktop/test apps/desktop/role-bundle docs`. Changed: the header of `apps/desktop/src/daemon/daemon-release-close.ts`, the docstrings of its `read` and `openClose`, the comment of its rename, and the docstring of `RELEASE_CLOSE_EVERY_MS`; the header of `apps/desktop/src/daemon/daemon-release-number.ts` and the docstring of its `step`; the header of `apps/desktop/src/daemon/release-number.ts` and the docstring of `NUMBER_SAYS`; the comment of the release's messages in `apps/desktop/src/shared/protocol.ts`; and the header of `apps/desktop/test/daemon-release-number.test.ts`. Kept: the sentences of `apps/desktop/src/daemon/release-settle.ts` and their cases, which say that the close goes on after a settle; the docstrings of `step` and `rename` that say the close goes on in the same read, since the read does go on past them; and the line of `docs/roadmap.md`, whose "version alone" names another fact.

**Statements HEAD contradicts.** None was found in `routing.md` or in the frame.

**Commands.** Each ran at `f23b26204`, in `apps/desktop` unless it says otherwise, and `<scratch>` stands for the builder's scratch directory. `<scratch>/notapp.txt` holds the 148 files of `node apps/desktop/scripts/tests-reading.mjs <the phase's changed paths>` (run at the repository's top) of the layers other than `app`, and `<scratch>/app.txt` its 71 files of the layer `app`.

```
pnpm run typecheck
tsc --noEmit  (exit 0)
node scripts/test-in-electron.mjs $(cat <scratch>/notapp.txt)
      Tests  1640 passed (1640)
node scripts/test-in-electron.mjs $(cat <scratch>/app.txt)
      Tests  439 passed | 18 skipped (457)
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-release-number.test.ts
      Tests  26 passed (26)
node scripts/documents-check.mjs  (at the repository's top)
The documents' leg passed: 8 documents, each with its Korean twin.
```

The repository declares no `Fast checks` key and no lint or format tool, so neither ran.

**Mutation claims.** Each break below ran against `node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail=1`, at `eecc803cc`. The breaks of `daemon-release-number.ts` are, in order: the trim of the word; the order of the words of one release; the send of a refusal; the release judged again after the read of the tags; the stop of a judgment under way; the read of the close again after a word; the lists sent after a word; the word kept; the tag found on the remote; the refusal of a release with no repository; the store read again after the step's reads; the first judgment before the read; and the release left out of the versions held beside it. The seventh pair's old text spans two lines, the call of `giveWord` and the send of the lists after it, so it is written below in angle brackets.

```
agentic mutate apps/desktop/src/daemon/daemon-release-number.ts --replace 'version.trim()' 'version' --replace '(this.words.get(releaseId) ?? Promise.resolve())' 'Promise.resolve()' --replace 'if (refused !== null && !this.closing.signal.aborted) this.uses.send(' 'if (false) this.uses.send(' --replace 'const refused = refusal() ?? tagsRefusal(word, read);' 'const refused = tagsRefusal(word, read);' --replace 'void this.uses.roleSessions.stopHeadless(session, WORD_STOPS, "request");' '' --replace 'this.uses.reread(releaseId);' '' --replace '<the call of giveWord, then this.uses.broadcastInbox();>' '<the call of giveWord>' --replace 'this.uses.releases.giveWord(releaseId, word, (this.options.now ?? Date.now)());' '' --replace '=== null ? [] : [name] }' '=== null ? [] : [] }' --replace 'if (repository === undefined) throw new Error("Owlery keeps no repository of the release");' '' --replace 'if (this.uses.releases.release(releaseId)?.numberTaken !== null) return null;' '' --replace 'const first = refusal();' 'const first = null;' --replace 'each.id !== release.id &&' '' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail=1" --timeout 1500 --cwd apps/desktop --out <scratch>/mutants3-number
agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (659.1s)
```

The mutant that survived is the order of the words of one release. The case of W7 called on its own, written after that run at `f23b26204`, is red under it, and its failing line is the case's own assertion of the word kept and the refusal:

```
agentic mutate apps/desktop/src/daemon/daemon-release-number.ts --replace '(this.words.get(releaseId) ?? Promise.resolve())' 'Promise.resolve()' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail=1 -t reads.the.words.of.one.release" --timeout 1500 --cwd apps/desktop --out <scratch>/mutants4-order
red: the cases failed against the mutation (exit 1) (5.6s)
```

The seams this phase touches are the close's call of the wait, the table of handlers' call of the subject and its refusal where the option is off, and the wiring of the subject into the table and of the clients' send into the subject and the table. Each was broken under the same command:

```
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --replace 'if (numbers !== null && waitsForWord(release)) {' 'if (false) {' --replace 'if (numbers !== null && waitsForWord(release)) {' 'if (waitsForWord(release)) {' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail=1" --timeout 1500 --cwd apps/desktop --out <scratch>/mutants3-close
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (138.1s)
agentic mutate apps/desktop/src/daemon/daemon-handlers.ts --replace 'option: false' 'option: true' --replace 'if (refused !== null) clients.send(' 'if (false) clients.send(' --replace 'if (releaseNumber !== null) return releaseNumber.answerReleaseNumber(socket, message);' '' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail=1" --timeout 1500 --cwd apps/desktop --out <scratch>/mutants3-handlers
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (115.3s)
agentic mutate apps/desktop/src/daemon/daemon-wiring-clients.ts --replace 'releaseNumber: parts.releaseNumber, gate:' 'releaseNumber: null, gate:' --replace 'send: (socket, message) => parts.clientsSubject.send(socket, message) } });' 'send: () => undefined } });' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail=1" --timeout 1500 --cwd apps/desktop --out <scratch>/mutants3-wiring-clients
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (119.3s)
agentic mutate apps/desktop/src/daemon/daemon-wiring-pull-request.ts --replace 'send: (socket, message) => parts.clientsSubject.send(socket, message), reread:' 'send: () => undefined, reread:' --tests "node scripts/test-in-electron.mjs test/daemon-release-number.test.ts --bail=1" --timeout 1500 --cwd apps/desktop --out <scratch>/mutants3-wiring-pull-request
red: the cases failed against the mutation (exit 1) (64.7s)
```

The new case of the close's sentence of the wait in `apps/desktop/test/release-number.test.ts` was seen red with the sentence it pins cut:

```
agentic mutate apps/desktop/src/daemon/release-number.ts --replace 'take ${version} or give another number there' 'take ${version}' --tests "node scripts/test-in-electron.mjs test/release-number.test.ts --bail=1" --timeout 1500 --cwd apps/desktop --out <scratch>/mutants3-sentence
red: the cases failed against the mutation (exit 1) (1.9s)
```

An earlier batch of the same breaks, at `225b28e77`, gave no verdict. Its first run timed out while it waited for the machine's slots. Its next run, under `--timeout 1500`, found the case of W1, W3 and W10 failing against the file as it was, since the rename can come one read after the settle. `eecc803cc` changed that case, as the decision above states.
