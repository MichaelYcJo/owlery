# Inspection: 1798349686-a-roles-words-close-no-issue

The inspection of the work item's second pull request, phase 3. #2151, the first, holds phases 1, 2 and 4.

## Claims re-run

The runs stood in a clone at `ea51dd3bd`, which the work item's records alone follow. Nothing was sent to GitHub.

| Claim | Source | Command | Result |
|---|---|---|---|
| What a merge hands on: GitHub's own message where it closes nothing more, a rebase left alone, an empty subject or a missing description not read, the subject and the body quieted as one text, the method named as GitHub names it | `trail/phases/phase-3.md` *The cases shown able to fail* | `agentic mutate apps/desktop/src/daemon/merge-message.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs --bail 1 test/merge-message.test.ts test/quiet-text.test.ts test/closing-issues.test.ts"`, 7 breaks | holds: 7 red |
| An issue the description closes is left alone, whatever its repository's case, and the title is quieted by the same function | the same | the same on `quiet-text.ts`, 3 breaks | holds: 3 red |
| What the description closes is read in every repository, and `closingIssues` keeps its result | the same | the same on `closing-issues.ts`, 3 breaks | holds: 3 red |
| The watch's and a press's merge hands `gh` the changed message with the head it judged, and makes no merge where the message was not read | the same, the breaks of `merge-ask.ts` | `askMerge` bundled at the base, at HEAD and with each of the two seams taken out, over a scratch repository and a stand-in for `gh`, in place of `merge-ask.test.ts`, which the broad run ran | holds: the base hands no message; HEAD hands the subject, and the body on the standard input, for a squash and a merge commit; a rebase reads nothing; a failed read makes no merge; each break changes that |
| The message changes in the backticks alone | `trail/rounds/round-4.md` *Probes* | five messages of the inspector's own through `messageOf`: a reference on the next line, CRLF with a trailer, a body that opens with empty lines, an address with an anchor, `GH-12` and another case of the repository's name | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A pull request that Owlery opens or whose body it writes anew closes the issues its own first part names, and no other. Text of a role in it closes nothing and notifies nobody | #2151 for the body, the title and the release's body; here `merge-message.ts`, and the two callers of `github.ts#mergePullRequest`, `merge-ask.ts` and `release-merge.ts`, of `apps/desktop/src/daemon` | holds: the first quiets what the body and the title hold, and this one the message of every merge Owlery makes at once. What is left is a commit GitHub writes itself, on its page or in a merge queue, and the branch's own commits. No call of Owlery's reaches those; the body names the commits, and the changelog says what to read |
| The text still reads as the role wrote it, a code span or a place in it among them | `quiet-text.ts#quietText`, which this diff does not change | holds. In a merge's message only the reference gains backticks |
| A case holds each part of the body that carries a role's text, with a keyword, a reference by address and a mention | `pull-request-sections.test.ts` and `release-close.test.ts` of #2151; `merge-message.test.ts`, `merge-ask.test.ts` and `release-merge.test.ts` here | holds, with a message that is the body and its closing word in code among them |
| The comments: a comment and indented code close nothing, an address closes, of a list the first alone, a quoted line closes | `closing-issues.ts#issuesClosed` | holds: the reader's answer for the own repository is as it was |

Each sentence of `changelog.md`, its title too, was read against HEAD, and each holds. The new rule of `docs/architecture.md`, its Korean twin and the two sentences changed beside it hold too.

## Notes

No note.

```aicd
target: c306fb73251d3d24bc5926d94ebe3449f949da04 against f9d9b6db49c4fc2532bf837bd417874517d755e6
Verdict: cleared
```
