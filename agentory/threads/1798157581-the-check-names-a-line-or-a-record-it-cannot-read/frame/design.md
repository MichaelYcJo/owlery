# Design: the pull request check names a line or a record it cannot read (#703, #735, #1994)

The tree as read at `fefd26a74`.

Words used below. **The plugin** is AgenticSeal, whose release 0.69.2 is installed. **The check** is `pr-check/`, run by the `records` job and by `scripts/records-check.mjs`. **A writer** of a record is Owlery's daemon, its chain command among it, or a release of the plugin a session runs.

## Scope

What the tree already holds of the three issues:

- Of #703, no inspection reads `pr.md` any more. It is written after the cleared verdict, the prefix row and the rows a person answers are quoted by the plugin's own command and stand in no `pr.md`, and Owlery's daemon writes no `pr.md`, saves none and copies none into a body. So the daemon's half of the first *Done when* item holds in the tree, and the comment's proposal of 2026-12-08 has nothing left to do.
- Of #735, the check knows each key release 0.69.2 writes into a round record, a gate record and an inspection. It does not know that release's `## Rule changes`, a table or one sentence.
- Of #1994, nothing. The reader refuses a section whose operations stand in a code fence, and the form a framer copies shows each of its examples in one.

What this work adds:

1. **The decision which reader judges a record, written into the policy** (`## Rule changes`): the copy of the check the workflow names judges every record, and learns a form a writer gains.
2. **A refusal of a line the check does not know names the release of the check and the release that wrote the record** (V1 to V5, H1). The reading of the two releases and the sentence are a new subject, in the new module `pr-check/lib/writer.py`. `pr-check/skills/code-review/scripts/chain_check.py` adds the sentence. `scripts/records-check.mjs` takes into its copy the file the check reads its own release from, so a run on a person's machine says what the job says.
3. **A `## Rule changes` that holds no operation is another tool's form: it is named as not read and not refused for holding none** (F1 to F4), and **operations written in a code fence are read as the same operations without it** (F6, F7). Both are readings of `pr-check/skills/settle/scripts/rule_changes.py`. The role bundle's form `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` states both, and it and `apps/desktop/role-bundle/agents/settler.md` say how the settler reads such a section (F5, F7). `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/skills/code-review/SKILL.md` have a round read it too, since the check does not refuse it for holding none (F3). **The two texts a framer copies say that the section holds its lines with no fence** (F8): that form, and `## Rule changes` and `## Removes` of `apps/desktop/role-bundle/templates/records/sdd-design.md`.
4. **The check reads `pr.md`** (P1 to P7, H2). The reading is a new subject, in the new module `pr-check/lib/first_part.py`, and `chain_check.py` runs it as an arm of its own.
5. **`pr-check/README.md` says what items 2 to 4 changed**, and the texts of `## Statements of a rewritten fact` are rewritten in place.

Out, with why:

- **Cloning the writer's release and running its check.** The plugin's check knows none of the lines Owlery's daemon writes and none of the rules Owlery added.
- **A judgment of the rows of the plugin's `Rule` and `Document` table.** Whether a row states what the build wrote is meaning, which the proofer reads.
- **`pr.<lang>.md`.** Neither issue names it, and this repository writes none, since its two language keys agree.
- **The daemon's own reader of the records**, in `apps/desktop/src/daemon/record-blocks.ts`. #735 asks which reader judges at the pull request.
- **A reading of `## Rule changes` by the daemon at the frame's commit.** What is left to refuse once item 3 stands is an operation that is itself wrong, and that stays with the check. `frame/plan.md` *Alternatives considered* gives the grounds.
- **A reading of `## Removes` by code.** No code of the check or of the daemon reads that section, so a fence there refuses nothing, and F8 is what it takes.
- **A change of the plugin.** It is another repository's.

## User scenarios & acceptance *(mandatory)*

