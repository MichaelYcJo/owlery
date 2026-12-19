# Phase 4: 1797685001-the-daemon-names-a-case-that-fails-on-this-machine

## What this phase found

**The frame holds for this phase, as its correction row corrects it.** The row of *Judgments of the run* dated 2026-12-19 cuts the press "Hide" and H3 into #1621, so each row of "Failing on this machine" carries "Copy issue" alone. `apps/desktop/src/renderer/view/failing-cases.ts` decides what the group holds and says, `apps/desktop/src/renderer/failing-case-issue.ts` makes the issue's title and body, and `apps/desktop/src/renderer/failing-cases.ts` draws the group and takes the press. `apps/desktop/src/renderer/list.ts` draws the group after the states' groups and before the drafts' group. The design's *Scope* item 7 names `view/failing-cases.ts` as the module that draws. Like every module of `apps/desktop/src/renderer/view/`, it draws nothing, so the drawing stands in `failing-cases.ts`, as the drafts' group stands in `drafts.ts` beside `view/drafts.ts`. Each statement of `frame/design.md` *Grounding* about the inbox's groups held at `10c5b1c32`.

**The sentences that name "Hide" or a hidden case are left out of the four documents, as the correction row asks.** Each `## Rule changes` operation of `frame/design.md` on these files was written as its `to` text, except for these words:

- `docs/product.md`: the bold lead's last words "and a hide", and the sentence "\"Hide\" takes the row out of every window, the daemon keeps the hide across its restarts, and the row comes back where gate runs started after the hide failed the case on two branches or more."
- `docs/product.ko.md`: the bold lead's "와 숨기기", so that it reads "이슈를 내놓습니다", and the sentence "\"Hide\"는 모든 창에서 그 행을 치우고, 데몬은 다시 시작해도 그 숨김을 지키며, 숨긴 뒤에 시작한 전체 검사의 실행이 두 브랜치 이상에서 그 테스트를 실패시키면 행이 다시 섭니다."
- `docs/design.md`, the row *A case of the inbox that fails on this machine*: "At its end stand two buttons of the form *A button*, \"Copy issue\", ... and \"Hide\", which says \"Hides the case until the gates of two branches fail it again\" to a pointer." is written "At its end stands one button of the form *A button*, \"Copy issue\", which says \"Puts an issue for this case on the clipboard\" to a pointer."
- `docs/design.ko.md`, the same row: "단추 둘이 섭니다" is written "단추 하나가 섭니다", and the clause "\"Hide\"는 포인터에 \"Hides the case until the gates of two branches fail it again\"이라고 말합니다" is left out.

The `change` of *A group's head* in both editions holds no hide, and is written as its `to` text. The two operations on the screenshots' list are phase 5's, and this phase leaves them.

**The check line under the product paragraph names one file more than the frame's.** It also names `apps/desktop/test/view-failing-cases.test.ts`, which holds the group's order, its filter and its rows apart from the page. The frame's line lists the phases' files by the names the frame expected, and *Alternatives considered* leaves the test files' names to the build, the row "The test files' names". Judged against that row.

**Gaps of the frame this phase filled.** The proofer reads each.

- The status line's sentence after a press: "An issue for <case> is on the clipboard.", or "An issue for the failure outside every case of <file> is on the clipboard." `frame/design.md` S9 says the status line says so, and gives no words. The sentence follows the ledger's copy, which also names what stands on the clipboard (`apps/desktop/src/renderer/ledger-export.ts`).
- The issue's words. S9 gives what the title and the body hold, and no words. The title is "`<case>` in `<file>` failed in the broad gates of <n> branches on one machine", or "A failure outside every case of `<file>` ..." for a failure outside every case. The body lists each branch with its commit, or "at a commit the run did not name" where `head` is null, and the start of its newest failed run as an ISO time. It quotes the message in a fence longer than any run of backticks the message holds. It ends with the sentence that Owlery did not read what makes the case fail. The clipboard holds the title, an empty line and the body. The body names no other product (`CLAUDE.md` *Framing and research*).
- Two cases of one start, file and name in two repositories stand in the order of the repositories' names. S11 orders by start, file and name, and gives no order for this tie. S13 asks for one order whatever order the parts arrive in.
- A row is a `div` holding its words and one `button`, so the press of "Copy issue" is the row's only control and J and K, which move over `button.line[data-work-item]`, never reach it. The design row says the row is no button and no line.

