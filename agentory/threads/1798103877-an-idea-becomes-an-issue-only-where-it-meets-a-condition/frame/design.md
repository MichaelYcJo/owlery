# Design: 1798103877-an-idea-becomes-an-issue-only-where-it-meets-a-condition

The tree as read at `b3a992390`.

## Scope

The orchestrator files an idea or a minor defect as an issue only where a stated condition holds, and reports the rest.

1. **The conditions** (S1 to S4) stand once, in `docs/roadmap.md` *Releases and the tracker*, below the list of tests that sort a new issue, and in its Korean edition.
2. **What they reach** (S5, S6): an issue only test 6 or 7 would take, a review's `should` that is put off among them. Tests 1 to 5, issues cut from decided work and issues that take over an open row of a work item's records are outside them.
3. **`CLAUDE.md`** (S7, S8) keeps asking each framer for ideas and points to the conditions for what the work item does not take, and for each `should` that is put off.

Out of scope: the clean-up of the issues that stand open, which changes no file; and the daemon, which files no issue: it leaves the person a step that files a finding put off.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Met | Given a minor problem that came up in use or in a run and cost time, money or work, when no issue holds it, then the orchestrator files it with when it was met and what it cost; a defect or cost a run shows in the method counts as met whatever it cost | the proofer's reading of the rule |
| S2 Shown by the code | Given a problem nobody met, when the code at a named place shows lost work or money, a person or a chain stopped, a false state of the work, or an exposed secret, private text or permission check, then it is filed with that place | the proofer's reading |
| S3 Asked for | Given the owner asks, or a person reports a gap, then it is filed whatever the other conditions say | the proofer's reading, with `CLAUDE.md` *Framing and research* on a reported gap |
| S4 None of them | Given an idea that meets none, then it is one line of the orchestrator's report, and is filed once the owner says so | the proofer's reading |
| S5 Already held | Given an open issue that holds it, then it is added there; given a closed one whose problem now meets a condition, then that one is reopened | the proofer's reading |
| S6 Outside the conditions | Given an issue tests 1 to 5 take, one cut from decided work, or one that takes over an open row of a work item's records, then it is filed as before | the proofer's reading |
| S7 The framer | Given a framer's spawn, then its prompt still asks for *What the daemon could do beyond the issue*, and the cheap parts inside the issue's scope are still taken | the proofer's reading of `CLAUDE.md` |
| S8 A finding put off | Given a `should` of any round that is put off, when it meets a condition or an open issue already holds it, then it goes to that issue and is closed `deferred #<issue>`; otherwise it is closed `deferred the orchestrator's report` and is a line of the report. A `must` is fixed as before | the proofer's reading of `CLAUDE.md` *Review*; `agentic close` takes the verdict |

## User flow

The work changes no flow a user follows: it changes what a session that runs a work item files on GitHub.

## Data & interfaces

The work has no handover: it is one phase of prose.

## Rule changes

- add
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  to: **조건 6이나 7에만 맞는 이슈는 아래 가운데 하나에 들 때 올리고, 아니면 orchestrator의 보고에 한 줄로 남깁니다.** orchestrator가 올리는 이슈, 프레임의 *What the daemon could do beyond the issue*에서 작업이 맡지 않은 부분, 리뷰에서 나와 미루는 `should` 발견에 모두 적용합니다.

    - **실제로 겪었습니다.** 쓰다가 또는 실행 중에 문제를 만났고, 시간이나 돈이나 작업을 잃었습니다. 이슈에는 언제 겪었고 무엇을 잃었는지 적습니다. 작업의 실행이 드러낸 방법의 결함이나 비용은, 리뷰 체인의 것까지, 무엇을 잃었든 겪은 것으로 봅니다.
    - **무엇을 잃을지 코드가 보여 줍니다.** 아무도 겪지 않았지만, 사람이나 체인이 작업이나 돈을 잃거나, 멈추거나, 작업의 상태를 틀리게 전해 듣거나, 비밀이나 개인적인 글이나 권한 확인이 드러나거나 우회될 수 있다는 것이 이슈가 짚은 코드에서 보입니다.
    - **저장소 소유자가 올리라고 합니다.** 사람이 알린 빈틈도 올리라고 한 것으로 봅니다.

    orchestrator는 닫힌 이슈까지 먼저 찾아봅니다. 이미 그것을 담은 열린 이슈가 있으면 거기에 더하고, 닫힌 이슈의 문제가 이제 위 조건에 들면 그 이슈를 다시 엽니다. 어느 것에도 들지 않는 아이디어도 여전히 생각하고 여전히 알립니다. 보고에 그것이 무엇을 줄지 한 줄로 적고, 저장소 소유자가 올리라고 하면 올립니다. 조건 1부터 5까지에 맞는 이슈, 이미 하기로 한 일에서 잘라 낸 이슈, 그리고 작업 기록의 열린 행을 넘겨받는 이슈는 이 문단이 막지 않습니다. 저장소 소유자가 2026-12-24에, 열린 이슈가 790개일 때, 아이디어를 모두 올려 나누던 것을 이렇게 바꿨습니다: "심지어 대부분이 Idea인걸로 보이는데 아이디어만 490개야 이게맞나?", 그리고 이 조건을 두고 "아예 버리는건아니고 이슈로 올리는 조건을좀더 특정지어서 아이어화한다는거지?", "응 규칙 바꾸는 PR부터 만들어줘". 같은 날 리뷰의 발견도 더했습니다: "리뷰 지적도 새 조건으로 걸러줘". 그날 두 백로그의 열린 이슈 703개를 검토했더니 사람에게 꼭 필요한 것은 28개였습니다. 겪은 157개 가운데 20개, 제안만 된 546개 가운데 8개입니다.
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: **조건 5부터 7은 목표의 마일스톤에 그 결함과 핵심만 남기고, 백로그의 기능 제안을 다른 일과 갈라 둡니다.** 목표의 마일스톤에 아이디어가 쌓이면 그 목표의 핵심이 뒤로 밀리므로, orchestrator는 자기가 올리는 이슈와 프레임의 *What the daemon could do beyond the issue*의 각 부분을, 열린 이슈를 먼저 찾아 이미 그것을 담은 이슈에 더한 뒤에, 이 두 조건으로 나눕니다.
  to: **조건 5부터 7은 목표의 마일스톤에 그 결함과 핵심만 남기고, 백로그의 기능 제안을 다른 일과 갈라 둡니다.** 목표의 마일스톤에 아이디어가 쌓이면 그 목표의 핵심이 뒤로 밀리므로, orchestrator는 자기가 올리는 이슈를, 프레임의 *What the daemon could do beyond the issue*에서 올리는 부분까지, 이 조건들로 나눕니다.
