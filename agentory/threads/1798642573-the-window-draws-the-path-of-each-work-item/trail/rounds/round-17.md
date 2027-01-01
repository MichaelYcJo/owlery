# Review round 17: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: d9fbcac5b3e2206a67ab033fc71aa00c26a7ea6e, fixes 7de93c56f..d9fbcac5b
```

The round reads the commit that repairs the six places the inspection at `026e6c7e2` withheld on. Round 16 closed nothing and left nothing open, so no finding waits for an answer. The comment of `ASKS_DRAWN` and the two lines of `changelog.md` say what the code does. Each of the three places of `docs/architecture.md`, with its Korean twin, still holds one clause that the code or GitHub contradicts in a state.

## Findings

### 1. The rule on the body says that two steps share a dotted line of their own, and the drawing gives one line to several pairs where a group holds the reviews

```aicd
severity: must
kind: unforeseen defect
location: `docs/architecture.md:474`, `docs/architecture.ko.md:474`
evidence: executed `git grep -n -F -e 'pair of steps' -e '두 단계 사이에 점선' -e 'pair of nodes' -- docs apps/desktop/src` and `node test_tmp_lines.cjs`
regression: round-16
```

Why it matters: the new clause says "one line for a pair of steps", and the Korean edition "두 단계 사이에 점선을 하나 긋고". `apps/desktop/src/daemon/path-section.ts:108` (`returnLines`) says and does otherwise: "one for each pair of nodes". It keys a line by the two nodes, and a group is one node. With a merged part that holds reviews 1 and 2, and a review 3 whose problems go back to both, the drawing holds one line, `s4 -.->|"came back"| s2`, for two pairs of steps. That is no rare state: the group of a merged part stands in whole drawings too. It is `must` since two sentences of the tree disagree.

The frame's H4 gives the edge "one for each pair of steps" too, and the build gives one for each pair of nodes. The fix pass brought the clause in to narrow "each problem", and the sentence holds without it. The command printed the two lines of the documents and the comment of `returnLines`, which is right.

English, in place of "with dotted lines back from a review to the earlier reviews its problems go back to, one line for a pair of steps and none inside a group.":

```text
with dotted lines back from a review to the earlier reviews its problems go back to, but none inside a group.
```

Korean, in place of "리뷰의 문제가 앞선 리뷰로 되돌아가면 두 단계 사이에 점선을 하나 긋고, 한 묶음 안에서는 긋지 않습니다.":

```text
리뷰의 문제가 앞선 리뷰로 되돌아가면 그 리뷰로 점선을 긋고, 한 묶음 안에서는 긋지 않습니다.
```

```aicd
verdict: fixed c98c1a971
answer: Both editions take the round's words, which count no line. H4 of the frame now gives the edge to each pair of nodes, as the nit asks.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md`
```

### 2. The rule on a person's words names a commit's id as the one thing GitHub links in a commit's message, and GitHub links a repository's own references there too

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:476`, `docs/architecture.ko.md:476`
evidence: executed `git grep -n -F -e 'That holds in the source' -e '그림의 소스에서도' -- docs apps/desktop/src` and `node test_tmp_lines.cjs`; read `apps/desktop/src/daemon/path-section.ts:54`
```

Why it matters: the sentence says that no word becomes a link in the source "but for a commit's id", and the Korean edition "커밋의 ID만은". A repository can name a prefix of its own, such as `ABC-`, and GitHub then turns `ABC-12` into a link in issues, pull requests, commit messages and the texts of releases, as its page *Configuring autolinks to reference external resources* says. `drawnText` leaves `ABC-12` as it is, since `SIGNS` writes a hyphen as an entity behind `GH` alone. Owlery writes the bodies of any repository, so such a prefix is an everyday state.

What links GitHub makes of a commit's message is not Owlery's to list. What the code does hold there is that a word names nobody and is no number of a GitHub issue: `#`, `@`, the colon of an address, the full stop of `www.` and the hyphen of `GH-12` are entities in the source as well. The sentence holds when it says that alone. The command printed the one line of each edition. The header of `path-section.ts` claims only the three signs and stays.

English, in place of "That holds in the source as well, but for a commit's id, which GitHub links in a commit's message: a squash merge can write the body into one, where nothing is drawn.":

```text
A squash merge can write the source into a commit's message, and there such a word becomes no mention and no number of a GitHub issue either.
```

Korean, in place of "그림의 소스에서도 그렇지만, 커밋의 ID만은 GitHub가 커밋 메시지에서 링크로 만듭니다. 스쿼시 머지가 본문을 커밋 메시지에 쓸 수 있고, 거기서는 아무것도 그려지지 않습니다.":

```text
스쿼시 머지는 그림의 소스를 커밋 메시지에 쓸 수 있는데, 거기서도 그런 말은 사람을 부르는 말이나 GitHub의 이슈 번호가 되지 않습니다.
```

