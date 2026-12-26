# Phase 4: 1798182931-a-person-starts-work-that-waits

## What this phase found

**The chain's sentence leaves the issues to the list under it.** Where the place lists issues, its sentence ends after "The build waits for the work it is built after", with a full stop. The daemon still sends the sentence whole, and every other place shows it whole, as the view's foot does where a daemon sends no list. What the sentence says before those words, of a ring of plans, stays. The words are one constant that the daemon writes the sentence with and the window cuts it at (`apps/desktop/src/shared/protocol-chain.ts`, `WAITS_FOR_WORK`; `apps/desktop/src/renderer/view/wait.ts`, `overList`), so the window guesses no form. S1 and the row *The wait of a chain* of `## Rule changes` say it, in both languages.

**The view `build-waits`.** The scene stores "Chart the export's totals", framed, whose plan names #51 and #52, with a chain at rest and no list. The daemon writes the list at its start. `apps/desktop/test/screenshots-wait.ts` opens the view and presses "Start without…", and its leave presses "Cancel". The shots were opened in dark and light: the place with its two rows and two buttons, and the dialog with both boxes checked, the keyboard in "Why" and "Start" off.

**The other shots.** The run was compared with shots of a base older than this branch's, so other works' changes stand in the differences too, "Continue chain" in the views of stopped chains among them. What this work changes in them was read from the scene and the shots:

- The sidebar lists the new work item and its counts read 29, in each shot that shows the sidebar, behind a dialog too.
- `drafts` shows the new line in the group "Asleep", and the list below it stands lower.
- The work items the run makes through the form come one id later, so the row "Ports" of their views reads ten higher.
- No other stored chain of the scene rests on either wait, so no other view draws the place.

**The files' tree and this work.** Read from the diff against the base: no unit of this work draws the tree or replaces a node of it. `drawWait` runs with each draw of the right column, as `drawUsageHold` does. Where no chain waits it hides its own place and writes empty text into it, and it moves the keyboard only where the keyboard stood in that place. The dialog's draw returns at once while the dialog is closed.

**The candidates of `case-candidates --new`.** One line is `paired`, a group of cases of one `expect` each. This work's member is the case of `notStartedSays` in `apps/desktop/test/prerequisite-hold.test.ts`, whose sentence no other case of the group reads, so it stays. The `unasserted` line, `apps/desktop/test/daemon-wait-word.test.ts` "refuses a word with no grounds…", asserts through that file's `refused`.

**Gap of the frame this phase filled.** `docs/design.md` and its Korean twin also describe each work item of the scene, so the new one stands there beside the count, and `## Rule changes` holds that change.

**The two reads at the close.** The sentences this work wrote were read against the code at HEAD, `changelog.md` among them. The facts it changed were searched for with these commands:

```
git grep -n -i 'twenty-eight\|스물여덟' -- . ':(exclude)agentory/threads'
git grep -n -o -E '.{0,120}build-after.{0,140}' -- docs apps/desktop/role-bundle apps/desktop/src
git grep -n 'The build waits for the work it is built after' -- . ':(exclude)agentory/threads'
git grep -n -i -o -E '.{0,140}(notif|notice).{0,200}' -- docs/architecture.md docs/product.md docs/design.md
```

- `docs/roadmap.md` and `docs/roadmap.ko.md`, "waits until the work its plan's `build-after:` block names has merged": stands. A person's word changes what the block names.
- `apps/desktop/role-bundle/agents/framer.md`, `skills/implement/framing.md` and `templates/records/sdd-plan.md` of the bundle: stand. They say what the framer writes.
- `apps/desktop/src/daemon/record-blocks.ts` and `release-opening.ts`: stand. They say how the block reads and what the framer judges it from.
- The cases that hold the daemon's sentence whole: stand, since the daemon's sentence is as it was.

**Mutations.** Each was run with `agentic mutate` in `apps/desktop`.

```
agentic mutate src/renderer/view/wait.ts --replace 'says: overList(chain.says)' 'says: chain.says' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-wait.test.ts"
red: the cases failed against the mutation (exit 1) (2.8s)
```

A ring's sentence dropped with the issues was red by the same file (2.5s), and a daemon that writes the sentence without the colon by `apps/desktop/test/wait-app.test.ts` (14.4s).

**One row for the broad run.** The rows of `gaps.md` over phases 1 to 3 asked for the same run, so they are closed into the one over the whole work item.
