# Inspection: 1798364832-a-held-press-is-not-lost

## Claims re-run

`<scratch>` is the inspector's scratch directory. The machine's test slots were taken, so no suite command was run. The probes there bundle `apps/desktop/src/renderer/` of the base and of HEAD with esbuild, load the window's own page in one hidden window of the suite's Electron, with a stand-in for the daemon's socket, and press through the debugging port. Lines were broken in a copy under `<scratch>` alone. The probes ran at `19af0c8be`, and `git diff 19af0c8be 16827fb11 -- apps/desktop/src` is empty.

| Claim | Source | Command | Result |
|---|---|---|---|
| S1 and S3: a press on the button that closes each of the five dialogs loses its click to the answer or the refusal at the base, and keeps it at HEAD | `trail/phases/phase-1.md` *Cases seen red* | `<Electron> <scratch>/probe/test_tmp_press.cjs`: the form, the route, the rename, the shared workflows and the publish dialogs, seven presses in each build | holds: at the base the button moved by 41 to 136 px under each press and each dialog stayed open; at HEAD it moved by 0 px and each dialog closed. The page threw no error |
| S2: "Create" pressed as the folder's first plan arrives | the same | the same probe | holds: at the base nothing came of the press; at HEAD the form says that it waits for the plan, and creates nothing |
| "Create" pressed before the form has shown a plan for its folder waits for the plan | `changelog.md`, "Your press acts on what you saw as you pressed" | the same probe, the first plan of an opening and the plan after a typed name | holds: the form waits at the first alone, and creates at once where an earlier plan of the folder stands |
| A refusal of the change asked for in a dialog that the press closed is said in the status line | `changelog.md`, "A refusal in the status line waits for the end of a press too" | the same probe, a creation refused under "Cancel" | holds: the form closed and the status line said the refusal |
| S5, S6 and S12: what waits, the order, a handler that throws, an open menu | `trail/phases/phase-1.md`, the breaks of `answers.ts` and `press.ts` | `node <scratch>/probe2/test_tmp_mutants2.mjs`: seven of the breaks the record names, each alone, over the module's own hold | holds: HEAD passes and each of the seven fails |
| `round-1#1`: a sign-in's first words are lost with `joinSignIn(...)` taken out | `trail/rounds/round-1.md`, finding 1 | `<Electron> <scratch>/probe2/test_tmp_pages.cjs` | holds: the terminal shows the words at HEAD and nothing with the line out |
| The fix pass: a refusal that comes before the event of its dialog's close is said in the status line, for the publish and the workflows' mark | `trail/rounds/round-1.md`, the `answer:` of finding 1 | the same probe, with the guard of `takePublishDraftRefusal` and of `takeAdoptionsRefusal` taken out in turn | holds: said at HEAD, and not said with the dialog's guard out |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Each answer and each refusal those dialogs draw goes through the window's hold | `apps/desktop/src/renderer/answers.ts` `intake`, `apps/desktop/src/renderer/draws.ts` `answerDraws`, and each handler of the five dialogs in `renderer.ts` | holds: no kind the five dialogs take stands in `AT_ONCE`, and the probe pressed in each |
| One place says which answers wait for the end of a press, so a dialog added later does not have to remember it | `answers.ts` `AT_ONCE`, `IN_TWO_PARTS` and `Handlers` | holds: a kind named in neither list waits, and a kind with no handler does not compile |
| The cut after phase 1 | `frame/plan.md` *Judgments of the run*, 2026-12-28; #2116, open in the milestone of 0.25.0 | holds: neither item asks for what #2116 holds, and #2116 names each part cut |

## Notes

No note.

```aicd
target: 16827fb11ed405cc34826cefb6efd5a3bf4faa53 against b5b2fc2233f104a9a1cd7191cb43dfcf65268974
Verdict: cleared
```
