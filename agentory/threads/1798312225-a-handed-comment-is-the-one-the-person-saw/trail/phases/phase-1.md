# Phase 1: 1798312225-a-handed-comment-is-the-one-the-person-saw

## What this phase found

**What the next phase stands on.** `apps/desktop/src/shared/unseen-text.ts#seenText` is H1's function. The window's text is the agent's where the window passes GitHub's whole text to it and nothing else: the heading of a batch's section is cut from its result, so a cut comes after the signs. It gives its own result back unchanged, so a text that passed it twice reads the same. A handed check is found by comparing `seenText` of both names (H3), so a window that sends either spelling back names the same check once its own compare does the same. Outside a text that is given whole, `cutClean` takes off a sign or a joiner that a cut parted.

**Choices from the rows left to the build.**

- The sentence that says what a sign stands for is `SIGN_SAYS` of the same module. An issue's record says it before `## Body`, a batch's record before `## Findings`, and a prompt once before what it explains, each only where a sign was written there. `gainsSign` reads that from the text itself, so a text whose author typed `⟨U+200B⟩` has no record say it (judged against H1 of `frame/design.md`, which has a text with no such character stay as it is).
- `seenText` signs a letter's joiner where Unicode gives the letter to no script of its own, such as the micro sign or a mathematical letter, since no such letter needs one. The Arabic lengthening stroke, which Unicode shares among several scripts, keeps its joiner.
- The heading of the person's own line comment passes `cutClean` where it is cut and is otherwise as typed.

**Gaps of the frame filled.**

- The address of a handed check: a sign inside it would name another page, and the record's reader takes the address back from its line. `seenAddress` writes each unseen character of it as its percent-encoded bytes, which name the same page. The proofer reads it at `apps/desktop/src/daemon/comment-batch.ts`.
- A pull request's description in the prompt of a release's number counts its bytes with the signs in, as an issue's body does, since the bound of `docs/architecture.md` is on what the prompt holds. A body with line ends of two characters counts one byte less for each, which `apps/desktop/test/release-proposal.test.ts` now states.
- The sentence of the signs takes room in `issue.md`, so it is counted before a comment is kept, and the limit holds with it and without it.

**Each further statement of R1, R2 and R4 outside `docs/` that this phase rewrote.**

- R1: the header of `apps/desktop/src/daemon/issue-record.ts`, its comments on one comment's section and on the record's text, and the header of `apps/desktop/test/issue-record.test.ts`.
- R2: in `apps/desktop/src/daemon/comment-batch.ts` the comments on a handed comment, a handed check, a handed section, the heading, the record's writer and what its reader gives; in `apps/desktop/src/shared/protocol.ts` the comment on the message that hands a pull request's events; in `apps/desktop/src/daemon/check-output.ts` the comment on a handed check's failure; in `apps/desktop/src/daemon/chain/comments-prompt.ts` the comment on the prompt.
- R4: `apps/desktop/src/renderer/view/shown-command.ts` takes the characters and the sign from the shared module and says what it adds, the spaces of other widths.
- With the class of S5: the comments of `apps/desktop/src/daemon/release-proposal.ts`, `apps/desktop/src/daemon/release-number.ts` and `apps/desktop/src/daemon/release-opening.ts` on the texts they give, and in `docs/architecture.md` and `docs/architecture.ko.md` the paragraph on a release's proposal, which said an issue is given as `gh` reads it.

`apps/desktop/src/daemon/chain/prompts.ts` and its case in `apps/desktop/test/chain-prompts.test.ts` say of `issue.md` that it stands as `gh` gave it at the work item's creation. The sentence says which state of the issue the file holds, as the statements R1 marks as standing do, so it stays.

**The merge of the release branch.** The commit `b76e3a2a3` merged with no conflict. Both sides changed `docs/architecture.md`, `docs/product.md` and their Korean editions, in different paragraphs, and no file under `apps/desktop` was changed by both. What came in gives an agent no text of GitHub's.

**Each new case was seen red** against the code before the change, and each unit this phase adds against a break of it. The commands ran from `<root>`, the repository's top, and `S` stands for a scratch directory.

