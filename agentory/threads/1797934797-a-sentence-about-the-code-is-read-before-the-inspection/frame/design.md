# Design: a sentence about the code is read before the inspection

The tree as read at `0aeade92a`.

## Scope

An inspector withholds where the code contradicts a sentence the change ships. In the daemon's chain the party that writes most of those sentences, the crafter at a phase's build, is told not to read them again: `apps/desktop/role-bundle/agents/crafter.md` says that a phase closes with no read of its range and leaves the read to the round, and no text asks the round to read each such sentence against the code. The work has the crafter read the sentences its own commits add, before it hands back, and has the repair of a `withheld` verdict stay inside what the reason names.

In scope:

1. **The crafter reads the sentences it adds.** `apps/desktop/role-bundle/agents/crafter.md` holds the rule, as S1 to S3 state it. It binds a phase's build and each pass that ends in a hand-back: a fix pass, a pass on a batch of line comments and a pass on a failed check. The definition's sentence that a phase closes with no read of its range is rewritten to say what a phase now reads, and that the rest of the range stays the round's. The case of `apps/desktop/test/role-bundle-review.test.ts` that pins that sentence, and its comment, follow.
2. **The four prompts name the read**, by H1: those of `apps/desktop/src/daemon/chain/prompts.ts` for a build and a fix pass, of `apps/desktop/src/daemon/chain/comments-prompt.ts` and of `apps/desktop/src/daemon/gate-failure-stages.ts`. A pane's fix pass and its pass on line comments get the same prompt through the chain command.
3. **The repair after a `withheld` verdict.** The chain command's `inspect` hands the pane's session the reason with H2, and the row `inspection` of the loop's table in `apps/desktop/role-bundle/skills/inspection/SKILL.md`, which says nothing of a `withheld` verdict today, says what the session does with both.
4. **The words of H1 and H2 are a new subject**, what a party is told of the sentences a change adds about its code. They stand in a module of their own, `apps/desktop/src/daemon/chain/added-sentences.ts`, which reads no file and starts nothing. Its cases stand in `apps/desktop/test/added-sentences.test.ts`, a file the rule's check line names.
5. **The policy documents**, in both editions, as `## Rule changes` states.

Out of scope, the first three as cuts from the issue that Q1 of `frame/questions.md` puts to the person, with the numbers in `frame/grounding.md` *Facts*:

- **A list of each added sentence in a prompt**, and a mark on those that say `only`, `each`, `every` or `any`. The prompt names the places and the commits instead.
- **Naming to the next inspection the words a repair added outside the quoted sentence.** The inspector's definition already has the run after a `withheld` verdict read each sentence the later commits added or rewrote.
- **A repair prompt in the daemon's own chain.** That chain stops for the person at a `withheld` verdict and starts no repair. #778 holds the stage that would make one, and that stage's prompt takes H2's sentence.
- **A read of the sentences by a round.** `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/agents/inspector.md` stay as they are.
- **An older sentence that a later work item makes untrue.** The settle reads the policy documents whole and corrects it, as it did for release 0.17.0.
- **The build a pane's session makes itself**, which gets no prompt of Owlery's.
- **The merge of the base the daemon hands a crafter.** Its account is read by a round.
- **The rule of `docs/roadmap.md` *Releases and the tracker* on such a sentence.** It binds this repository's own runs under the plugin, and it holds as it stands.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A build | Given a phase whose commits add a document's text, a docstring, a comment, a message or a definition's text, or whose stage writes `changelog.md`, when the crafter has made its last commit, then before it hands back it reads each sentence of those that says what the code does, with the paragraph around it, against each path of the code the sentence covers, and corrects one the code contradicts. | a case that reads the definition in the tree; the orchestrator's run of `frame/plan.md` phase 1 |
| S2. Every phase, not the last alone | Given a plan of more than one phase, then each phase's prompt names the read for its own commits, and the last phase's names no other phase's. | a case over a prompt of a middle phase and of the last |
| S3. A pass | Given a fix pass, a pass on line comments or a pass on a failed check, then its prompt names the same read for the commits of the pass. Where an earlier session of the same pass ended after a commit and before its hand-back, its commits are the pass's too, as in S4, since that session ended before its own read. The prompt says so with no new input. The read of the range a fix pass owes already stays as it is. | a case over each of the three prompts |
| S4. A stage that goes on from an earlier one | Given a phase whose earlier stage ended before its record was committed, then the read covers the commits of the phase that the earlier stage made too, since the prompt names the commit the phase starts after. | a case over a build's prompt with such commits |
| S5. A stage that adds no such sentence | Given a stage whose commits add none, then the read finds nothing and the stage writes nothing of it. The prompt names the read all the same, since whether a line is a sentence about the code is the crafter's to say. | the text of H1 |
| S6. A `withheld` verdict in a pane | Given an inspector's answer whose verdict is `withheld`, when the session runs `inspect`, then the printed object holds the reason as the inspector wrote it in `says` and H2 in `repair`. | a case of the chain command over a repository; the build's run of `frame/plan.md` phase 1 |
| S7. Any other verdict | Given `cleared` or `undecided`, then the object has no key `repair` and reads as it does today. | the case that compares the whole object of a cleared inspection, kept as it stands |
| S8. A reason that quotes no sentence | Given a `withheld` reason about a missing behaviour or a case that cannot fail, then `repair` still stands, and its words on a sentence bind only a reason that names one. | a case on H2's text |

## User flow

