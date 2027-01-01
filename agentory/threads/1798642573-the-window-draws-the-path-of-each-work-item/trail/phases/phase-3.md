# Phase 3: 1798642573-the-window-draws-the-path-of-each-work-item

## What this phase found

### How the section is written

- **One module composes it.** `apps/desktop/src/daemon/path-section.ts` writes the section from the path the window draws, in the words of `apps/desktop/src/shared/path-words.ts` and the groups of `path-short.ts`. It judges nothing itself. The daemon's `clearedBody` and the pane's `body` both take it from there.
- **When it is written.** It goes with the body's other sections, when a pull request is opened and when the body follows the head, and with no write to GitHub of its own.
- **What it is read at.** It is read at the commit the body is composed for, and not at the branch's head of that moment (`readWorkPath` takes a commit). A branch that moves while a body is composed would otherwise show a path that is not the inspected commit's.
- **Where the records cannot be read.** The body goes without the section, and an older section is taken out, since a drawing of an earlier head would say something false. Why it was not read stands in the daemon's log. A pull request does not wait for a picture.
- **Where the body's own marker lines of the path are doubled or unclosed.** The rewrite is refused, as for each other section of Owlery's.

### Gaps of the frame filled

- **What counts toward 60 steps** (H4). The route is left out, as `path-short.ts` leaves it out, and the steps of a merged part and of no known order are counted one by one, since each has a line in the drawing.
- **A drawing GitHub would refuse.** The viewer GitHub served on 2026-12-31 draws no source past 50,000 characters or 500 lines between nodes. A path of 60 steps or fewer that passes either is drawn in its short form, and one that passes them there too gives no section.
- **The two groups.** Drawn whole, "Earlier part" and "Order unknown" are one node each, with their steps listed inside. "Order unknown" stands last and has no visible line to it, since a line would claim an order. A group's note counts the questions nobody answered as "1 question with no answer". The window's says "1 question open", which a reader of a body takes for work that waits, as rounds 6 and 7 judged of "yet".
- **A run whose record names files git ignores that changed** is drawn as "passed", as H2 has the note. The body tells of such files where the work left its decision on them, in the part of the decisions made without asking.
- **A question whose answer has no line to stand on**, since no known step follows it, holds the answer in its own node. A question without an answer says "no answer", and names the default where the path holds one, as rounds 6 and 7 had it.
- **Lengths.** A question is cut at 80 characters and an answer at 40, as in the strip. The two numbers stand in the module again: the strip's are the renderer's own, and moving them is a change of the window.
- **A change of the plan** goes back to the plan by a dotted line without words, since the node says what happened.
- **Records that gave no step.** One sentence under the drawing says how many, and no name, since a file's name is a text of someone's own.
- **The last inspection in the summary** is left out where an inspection of no known order exists, since which one is the last is then not known.
- **In a body that holds no section of the path**, as one opened by an earlier build, the section goes below Owlery's other sections, and what a person wrote below them stays below.

### A text of a person's or a model's own

- Each sign that Mermaid, Markdown or HTML would read there is written as Mermaid's entity for it (`drawnText`). The signs were taken from Mermaid's own reading before it parses, from GitHub's references and from Markdown. GitHub names no complete list, so `apps/desktop/test/path-section.test.ts` holds the texts tried.
- The source is written so that it acts on nothing outside the fence too. A squash merge can take the body as the commit's message, where no fence is read. The cases hold it against `quiet-text.ts` and `closing-issues.ts`.
- HTML has no name for the tilde or the hyphen. A tilde, and a hyphen that opens a text or stands in a reference such as `GH-12`, are drawn as the sign that looks the same, so a text copied from the drawing differs there.

### What the drawing was seen to do

The viewer page that GitHub serves for a drawing was opened in a hidden window on this machine, with the sections composed for the records of `1798317026` and `1798318086`, for made paths of 60 and 71 steps and for the hostile texts. It drew each without an error and without a link or an image, the one of 60 steps 552 px wide and 6,112 px high. That is the drawing alone, and no pull request. The body of a pull request on GitHub is the orchestrator's run (`gaps.md`).

The records check of this repository read a body with the section and one without it alike: `node scripts/records-check.mjs origin/release/next --inspecting --body <file>` printed the same lines for both. It exits 1 for both, for the rounds and the links the work item still owes.

### What the next phases need

- A line that leads into "Order unknown" is written `~~~`, which Mermaid draws as nothing and which keeps the node below the others.
- `apps/desktop/src/daemon/github.ts` stands close under its limit of 1,000 lines, so a next section of the body has its composing in a module of its own, as this one has.

### Seen red

The mutations ran in a clone of the branch.

