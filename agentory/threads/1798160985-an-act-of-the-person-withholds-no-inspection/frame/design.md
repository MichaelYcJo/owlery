# Design: 1798160985-an-act-of-the-person-withholds-no-inspection

The tree as read at `6b015404ba29ca16a8a631a599d97203b3b3b797`. The files #1977 changes were read on its branch on 2026-12-25, since the build takes them by merging the base.

## Scope

In:

1. The inspector takes a step of `decisions.md` as what holds an item of the issue, by H1. `apps/desktop/role-bundle/agents/inspector.md` *Order of work* states it beside the rows of the memo that hold an item, and its reading after a `withheld` verdict follows it too (S1 to S5).
2. The texts of the parties before the inspector say that an act which leaves the machine is written once, as the `leaves:` block, with no row of `gaps.md` beside it: `apps/desktop/role-bundle/skills/implement/framing.md` for the cell of the plan, `apps/desktop/role-bundle/agents/crafter.md` for the block, and `apps/desktop/role-bundle/skills/code-review/SKILL.md` for the round (S6). The first is the rule's home and the other two cite it.
3. `docs/aicd.md` and `docs/aicd.ko.md` state H1, as *Rule changes* gives it.
4. The cases that pin the rewritten sentences pin the new ones, and each new sentence of items 1 and 2 has a case that fails without it.

Out:

