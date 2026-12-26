# Inspection: 1798182931-a-person-starts-work-that-waits

## Claims re-run

Each command ran in `apps/desktop` of a clone at the audited commit. `<run>` is `node scripts/test-in-electron.mjs --bail 1`.

| Claim | Source | Command | Result |
|---|---|---|---|
| The word runs in its worktree's turn, and a case holds it | `trail/phases/phase-1.md:39` | `agentic mutate src/daemon/daemon-wait-word.ts --replace 'this.uses.inWorktree(asked.item.worktree, () => this.committed(word))' '(() => this.committed(word))()' --tests "<run> test/daemon-wait-word.test.ts"` | holds: red at the case of a plan edited while git answered |
| The hold's turn writes the list also where the sentence is the same | `trail/phases/phase-1.md:44` | `agentic mutate src/daemon/daemon-prerequisites.ts --replace ' \|\| JSON.stringify(hold.waitsFor) !== JSON.stringify(resting.waitsFor)' '' --tests "<run> test/daemon-wait-word.test.ts"` | holds: red, the list never comes |
| The word asks for the read of the wait by itself | `trail/rounds/round-1.md` finding 2 | the same file, `this.uses.readAgain(asked.repository.id);` taken out | holds: red at the case that names it |
| A file the word leaves after a refused commit is named | `trail/rounds/round-3.md` *Probes* | the same file, `if (back === null) left.push(each);` changed to `continue` | holds: red at the table of hooks |
| A stop is judged in the queue of changes and in the worktree's turn | `trail/phases/phase-2.md:32` | `agentic mutate src/daemon/daemon-wait-word.ts`, one mutant for each of the two turns of `stopWaiting`, with `test/daemon-wait-stop.test.ts` | holds: both red, each at its own case of S11 |
| A press of "Continue chain" rests a stopped chain on its request's hold again | `changelog.md` | `agentic mutate src/daemon/daemon-chain-start.ts --replace 'if (rests === null) throw error;' 'throw error;' --tests "<run> test/daemon-wait-stop.test.ts"` | holds: red, the press is refused |
| The person gets no notice of their own stop | `changelog.md` | `agentic mutate src/shared/notices.ts`, the test of `stoppedByPerson` taken out, with `test/view-line.test.ts` | holds: red |
| The keyboard goes to the column where the dialog closes over a wait that ended | `trail/phases/phase-3.md:39` | `agentic mutate src/renderer/wait.ts --replace 'keyboardColumn().focus({ preventScroll: true });' 'return;' --tests "<run> test/wait-app.test.ts"` with `OWLERY_BACKGROUND=1` | holds: red in the built app |
| The sentence leaves the issues to the list | `trail/phases/phase-4.md:39` | `agentic mutate src/renderer/view/wait.ts --replace 'says: overList(chain.says)' 'says: chain.says' --tests "<run> test/view-wait.test.ts"` | holds: red |
| A stop outlives the daemon: the wait ends while it is down, nothing starts, and "Continue chain" is the way on | `changelog.md` | a probe on `daemon-wait-cases.ts#waiting`: stop, close, a commit that names nothing, restart, press | holds: the chain stood as stored with no session started, and the press ran the crafter and then the proofer |
| No build starts where a word and a stop are pressed together | `changelog.md` | the same probe, both orders | holds: the chain ends stopped with no session started, and the plan and `routing.md` hold no loose change |
| The word loses no text of the person's | `changelog.md` | the same probe: grounds that hold `<!--`, a code fence, a table row with a heading, and `-->`, on a `routing.md` with text of the person's before and after | holds: every earlier line stands and still reads as text, and each word is one line |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The view lists each issue the build waits for, with its state as the hold's sentence gives it | `prerequisite-hold.ts#prerequisiteHold` writes the list and the sentence from the same words; `renderer/view/wait.ts#waitPlace`; `apps/desktop/test/wait-app.test.ts` | holds |
| A control takes one named issue out of the block, or all of them, with grounds; the daemon commits the block in the worktree's turn and reads the hold again | `daemon-wait-word.ts#WaitWordSubject`, `wait-word.ts#wordWritten`, the dialog of `renderer/wait.ts` | holds: "all" is each issue that holds the build, and one that merged stays in the block, where it holds nothing |
| The commit's record says that the person started the build past the hold, with the day, so the inspector reads it | the line `routing-declaration.ts#withWordInView` adds; the first step of `apps/desktop/role-bundle/agents/inspector.md`, which reads `routing.md` | holds |
| The view's new state is a view of the screenshot run | `build-waits` in `apps/desktop/test/screenshots-wait.ts`, and its light shot, opened | holds |
| The comment: a person can stop a chain that rests on the request's hold | `wait-word.ts#waitStopped`, `daemon-wait-word.ts#stopWaiting`, `apps/desktop/test/daemon-wait-stop.test.ts` | holds |
| The release note against HEAD and the issue | each sentence of `changelog.md`, its title among them | holds |

## Notes

No note.

```aicd
target: a1e166095c7fd6000b9d92469c4b16c1bbeca9e1 against 3b49e005b7a95332aae1baa3311012b127318fdc
Verdict: cleared
```
