# Review round 2: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 86a6f0dfa8e8e7b41a5e4c6f7f8321b4f0a6380c, fixes f0d32028e..86a6f0dfa
```

A verifying round over the fixes of round 1. The range holds a merge of the base, 041d1878b, which resolved nothing by hand: `git show 041d1878b` prints no change of its own.

## Findings

### 1. The rule on a release's close cites the rule on a removal by words that rule no longer opens with

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:697`
evidence: executed `git grep -n -F 'Owlery makes no write for a release' -- docs apps scripts`, read `docs/architecture.md:700`
regression: round-1#2
```

`docs/architecture.md:697` is the unit: the sentence that says when the close does not start a write. The frame's second row of `## Rule changes` gives the rule its opening. The fix 8054cc1b2 changed that opening to "Owlery opens, settles, merges and tags no release of a repository it no longer keeps", in the document and in the frame's row, and left the citation of the old one.

Why it matters: the rule on the close sends its reader to "the rule that opens "Owlery makes no write for a release"", and no rule of the document opens so. A session that builds on the close looks for the condition and finds none, though it is the one that keeps a removed repository from a merge. The command prints this one line. No case reads such a citation, so the broad gate passes over it. The Korean edition cites "Owlery는 더는 갖고 있지 않은 저장소", which its rule still opens with, so it needs no change.

```md
<!-- docs/architecture.md:697, in place of: or where the rule that opens "Owlery makes no write for a release" holds it. -->
or where the rule that opens "Owlery opens, settles, merges and tags no release" holds it.
```

```aicd
verdict: fixed b343ba81a
answer: The rule on a release's close cites the rule by the words it opens with now. The Korean edition matched already.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `release-removal.ts:51` answers from `liftedBy` where the last read found the pull request closed, and stands before the line that does not know. `release-removal.ts:52` takes the stored sentence of a merge asked for, so the next daemon gives the same answer. Both states of the finding ran at the target and gave the new sentences. Two unit cases and two cases of the daemon hold them, and a merge GitHub let go still reads as an open pull request.

The answer no longer says that Owlery asked GitHub to merge the release, and that is right. While the release's own pull request stands open, a late settle's merge that GitHub took stores the same sentence, `TOOK_SAYS`, which names no pull request. "Owlery does not know whether GitHub merged release 0.8.0 into main" claims nothing of what was asked. In that rare state it is more careful than it has to be, and it still sends the person to the right pull request.

```aicd
confirms: round-1#2
```
What holds: both editions of the rule, the changelog, `protocol.ts`, the heads of `release-removal.ts` and `removeRepository`, and the frame's row name what is held and leave the publish of a draft out. The one statement the fix missed is finding 1 above.

"Can still be carried out" is the true wording. Of two presses of "Publish" sent before the removal, the one whose read of the releases was under way published, and the one behind it answered "Owlery keeps no repository 1, so it publishes nothing."

```aicd
confirms: round-1#3
```
What holds: `daemon-release-removal.test.ts:213` gives the signature 6 seconds. The case passed with its signing program started 2 seconds late.

What matched: whether what worked before still works. The fix changes the words of one answer and no write, look or note.

`user-flow.md` was read edge by edge against the press. The refusal and the press again, the hold from the press on, the wait behind another change with the row unchanged, the refusal on another ground, the stop of an agent, and the seven answers follow `removeRepository`, `ReleaseRemovals.removal` and `leftSays`, in the state each edge names. One edge is worded wider than the code, which is a nit below. The frame's *User flow* names further flows, which the parts that change them owe.

Cases that drive another program:

- `apps/desktop/test/daemon-release-removal.test.ts` "says that it does not know whether GitHub merged the release where GitHub took the merge": the press stands on the stored sentence, shown reached by the wait on the release's `says`.
- `apps/desktop/test/daemon-release-removal.test.ts` "says so too where the daemon started again since": the first daemon's close stands on the stored sentence, shown reached by the same wait; the press stands on the next daemon's first read of the pull request being held, shown reached by `w.held("view")`; the read of the merges stands on the end of that read, shown reached by `readEnded`.
- `apps/desktop/test/daemon-release-removal.test.ts` "says that the pull request was closed where the person closed it": the press stands on the daemon having read it closed, shown reached by the wait on `liftedBy`.
- `apps/desktop/test/daemon-release-removal.test.ts` "is refused while the person's signing program holds the tag": the press stands on the program having started, shown reached by the wait on the file it writes; the press again stands on the signature's end, shown reached by `removedAtLast`; the reads of the tag stand on that answer.
- none in `apps/desktop/test/release-removal.test.ts`: units called in the case's process.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named the three files round 1 judged, at the counts they had, and the fixes changed none of them.

## Nits

| What differs | Location |
|---|---|
| The edge "GitHub was asked to merge it, with no answer read that it did" also covers a merge GitHub refused or let go, for which the app names the open pull request. "Owlery does not know whether GitHub merged it, or still will" says what the code asks | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/user-flow.md:44` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified` | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_publish.test.ts test/test_tmp_removal.test.ts -t "PROBE\|signing program\|started again since\|person closed it\|does not know whether"` in `apps/desktop`, on copies of `daemon-publish-draft.test.ts` with a case of two publishes and a removal, and of `daemon-release-removal.test.ts` with `sleep 2` before the signing program's `touch` | 5 passed. The removal answered `done`, the first publish `draftReleasePublished`, the second "Owlery keeps no repository 1, so it publishes nothing.", with one call of `gh release edit` |
| `git grep -n -F 'Owlery makes no write for a release' -- docs apps scripts` | One line, `docs/architecture.md:697` |
