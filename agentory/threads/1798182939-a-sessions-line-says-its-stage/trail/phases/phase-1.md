# Phase 1: 1798182939-a-sessions-line-says-its-stage

## What this phase found

The frame holds against the base with #1258 merged. The view `disk-held`, both `from:` texts and each place R1 lists stood as the frame cites them, and the build departs from no line of it.

Choices taken from the rows left to the build, and one the frame does not name:

- **How the window remembers an open prompt.** `apps/desktop/src/renderer/column.ts` holds a set of keys, and `apps/desktop/src/renderer/view/facts.ts#promptKey` makes a key from the session's id and the time it joined, `queuedAt`, or `startedAt` where it never waited. That time stays when a queued session starts, which sets `startedAt` again. It tells a new daemon's session from an old one of the same id, since each daemon counts its ids from 1. A daemon that sends no `queuedAt` for a session that waited closes an open prompt when that session starts, and the next press opens it.
- **The tooltips** are "Show what this session was asked" and "Hide what this session was asked".
- **Which built-app file.** The case stands in `apps/desktop/test/gate-line-view.test.ts`, which already gave the window a session of no role as from its daemon, so no second app starts for it. The catch of the window's socket moved to its `beforeAll`, so both cases use it.
- **The shots beside `disk-held`.** The views `resume` and `conversations` show the same session's line, so their shots in both appearances of Night watch are committed too. They were found by searching each dark shot of the run for the drawn words "Show prompt".

The cases of A1 to A5 were seen red against a break of each unit, `<scratch>` being the builder's scratch directory. In `apps/desktop/src/renderer/view/facts.ts` the breaks are: the line says the prompt, the line says "Session" and its number for a session with no role, the key is the id alone, the key is the id and `startedAt`, no prompt is open, and `chainList` drops the open prompts.

```
agentic mutate apps/desktop/src/renderer/view/facts.ts --cwd apps/desktop --replace 'name: info.role ? sessionName(info, workItem) : info.prompt,' 'name: info.prompt,' --replace 'name: info.role ? sessionName(info, workItem) : info.prompt,' 'name: sessionName(info, workItem),' --replace '${String(info.id)} ${String(info.queuedAt ?? info.startedAt)}' '${String(info.id)}' --replace 'String(info.queuedAt ?? info.startedAt)' 'String(info.startedAt)' --replace 'opened: opened.has(promptKey(info)),' 'opened: false,' --replace 'headlessLines(held, workItem, opened);' 'headlessLines(held, workItem);' --tests "node scripts/test-in-electron.mjs test/view-facts.test.ts --bail 1" --out <scratch>/m-facts
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (33.8s)
```

In `apps/desktop/src/renderer/column.ts` they are: no prompt is drawn, the second press does not close it, and the button's address, the seam with `apps/desktop/src/renderer/keyboard.ts#keepKeyboard`, changes with the session's state.

```
agentic mutate apps/desktop/src/renderer/column.ts --cwd apps/desktop --timeout 1500 --replace 'if (line.opened) item.append(part("whole-prompt", line.prompt));' '' --replace 'if (!promptsOpened.delete(line.promptKey)) promptsOpened.add(line.promptKey);' 'promptsOpened.add(line.promptKey);' --replace 'show.dataset.keyboard = `session-prompt ${line.promptKey}`;' 'show.dataset.keyboard = `session-prompt ${line.state}`;' --tests "node scripts/test-in-electron.mjs test/gate-line-view.test.ts --bail 1" --out <scratch>/m2-column
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (1097.1s)
```

In `apps/desktop/src/renderer/index.html` they are: the name wraps, and the whole prompt has no style of its own.

```
agentic mutate apps/desktop/src/renderer/index.html --cwd apps/desktop --timeout 1500 --replace '#view-chain .session-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }' '#view-chain .session-name { flex: 1; min-width: 0; overflow-wrap: anywhere; }' --replace '#view-chain .error-output, #view-chain .whole-prompt {' '#view-chain .error-output {' --tests "node scripts/test-in-electron.mjs test/gate-line-view.test.ts --bail 1" --out <scratch>/m2-html
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.0s)
```

The search for R1, the one fact the change rewrote, beside the frame's own commands:

```
git grep -n -F "session's line"
git grep -n -F "session's prompt"
git grep -n -F "stage's prompt"
git grep -n -F "stage's whole prompt"
git grep -n -F "never the prompt"
git grep -n -F "세션의 줄"
git grep -n -F "단계의 프롬프트"
```

- `apps/desktop/src/renderer/shared.ts`, `apps/desktop/test/menu-dialogs.test.ts` and `apps/desktop/test/view-line.test.ts` stand: they speak of a line's icon, of a dialog's line, or compare lines with each other.
- `apps/desktop/src/shared/protocol-sessions.ts` and each place under `apps/desktop/src/daemon/`, `apps/desktop/role-bundle/`, `docs/aicd.md`, `docs/architecture.md`, `docs/product.md`, `docs/roadmap.md`, their Korean editions, and the other test files stand: they speak of the prompt an agent is given, and not of the list.