Each refusal below stands on its record and its line, as every refusal of the check does.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| V1 a newer plugin's key | Given a `trail/gate.md` whose newest run block holds a key the check does not know and the line `plugin: 0.70.0`, when the check runs, then it refuses the line and the refusal names AgenticSeal 0.70.0 as the writer and the release of the check, and says that the repository's workflow moves to a release of Owlery that reads the line | a case that runs the check |
| V2 a newer Owlery's key | Given an `inspection.md` whose newest block holds a key the check does not know and `rules: owlery <version>` with a version newer than the check's, then the refusal says that a newer Owlery than the check's wrote the record, and that the repository's workflow moves to that version | a case |
| V3 no gap, or none known | Given the version of `rules:` is the check's or older, then the refusal names both and says nothing of a newer one. Given no record of the work item names a release, the refusal names the check's release and says that none is named | a case for each |
| V4 the check's own release does not read | Given a copy of `pr-check/` with no file beside it that names the release, then the check judges as it does otherwise, exits the same, and the sentence says that its release could not be read | a case over a copied folder |
| V5 which refusals carry it | Given a refusal of a key, a first line, a value or an operation that the record's form does not hold, or one of P1, then it carries the sentence. A refusal of the Markdown around a block (a fence that never closes, a comment line), and one of a state (an inspection that lapsed, a missing record, P3's missing row), carries none | rows of a case |
| F1 the plugin's table | Given a design whose `## Rule changes` holds the table `Rule`, `Document` that release 0.69.2 writes, when the check runs, then it names the section once as not read, saying that it holds no operation and quoting its first line, and does not refuse it for holding none | a case over the check |
| F2 the plugin's sentence | Given a section that holds one sentence, that no rule changes, then as F1. A first line such as `nothing — <why>` is one | a row of F1's case |
| F3 Owlery's form | Given a section in which a line, in a fence or out of one, is one of the form's own, an operation's line in its one spelling or a line that opens with `file:`, `section:`, `from:` or `to:`, then once F6 has read its fences every refusal of today stands: a line outside an operation, a heading below level 2 among them, an unknown operation, a missing field. A section with neither is F1's, whatever its words seem to mean, and F4's where a line hides others: a line that says nothing changes passes, `- none` among them, and an operation misspelt with no such field below it is named by the notice and not refused. A round reads such a section, and a rule change it states in words of its own is a finding, unless it is a row of the plugin's table | the cases that stand, a row with prose above an item, and rows of misspelt lines with their fields and without; a case that reads the proofer's two texts |
| F4 an empty section, or one hidden from the reader | Given an empty section, as a template left unfilled has it, then as F1. Given a section with a line that begins with a comment, or a fence that never closes, then it is refused as today | a row each |
| F5 the settler meets the table | Given a released design in the plugin's form, then the settler takes each row as a rule: the document and the heading the row names, and the row's sentence as the decision, written where the section does not state it and the code bears it out. A rule change such a section states in words the form does not have, with a table or with none, as an operation misspelt, it writes as an operation, and names the design and the line in its answer. A sentence that no rule changes gives it nothing to write | a case that reads the two texts in the tree |
| F6 operations in a fence | Given a section whose operations, or whose `- nothing`, stand in a code fence, then the check reads the same operations, with the same refusals and notices at the same lines of the design, as with the fence's two lines taken out. It takes a fence of backticks or tildes, with or without a word after it, that opens at the start of a line and whose first line of text opens an operation. Several such fences, one after another, are each taken so. Where the section ends is read with the fences in place, so a heading inside one is a line of the section and refused as F3 has it. Prose beside them is refused the same way. A fence round a table or a sentence is as F1 | a case that parses each section with its fences and without, and compares; the section #1994 quotes through the whole check |
| F7 the settler meets a fence | Given a released design whose operations stand in a fence, then the settler reads them as it reads operations with none | F5's case |
| F8 what a framer copies | Given the form and the template, then the form says that its fences mark the examples and that a design's section holds the lines alone, and the template says so at `## Rule changes` and `## Removes` | a case that reads the two texts in the tree |
| P1 a line outside the form | Given a work item H2 has the check read, whose `pr.md` holds a line that is none of H2's, when the check runs, then it refuses each such line, naming the file, the line and the lines the form takes, and says to take the line out | a case with a sentence alone, a sentence after `Closes #1.` on one line, a heading and a table |
| P2 the form passes | Given a `pr.md` that holds each kind of line H2 names, then nothing is refused for it | a case |
| P3 no prefix row | Given a work item H2 has the check read, whose `frame/plan.md` holds no row under *Judgments of the run* whose `Judgment` cell opens with `Which prefix the pull request's title takes`, whatever follows, then the check refuses it at that file and says to write the row and to have the branch inspected again. With no `frame/plan.md` it refuses nothing for the row | a case for each, and a row in the words releases before 0.53.0 wrote |
| P4 the open rows beside a `Closes` or a `Part of` | Given a `pr.md` with a `Closes` line and a `gaps.md` with open rows, then the check names each open row by its number, its item and its answerer as a notice at the `Closes` line, and refuses nothing for it. It names no row whose answerer opens with `the broad run` or `the broad gate`: the check's own arm refuses a pull request where that run does not stand, or the check `Test runner` names runs it, and the notice would stand on nearly every pull request. Given a `pr.md` with a `Part of` line and no such open row, then one notice at the first `Part of` line says so, a memo that is missing among them, and refuses nothing. A memo that does not read is named as not read, once: at the `Closes` line, or at the `Part of` line where no `Closes` stands and no open row reads | a case for each |
| P5 a person's `pr.md` | Given a work item whose newest verdict block holds a `rules:` line, which Owlery's daemon wrote, and a `pr.md` of any text, then the check reads neither P1, P3 nor P4 | a case |
| P6 no verdict yet | Given no verdict block that reads, then the check reads none of P1, P3 and P4, since the plugin writes `pr.md` after the verdict and the missing verdict is refused itself | a row of P5's case |
| P7 what the plugin writes today | Given the `pr.md` and the `frame/plan.md` of a work item merged under release 0.69.2, then P1 and P3 refuse nothing | the crafter's run over this repository's history |

