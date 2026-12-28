# Review round 4: 1798314456-the-persons-git-configuration-is-met

```aicd
target: eec241802738c0554cb6b00445dde1c80291e95a, fixes d67e9658c2224a493755515e5d55a0045d531539..eec241802738c0554cb6b00445dde1c80291e95a
```

The range holds the fix pass `f3f832601` and `eec241802`, which changed the records alone. It holds no merge of the base.

## Findings

### 1. The rule now gives a wrong reason for why the signing program is not asked at each read

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:682`, `docs/architecture.ko.md:682`
evidence: read `docs/architecture.md:682`, `docs/architecture.ko.md:682`; executed `git grep -nE "For the same reason the program|같은 까닭으로 읽을 때마다" -- docs`
regression: round-3#1
```

Why it matters: the unit is the rule that opens "The commits of a release's settle are signed". The frame's third row of `## Rule changes` asks it to say that a failed signature is tried again at a growing distance, the fix added a sentence before the one that says why, and the defect came from where round 3's own text told the fix to put it. The added sentence ends "since a settle pushed unsigned stays unsigned, also once the setting is on again". The next one goes on "For the same reason the program is not asked at each read". The reason meant is two sentences back: the signing program may ask the person. As it reads now, the document gives another reason, which does not explain the waits, and a session that weighs changing them would judge by it. Nobody who uses the app meets it. The `git grep` printed the two editions and nothing else.

```text
docs/architecture.md, in place of "For the same reason the program is not asked at each read:":
Since the signing program may ask the person, it is not asked at each read either:

docs/architecture.ko.md, in place of "같은 까닭으로 읽을 때마다 그 프로그램을 띄우지 않습니다.":
서명 프로그램이 사람에게 물을 수 있으므로, 읽을 때마다 그 프로그램을 띄우지도 않습니다.
```

```aicd
verdict: fixed 414dcff53
answer: Both editions take the text of the finding.
```

## Confirmations

```aicd
confirms: round-3#1
```
What holds: the settle's sentence ends with the warning (`apps/desktop/src/daemon/release-settle.ts:321`), and the tag's does not, which `apps/desktop/test/daemon-release-signature.test.ts:314` holds whole. `UNSIGNED` holds the settle's sentence whole. The round's probe gave what it gave before, and each statement of the way on now says that: both editions of `docs/architecture.md`, `changelog.md:21` and `:24`, `frame/design.md:34`, `gaps.md:14` and the last item of #2065's *Done when*, read on GitHub. A signed settle comes after a new commit on the release's branch with the earlier pull request closed. The two places the fix added are right too: H3 says what the two sentences say, and the box of `user-flow.md` speaks of the settle alone. The deferral to #2006 now stands, since its ground names each way into the case.

```aicd
confirms: round-3#2
```
What holds: the case waits for the row's sentence (`apps/desktop/test/daemon-release-signature.test.ts:153`), which is kept once `pr create` has ended, and passes with the stand-in 2 s slower before it keeps the body.

What matched: whether the change does what the issue asks and what worked still works. The code of the fix is one parameter with an empty default, so the tag's sentence is the text it was, and one argument at the settle's. Neither changes a decision.

What matched: whether the tests protect the fix. The one seam is the argument `settleSays.unsigned` hands to `signatureSays`, and the build's break of it is red by its claim: `UNSIGNED` is compared whole, and five cases wait for it.

What matched: the row on the first pull request's prefix left `frame/plan.md` and takes nothing with it. That pull request has merged, and no other record cites the row.

Cases that drive another program:
- `apps/desktop/test/daemon-release-signature.test.ts` "pushes the settler's commit alone, signed": the reads of the commit at lines 154 and 155 and of the body at line 156 stand on the settle pushed and its pull request opened, shown reached by the wait for the row's sentence at line 153

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the head, labelled `unverified` in the closing memo | `agentory/threads/1798314456-the-persons-git-configuration-is-met/gaps.md` *Not verified* | the orchestrator, at the broad run |

## Probes

Each was run in a clone in the round's scratch folder, at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts test/test_tmp_left_out.test.ts`, with `sleep 2` in the stand-in for `gh` between the note of `pr create` and the keeping of its body | 19 passed, the case of round 3's finding 2 among them |
| `test_tmp_left_out.test.ts` in that run, written again from round 3's rows | as in round 3: with the setting on again the unsigned branch stood and no signing program started, with the branch deleted and its pull request closed the settle stopped, and a new commit on the release's branch brought a signed settle |
| `node scripts/documents-check.mjs` | passed, 8 documents |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no file and no line |