**`main.ts`'s switch is held now.** `apps/desktop/test/failing-cases-view.test.ts` starts the built app, whose daemon is the entry `apps/desktop/src/daemon/main.ts`. Turning the switch to `false` failed it (below). The row of `gaps.md` that waited on this phase is closed.

**S10's window part is not built.** S10 is the hide's, which the correction row cuts into #1621, so the built-app file presses no "Hide". Its row of `gaps.md` `## Not done` names it.

The new units' cases were seen red by `agentic mutate`, since a case of a unit that did not stand fails at its import. The runs of the group's module `apps/desktop/src/renderer/view/failing-cases.ts`, each under `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/view-failing-cases.test.ts --bail=1'`:

```
agentic mutate apps/desktop/src/renderer/view/failing-cases.ts --replace 'if (query !== "" || filter !== "all") return null;' 'if (filter !== "all") return null;' --replace 'if (query !== "" || filter !== "all") return null;' 'if (query !== "") return null;' --replace 'if (entries.length === 0) return null;' '' --replace 'if (a.at !== b.at) return b.at - a.at;' 'if (a.at !== b.at) return a.at - b.at;' --replace '      [a.failing.file, b.failing.file],\n' '' --replace '      [nameOrder(a.failing.name), nameOrder(b.failing.name)],\n' '' --replace '      [a.repository, b.repository],\n' '' --replace 'name === null ? "0" : `1${name}`' 'name === null ? "2" : `1${name}`' --replace 'name: failing.name ?? OUTSIDE_A_CASE,' 'name: failing.name ?? "",' --replace 'age: ageOf(at, now),' 'age: ageOf(now, now),' --replace 'branchesSay: branchesSay(failing.branches.length),' 'branchesSay: branchesSay(2),' --replace 'branches: failing.branches.map(({ branch }) => branch),' 'branches: failing.branches.map(({ branch }) => branch).sort(),' --replace 'const what = row.failing.name === null ? ... : row.failing.name;' 'const what = row.failing.name ?? row.failing.file;' --replace 'failing.branches[0]?.startedAt ?? 0' 'failing.branches.at(-1)?.startedAt ?? 0' --tests "<the command above>" --out <scratch>/mutants-view
agentic mutate: 14 mutants, 11 red, 3 SURVIVED, 0 with no verdict (17.3s)
```

The three survivors were the order by file, the order by repository, and the count of branches in the sentence. The order's case had no two cases of one start in two files that the start alone did not order, and none in two repositories that the input's order did not already give, and every case had two branches. The cases now hold all three (`ce7b6c5d8`), and then:

```
agentic mutate apps/desktop/src/renderer/view/failing-cases.ts --replace '      [a.failing.file, b.failing.file],\n' '' --replace '      [a.repository, b.repository],\n' '' --replace 'branchesSay: branchesSay(failing.branches.length),' 'branchesSay: branchesSay(2),' --tests "<the command above>" --out <scratch>/mutants-view-2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (6.9s)
```

