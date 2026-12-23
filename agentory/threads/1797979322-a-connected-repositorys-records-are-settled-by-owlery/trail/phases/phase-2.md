# Phase 2: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

## What this phase found

The frame holds, with the departures and the gaps below. `H2` and `H3` stand in `apps/desktop/src/shared/protocol-carry.ts` under the names `DraftCarry`, `CarryDrafted`, `CarryDecision` and `Carried`.

What phase 3 needs:

- `apps/desktop/src/renderer/renderer.ts` holds an empty `carryDraft` and an empty `carried` in its table of messages, since the table's type asks for each kind the daemon sends. Phase 3 fills both.
- The field of an existing issue sends `to: { issue }` and leaves the title and the body out. A message that names both is refused.
- `carried.unwritten` holds only why the commit was not made, a hook's words among them, and does not repeat the issue. The dialog names the issue from `issue` and `url`.
- An `error` can tell the person to carry to an issue by number: the sentence of a carry that waited behind another, below. The dialog shows it as any refusal.

Choices taken from the `left to the build` row on `gh` and the title's length, which the proofer and the run on the real path read:

- `gh issue create` prints the address of the new issue on a line of its own on its output, and nothing else there. This was read in the source of the GitHub CLI at `v2.92.0`, `pkg/cmd/issue/create/create.go#createRun`; no issue was opened to learn it. The daemon reads the last line that is an address ending in `/issues/<number>`. It reads it however `gh` ended, so an issue whose address was printed is never answered as unopened.
- `gh` exits with 1 whether GitHub refused the issue or the answer to the request was lost, so its exit does not say which. The sentence for such an end quotes `gh` and says that GitHub may hold the issue where those words do not say that GitHub refused it. A6 asks for one sentence with `gh`'s words, and this keeps it. The grounds are the rule of `apps/desktop/src/daemon/issues.ts` that a failure is told apart by an exit code and never by `gh`'s words.
- GitHub's REST reference for issues gives no maximum for a title or a body. The bounds taken are the two the daemon already holds a pull request to, `TITLE_LIMIT` and `BODY_LIMIT` of `apps/desktop/src/daemon/github.ts`: 256 characters and 65,536. A longer title or body is refused before `gh` starts, with a sentence that gives its length. That GitHub holds an issue to the same two is unverified, and the orchestrator's run on the real path does not reach it either. Where GitHub takes less, its refusal arrives in `gh`'s words.

Departure from the frame:

- H3 says `title` is the issue's title as GitHub holds it. For an issue the daemon opened it is the title it sent, without the white space at its ends, because `gh issue create` prints no title. A second call to read it could fail after the issue was opened. For an issue that exists it is the title GitHub holds.

Gaps of the frame filled. The proofer reads each in the diff:

- Two carries of one decision, where the first opens its issue and its commit fails. A9 has the second refused by A5, and A5 finds nothing to refuse there, since the checkout stands as before, so the second would open a second issue. Each carry of the same decision that waited behind such a first one now opens none and is answered with the first one's issue. The same holds where the first one's `gh` ended with no address. The daemon holds this while the carries wait and keeps nothing once they are answered, as the rule of `frame/design.md` *Rule changes* that opens "A person carries a reversed decision" states. A carry sent after the first was answered is the person's own new press.
- A checkout where git knows no name or no email to commit with blocks a carry and a draft, in `apps/desktop/src/daemon/decision-carry-checkout.ts`. `git commit` fails there each time, so without the check the issue would be opened first. The grounds are the decision of `frame/plan.md` *Alternatives considered* that every refusal the daemon can read before GitHub is read first. Neither A5 nor that rule of `frame/design.md` lists it.
- The title and the body are checked before the checkout is read, and an empty title is refused.

The phase's *Verified by* cell gives the run every file `apps/desktop/scripts/tests-reading.mjs` prints for the changed paths. It printed 335 of the 689 test files, because the daemon's root and the protocol are among those paths. The run here took the test files that import a changed module of the daemon, `apps/desktop/test/github-stand-in.ts` or the daemon's root by name, without the built-app files, and beside them `apps/desktop/test/file-sizes.test.ts`, `apps/desktop/test/citations.test.ts`, `apps/desktop/test/layers.test.ts`, `apps/desktop/test/waits-calls.test.ts` and the settle's own files. The rest is a row of `gaps.md`.

In the commands below, `<pairs>` stands for the `--replace` pairs of the breaks the sentence before the block names. In `apps/desktop/src/daemon/daemon-carry.ts` the breaks, each seen red, were the check of the checkout before `gh`, the refusal of a carry that waited and both places that give it, its bound to one decision, the signal that ends `gh`, the queue, the answer after a failed commit, and each check of what a client sent:

```
agentic mutate apps/desktop/src/daemon/daemon-carry.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-carry.test.ts --bail 1" <pairs>
agentic mutate: 15 mutants, 15 red, 0 SURVIVED, 0 with no verdict (603.3s)
```

In `apps/desktop/src/daemon/issue-opening.ts` the breaks were each bound and how it counts, the empty title, the last address and its form, each kind of end, the body on the standard input, the title as one argument, the address of a `gh` that failed, and the signal:

```
agentic mutate apps/desktop/src/daemon/issue-opening.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/issue-opening.test.ts --bail 1" <pairs>
agentic mutate: 17 mutants, 16 red, 1 SURVIVED, 0 with no verdict (39.4s)
```

The one that survived took the end of the line off the address's form. The case "is read from the address gh printed on a line of its own" of `apps/desktop/test/issue-opening.test.ts` gained a line that holds text after an address, and was then seen red against it:

```
agentic mutate apps/desktop/src/daemon/issue-opening.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/issue-opening.test.ts --bail 1" --replace '\/issues\/([1-9][0-9]*))\s*$/gmu' '\/issues\/([1-9][0-9]*))/gmu'
red: the cases failed against the mutation (exit 1) (55.3s)
```

The two refusals of `readOpenIssue`, a pull request's number and a closed issue, were each seen red:

```
agentic mutate apps/desktop/src/daemon/issues.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/issues.test.ts --bail 1" <pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (6.7s)
```

The state with no identity to commit with was seen red with its refusal taken out:

```
agentic mutate apps/desktop/src/daemon/decision-carry-checkout.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/decision-carry-checkout.test.ts --bail 1" --replace '!== 0) return NO_IDENTITY_SAYS;' '!== 0) continue;'
red: the cases failed against the mutation (exit 1) (7.8s)
```

The seams `apps/desktop/src/daemon/daemon-handlers.ts#handlerTable` gives `draftCarry` and `carryDecision` were each seen red with the entry taken out:

```
agentic mutate apps/desktop/src/daemon/daemon-handlers.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-carry.test.ts --bail 1" <pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (115.7s)
```