The work changes no flow a user follows: no window, button or question changes, and the chain stops and starts where it did.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | One paragraph of a crafter's prompt, placed directly above the heavy runs. It names the commits: for a build, those after the commit the prompt already gives as the one the phase starts after; for a pass, those of the pass, whichever session of it made them. It names the places: `changelog.md` where the stage writes it, documents, docstrings and comments, definitions and messages. It asks for the read of S1 before the hand-back, and names the rule of `agents/crafter.md` by its opening. It lists no sentence and quotes none of the change. | The crafter; #778's stage, for its form |
| H2 | The key `repair` of the object `inspect` prints, a string, present only where `verdict` is `withheld`. It says that the repair changes what the reason names and nothing else; that where the reason names a sentence, the repair rewrites that sentence, and each other place that states the same fact, to what the code does; and that it adds no clause the reason did not name, since the next inspection reads an added clause against the code too. | The pane's session; #778's stage, for its prompt |

## What the daemon could do beyond the issue

- **Count the verdicts by what they stood on.** The daemon holds every `inspection.md` on the machine, and the numbers of this frame were taken by hand. #1187 holds such a count for the repairs in the records alone, and a count by the inspector's ground fits it.
- **Repair a `withheld` verdict in its own chain.** #778 holds it, and H2's sentence is what its prompt needs.
- **Name to a later work item the sections an earlier one of the same release wrote.** Three of the seven sentences release 0.17.0's settle corrected had been made untrue by another work item than their writer. The designs' `## Rule changes` give those sections exactly. The settle caught them all at no extra read, and none reached a `withheld` verdict, so nothing is built for it.
- **Hold a contradicted sentence of the note to one bar.** A round may call one a nit, and the inspector withholds on it. No verdict of the two releases stood on a nit, so it is named here alone.

## Rule changes

- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A crafter reads each sentence its own commits add about the code against that code before it hands back, and the repair of a `withheld` verdict changes only what the reason names.** The sentences are those an inspector withholds on where the code contradicts them: a document's, a definition's, a docstring's, a comment's and a message's, and those of `changelog.md`. The prompt of a phase's build, of a fix pass, of a pass on a batch of line comments and of a pass on a failed check names, above the heavy runs, those places and the commits: for a build those of the phase, an earlier stage's among them, and for a pass those of the pass, an earlier session's among them. The pass on a merge of the base that stopped in conflict gets no such prompt: a round reads its resolution against its account. A prompt that names the read lists no sentence, because whether a line says what the code does is meaning, and because the list would repeat the diff: the changes that work items merged into releases 0.16.0 and 0.17.0 added between 19 and 1,232 sentences each, counted by lines, with 231 at the middle. The crafter that wrote a sentence still holds the code it describes, so the read costs least there. Where an inspection withholds in a pane, the chain command's `inspect` prints the reason and, beside it, how far the repair goes, since the next inspection reads an added clause as it read the first. The daemon's own chain stops there for the person. Six of the seven `withheld` verdicts of release 0.16.0 stood on such a sentence, and one of the two of release 0.17.0 did in part (issue #1786).
    check: apps/desktop/test/added-sentences.test.ts apps/desktop/test/role-bundle-review.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **crafter는 자기 커밋이 코드를 두고 더한 문장을 결과를 넘기기 전에 그 코드와 대조하고, `withheld` 판정을 고칠 때는 사유가 짚은 것만 바꿉니다.** 대조할 문장은 코드와 어긋나면 검수자가 합격을 보류하는 문장입니다. 문서, 정의, docstring, 주석, 메시지의 문장과 `changelog.md`의 문장이 그렇습니다. 페이즈를 만드는 단계, 수정 패스, 줄 코멘트 묶음의 패스, 실패한 검사의 패스는 프롬프트가 무거운 실행 바로 위에서 그 자리들과 읽을 커밋을 짚습니다. 페이즈를 만드는 단계에서는 앞선 단계가 만든 것까지 그 페이즈의 커밋이고, 패스에서는 앞선 세션이 만든 것까지 그 패스의 커밋입니다. 충돌로 멈춘 베이스 머지를 푸는 패스는 여기에 들지 않습니다. 그 패스가 충돌을 푼 결과는 리뷰 회차가 패스의 설명과 대조합니다. 읽기를 짚는 프롬프트가 문장을 하나하나 나열하지는 않습니다. 어떤 줄이 코드가 하는 일을 말하는지는 뜻의 문제이고, 나열하면 diff를 되풀이하기 때문입니다. 0.16.0과 0.17.0 릴리스에 머지된 작업의 변경은 줄로 세어 저마다 19개에서 1,232개의 문장을 더했고, 가운데 값은 231개였습니다. 문장을 쓴 crafter는 그 문장이 말하는 코드를 아직 알고 있으므로 거기서 읽는 비용이 가장 적습니다. 칸에서 검수가 합격을 보류하면 체인 명령의 `inspect`는 사유와 함께 어디까지 고칠지를 출력합니다. 다음 검수는 덧붙인 절도 처음 문장을 읽듯 코드와 대조하기 때문입니다. 데몬의 체인은 거기서 사람을 기다리며 멈춥니다. 0.16.0 릴리스에서는 `withheld` 판정 일곱 개 가운데 여섯 개가 그런 문장 때문이었고, 0.17.0 릴리스에서는 두 개 가운데 하나가 일부 그랬습니다(이슈 #1786).
    check: apps/desktop/test/added-sentences.test.ts apps/desktop/test/role-bundle-review.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence "A phase closes with no read of its range" | `apps/desktop/role-bundle/agents/crafter.md`, the rule that opens *Before a fix pass hands back, its range and the work item's records are read whole against HEAD* | S1 takes its place. The round still reads the phase's diff and the records. |
| The pin of that sentence, and the comment that states it | `apps/desktop/test/role-bundle-review.test.ts`, the case on the read of a fix pass's range | The same case pins the rewritten sentence, so the bound between a phase's read and a fix pass's stays held. |

Framed 2026-12-22 by framer, before the build.
