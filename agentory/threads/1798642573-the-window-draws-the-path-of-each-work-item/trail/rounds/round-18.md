# Review round 18: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 0ae4ecc83280c99b668a6b0cd0df7d5fa33b385e, fixes d9fbcac5b..c98c1a971
```

The round reads the fix pass of round 17, and the rules on lines 395, 474 and 476 of both editions of `docs/architecture` whole, sentence by sentence. The three closes hold. One Korean sentence is open, in the words round 17 proposed for it.

## Findings

### 1. The Korean rule on a merged part's place ties "after the fixes" to a newer review, and says nothing plain of the usual branch, which has none

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.ko.md:395`
evidence: executed `git grep -n -F '더 새 리뷰' -- docs apps/desktop/src`; read `apps/desktop/src/shared/path-short.ts:129`, `docs/architecture.md:395`
regression: round-17#3
```

Why it matters: the unit is the sentence on the group's place, and the fix pass took its words from round 17's own replacement, so the defect is that replacement's. "그 리뷰의 수정이 더 새 리뷰보다 먼저 있으면" asks that the fixes stand before a newer review. Where the branch holds no newer review, as in this work item, whose branch holds reviews 1 to 8 of the first part, the condition can be read as not met, and the group would stand between the review and its fixes. `olderThanPart` takes the fixes there, since it looks for them to the end of the steps where no newer review follows. The English says it right: "after its fixes where no newer review stands between". The frame has the fixes stay behind the group only "where a newer review of the branch stands before them". The command printed this one line.

The replacement says what the English says, and names the review's fixes, so they are not read as those inside the group. In place of "그 리뷰의 수정이 더 새 리뷰보다 먼저 있으면 그 수정 뒤에 섭니다.":

```text
그 리뷰와 그 리뷰의 수정 사이에 더 새 리뷰가 없으면 그 수정 뒤에 섭니다.
```

```aicd
verdict: fixed ee70680f1
answer: The Korean sentence takes the round's words and says what the English one does.
location: `docs/architecture.ko.md`
```

## Confirmations

```aicd
confirms: round-17#1
```

What holds: both editions say that a dotted line goes back to the earlier review and none stands inside a group, and count no line. H4 of `frame/design.md` gives the edge to each pair of nodes, as `returnLines` does.

```aicd
confirms: round-17#2
```

What holds: both editions claim of a commit's message only that a word becomes no mention and no number of a GitHub issue. `drawnText` writes each `#`, each `@`, the hyphen of `GH-12` and the colon of an address as an entity, so the source holds neither.

```aicd
confirms: round-17#3
```

What holds: "can hold" and "가지고 있을 수 있습니다" are true of a branch cut before the part's first review, and the Korean no longer places the group after fixes of its own. What its new words leave unclear is finding 1.

What matched: every other sentence of the three rules, in both editions, against `readPath`, `composed`, `olderThanPart`, `baseCopies`, `readGateLines`, `pathSection`, `drawnText`, `withSection`, `withSections` and `pullRequestBody`. Each edition says what the other says.

What matched: the diff changes documents and records alone, so it touches no seam and owes no break.

Cases that drive another program: none, since the diff changes no test file and no test helper

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the lint at the target | `apps/desktop` | the broad run |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F '더 새 리뷰' -- docs apps/desktop/src` | the one line of finding 1 |
