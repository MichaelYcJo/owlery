# Review round 4: 1798045724-a-build-that-waits-for-archived-work-starts

```aicd
target: 0ca879677, fixes bb419c141..0ca879677
```

The *watch* is the daemon's timed read of open pull requests, `apps/desktop/src/daemon/daemon-pull-request.ts`. The *look* is its list of a repository's open pull requests, `apps/desktop/src/daemon/pull-request-find.ts`.

Three of the four corrected texts hold. The sentence of line 493 on an archived work item is still false in a case, in both editions. The fixes changed documents, records and comments, and no line of code. This round's reading corrects two of mine: round 2 proposed the changelog's sentence on the newer work item and the *only* of line 493, and round 3 confirmed both.

## Findings

### 1. Line 493 says that the daemon begins no read for a work item already archived, and what was under way at the archive begins some

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:493`, `docs/architecture.ko.md:493`, `agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/frame/design.md`
evidence: executed `git grep -n -F -e 'the daemon begins a read of its pull request' -e '읽거나 찾기 시작합니다' -- docs agentory/threads/1798045724-a-build-that-waits-for-archived-work-starts/frame`; executed the first probe of *Probes*; read `apps/desktop/src/daemon/daemon-pull-request.ts:433`, `apps/desktop/src/daemon/daemon-pull-request-comments.ts:128`, `apps/desktop/src/daemon/pull-request-send.ts:154`, `apps/desktop/src/daemon/daemon-work-items.ts:511`
recurs: round-2#1
```

Why it matters: an agent reads the sentence as the rule, and would take a call of `gh` after an archive for a defect, or write a case that expects none. The sentence speaks of the daemon, and it holds of the timer's reads and of the look alone. Two acts begin a read after the archive, with no chain waiting:

- **A turn of the watch.** Once every read of the turn has ended, the turn starts the reads of comments and of failed checks' output that its reads owed, and neither start asks whether the work item was archived meanwhile. In the probe the comments read of the archived work item's pull request began 4 seconds after the archive was answered.
- **The pull request stage of a chain.** An archive ends the work item's sessions and its gate, and not this stage. The stage then reads the stored pull request before it opens one, and reads the one it sent. This was read and not run.

The words that hold name the timer's reads and the look, and say what an act under way can still do. "Can" is meant: a look under way at the archive begins no read, and a press of "Merge" is refused before the merge.

```md
<!-- docs/architecture.md:493, in place of "For a work item already archived, ... states." -->
The timer's reads and this look take in a work item already archived only while a resting chain waits for it, as the rule that opens **A work item's build waits until the pull request** states. A turn of the timer, a stage or a press that was under way at the archive can still call `gh` for its pull request.

<!-- docs/architecture.ko.md:493, in place of "이미 보관된 작업의 PR은 ... 그것을 정합니다." -->
이미 보관된 작업은 쉬는 체인이 그 작업을 기다리는 동안에만 타이머의 읽기와 이 찾기에 들어갑니다. **작업의 구현은, 설계가 그 작업보다 먼저 머지되어야 한다고 적은 작업마다** 로 시작하는 규칙이 그것을 정합니다. 보관할 때 이미 진행 중이던 타이머의 차례나 단계나 버튼 누름은 그 작업의 PR 때문에 `gh`를 더 부를 수 있습니다.
```

The `to` texts of `frame/design.md` `## Rule changes` quote both sentences and have to follow.

```aicd
verdict: fixed 2b7b95ddb
answer: the round's wording was pasted in both editions, and the frame's two rows follow
```

## Confirmations

What matched: the comment of `prerequisiteHold` gives the order of `PREFERRED`, with "no work item" before it for an issue that has none. For each of the 21 pairs of standings, in either order of the two work items, the sentence spoke of the one that stands first (*Probes*). An archived work item therefore comes after one that has not merged and is none of the later standings, and before one whose pull request was closed, whose chain stopped or whose route ended.

What matched: the changelog's second item holds without the deleted sentence. It speaks of the work item the sentence of the wait calls archived, whichever the order chose.

What matched: the comment of `startBringUp` holds. The watch takes the work items it reads and starts their reads in one step, so it begins none for one already archived. A look asks for the archive again as it hands a pull request on, so one under way at the archive began no read in the probe. A read under way goes on to its merge, since neither `owesMerge` nor `mergeWaits` reads the archive. The comment leaves out one case, and no sentence of it is false for that, so this is no finding: such a read can also ask for the start, neither `BringUpSubject.onTip` nor `whyNoChain` reads the archive, and the chain is then stopped by the run's first turn, before the merge, as that of a work item being deleted is (`turnOpens` through `whyNoRun`). "The chain of one that was archived meanwhile, is being deleted or lost its folder" would name it. This was read and not run.

What matched: no other sentence of the changelog or of `pr.md` has either fault. `pr.md`'s on the name of the pull request opens with "Where the waiting work item says that the other one was archived", so it claims nothing where the sentence speaks of another. The sentences on what Owlery does not read, look for, merge or write speak of "this read and this look", or of "the read and the look" this work adds, and not of what the watch had under way.

What matched: the items of `## Rule changes` applied to the documents of `origin/release/next` give the target's documents exactly, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 989 lines, as in the rounds before, and the fixes did not touch it.

The chains of findings, by the rules of `apps/desktop/role-bundle/agents/orchestrator.md`:

| Chain | Length | What a later finding would be |
|---|---|---|
| round-2#1, round-4#1 | 2 | One that recurs from round-4#1, on line 493 of either edition, would be the third |
| round-1#1, round-2#3 | 2 | One that recurs from round-2#3, in one of its four comments, `startBringUp`'s among them, would be the third |

No open finding stands at a chain's third, so the first signal does not hold. The second holds by its words, since round 3 had no finding and this round has one. That one is a sentence, and no code is open.

## Nits

| What differs | Location |
|---|---|
| M3 says that the watch makes no call of `gh` for an archived work item no resting chain waits for, and a turn under way at the archive makes one | `frame/design.md`, *User scenarios & acceptance*, M3 |
| "Owlery merges none today" of an archived work item, and a read of the watch under way at the archive can merge | `frame/design.md`, *Scope*, the item that opens "A merge Owlery makes for an archived work item" |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the lint and the typecheck | the whole tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_archive.test.ts` in the clone's `apps/desktop`, the first case: two work items with open pull requests read in one turn, the second's `gh pr view` held for 4 seconds, the first archived once its read was stored | the comments read of the first's pull request, `gh api graphql` with `number=1`, began 4 seconds after the archive was answered, with no chain waiting |
| the same run, its second case: `gh pr list` of a look held for 3 seconds and the work item archived meanwhile | the look ended with the list as its one call, and nothing was stored |
| the same run, its third case: `prerequisiteHold` over each pair of the seven standings in both orders | 21 pairs, each as `PREFERRED` orders them |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-pull-request.ts`: 989 lines, 978 at the merge base |