- add
  file: docs/roadmap.md
  section: Releases and the tracker
  to: **An issue that only test 6 or 7 would take is filed where it meets one of the conditions below, and otherwise it stays one line of the orchestrator's report.** They hold for each issue the orchestrator files, for each part of a frame's *What the daemon could do beyond the issue* that the work item does not take, and for each `should` finding of a review that is put off:

    - **It was met.** The problem came up in use or in a run, and cost time, money or work. The issue says when it was met and what it cost. A defect or cost that a work item's run shows in the method, the review chain's among them, counts as met, whatever it cost.
    - **The code shows what it would cost.** Nobody has met it, and the code at a place the issue names shows that a person or a chain can lose work or money, be stopped, be told something false about the state of the work, or have a secret, a private text or a permission check exposed or bypassed.
    - **The owner asks for it**, and a gap a person reports counts as asked for.

    The orchestrator first searches the issues, closed ones among them. It adds what it found to an open issue that already holds it, and reopens a closed one where the problem now meets a condition. An idea that meets none is still thought of and still told: the report gives it one line that says what it would give, and the orchestrator files it once the owner says so. The conditions hold back no issue that tests 1 to 5 take, none cut from work already decided, and none that takes over an open row of a work item's records. The owner set this on 2026-12-24, in place of filing and sorting every idea, when 790 issues stood open: "심지어 대부분이 Idea인걸로 보이는데 아이디어만 490개야 이게맞나?", and, of these conditions, "아예 버리는건아니고 이슈로 올리는 조건을좀더 특정지어서 아이어화한다는거지?" and "응 규칙 바꾸는 PR부터 만들어줘". The owner added the findings of a review the same day: "리뷰 지적도 새 조건으로 걸러줘". A review of the 703 open issues of the two backlogs that day found 28 that a person needs: 20 of the 157 that were met, and 8 of the 546 that were only proposed.
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: **Tests 5 to 7 keep a goal's milestone to its defects and its core, and the backlog's feature proposals apart from its other work.** An idea filed into a goal's milestone pushes that goal's core back, so the orchestrator sorts each issue it files, and each part of a frame's *What the daemon could do beyond the issue*, by them, after it has searched the open issues and added what it found to an issue that already holds it.
  to: **Tests 5 to 7 keep a goal's milestone to its defects and its core, and the backlog's feature proposals apart from its other work.** An idea filed into a goal's milestone pushes that goal's core back, so the orchestrator sorts each issue it files by them, the parts of a frame's *What the daemon could do beyond the issue* that it files among them.

## Statements of a rewritten fact

### R1 Which ideas and minor defects are filed

*Scope* items 1 and 3 change it.

```
git grep -nE 'beyond the issue|tests? [5-7]|backlog: (ideas|later)|follow-up issue|in the method is filed|review chain is filed' -- CLAUDE.md docs apps/desktop/role-bundle
```

| Statement | The build |
|---|---|
| `CLAUDE.md` *Framing and research*, "For each other part it first searches the open issues" | rewritten |
| `docs/roadmap.md` *Releases and the tracker*, "An idea filed into a goal's milestone pushes that goal's core back" | rewritten |
| `docs/roadmap.ko.md`, the same paragraph, "목표의 마일스톤에 아이디어가 쌓이면" | rewritten |
| `CLAUDE.md` *Review*, "From that round on, the session files a follow-up issue" | rewritten |
| `CLAUDE.md` *Framing and research*, "A defect or cost that a work item's run shows in the method", and `docs/roadmap.md` *Releases and the tracker*, "A defect of the review chain is filed in both repositories" | stands: such a defect counts as met |
| `docs/architecture.md`, `docs/aicd.md`, `docs/product.md` and `apps/desktop/role-bundle`, the sentences on a finding that goes to a follow-up issue | stands: they say what the daemon does, which leaves the filing to the person |
| `docs/roadmap.md` *Releases and the tracker*, the rows `backlog: ideas` and `backlog: later` and tests 6 and 7, and their Korean twins | stands: they say which milestone an issue takes once it is filed |
| `docs/roadmap.md` *Releases and the tracker*, the rows of past releases that name either milestone, and their Korean twins | stands: each says where an issue went at that release |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that has every other part filed, and its copy of tests 5 to 7 | `CLAUDE.md` *Framing and research* | the conditions and the tests of `docs/roadmap.md` *Releases and the tracker*, which the bullet links |
| The clause that files a follow-up issue for each open `should` from round 3 on | `CLAUDE.md` *Review* | the same bullet, which files one only where a condition holds |

Framed 2026-12-24 by the session, before the build.
