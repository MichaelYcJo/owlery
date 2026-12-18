# Review round 1: 1797542318-the-merge-button-documents-say-disabled-on-a-moved-head

```iadd
target: 9fef0d291 against release/v0.10.2
```

The round read issue #1466, the four rewritten lines (`docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477`, `docs/design.ko.md:477`) against `apps/desktop/src/shared/merge-offer.ts#mergeOffer`, `apps/desktop/src/renderer/view/merge-pull-request.ts#mergeShown` and `apps/desktop/src/daemon/daemon-merge-pull-request.ts`, and then the work item's records. The state of `frame/design.md` G4, the way back with `Destination` `stop` that leaves the branch's head at a cleared commit GitHub does not hold, is carried from #1388's rounds through G1 and was not established again. This round established again what the view and the press do in that state, by its probe and by reading the code.

## Findings

### 1. The work item writes no changelog fragment, so release 0.10.2's note and this pull request's *What changed* leave the change out

```iadd
severity: should
kind: unforeseen defect
location: `agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head/changelog.md`, `agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head/gaps.md:12`
evidence: executed `git show --name-status --format= <settle>` for the settles 1ec25a4ba, 5f4919643, 7fef3ed91 and dc8c64943, comparing the work items whose `routing.md` each removed with those whose `changelog.md` it removed (13 of 13, 8 of 8, 11 of 11, 13 of 13); read `docs/roadmap.md:131`, `docs/aicd.md:105`, `frame/plan.md:50`, `gaps.md:12`
```

Why it matters: `docs/roadmap.md:131` builds a release's note from the release's changelog fragments, and `docs/aicd.md:105` names `changelog.md` as the entry in the next release's notes, which the pull request body carries whole under *What changed*. With no fragment, the 0.10.2 note says nothing of #1466. Release 0.10.1's own row (`docs/roadmap.md:82`) lists #1466 as left for later, so a reader of 0.10.2's note cannot tell that it was done. `agentic pr-body` writes that the fragment is absent where *What changed* should stand. Each work item routed in releases 0.8.0 to 0.10.1 carried a fragment, as the command on the `evidence:` line printed. `gaps.md:12` rests the omission on `frame/plan.md` *Operational impact*. That section answers whether the work needs a migration, a setting, a dependency or a version move. It does not answer whether the release's notes owe an entry, so it is no ground for leaving the fragment out. The fragment is the last phase's crafter's to write (`routing.md` `Implementation` `crafter`), and `gaps.md:12` goes with it.

```markdown
# Changelog: the merge button's documents say what the view compares, and that a move of the branch's head alone leaves "Merge" pressable

Issue #1466. `docs/design.md` and `docs/product.md` said "Merge" stands disabled where `docs/aicd.md` *What holds for every workflow* item 7's condition on the commit the pull request stores as sent would refuse a press. Item 7 states that condition on the branch's head, which the view does not read, so after the way back to a cleared inspection with `Destination` `stop` the window drew "Merge" pressable where the documents said it was disabled.

- **The documents name the view's own comparison.** At a cleared head, "Merge" stands disabled where item 7's condition on the work item's chain would refuse a press, or where the pull request's head on GitHub, as Owlery last read it, is not the commit the pull request stores as sent, so the body does not carry the inspection.
- **They say once that the button does not compare GitHub's head with the branch's head.** Where only the branch's head moved past GitHub's, "Merge" stays pressable and the press refuses, naming both heads.
- **Both Korean editions say the same.** No code, stored file or message changes.
```

The `gaps.md` line then reads, in place of the sentence on `changelog.md`:

```markdown
Nothing of the frame's scope.
```

