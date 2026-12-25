# Inspection: 1798182939-a-sessions-line-says-its-stage

The runs below were taken in a clone of the inspector's own at the audited commit, with `apps/desktop` as the working directory. `<out>` is a folder of the inspector's scratch directory. The clone's `git status --porcelain` was empty before the first run and after the last.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Six breaks of `apps/desktop/src/renderer/view/facts.ts` are each seen red: the line says the prompt, a session with no role says "Session" and its number, the key is the id alone, the key is the id and `startedAt`, no prompt is open, `chainList` drops the open prompts | `trail/phases/phase-1.md`, the first `agentic mutate` block | `agentic mutate src/renderer/view/facts.ts` with that block's six `--replace` pairs, `--tests "node scripts/test-in-electron.mjs test/view-facts.test.ts --bail 1" --out <out>` | holds: 6 red, 0 survived, each at a case of `headlessLines` that reads what the break changes |
| Three breaks of `apps/desktop/src/renderer/column.ts` are each seen red: no prompt is drawn, the second press does not close it, the button's address changes with the session's state | `trail/phases/phase-1.md`, the second `agentic mutate` block | `agentic mutate src/renderer/column.ts` with that block's three `--replace` pairs, `--tests "node scripts/test-in-electron.mjs test/gate-line-view.test.ts --bail 1" --out <out>` | holds: 3 red, at lines 185, 205 and 199 of `apps/desktop/test/gate-line-view.test.ts` |
| Two breaks of `apps/desktop/src/renderer/index.html` are each seen red: the name wraps, the whole prompt has no style of its own | `trail/phases/phase-1.md`, the third `agentic mutate` block | `agentic mutate src/renderer/index.html` with that block's two `--replace` pairs and the same `--tests` | holds: 2 red, at lines 182 and 194 of the same file |
| The case of a held press is red with either draw taken out of the hold, at the read that finds the list drawn anew under the held press | `trail/rounds/round-1.md`, the `answer:` of finding 1 | `agentic mutate src/renderer/column.ts`, with `draws.draw(showChainList);` replaced by `showChainList();` in `takeHeadless`, and then in `dropHeadless`, and the same `--tests` | holds: 2 red, at lines 220 and 227, the two reads taken while the button is down |
| The two cases this work adds to `apps/desktop/test/gate-line-view.test.ts` act and read on a state already reached | `apps/desktop/test/gate-line-view.test.ts`, its last two cases | read; the file unbroken is the baseline of the runs above | holds: a message given to the window's socket is drawn in the same task, each press waits for its button to stand, and what is drawn after a release is waited for |
| Nothing was removed | `frame/design.md` *Removes* | read against the diff | holds: the prompt stays readable on the line, and the style `#view-chain .prompt` stays in use by the gate's line |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The line of a session the chain started says which stage it is, in the words the window already uses, and not the prompt's text | `apps/desktop/src/renderer/view/facts.ts#headlessLines`, which takes a session with a role to `apps/desktop/src/renderer/view/removal.ts#sessionName`, the function the Machine dialog names a session by (`apps/desktop/src/renderer/view/machine.ts`) | holds |
| The whole prompt can still be read from that line | `apps/desktop/src/renderer/column.ts#sessionItem`: "Show prompt" puts the whole prompt under the line, to be selected | holds |
| A session a person started with words of their own is still told by those words, and a long text does not fill the column | `headlessLines` names a session with no role by its prompt, and `#view-chain .session-name` in `apps/desktop/src/renderer/index.html` cuts it on one line; an opened prompt stays inside the list's own scroll | holds |
| The change is held by a case | `apps/desktop/test/view-facts.test.ts` and `apps/desktop/test/gate-line-view.test.ts`, by the breaks above | holds |
| The work item's view with a queued session is a view of the screenshot run | The view `disk-held` of `apps/desktop/test/screenshots-held.ts`, which now waits for the line to say "Proofer, round 1"; its two committed shots were opened, and the line stands on one row beside "Queued", "Stop" and "Show prompt" | holds |
| The documents and the release note say what the code does | `docs/design.md`, `docs/architecture.md`, their Korean editions, the docstrings the diff rewrites, and `changelog.md`, read against HEAD | holds: `headless` and `headlessDropped` messages draw the chain's lines after the release, as the added sentence says |

## Notes

No note.

```aicd
target: 1a5962212627185614e19d494bc6bc37efe1d5b5 against ad27e96e4fe98c673488397b23714656470dbb98
Verdict: cleared
```