## User flow

The work changes no flow a user follows. A person who opens a refused check reads one more sentence.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The releases a refusal names.** The check's own is the `version` of `apps/desktop/package.json` in the checkout the running copy of `pr-check/` stands in. A record's writers are read as whole lines, whatever a reader refuses around them: the last line `plugin: <X.Y.Z>` of the work item's `trail/gate.md` names a release of AgenticSeal, and the last line `rules: owlery <version>` of its `inspection.md` names one of Owlery. Each that stands is named. Two versions of Owlery are ordered as semantic versions, so `X.Y.Z-next` stands before `X.Y.Z`. A version that does not read so is named and not ordered, and a release of AgenticSeal is never ordered against one of Owlery | a person or a session that reads a refusal, on GitHub or from `scripts/records-check.mjs`; phase 2, whose refusals of a line carry the sentence |
| H2 | **When the check reads `pr.md`, and its form.** It is read where the file stands in the work item's directory and the newest verdict block of `inspection.md` reads and holds no `rules:` line. Each line is one of these, or is refused. **Blank.** **Issues**: one or more references, each `Closes #<n>` or `Part of #<n>` in either letter case of its first letter, separated by `.`, `,`, `and` or spaces, with nothing else on the line but a last `.`. **A quote**: `- "<text>" (` followed by a backticked path, any text, and `)` at the line's end. **The languages' default**: a line whose text, each run of white space made one space, stands in the work item's `routing.md` read the same way. **The attribution**: `Generated with` or `Generated by` and at most four words, a trailer `<Key>-<Key>: ` and a bare address or a name with its e-mail address, or a bare address alone, with signs or emphasis round it or none. Whether the words name anybody is not read | the session that writes `pr.md` under the plugin, and `agentic pr-body`, which copies the file into the body |

## Rule changes

