# Review round 5: 1797934796-a-delegated-merge-waits-while-its-release-closes

```aicd
target: 4bad62e9e, fixes bd3b2888e..4bad62e9e
```

## Findings

### 1. The sentence on the failed read that lifts the hold says it does so in states where the hold stands

```aicd
severity: should
kind: acted-on record
regression: round-4
location: `docs/architecture.md:559`, `docs/architecture.ko.md:559`, `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/changelog.md:9`
evidence: read `apps/desktop/src/daemon/daemon-release-settle.ts#startSettle`, `apps/desktop/src/daemon/release-settle-judgment.ts#judgmentRead`, `apps/desktop/src/daemon/daemon-release-close.ts:407`; read `trail/rounds/round-3.md`, *Probes*, L
```

The sentence is the unit. The frame's A7 says that a failed read leaves the hold standing, and the commit names #1837's exception to that. It leaves out two of the exception's conditions, so it claims more than the state holds.

Why it matters: the second inspection was withheld for a sentence of this paragraph that is false in some state, and this one is too. It says that in an `open` release whose settle's pull request was closed, a failed read of a delegated work item's merge "does lift" the hold. The code lifts it only where both of these hold as well:

- **The settle still has something to do that the close does not wait for**, such as a `gaps.md` in the form before this one. With nothing left to do, `judgmentRead` is false and `startSettle` returns before it reads that the pull request was closed. Where the close does wait for it, the closed pull request lifts the hold with no failed read.
- **The work item is not the release's own, and its pull request is open.** Work of the release that has not merged makes `workMerged` false, and `startSettle` returns first.

Probe L of round 3 refused the read in an `open` release beside a closed settle, once with work of the release and once with work of none, at a tip with nothing left to settle. The hold stood both times. The second inspection's lift had both conditions, and #1837 names the first.

The changelog can stay short: "can" makes it true.

```text
docs/architecture.md, in the place of the sentence that opens "One failed read does lift it":
One failed read does lift it (issue #1837): in a release that reads `open`, whose settle's pull request for the branch's tip was closed while that settle still had something to do that the close does not wait for, one where git cannot read whether Owlery has the merge of a delegated work item that is not the release's and whose pull request is open.

docs/architecture.ko.md, in the place of the two sentences that open "다만 실패한 읽기 가운데 하나는":
다만 실패한 읽기 가운데 하나는 이를 풉니다(이슈 #1837). `open`으로 읽히는 릴리스에서, 브랜치의 끝 커밋에 대한 settle에 닫는 일이 기다리지 않는 할 일이 남았는데 그 settle의 PR이 닫혔고, 이 릴리스의 것이 아니면서 PR이 열려 있는 맡긴 작업의 머지가 Owlery의 것인지를 git이 읽지 못한 때입니다.

changelog.md, in the place of the sentence that opens "One failure lifts it":
One failure can lift it (#1837): in an open release whose settle's pull request was closed, where git cannot read whether the merge of a delegated work item is Owlery's.
```

```aicd
verdict: deferred #1837
answer: The chain reached its third finding, so this pass fixes no `should`. The wording was committed at b392155ad and taken back by the commit after it. #1837 holds the two conditions the sentence leaves out, and its fix takes the sentence away.
```

## Confirmations

What matched: the sentence on the rename, in both editions and in `changelog.md`. After a rename in the window the head's routing names the old branch until the commit, and `readsAsOwlerys` finds none for the new name. "By its routing" is right, since a merge kept in the window still holds the close. It names every such rename and not the refused commit alone, which is what the code does.

What matched: both editions say the same in each of the two sentences.

What matched: the row of `frame/plan.md`, and #1837's text, which names both states as the second inspection reproduced them and asks that the sentences go with the fix.

What matched: no other sentence of the documents needs a change for the two states.

- `docs/aicd.md` and `docs/roadmap.md`, in both editions, state the wait in one line and link to the paragraph that holds the exceptions.
- The rest of the paragraph stands: its opening sentence and "leave out each unmerged work item whose merge the hold keeps back" are the rule, and the exceptions follow in the same paragraph.
- `changelog.md` and `user-flow.md` say that the hold stands until the tag where the close goes on past a closed settle. In the lifted state the close does not go on.

## Nits

| What differs | Location |
|---|---|
| A7 says that the hold stands where a read fails, and H1 that no other result of a read changes the hold. Neither names #1837's lift. | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/frame/design.md`, A7 and H1 |
| H2 says that work whose committed row keeps the merge is not left out. It does not name the rename whose commit has not happened. | the same file, H2 |
| The `to:` text of the rule "While a release closes" lacks the two sentences this commit added to each edition. | the same file, *Rule changes* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the layer `app` and the screenshot run, which this round did not run | `agentory/threads/1797934796-a-delegated-merge-waits-while-its-release-closes/gaps.md` | the broad run |

## Probes

None. The round read the words against the code and took round 3's probe L and the second inspection's two rows as they stand; the commit changes no code.