```
agentic red --from 29ac8bf23 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/issue-record.test.ts test/comment-batch.test.ts test/check-output.test.ts test/chain-prompts.test.ts test/release-proposal.test.ts test/release-number.test.ts test/release-opening.test.ts'" --timeout 1200 apps/desktop/src/daemon/chain/comments-prompt.ts apps/desktop/src/daemon/check-output.ts apps/desktop/src/daemon/comment-batch.ts apps/desktop/src/daemon/comment-stages.ts apps/desktop/src/daemon/issue-record.ts apps/desktop/src/daemon/release-number.ts apps/desktop/src/daemon/release-opening.ts apps/desktop/src/daemon/release-proposal.ts apps/desktop/src/shared/protocol.ts
agentic red: red (exit 1 with the paths as 29ac8bf23 holds them, exit 0 at HEAD 9d93bc008; 0 of 9 paths did not stand at 29ac8bf23, and 0 files of HEAD's were taken out; 56.9s)
```

The case of S12, the largest body GitHub takes, passes against the old code, whose record of it is shorter. It bounds what the signs add, so it is red against a longer sign:

```
agentic mutate apps/desktop/src/shared/unseen-text.ts --replace '- 1)} more`' '- 1)} more characters no one can see`' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/issue-record.test.ts -t \"S12\"'" --timeout 3600 --out S
red: the cases failed against the mutation (exit 1) (5.7s)
```

```
agentic red --from 29ac8bf23 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t \"a sign in the place of what a person cannot see\"'" --timeout 3600 apps/desktop/src/daemon/chain/comments-prompt.ts apps/desktop/src/daemon/check-output.ts apps/desktop/src/daemon/comment-batch.ts apps/desktop/src/daemon/comment-stages.ts
agentic red: red (exit 1 with the paths as 29ac8bf23 holds them, exit 0 at HEAD 1efd3fd5b; 0 of 4 paths did not stand at 29ac8bf23, and 0 files of HEAD's were taken out; 31.2s)
```

```
agentic mutate apps/desktop/src/shared/unseen-text.ts --replace 'kept ?? signOf(run)' 'signOf(run)' --replace 'text.replace(/\r\n?/gu, "\n")' 'text.replace(/\r\n/gu, "\n")' --replace '(?!\\p{C})\\p{Extended' '\\p{Extended' --replace '[\\u200B-\\u200D](?!${UNSEEN})`' '[\\u200B-\\u200D]`' --replace '"Hangul", "Common", "Inherited"' '"Hangul"' --replace '(?!\\r)${UNSEEN}' '${UNSEEN}' --replace 'character.replace(/\p{Cs}/u, "\uFFFD")' 'character' --replace '.replace(/⟨(?:U(?:\+[^⟩\n]{0,24})?)?$/u, "")' '' --replace '.replace(new RegExp(`(?:${UNSEEN})+$`, "u"), "")' '' --replace 'seenText(text) !== lineFed(text) && ' '' --replace ' && /⟨U\+[0-9A-F]{4,6}/u.test(given)' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/unseen-text.test.ts test/view-repository-setup.test.ts test/release-proposal.test.ts test/comment-batch.test.ts'" --timeout 900 --out S
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (117.5s)
```

```
agentic mutate apps/desktop/src/renderer/view/shown-command.ts --replace '|(?! )\\p{Zs}' '' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-repository-setup.test.ts'" --timeout 900 --out S
red: the cases failed against the mutation (exit 1) (51.7s)
```

```
agentic mutate apps/desktop/src/daemon/issue-record.ts --replace 'oneLine(seenText(issue.title))' 'oneLine(issue.title)' --replace 'fenced(seenText(issue.body))' 'fenced(issue.body)' --replace 'fenced(seenText(comment.body))' 'fenced(comment.body)' --replace 'gainsSign(issue.title) || gainsSign(issue.body)' 'false' --replace 'shown.slice(0, kept.length).some' 'shown.some' --replace '(signed || shown.some(({ body }) => gainsSign(body)) ? bytes(says) : 0)' '0' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/issue-record.test.ts'" --timeout 900 --out S
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (114.8s)
```

```
agentic mutate apps/desktop/src/daemon/comment-batch.ts --replace 'name: seenText(name)' 'name' --replace 'seenAddress(link)' 'link' --replace 'text: seenText(comment.text)' 'text: comment.text' --replace 'null : seenText(comment.hunk)' 'null : comment.hunk' --replace 'given.comments.some(gains)' 'given.comments.length > 0' --replace 'unfenced(text).includes(SIGN_SAYS)' 'text.includes(SIGN_SAYS)' --replace 'cutClean(first.slice(0, HEADING_CHARS).join(""))' 'first.slice(0, HEADING_CHARS).join("")' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/comment-batch.test.ts'" --timeout 900 --out S
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (70.7s)
```