```iadd
verdict: fixed 3f570c4a2
answer: Wrote `changelog.md` from the round's paste-ready entry, with the second bullet extended by the clause the frame's *What the daemon could do beyond the issue* item 2 asks, and replaced the `gaps.md` sentence on `changelog.md` with "Nothing of the frame's scope." The fix reads no mechanism and adds no unit. The read of the range ran at 3f570c4a2 as `agentic range <item> --from 9fef0d291 --out <scratch>/range.txt`, which wrote 163 lines, and the read reached the last line. It shows no statement HEAD contradicts. The same commit corrects the nits: the G2 probe row of `gaps.md` closes on the round's probe, and the screenshot run (command, 198 s, no shot changed) stands in `gaps.md` `## Not done`. The `Status` cell of `frame/plan.md` is the orchestrator's.
```

## Confirmations

What matched: whether the change does what the issue asks. Both *Done when* items hold in all four lines, read at `docs/product.md:112`, `docs/product.ko.md:112`, `docs/design.md:477` and `docs/design.ko.md:477`. Each names the view's comparison, GitHub's head as Owlery last read it against the stored commit, and cites item 7 for the condition on the chain alone. Each says once that the button does not compare GitHub's head with the branch's head, and that a move of the branch's head alone leaves it pressable while the press refuses. Against the code: `merge-offer.ts:87-90` refuses a cleared head on `pullRequestRetry` and on `head !== pushed` and reads no commit of the branch's head, and `merge-pull-request.ts:88` and `:94` disable the button on `refused` alone. The press reads the branch's head at `daemon-merge-pull-request.ts:153` and refuses at `:176` with a sentence naming both heads, after `:161` read the offer with GitHub's head taken as `pushed`. The round's probe (`## Probes`) ran `mergeOffer` and `mergeShown` in the issue's state and in the two refused ones, executed. `pushed` is the commit Owlery last sent with the body, `""` for a pull request found open, read at `apps/desktop/src/shared/protocol-github.ts:53`, which the sentences' gloss and `docs/aicd.md:247` state alike.

What matched: whether what worked before still works. The diff changes four lines of `docs/` and adds the work item's records, and no code. Each rewritten line stays one line, so no edition's count of lines opening with `#` or `|` moves, read in the diff. G5's search, run with the commit left out, printed no line (exit 1), executed. No other statement of the button's conditions outside the policy root needed a change: a search on "only the branch's head", "branch's head moved" and "GitHub's head is not" over `apps`, `docs` and both READMEs printed only the watch's wait, another subject, and `docs/roadmap.md:82`, a published release, executed. That search is a sample (contract rule 12).

What matched: whether the tests protect the change. The diff touches no code and no seam, so no break is owed. The press's half of the new sentence is held by the case "refuses, and merges nothing, where the pull request's head on GitHub is not the branch's head, naming both" at `apps/desktop/test/daemon-merge-pull-request.test.ts:270`, which the paragraph's `check:` line at `docs/product.md:113` names, read.

The view's half, "Merge" stays pressable where only the branch's head moved", is held by no case of that `check:` line, since `mergeOffer` takes no input of the branch's head. This round's probe shows it. The diff changed no behaviour there, so it is no regression test owed (`apps/desktop/test/merge-offer.test.ts`).

What matched: the two editions say the same at each place, read pair by pair. `docs/product.ko.md:112` gives the second case in two sentences where the English gives one, with the same facts.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.2` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.2` printed nothing (exit 0), executed. The diff names no machine path, user or host, by a search of the diff, executed.

## Nits

| What differs | Location |
|---|---|
| The row of the probe of G2 names the orchestrator, where the *Verified by* cell of phase 1 gives that run to the build. This round's probe ran it at the target (`## Probes`), so the row can close on it. | `agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head/gaps.md:7` |
| The *Status* cell of phase 1 reads `done`, where the phase's Status cell names the commit that closed it, `b9c420dd1`. | `agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The screenshot run the *Verified by* cell owes: `gaps.md:8` says its result stands in the hand-back, and no record the round reads holds it | `agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head/gaps.md:8` | the orchestrator |
| Whether the frame's second item of *What the daemon could do beyond the issue*, marked inside the scope and cheap (to say that the press's refusal tells the person to push the branch), was taken or left: no row of *Judgments of the run* records it, and the build does not write it | `agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head/frame/design.md` *What the daemon could do beyond the issue* | the orchestrator |
| The suite, the lint and the typecheck at the target, `unverified` (contract rule 2) | the broad run | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `test_tmp_moved_head.ts` in the round's scratch directory, importing `mergeOffer` and `mergeShown` from the worktree at the target and the fixture `LOGIN` of `apps/desktop/test/view-fixtures.ts`, bundled with the worktree's `apps/desktop/node_modules/.bin/esbuild --bundle --platform=node` and run with `node` | Inspection cleared at a new commit, GitHub's head and `pushed` both at the old one: offer `{"is":"cleared","github":null}`, button "Merge", `disabled: false`. GitHub's head read at the new commit and `pushed` at the old: `refused` with the sentence of `bodyStaleSays`, `disabled: true`. `pushed` empty, as for a pull request found open: the same refusal, `disabled: true`. |
| `git grep --no-color -n -o -P '<the pattern of frame/design.md G5>' -- docs ':!agentory/threads/1797542318-the-merge-button-documents-say-disabled-on-a-moved-head'` | no line, exit 1 |

Finding 1 stays open for a fix pass and the round that reads it. Once nothing stays open, what comes due is the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.
