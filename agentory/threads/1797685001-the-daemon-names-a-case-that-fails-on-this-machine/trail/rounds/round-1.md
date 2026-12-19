# Review round 1: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

```aicd
target: ff43ad85e against origin/release/v0.12.0
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `ff43ad85e`, which merges `origin/release/v0.12.0` at `25eceeefd` into the branch. The round read issue #1587 with its comment, the diff against the merge base and the code the diff calls, and reached the answers of stage 1 before it opened the frame, the phase records and `gaps.md`.

## Findings

### 1. "Copy issue" breaks the issue's code spans wherever the case's name, its file or a branch holds a backtick, which 807 case names of this repository's suite do

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/failing-case-issue.ts:27`, `apps/desktop/src/renderer/failing-case-issue.ts:30`, `apps/desktop/test/failing-case-issue.test.ts:44-51`
evidence: executed `node --experimental-strip-types --no-warnings <scratch>/test_tmp_issue_backticks.mts`, `git grep -h -E '^ *it\("[^"]*`' -- 'test/*.test.ts' | wc -l` in `apps/desktop`, `git grep -n -F '\`${' -- apps/desktop/src/renderer/failing-case-issue.ts`; read `apps/desktop/src/renderer/failing-case-issue.ts:19-41`
```

Why it matters: the issue Owlery proposes wraps the case's full name, its file and each branch in one backtick each (`failing-case-issue.ts:27` and `:30`). A name that holds a backtick ends that code span early. The probe handed `proposedIssue` the name "the daemon's reads > sends the cases at a client's hello and at a `` `readLists` ``", in the form a kept record gives it. The title it printed opens:

```text
`the daemon's reads > sends the cases at a client's hello and at a `readLists`` in `apps/desktop/test/daemon-failing-cases.test.ts` failed in the broad gates of 2 branches on one machine
```

Where the person pastes that title and body where they file issues, Markdown reads the first code span as ending before `readLists`, shows `readLists` as plain text, and leaves a stray run of two backticks that swallows or breaks what follows. This is no rare name. In `apps/desktop`, `git grep -h -E '^ *it\(' -- 'test/*.test.ts'` counts 6544 case lines, and 807 of them open a name that holds a backtick. So about one case in eight that the group can name gives a proposed issue whose first line renders wrong. The module already knows the hazard: `fenceFor` (`:20-23`) fences the message in a run of backticks longer than any the message holds, and the case of `failing-case-issue.test.ts:44-51` pins that for the message alone.

The class is every inline code span the module builds from a value of the record, listed by `git grep -n -F '\`${' -- apps/desktop/src/renderer/failing-case-issue.ts`, which printed `:27` and `:30`. Those hold four spans: the name, the file twice, the branch, and the commit. A file path and a branch name may hold a backtick too, since git refuses neither in a path nor in a ref name. The commit is hex, and the fix wraps it the same way so the module keeps one way to make a span.

```ts
// apps/desktop/src/renderer/failing-case-issue.ts, after `fenceFor`
/** `text` as one code span of Markdown: in a run of backticks one longer than the longest run the text holds, with a space inside each end where the text opens or ends with a backtick, which Markdown takes off again. */
function codeSpan(text: string): string {
  const longest = Math.max(0, ...[...text.matchAll(/`+/gu)].map((run) => run[0].length));
  const ticks = "`".repeat(longest + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${ticks}${pad}${text}${pad}${ticks}`;
}

// apps/desktop/src/renderer/failing-case-issue.ts:27, in place of the line there
  const what = failing.name === null ? `A failure outside every case of ${codeSpan(failing.file)}` : `${codeSpan(failing.name)} in ${codeSpan(failing.file)}`;

// apps/desktop/src/renderer/failing-case-issue.ts:30, in place of the line there
  const branches = failing.branches.map(({ branch, head, startedAt }) => `- ${codeSpan(branch)}, ${head === null ? "at a commit the run did not name" : `at ${codeSpan(head)}`}, in the gate run started ${new Date(startedAt).toISOString()}`);

// apps/desktop/test/failing-case-issue.test.ts, a case after the one that opens at :45
  it("wraps a name, a file and a branch that hold backticks in a longer run of them, so each stays one code span (S9)", () => {
    const ticked = proposedIssue({ ...NAMED, name: "reads at a `readLists`", file: "test/`odd`.test.ts", branches: [{ ...NAMED.branches[0]!, branch: "feat/`x`" }, NAMED.branches[1]!] }, "project");
    expect(ticked.title).toBe("`` reads at a `readLists` `` in `` test/`odd`.test.ts `` failed in the broad gates of 2 branches on one machine");
    expect(ticked.body).toContain("\n- `` feat/`x` ``, at `");
  });
```

Precondition: none outside the module; the helper reads no file and no process. The header comment of `failing-case-issue.ts` (`:1-10`) says what the title and the body hold and nothing of how a span is made, so it needs no change.

```aicd
verdict: fixed 7f98c4c8c
answer: `proposedIssue` of `apps/desktop/src/renderer/failing-case-issue.ts` now makes each inline code span through a local `span`, written into the function's body, not as the round's module-level `codeSpan`: a new module-level name is a unit the frame does not hold (`skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*), and a helper's code written into an existing body adds none. `span` wraps the text in a run of backticks one longer than the longest run it holds, with a space inside each end where the text opens or ends with a backtick. It wraps the case's name, the file in both forms of the title, each branch and each commit, which is every span the module builds from a record's value: `git grep -n -F '\`${' -- apps/desktop/src/renderer/failing-case-issue.ts`, the finding's listing, now prints none. The fix adds a branch to the way the spans stand and replaces no mechanism. The case "wraps a name, a file and a branch that hold backticks in a longer run of them, with a space inside where one opens or ends the text, so each stays one code span (S9)" of `apps/desktop/test/failing-case-issue.test.ts` holds it. It was seen red with `agentic red --from 6b2c0127a --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/failing-case-issue.test.ts --bail=1'" apps/desktop/src/renderer/failing-case-issue.ts`, which printed `agentic red: red (exit 1 with the paths as 6b2c0127a holds them, exit 0 at HEAD 7f98c4c8c; ...)`. `agentic mutate` over the span's run length, its two pads and each of its five calls left three survivors of eight: the opening pad alone, the file of a failure outside every case, and the commit. A commit is a string the reader of the kept records takes as it stands, so it is not hex by type. `6bef27a35` adds to the case a name that opens with a backtick, a failure outside every case whose file holds one, and a commit that holds one, and the second run printed `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict`. The narrow set ran at `6bef27a35`: `node apps/desktop/scripts/tests-reading.mjs` over the two changed paths, run under `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` with `test/failing-cases-view.test.ts`, printed `Test Files  63 passed | 7 skipped (70)` and exited 0, and `pnpm run typecheck` exited 0. `agentory/config.json` declares no `Fast checks` key.
```

### 2. `frame/plan.md` *Phases* puts the closing commits of phases 4 and 5 in a sixth cell, so their `Status` cells read empty

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md:72`, `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md:73`
evidence: executed `awk -F'|' 'NR>=67 && NR<=73 {print NR": "NF-2" cells"}' agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md`; read `frame/plan.md:67-73`
```

Why it matters: the table's header holds five cells, `Phase`, `Stands on`, `Delivers`, `Verified by` and `Status`. The rows of phases 4 and 5 end `... || \`ce7b6c5d8\` |` and `... || \`f5ec88508\` |`, so the cell after `Verified by` is empty and the commit stands in a sixth cell, which a Markdown table drops. The run printed five cells for rows 67 to 71 and six for rows 72 and 73. A closed phase's `Status` cell carries the commit that closed it (`skills/implement/SKILL.md` *Document layout*), and phase 3's cell is empty because the correction row cut it. So a reader of *Phases* reads phases 3, 4 and 5 as open alike. A session that takes the work item over from the step it reached, as `CLAUDE.md` *Work items across sessions and machines* has other sessions do, would spawn the builds of phases 4 and 5 again. The rows were written by `de4e51e36` and `15e51be7d`, the commits that close those phases.

```markdown
<!-- frame/plan.md:72, the row's end in place of `... phase 5 takes the run with the scene that shows it. || \`ce7b6c5d8\` |` -->
... phase 5 takes the run with the scene that shows it. | `ce7b6c5d8` |
<!-- frame/plan.md:73, the row's end in place of `... under the work item's \`screenshots/\`. || \`f5ec88508\` |` -->
... The shots of each view the work changed are committed under the work item's `screenshots/`. | `f5ec88508` |
```

```aicd
verdict: fixed 6b2c0127a
answer: The orchestrator's commit `6b2c0127a` mended the two rows, so each ends in its `Status` cell, `ce7b6c5d8` for phase 4 and `f5ec88508` for phase 5. The finding's command `awk -F'|' 'NR>=67 && NR<=73 {print NR": "NF-2" cells"}' agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md`, run again at `6bef27a35`, prints five cells for each of rows 67 to 73.
location: `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md:72`, `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md:73`
```

### 3. The frame still has the screenshot run take a view of its own for the group, which the run cannot take, and `## Rule changes` holds operations whose `to` the policy root does not hold

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/design.md:70`, `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/design.md:152-171`, `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md:99`
evidence: executed `git grep -n -F -e 'scrolled to its group of the cases failing on this machine' -e 'scrolled to that group' -e '테스트의 묶음까지 스크롤한' -e '그 묶음까지 스크롤한' -- agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine docs apps`; read `docs/design.md:582`, `docs/design.md:593`, `docs/design.ko.md:582`, `docs/design.ko.md:593`, `trail/phases/phase-5.md:7`
```

Why it matters: *Scope* item 9 has the run take the view "the inbox scrolled to its group of the cases failing on this machine", and the `change` operations on *A pull request that changes the window carries its screenshots* of `docs/design.md` and `docs/design.ko.md` add that view to the list. The `add` operations say "The view of the inbox scrolled to that group". The build took no such view. `trail/phases/phase-5.md:7` gives the cause, read against `apps/desktop/test/screenshots-views.ts:224-226`: the group stands right above the drafts' group at the list's end, so a view scrolled to the group drew the same bytes as the view `drafts`, and the run refuses shots that repeat bytes. The build is right, and the policy root at the target says so: `docs/design.md:582` names "the inbox scrolled to its groups of the cases failing on this machine and of draft releases", and `:593` says "The view of the inbox scrolled to its group of draft releases shows that group above the drafts' group". No correction row answers the departure; the one row of *Judgments of the run* (`frame/plan.md:99`) cuts the hide alone.

So a reader of the frame acts wrongly. The inspector reads that the build is not finished while an operation's `to` does not stand in the policy root (`skills/implement/SKILL.md` *Document layout*), and three operations' `to` do not stand. The settle reads the released operations against the sections and could write the view the run cannot take into the list. The command printed each place that states the separate view: `frame/design.md:70`, `:156`, `:161`, `:165` and `:170`, the last two being the `add` operations. It searched those words only, so a statement of the view in other words escapes it. Both editions of `docs/design.md` and `apps/desktop/test/screenshots-views.ts` already state the build's way, and the fix owes nothing there. The orchestrator writes the correction:

```markdown
| 2026-12-20 | Which frame statement this corrects: `frame/design.md` *Scope* item 9, the view "the inbox scrolled to its group of the cases failing on this machine", and the `change` and `add` operations of `## Rule changes` on *A pull request that changes the window carries its screenshots* of `docs/design.md` and `docs/design.ko.md`. In their place: the run takes no view of its own for the group. The view of the inbox scrolled to its group of draft releases waits for the group "Failing on this machine" too, and shows it above the drafts' group. The list of views names it "the inbox scrolled to its groups of the cases failing on this machine and of draft releases", in Korean "이 컴퓨터에서 실패하는 테스트의 묶음과 초안 릴리스 묶음까지 스크롤한 작업함". Each added paragraph ends as `docs/design.md:593` and `docs/design.ko.md:593` hold it at `ff43ad85e`. | The group stands right above the drafts' group at the end of the inbox's list, which cannot scroll past its end, so a view of its own drew the same bytes as the view `drafts` in each appearance, and the run refuses a run whose shots repeat bytes (`trail/phases/phase-5.md`). | `docs/design.md` *A pull request that changes the window carries its screenshots* |
```

```aicd
verdict: fixed 6b2c0127a
answer: The orchestrator's commit `6b2c0127a` writes the correction row of `frame/plan.md` *Judgments of the run* dated 2026-12-20 that opens "Which frame statement this corrects: `frame/design.md` *Scope* item 9", in the words of the finding's paste-ready row: the run takes no view of its own for the group, the view of the inbox scrolled to its group of draft releases shows it, and the list and the added paragraphs read as `docs/design.md` and `docs/design.ko.md` hold them. The finding's command, run again at `6bef27a35`, still prints `frame/design.md:70`, `:156`, `:161`, `:165` and `:170`, the statements the row corrects, which stand as the frame wrote them since a correction row corrects a frame line in place of an edit of it. It also prints `frame/plan.md:100`, the row itself, and `trail/rounds/round-1.md:80`, `:83` and `:88`, the finding's own lines. It prints no line of `docs` or `apps`.
location: `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md:100`
```

## Confirmations

What matched, in part: the change does what #1587 asks of its first clause. Where the broad gates of two branches or more failed one case on this machine, the daemon names the case (`apps/desktop/src/daemon/failing-cases.ts:51-82`, which counts a record only where `gate` is `true`, `reason` is `failed` and `branch` is a string), and each row of the inbox's group "Failing on this machine" proposes an issue through "Copy issue" (`apps/desktop/src/renderer/failing-cases.ts:14-17`). The issue's two further asks, that the case fails at the base too and that the proposal names the program each command resolved to, are not built; `## Not judged` holds them (read). A row stands until its records age out 14 days after they were written, since no case leaves the group once it is fixed; the correction row of `frame/plan.md` *Judgments of the run* cut the hide that the frame chose against this into #1621, so that is the frame's statement and no finding.

What matched: what worked before still works. `keep` (`apps/desktop/scripts/kept-failures.mjs:104-111`) adds `branch` and `gate` to each record and still writes it once, whole; a detached HEAD gives `branch: null` through the `try` around `git symbolic-ref --quiet`, which exits 1 there. The reporter's change is one field (`apps/desktop/scripts/test-failures.mjs:142`). A record an earlier build wrote reads as no gate's run on no branch (`apps/desktop/src/daemon/kept-runs.ts:86`), and a window or a daemon of an earlier build meets an optional field (`apps/desktop/src/shared/protocol-repository.ts:134`). The view `drafts` of the screenshot run still waits for the drafts' rows, and now for the group's row beside them (`apps/desktop/test/screenshots-views.ts:224-226`). Read.

What matched: the tests protect the change. The diff touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* that names a seam: it splits no module and narrows no behaviour a case held, so it owes no break of the round's. The calls that wire the new subject in are new logic, and the build's breaks of them read true against the code: the look in `daemon-clients.ts:237`, the field and the adding in `daemon-repositories.ts:135` and `:300`, the switch in `apps/desktop/src/daemon/main.ts:111` and the group's call in `apps/desktop/src/renderer/list.ts:233` each failed a case (`trail/phases/phase-2.md`, `trail/phases/phase-4.md`), read. The breaks of `dropped`, `keeps` and the close's call survived, as `trail/phases/phase-2.md` says; a mutation score licenses tested and not safe, and the close's wait for the reads under way, which the header of `apps/desktop/src/daemon/daemon-failing-cases.ts:23-24` states, stands in no case, as the drafts' subject's close stands in none.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` printed no line and exited 0, so no case the change adds or changes is a `gated`, `unreached`, `unasserted` or `paired` candidate, and there is no line to judge (executed).

One subject: `apps/desktop/src/renderer/index.html` the page's markup and stylesheet stay its one subject; the change adds eleven style rules of the group's row beside the drafts' rules (`:441-451`), and the file stands in the exceptions of `scripts/file-sizes.mjs`, as `frame/design.md` *Grounding* reads at `8cf2f2bcc`.

One subject: `apps/desktop/test/screenshots-views.ts` it still holds what each view of the screenshot run opens and waits for; the change adds the group's rows to the wait of the view `drafts` (`:109-112`, `:224-226`), and adds no view.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 7 has `view/failing-cases.ts` draw the group and `failing-cases.ts` take the presses; the build has `view/failing-cases.ts` decide what the group holds and says, and `apps/desktop/src/renderer/failing-cases.ts` draw it and take the press, as every module of `apps/desktop/src/renderer/view/` draws nothing and as the drafts' group stands. No person or program gets anything different. | `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/design.md:68` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck over the tree: no agent runs them, so they stay `unverified`. | the broad gate, `node scripts/gate.mjs` | the orchestrator |
| Whether #1587 may close with this pull request while two of its asks stand outside it: that the case fails at the base too, cut into #1623, and that the proposal names the program each command the case ran resolved to, cut into #1622. *Scope* "Out" of `frame/design.md` cuts both, and `frame/questions.md` names them as answered by the tree, with no row a person answered. The issue asks for both, so the frame's word is no grounds for the round to pass the omission. | `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/design.md:75-76` | the orchestrator, who asks the owner where it judges the cut needs the owner's word |
| Whether the body `agentic pr-body` composes copies the sentence of *Operational impact* that says the daemon keeps the person's hides in its store. The correction row of *Judgments of the run* corrects that sentence for a reader of the frame, so the round takes no finding on it, but the round could not compose the body: `agentic pr-body` refused for the row on the title's prefix the orchestrator has not written yet. | `agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine/frame/plan.md:92` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node --experimental-strip-types --no-warnings <scratch>/test_tmp_issue_backticks.mts`, `<scratch>` being this round's scratch folder, a probe that hands `proposedIssue` of `apps/desktop/src/renderer/failing-case-issue.ts` a case whose name ends in a code span | exited 0 and printed a title that opens `` `the daemon's reads > sends the cases at a client's hello and at a `readLists`` in `` (finding 1) |
| `git grep -h -E '^ *it\(' -- 'test/*.test.ts' \| wc -l` and `git grep -h -E '^ *it\("[^"]*`' -- 'test/*.test.ts' \| wc -l`, in `apps/desktop` | 6544 and 807 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` | named `apps/desktop/src/renderer/index.html`, 2024 lines, 2013 at the merge base, and `apps/desktop/test/screenshots-views.ts`, 926 lines, 922 at the merge base; exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.12.0` | no line; exit 0 |
| `agentic pr-body --body <scratch>/body.md --base origin/release/v0.12.0 agentory/threads/1797685001-the-daemon-names-a-case-that-fails-on-this-machine` | exit 1: refused, since `frame/plan.md` holds no row on the title's prefix; wrote nothing |