- add
  file: docs/architecture.md
  section: Records are committed to the repository
  to: **The copy of the check that the workflow names judges every record, whichever tool wrote it.** Two writers' records reach the check: those of Owlery's daemon, and those of the release of the AgenticSeal plugin a session runs. The plugin's own check knows neither the lines the daemon writes nor the rules Owlery adds, so a record judged by its writer's reader would escape them. The check learns a form a writer gains, in `pr-check/`. Until then it refuses a line it does not know, and the refusal names the check's own release and the release the work item's records name as their writer, so that a gap between two versions does not read as a mistake in the record (#735).
    check: apps/desktop/test/pr-check-writer.test.ts
- add
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  to: **어느 도구가 쓴 기록이든 워크플로가 지목한 검사의 사본이 판정합니다.** 검사에는 두 곳에서 쓴 기록이 옵니다. Owlery의 데몬이 쓴 기록과, 세션이 돌리는 AgenticSeal 플러그인의 릴리스가 쓴 기록입니다. 플러그인의 검사는 데몬이 쓰는 줄도 Owlery가 더한 규칙도 모르므로, 기록을 쓴 쪽의 리더로 판정하면 그 규칙을 비켜 갑니다. 쓰는 쪽에 새 형식이 생기면 `pr-check/`의 검사가 그것을 배웁니다. 그 전까지는 모르는 줄을 거절하고, 거절하는 말에 검사 자신의 릴리스와 작업의 기록이 쓴 쪽으로 밝힌 릴리스를 함께 적습니다. 두 버전의 차이를 기록의 실수로 읽지 않게 하기 위해서입니다(#735).
    check: apps/desktop/test/pr-check-writer.test.ts
- add
  file: docs/aicd.md
  section: A work item's directory
  to: **A `pr.md` that a run under the AgenticSeal plugin wrote holds the lines of the plugin's form alone, and the pull request check refuses any other.** No party clears the file, so a sentence of its own would reach the pull request's body unread. The check also refuses such a work item where its `frame/plan.md` holds no row that says why the title takes its prefix. Beside a `Closes` line it names each open row of `gaps.md` but one the broad gate's run answers, and refuses nothing for it, because whether the row keeps the issue open is a judgment. Beside a `Part of` line it says where no such row stands, and refuses nothing for that either (#703).
    check: apps/desktop/test/pr-check-first-part.test.ts
- add
  file: docs/aicd.ko.md
  section: 작업의 디렉터리
  to: **AgenticSeal 플러그인 아래의 실행이 쓴 `pr.md`에는 플러그인의 형식에 있는 줄만 있고, PR의 검사는 다른 줄을 거절합니다.** 이 파일은 어느 쪽도 검수하지 않으므로, 따로 적은 문장은 아무도 읽지 않은 채 PR 본문에 실립니다. 그런 작업의 `frame/plan.md`에 제목의 접두어를 고른 까닭을 말하는 행이 없을 때도 거절합니다. `Closes` 줄이 있으면 `gaps.md`의 열린 행을, 전체 검사의 실행이 답하는 행만 빼고, 하나씩 알리되 그것으로 거절하지는 않습니다. 그 행 때문에 이슈를 열어 두어야 하는지는 판단할 일이기 때문입니다. `Part of` 줄이 있는데 그런 행이 하나도 없으면 그것도 알리되 거절하지는 않습니다(#703).
    check: apps/desktop/test/pr-check-first-part.test.ts

## Statements of a rewritten fact

### R1 a `## Rule changes` that holds no operation, or holds them in a fence, is refused

*Scope* item 3 changes it: the first is named as not read, and the second is read.

```
git grep -n -E 'opens like (it|the (no-change )?block)|not match whole|line outside (an item|them)' -- . ':!agentory/threads'
git grep -n -E '`## Rule changes` section parses|designs? not yet settled|settle reads (it|the design) whole' -- . ':!agentory/threads'
git grep -n -E 'section is empty|fence inside the section|one spelling\. The reason' -- pr-check apps/desktop/role-bundle docs
```

| Statement | The build |
|---|---|
| `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` *Rule changes*, "A design that changes no rule writes the no-change block", its sentence on `nothing — <why>` | rewritten |
| `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` *Rule changes*, "A block that does not match whole is refused at its line" | stands: a block opens with an operation's line |
| `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` *Rule changes*, "is read in that one spelling" | rewritten: a fence round the block changes nothing |
| `apps/desktop/role-bundle/docs/forms/the-rule-changes.md` *Rule changes*, "The section's heading is `## Rule changes`, spelt exactly so" | stands: it speaks of another heading |
| `pr-check/lib/items.py`, "A first line that opens like the block and is not it" and the docstrings of the two readers it serves | rewritten where they say the section is refused; the reading of an item stands |
| `pr-check/skills/settle/scripts/rule_changes.py`, "into operations, refusing at its line any block that does not match whole", and the docstring and the comments of the parser, "so a fence inside the section is refused at that line" and "the section is empty" among them | rewritten |
| `pr-check/skills/code-review/scripts/chain_check.py`, "rule changes  the `## Rule changes` section parses with" in the list of the arms | rewritten |
| `pr-check/skills/settle/scripts/rule_changes.py`, "`pending` reads the designs not yet settled" and "so the settle reads the design whole" | stands: they speak of a settled design and of another heading |
| `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/skills/code-review/SKILL.md`, "A field a check reads is the check's" | rewritten: a section with no operation is the exception, which a round reads |

### R2 the arms of the check and what it reads of `pr.md`

*Scope* item 4 changes it.

```
git grep -n -E 'arms are ten|copies into no body|report of the result|어느 본문에도 옮기지' -- . ':!agentory/threads' ':!docs/roadmap*'
```

| Statement | The build |
|---|---|
| `pr-check/skills/code-review/scripts/chain_check.py`, "The arms are ten" | rewritten, with the new arm in the list |
| `pr-check/skills/code-review/scripts/chain_check.py`, "are a report of the result a run under the AgenticSeal plugin writes" | rewritten: the check reads the form of `pr.md` |
| `docs/aicd.md` *A work item's directory*, "a text Owlery copies into no body" and "The closing records are" | stands: the check reads the file and copies it nowhere |
| `docs/aicd.ko.md` *작업의 디렉터리*, the same two | stands, as in English |
| `apps/desktop/role-bundle/docs/forms/the-inspection.md`, "a change to any other file on the branch owes a new run" | stands: the file stays a closing record |
| `apps/desktop/role-bundle/skills/implement/SKILL.md`, the row `pr.md` | stands: it says what Owlery writes, and a person's `pr.md` stays free (P5) |
| `apps/desktop/src/daemon/chain/record-names.ts`, "The work item's report of the result" | stands |
| `apps/desktop/test/role-bundle-review.test.ts`, "The closing records are" | stands: it pins the sentence of the form above |

### R3 the copy `scripts/records-check.mjs` takes holds the check's folder alone

*Scope* item 2 changes it.

```
git grep -n -E 'sparse|files? at the top|check.s folder' -- scripts/records-check.mjs docs/testing.md
```

| Statement | The build |
|---|---|
| `scripts/records-check.mjs`, "The job's own clone, with no file but the check's folder and those at the top written" | rewritten |
| `scripts/records-check.mjs`, "Takes the check's folder at the first ref of `steps`" | rewritten |

## Removes

- nothing
  why: the work adds what the check says and stops one refusal, and no reader, copy or test leaves the tree with it.

## What the daemon could do beyond the issue

- **Say on a repository's row that the plugin installed on this machine writes a line the check would refuse.** The daemon would compare the two forms when the plugin moves. #610 held it and was closed in the clean-up of 2026-12-24. It is not taken: the refusal now names the gap, and the records check shows it before a pull request opens.
- **Name what the check will refuse as each stage's record is committed.** #609 held it and is closed. It is not taken: this repository's broad gate runs the check before the inspection, and a connected repository, whose gate is a command of its own, first meets it at the pull request.
- **Move a repository's workflow to the app's version at a press.** The window already marks a repository whose check is older than the app. V2's sentence points there, so nothing is added.

Framed 2026-12-25 by framer, before the build.