```aicd
verdict: fixed c98c1a971
answer: Both editions take the round's words: the rule says what a person's word does not become in a commit's message, and lists no link of GitHub's.
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. The rule on a merged part's place says that every branch cut early holds reviews of that part, and its Korean edition can be read as placing the group after its own fixes

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:395`, `docs/architecture.ko.md:395`
evidence: executed `git grep -n -F -e 'holds some of its reviews itself' -e '리뷰 일부를 스스로' -- docs apps/desktop/src` and `node test_tmp_lines.cjs`; read `apps/desktop/src/shared/path-short.ts:129`
regression: round-15#1
```

Why it matters: "A branch cut from a part before that part was done holds some of its reviews itself" is wrong of a branch cut before the part's first review. Such a branch holds none, `olderThanPart` answers 0, and the group stands after the plan. The sentence came with `a44017ab0`, the fix of round 15's finding 1. The frame says only "as where it was cut before that part was done", which claims nothing of every such branch.

In the Korean edition, the sentence now names "묶음에 있는 수정" and then says that the group stands after "그 수정". The nearest fixes are those inside the group, so the sentence reads as if the group stood after its own steps. The English "its fixes" are the review's. The replacement names them once.

The rest of both sentences holds: a review that fixes in the group answer counts as older (`step.number + 1`), and the fixes are sought before the next newer review alone.

English, in place of "holds some of its reviews itself":

```text
can hold some of its reviews itself
```

Korean, in place of "그 부분의 리뷰 일부를 스스로 가지고 있습니다.", and in place of "묶음은 그중 마지막 리뷰 뒤에 서고, 그 사이에 더 새 리뷰가 없으면 그 수정 뒤에 섭니다.":

```text
그 부분의 리뷰 일부를 스스로 가지고 있을 수 있습니다.
묶음은 그중 마지막 리뷰 뒤에 서고, 그 리뷰의 수정이 더 새 리뷰보다 먼저 있으면 그 수정 뒤에 섭니다.
```

```aicd
verdict: fixed c98c1a971
answer: Both editions take the round's words, in the sentence on the branch cut early and in the Korean sentence on the group's place.
location: `docs/architecture.md`, `docs/architecture.ko.md`
```

## Confirmations

What matched: the comment of `ASKS_DRAWN` (`apps/desktop/src/daemon/path-section.ts:39`) against `nodeText`. A group with neither a phase nor a review takes the words of its last step, and where that is a question, neither its words nor its answer is cut.

What matched: `changelog.md:6` against `shortNodes`, which gives way on each side of a merged part, so the oldest steps can stand as two nodes of the name "Earlier steps". `changelog.md:9` against `returnLines`: a line stands only between two nodes, and "steps that stand apart" holds for a step in a group and one outside it.

What matched: the signs of `docs/architecture.md:476` and its twin against `NAMES`. Each name gives its own sign but `sim` and `hyphen`, which give U+223C and U+2010.

What matched: no other statement in `docs`, `apps/desktop/src`, `changelog.md`, `user-flow.md` or `frame/design.md` still says one of the six old things, but for the nit below and the strip's own cut, which the diff does not touch. The group's rule among the steps' order says all the code does, and the row of *Rule changes* leaves the fixes out. The search goes by the facts' words and is a sample.

What matched: the diff changes one comment under `apps/desktop/src` and no behaviour, so it touches no seam and owes no break.

`case-candidates.mjs --new origin/release/next` prints one line, `path-section.test.ts:142` with four cases of `paths.test.ts` and `protocol.test.ts`. The case stands: they share the form of three comparisons over functions that share nothing.

Cases that drive another program: none, since the diff changes no test file and no test helper

## Nits

| What differs | Location |
|---|---|
| H4 gives a return's edge "one for each pair of steps", and the drawing gives one for each pair of nodes, where a group is one | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:209` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the lint at the target | `apps/desktop` | the broad run |
| That GitHub links a reference with a prefix of a repository's own in a commit's message, which its documentation says and no run of this round showed | `docs/architecture.md:476` | nobody: the replacement claims nothing of it |

## Probes

The probe is a bundle of the target's modules in the round's scratch.

| Command | Result |
|---|---|
| `node test_tmp_lines.cjs`: a part with reviews 1 and 2 and a review 3 that goes back to both | one dotted line, from review 3 to the group |
| the same: a branch that holds phases 1 and 2 and no review, and a part with reviews 1 and 2 | the group after the plan |
| the same: `drawnText` of a text with `ABC-12`, `0a4c110c8`, `GH-12`, `owner/repo#12`, `@name` and an address | the first two stay as they are, the other four hold an entity |
| `html.unescape` of Python over each name of `NAMES` | each gives its own sign but `sim` and `hyphen` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, one line, judged above |