The runs of the issue's text `apps/desktop/src/renderer/failing-case-issue.ts`, each under `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/failing-case-issue.test.ts --bail=1'`:

```
agentic mutate apps/desktop/src/renderer/failing-case-issue.ts --replace 'return "`".repeat(Math.max(3, longest + 1));' 'return "```";' --replace 'const what = failing.name === null ? ... ;' 'const what = `\`${failing.name}\` in \`${failing.file}\``;' --replace 'const count = failing.branches.length;' 'const count = 2;' --replace '${head === null ? "at a commit the run did not name" : `at \`${head}\``}' 'at \`${head}\`' --replace '${new Date(startedAt).toISOString()}' '${startedAt}' --replace 'const message = failing.message === null ?' 'const message = false ?' --replace 'return `${issue.title}\n\n${issue.body}\n`;' 'return issue.body;' --tests "<the command above>" --out <scratch>/mutants-issue
agentic mutate: 7 mutants, 6 red, 1 SURVIVED, 0 with no verdict (9.0s)
```

The survivor was the count of branches, since every case had two. A case of three branches now holds it (`ce7b6c5d8`), and:

```
agentic mutate apps/desktop/src/renderer/failing-case-issue.ts --replace 'const count = failing.branches.length;' 'const count = 2;' --tests "<the command above>" --out <scratch>/mutants-issue-2
red: the cases failed against the mutation (exit 1) (2.6s)
```

The drawing `apps/desktop/src/renderer/failing-cases.ts` and the seams the change touches, the daemon's switch in `apps/desktop/src/daemon/main.ts` and the call in `apps/desktop/src/renderer/list.ts`, each under `sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/failing-cases-view.test.ts --bail=1'`. The drawing's breaks take out the press's listener, the status line's sentence, the repository in the issue, the head's count, the message and the branches. The call's breaks take out the group, and draw it after the drafts' group:

```
agentic mutate apps/desktop/src/daemon/main.ts --replace '    failingCases: true,' '    failingCases: false,' --tests "<the command above>" --out <scratch>/mutants-main
red: the cases failed against the mutation (exit 1) (59.1s)
agentic mutate apps/desktop/src/renderer/list.ts --replace '        ...(failing === null ? [] : failingPart(failing)),\n' '' --replace '<that line and the drafts' line>' '<the drafts' line, then that line>' --tests "<the command above>" --out <scratch>/mutants-list
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (45.0s)
agentic mutate apps/desktop/src/renderer/failing-cases.ts --replace '  copy.addEventListener("click", () => copyIssue(row));' '' --replace '.then(() => tell(issueCopiedSays(row)));' ';' --replace 'proposedIssue(row.failing, row.repository)' 'proposedIssue(row.failing, "")' --replace 'heading.append(part("word", group.heading), part("count", String(group.rows.length)));' 'heading.append(part("word", group.heading));' --replace '...(row.message === null ? [] : [part("message", row.message)])' '' --replace '...row.branches.map((branch) => part("branch", branch))' '' --tests "<the command above>" --out <scratch>/mutants-draw
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (96.2s)
```

`<scratch>` is the crafter's scratch folder of this phase. A `...` in a command above stands for the line's text, which the scratch folder's output holds whole.

The runs of the phase, each in `apps/desktop` at `ce7b6c5d8`:

- `node scripts/tests-reading.mjs` over the 12 paths the phase changed printed 72 test files, 65 of the layer `app` and 7 of the others. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 7 printed `Test Files  7 passed (7)` and exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app` printed `Test Files  58 passed | 7 skipped (65)` and exited 0. The 7 skipped whole are `test/editor-measurement.test.ts`, `test/editor-typed.test.ts`, `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/screenshots.test.ts` and `test/role-session.test.ts`, each by its own condition; `test/failing-cases-view.test.ts` is not among them.
- `pnpm run typecheck` exited 0.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/failing-cases-view.test.ts` printed `Tests  2 passed (2)` and exited 0.
- No screenshot run, as the phase's *Verified by* cell gives it to phase 5.
- `agentory/config.json` declares no `Fast checks` key, so no fast check ran.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.12.0` names `apps/desktop/src/renderer/index.html`, 2021 lines, 2012 at the merge base, past the guide before this phase. The phase adds the rows' style rules beside the drafts' rules. The proofer judges the file.