- A run on the real path that only the person can take, because it starts an agent or needs another platform. It keeps its row under `the person` beside its step, as today. The row says that a promise went out unverified, which the step does not say.
- An act that first applies a promise after the merge. It keeps its row under `a later act, phase <N>` and gets no step, as today.
- A pane. Its chain command writes no step from an answer, so its `decisions.md` holds none for H1 to read, and an item there is held by a row, as today.
- Code of the daemon, of the window and of the pull request check. None of it reads whether a step holds an item, and each already shows the step or waits for it (`frame/grounding.md` *Facts*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 the step holds the item | Given an issue whose *Done when* asks that `SHOP_NOTICE` stand in the hosting account with a given text, a commit that builds all the rest, a step the crafter left for that act, and no row of `gaps.md` for it. When the inspector runs. Then the item holds, its row in the second table names the step's id, and the verdict is not `withheld` for it | A case that reads the definition in the tree; the orchestrator's run of phase 1 |
| S2 nothing holds the item | Given the same commit with no step and no row for the act. When the inspector runs. Then the verdict is `withheld` on ground (a), and the reason names the item | The same case; the same run |
| S3 the step was marked taken | Given S1's step standing `taken`. When an inspection is owed for another reason and runs. Then the item holds as in S1 | The same case, which names both states |
| S4 the step is not the item's | Given a step that names another act, only a part of what the item asks, or an act a stage could have taken itself. When the inspector runs. Then what the step does not hold is read as an item nothing holds. Where the commit lacks something the item asks to be built, the item does not hold, whatever a step says | The same case |
| S5 withheld by an earlier build | Given a work item whose newest verdict an earlier build withheld for the missing row, and whose step stands `left` or `taken`. When the chain is started again and the inspector runs. Then it reads the item by H1, and the missing row is no reason | A case that reads the definition's rule for a run after a `withheld` verdict |
| S6 one act, one place | Given a *Done when* item that asks for an act that leaves the machine. When the frame gives it to the person, the crafter hands back and a round reads the records. Then the cell names the act as the person's, the answer holds one `leaves:` block for it, `gaps.md` holds no row for it, and the missing row is no finding | A case that reads the three texts in the tree; for the frame and the build, the orchestrator's run of phase 1 |

## User flow

The work changes no flow a user follows. The person reads the act where they read it today, under "Steps for you" in the work item's view and "Steps left for you" in the pull request's body, and marks it taken with the same control.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | An item of the issue that only a run can show, as the inspector's definition says which those are, is held by a step of the audited commit's `decisions.md`, in the state `left` or `taken`, where the step's `does:` and `how:` lines name the act the item asks for, and that act is one only the person can take, such as one that leaves the machine. A step holds no more of an item than its lines name. An item that neither a row of `gaps.md` nor a step holds is a reason of ground (a). | the inspector, in each run; the person who reads its verdict |

## Rule changes

- change
  file: docs/aicd.md
  section: The inspection and its check
  from: Where the commit lacks something the item asks to be built, it does not do the item, whatever a row says.
  to: Where the commit lacks something the item asks to be built, it does not do the item, whatever a row or a step says.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 만들라고 한 것이 커밋에 빠져 있으면, 행이 무엇이라고 하든 그 커밋은 항목을 이루지 못한 것입니다.
  to: 만들라고 한 것이 커밋에 빠져 있으면, 행이나 단계가 무엇이라고 하든 그 커밋은 항목을 이루지 못한 것입니다.
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: An item no row holds is a reason.
  to: A step of `decisions.md`, `left` or `taken`, holds an item where it names the act the item asks for and only the person can take that act. An item that no row and no step holds is a reason.
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: 어떤 행도 쥐지 않은 항목은 사유가 됩니다.
  to: `decisions.md`의 단계는 `left`이든 `taken`이든, 항목이 요구한 일을 적었고 그 일을 사람만 할 수 있으면 그 항목을 쥡니다. 어떤 행도 단계도 쥐지 않은 항목은 사유가 됩니다.

## Statements of a rewritten fact

### R1 what holds an item of the issue that only a run can show

*Scope* items 1 to 3 change it: a step holds one too, and an act that leaves the machine has no row.

```
git grep -n -E 'whatever a row (of the memo )?says|No row that holds it|An item no row holds|행이 무엇이라고 하든|어떤 행도 쥐지 않은' -- apps docs pr-check
git grep -n -E 'whether or not .{0,3}decisions\.md.{0,3} holds|holds no step for the same act|같은 일을 맡기는 단계가 없으면' -- apps docs pr-check
git grep -n -E 'opens with the kind of that party|give it in your answer as|answer, which Owlery writes as a step|leaves. block, which Owlery leaves' -- apps docs pr-check
git grep -n -E 'the reason, read against the audited commit' -- apps docs pr-check
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/agents/inspector.md` *Order of work*, "not do the item, whatever a row of the memo says" | rewritten |
| `apps/desktop/role-bundle/agents/inspector.md` *Order of work*, "No row that holds it" | rewritten |
| `apps/desktop/role-bundle/agents/inspector.md` *Order of work*, "the item holds, whether or not `decisions.md` holds a step for it" | stands: a row holds an item without a step, as a step does without a row |
| `apps/desktop/role-bundle/agents/inspector.md` *Rules*, "the reason, read against the audited commit" | rewritten: an item the reason names is read by H1, a step that stands `taken` among what holds it |
| `apps/desktop/role-bundle/agents/crafter.md` *Order of work*, "you do not take: you prepare it and give it in your answer as" | rewritten: the paragraph also says that such an act gets no row |
| `apps/desktop/role-bundle/skills/code-review/SKILL.md`, "opens with the kind of that party, `the person`" | rewritten: the paragraph also says that an act that leaves the machine owes no row |
| `apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo*, which gave the opening `the person` to a run alone and which the commands above do not print | rewritten: in a pane a row of this kind also holds an act that leaves the machine; the build found it |
| `apps/desktop/role-bundle/templates/records/sdd-plan.md`, the guidance of the *Verified by* cell, which asked for a run on the real path for every promise and which the commands above do not print | rewritten: an act that leaves the machine is given to the person in place of a run; round 1 found it |
| `apps/desktop/role-bundle/skills/core/SKILL.md`, "the session's answer, which Owlery writes as a step of the work item" | stands: it says who writes the step |
| `docs/aicd.md` *The inspection and its check*, "it does not do the item, whatever a row says" and "An item no row holds is a reason" | rewritten |
| `docs/aicd.md` *The inspection and its check*, "and `decisions.md` holds no step for the same act, as in a pane" | stands: it speaks of a row with no step |
| `docs/aicd.ko.md` *검수와 그 검사*, "행이 무엇이라고 하든" and "어떤 행도 쥐지 않은 항목은" | rewritten |
| `docs/aicd.ko.md` *검수와 그 검사*, "같은 일을 맡기는 단계가 없으면" | stands, as in English |
| `apps/desktop/test/role-bundle-review.test.ts`, the pins "Where the commit lacks something the item asks to be built" and "No row that holds it" | rewritten |
| `apps/desktop/test/role-bundle-review.test.ts`, the pin "the item holds, whether or not" | stands |
| `apps/desktop/test/role-bundle-review.test.ts`, the pin "the reason, read against the audited commit" | rewritten |
| `apps/desktop/test/role-bundle-texts.test.ts`, the pin "An action that leaves the machine, a deployment, a publication" of the crafter's text | rewritten where the crafter's sentence changes; a sentence added after it leaves the pin as it is |
| `apps/desktop/test/role-bundle-texts.test.ts`, the pin of the core's text, "of the session's answer, which Owlery writes as a step" | stands |

## Removes

- nothing

## What the daemon could do beyond the issue

- **Close the memo's row when the person marks the step of the same run taken.** A run only the person can take has both a row and a step, and "Mark taken" writes the step alone, so the row stays open until the settle reads it. It needs a name that ties the two blocks and a second record in the mark's commit. Medium cost, and outside the issue, which is about acts with no row.
- **Write a step from a `leaves:` block in a pane too.** The chain command would commit it as it commits a route's step. Medium cost: the command takes no answer of a build today.

Framed 2026-12-25 by framer, before the build.