```
agentic mutate apps/desktop/src/daemon/path-section.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-section.test.ts'" --out <scratch>/m1 --replace 'const WHOLE_STEPS = 60;' 'const WHOLE_STEPS = 61;' --replace 'const WHOLE_STEPS = 60;' 'const WHOLE_STEPS = 59;' --replace 'text.length > DRAWN_CHARS ||' '' --replace '|| lines.length > DRAWN_LINES' '' --replace '|:(?! )|' '|' --replace '|(?<=www)\.' '' --replace '|(?<=GH)-(?=[0-9])' '' --replace '|(?<=^[0-9]+)[.)]' '' --replace '|^[-+]/giu' '/giu' --replace '"#&;<>@' '"#;<>@' --replace '#&;<>@' '&;<>@' --replace '<>@`' '<>`' --replace '*_~^%$]' '*_~^$]' --replace '.replace(/[\s\p{Cc}]+/gu, " ")' '' --replace 'shortened(keyword, ASKS_DRAWN)' 'keyword' --replace 'shortened(step.answer, ANSWER_DRAWN)' 'step.answer' --replace 'joins(index + 1) && answerOf(node) !== null, lists' 'true, lists' --replace 'joins(index + 1) && answerOf(node) !== null, lists' 'answerOf(node) !== null, lists' --replace 'link.number === null ? "changed since" : "from its fixes"' '"from its fixes"' --replace 'how !== "same-place" && problem === link.problem && ' 'how === "again" && problem === -1 && ' --replace 'if (to < 0 || from === to) return;' 'if (to < 0) return;' --replace 'if (to < 0 || from === to) return;' 'if (from === to) return;' --replace '   if (step.kind === "plan-changed") back(from, plan, null);' '' --replace ': "~~~"} ${says}' ': "-->"} ${says}' --replace 'unplaced.some(({ kind }) => kind === "inspection") ? undefined : ' '' --replace 'placed.findLast(' 'placed.find(' --replace 'unread.length === 0 ? []' 'true ? []' --replace 'if (nodes.length === 0) return null;' '' --replace 'section.length + 2 > limit' 'section.length + 1 > limit' --replace 'section.length + 2 > limit' 'section.length + 3 > limit' --replace '[...steps, ...earlier, ...unplaced].filter(({ kind }) => kind !== "route").length' 'steps.filter(({ kind }) => kind !== "route").length' --replace '.filter(({ kind }) => kind !== "route").length' '.length'
agentic mutate: 32 mutants, 30 red, 2 SURVIVED, 0 with no verdict (204.0s)
```

The two that survived changed which inspection the summary names as the last. No case read that, and two now do:

```
agentic mutate apps/desktop/src/daemon/path-section.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-section.test.ts'" --out <scratch>/m2 --replace 'unplaced.some(({ kind }) => kind === "inspection") ? undefined : ' '' --replace 'placed.findLast(' 'placed.find('
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (9.9s)
```

```
agentic mutate apps/desktop/src/daemon/github.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/pull-request-sections.test.ts'" --out <scratch>/m3 --replace 'const whole = withPathBelow(body(), records.path, limit);' 'const whole = body();' --replace 'const whole = withPathBelow(body(), records.path, limit);' 'const whole = withPathBelow(body(), records.path, Infinity);' --replace 'const whole = withPath(composed(body, Infinity), records.path);' 'const whole = withPath(composed(body, limit), records.path);' --replace 'const whole = withPath(composed(body, Infinity), records.path);' 'const whole = composed(body, Infinity);' --replace 'composed(withPath(body, null), limit)' 'composed(body, limit)' --replace 'whole.length <= limit ? whole : composed(' 'true ? whole : composed(' --replace 'PATH, [SHOTS_CLOSE, BACK_CLOSE, SECTION_CLOSE]' 'PATH, [SECTION_CLOSE]' --replace ', PATH_OPEN, PATH_CLOSE]' ']'
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (31.2s)
```

The one that survived, the second, changes nothing a body shows: a body that passes the limit with the path is composed again without it by the lines after.

The seams were broken together, in one run, since each run of these files waits for the machine's slots. The four breaks: `readWorkPath` reads the branch and not the commit it is given; `clearedBody` gives no path; the pane's `body` gives none; `pathSectionAt` throws what git said. The cases seen red are the two of `work-path-reads.test.ts` under "the path a pull request's body carries", the case of `chain-command-stages.test.ts` on `body`, and the two of `chain-pull-request.test.ts` that read a body whole. The files pass without the breaks.

```
node scripts/test-in-electron.mjs test/work-path-reads.test.ts test/chain-command-stages.test.ts test/chain-pull-request.test.ts
      Tests  5 failed | 74 passed (79)
```

The note of a group, in the merge that brought the later text of phases 1 and 2, in the branch's worktree:

```
agentic mutate apps/desktop/src/daemon/path-section.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-section.test.ts'" --out <scratch>/m1 --replace ', "with no answer")' ')' --replace 'noteOf(node.own ?? null, node.steps, "with no answer")' 'node.note' --replace 'noteOf(node.own ?? null,' 'noteOf(null,'
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.0s)
agentic mutate apps/desktop/src/shared/path-short.ts --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --bail 1 test/path-section.test.ts'" --out <scratch>/m2 --replace 'own: note }' 'own: null }' --replace 'own: "merged" }' 'own: null }' --replace 'own: counted(unplaced.length, "step") }' 'own: null }' --replace 'own: counted(steps.length, "step") }' 'own: null }'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (15.1s)
```

### What the cases drive

Cases that drive another program:

- `apps/desktop/test/chain-pull-request.test.ts` "writes the back of the inspection below the inspection section": the read of the body and of the path stands on the chain's end, shown reached by `c.chain(a.id, "rested")`
- `apps/desktop/test/chain-pull-request.test.ts` "updates the open pull request of a branch cleared again": the read of the body and of the path stands on the chain's end after the edited body, shown reached by `again(c, a.id, "rested")`
- `apps/desktop/test/chain-command-stages.test.ts` "writes the pull request body's inspection section and the back's section into the run folder": the read of the file stands on the command's end, shown reached by `on.said(["body"])`, which waits for it
- `apps/desktop/test/shot-links.test.ts` "writes the section of the screenshots' links after the two others": the read of the file stands on the command's end, shown reached by `on.said(["body"])`
- `apps/desktop/test/shot-links-stage.test.ts` "opens the pull request with a body that links each screenshot": the read of the rewritten body stands on the chain's end, shown reached by `c.chain(a.id, "rested")`
- none in `apps/desktop/test/path-section.test.ts` and `apps/desktop/test/pull-request-sections.test.ts`: calls and texts in the case's own process; `apps/desktop/test/work-path-reads.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts` and `apps/desktop/test/pull-request.test.ts`: gits and a stand-in for `gh` the case starts and waits for