```
agentic mutate apps/desktop/src/daemon/check-output.ts --replace 'const name = seenText(check.name);' 'const name = check.name;' --replace 'seenText(each.name) === name' 'each.name === name' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/check-output.test.ts'" --timeout 900 --out S
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (23.7s)
```

```
agentic mutate apps/desktop/src/daemon/chain/comments-prompt.ts --replace 'given.signed === true || ' '' --replace ' || kept.some(({ failure }) => gainsSign(failure.text))' '' --replace 'fenced(seenText(failure.text), "text")' 'fenced(failure.text, "text")' --replace '`${seenText(check.name)}\`' '`${check.name}\`' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/chain-prompts.test.ts'" --timeout 900 --out S
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (132.7s)
```

```
agentic mutate apps/desktop/src/daemon/release-proposal.ts --replace 'const body = seenText(text);' 'const body = text;' --replace 'kept = cutClean(kept);' '' --replace 'title: seenText(title)' 'title' --replace 'labels: labels.map(seenText)' 'labels: [...labels]' --replace 'gainsSign(body, text)' 'gainsSign(body)' --replace 'changes.some(({ signed }) => signed === true) ? [SIGN_SAYS, ""] : []' '[]' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/release-proposal.test.ts test/release-number.test.ts'" --timeout 900 --out S
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (151.4s)
```

```
agentic mutate apps/desktop/src/daemon/release-opening.ts --replace '"${seenText(milestone.title)}"' '"${milestone.title}"' --replace 'fenced(seenText(written), "text")' 'fenced(written, "text")' --replace 'gainsSign(milestone.title) || gainsSign(written) ? [SIGN_SAYS] : []' '[]' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/release-opening.test.ts'" --timeout 900 --out S
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (53.5s)
```

```
agentic mutate apps/desktop/src/daemon/comment-stages.ts --replace 'comments, signed, drafts' 'comments, drafts' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts -t \"a sign in the place of what a person cannot see\"'" --timeout 3600 --out S
red: the cases failed against the mutation (exit 1) (20.8s)
```

The one mutant that survived wrote half of a pair in a check's address without the character a browser writes for it. `1efd3fd5b` added the assertion, and the same break is red against it:

```
agentic mutate apps/desktop/src/shared/unseen-text.ts --replace '.replace(/\p{Cs}/u, ' '.replace(/\p{Nl}/u, ' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/unseen-text.test.ts'" --timeout 3600 --out S
red: the cases failed against the mutation (exit 1) (3.5s)
```

**The runs of the *Verified by* cell**, at `b76e3a2a3`, with the files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths `git diff --name-only origin/release/next HEAD -- apps docs` named.

- `node scripts/test-in-electron.mjs <the listed files that are no built-app file>`: `Test Files  1 failed | 416 passed | 5 skipped (422)`. The failure is `apps/desktop/test/ready-setup-run-pty.test.ts`, the case "ends the shell and the job it leads once the command runs past its bound, fails with the bound's sentence, and keeps the most memory the run read", whose message is `AssertionError: expected [ { …(13) } ] to match object [ { name: 'Ready worktree', …(1) } ]`: the run held no reading of the shell's memory. The phase changes nothing of that run, and the file run alone after it passed, `Tests  3 passed (3)`.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: `Test Files  80 passed | 13 skipped (93)`.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-line-comments.test.ts`, at `1efd3fd5b`: `Tests  19 passed (19)`.
- `pnpm run typecheck` and `node scripts/documents-check.mjs`: exit 0.

Cases that drive another program: none in `apps/desktop/test/daemon-line-comments.test.ts`: a daemon in the case's own process, whose answers and lists each read waits for; `apps/desktop/test/unseen-text.test.ts`, `apps/desktop/test/issue-record.test.ts`, `apps/desktop/test/comment-batch.test.ts`, `apps/desktop/test/check-output.test.ts`, `apps/desktop/test/chain-prompts.test.ts`, `apps/desktop/test/release-proposal.test.ts`, `apps/desktop/test/release-number.test.ts`, `apps/desktop/test/release-opening.test.ts`: units called in the case's own process
