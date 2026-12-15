# Review round 1: 1797232019-the-typed-runs-bar-names-a-full-stop-as-the-sentences-own

```iadd
target: 83f8d8742 against origin/release/v0.8.0
```

The round read issue #1228 with its comment, `routing.md`, and the diff from `7914d1658` to `83f8d8742` with the code it calls, before it opened the frame and the other records. It carries no fact from an earlier round, since this is the first. In the commands below, `<root>` is the worktree of the branch, and `<clone>` is the round's own clone of the repository at `83f8d8742`, made with `git clone --no-local` in the round's scratch folder, with the worktree's `node_modules` folders copied in. The clone holds finding 1's two cases in its `korean-pane.test.ts`.

## Findings

### 1. The case that holds A5 and A6 passes where the bar shows nothing before the Return, and where the wait returns with a look still in flight

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/korean-pane.test.ts:157-188`, `apps/desktop/test/korean-pane.ts:251-255`, `apps/desktop/test/korean-pane.ts:499-511`
evidence: executed `agentic mutate test/korean-pane.ts --replace 'return enter === -1 ? bytes : bytes.subarray(0, enter);' 'return enter === -1 ? Buffer.alloc(0) : bytes.subarray(0, enter);' --tests "node scripts/test-in-electron.mjs test/korean-pane.test.ts" --cwd <clone>/apps/desktop` (SURVIVED); executed `agentic mutate test/korean-pane.ts --replace '    ended = true;\n    await watching;' '    ended = true;' --tests "node scripts/test-in-electron.mjs test/korean-pane.test.ts" --cwd <clone>/apps/desktop` (SURVIVED); read `apps/desktop/test/korean-pane.test.ts:157-188`
```

Why it matters: the owner typed `글.` three times because nothing showed that the line had arrived. A5 promises that the bar changes when bytes arrive *before* a Return. The case titled "changes the bar while a line is typed" cannot fail for that. Its timers append `글.` at 400 ms and the Return at 1000 ms. It then asserts only that some bar, and the last bar, read `글, then a full stop`. `Received.pending` (`korean-pane.ts:251-255`) cuts the bytes at the Return, so the same bar also appears after the Return. A `pending` that returns nothing until a Return has arrived shows the person nothing while they type, and it passes the case. That is the defect the issue reports, and the case lets it through.

A6 has the same gap at its other half. The phase record says that the wait's end "awaits the one in flight, so no change lands after it". The case's stand-in page pushes the bar's text synchronously, inside the call, so no look is ever in flight when the wait ends. A `finally` that sets `ended` and does not await `watching` passes the case. Against the real page, a look sent over the debugging port before the wait ended could then land after the replay's bar or the next line's bar and overwrite it.

The build's mutation run (`trail/phases/phase-1.md`, the batch over `korean-pane.ts`) broke "the cut at the Return" and "the guard after the wait". It did not break either of these two behaviours, and neither a reading of the case nor that run shows them held.

The fix waits on states and not on timers, so the first case also drops its 1 s of fixed timers. The file took 3.5 s alone in this round's run, against the 5 s budget for one file of the `logic` layer. Both cases below were run in `<clone>`. They pass against the code at the target. Each of five mutants of `waitForTyped` and `pending` fails them: the two above, the first look removed, the guard of an unchanged bar removed, and the guard after the wait removed (`## Probes`). The case's title also said "after the line's Return arrived", which the code does not do: the looks go on until the wait ends, 300 ms after the Return (`korean-pane.ts:231-237`). The fix renames the case to match A6. The same words in `changelog.md` are a nit below.

```ts
// apps/desktop/test/korean-pane.test.ts: the import of ./waits takes `until`
import { pause, STATE_MS, until } from "./waits";

  it("changes the bar while a line is typed, and lands no change after the line's wait ended", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-typed-bar-"));
    try {
      const file = join(folder, "received");
      writeFileSync(file, "");
      const line = readFixture().lines.find((each) => each.text === "글.") as Line;
      const shown: string[] = [];
      // The bar is put over the page by one call of the page's evaluation, whose script holds the text as JSON.
      const app = { evaluate: async (script: string): Promise<void> => void shown.push(JSON.parse(/bar\.textContent = (".*");/u.exec(script)?.[1] ?? '""') as string) } as unknown as BuiltApp;
      const typing = barText(line, 7, 10, false, Buffer.from("글."));
      const waiting = waitForTyped(app, new Received(file), line, 7, 10, false, STATE_MS);
      // The bar is up at once: the first look is made in the call, before a look's interval has passed.
      expect(shown).toEqual([barText(line, 7, 10, false)]);
      appendFileSync(file, "글.");
      // The bytes typed before the Return show in the bar while no Return has arrived.
      await until(() => (shown.includes(typing) ? true : undefined), "the bar of the bytes typed before the Return");
      appendFileSync(file, "\r");
      expect((await waiting).toString()).toBe("글.\r");
      // A look that finds the bar as it stands puts nothing up again.
      expect(shown.every((text, at) => at === 0 || text !== shown[at - 1])).toBe(true);
      expect(shown.at(-1)).toBe(typing);
      // Bytes after the line's end are the next line's: the bar of this line holds no look at them.
      const settled = shown.length;
      appendFileSync(file, "x");
      await pause(500, "a look of the bar after the line's wait, which must not come");
      expect(shown).toHaveLength(settled);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });

  it("ends a line's wait only once the look in flight has landed", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-typed-bar-"));
    try {
      const file = join(folder, "received");
      writeFileSync(file, "");
      const line = readFixture().lines.find((each) => each.text === "글.") as Line;
      // A page that answers the first bar at once and holds its answer to every later one until the case lets it go, so a look stands in flight when the line's Return arrives.
      const asked: string[] = [];
      let answer = (): void => undefined;
      const app = {
        evaluate: (script: string): Promise<void> => {
          asked.push(JSON.parse(/bar\.textContent = (".*");/u.exec(script)?.[1] ?? '""') as string);
          return asked.length === 1 ? Promise.resolve() : new Promise<void>((resolve) => (answer = resolve));
        },
      } as unknown as BuiltApp;
      // The receiver's file, read as the run reads it, saying when its wait for the line has returned.
      class Seen extends Received {
        returned = false;
        override async typed(ms: number): Promise<Buffer> {
          const bytes = await super.typed(ms);
          this.returned = true;
          return bytes;
        }
      }
      const received = new Seen(file);
      let ended = false;
      const waiting = waitForTyped(app, received, line, 7, 10, false, STATE_MS).then((bytes) => ((ended = true), bytes));
      appendFileSync(file, "글.");
      await until(() => (asked.length === 2 ? true : undefined), "a look of the bytes typed, which the page holds");
      appendFileSync(file, "\r");
      await until(() => (received.returned ? true : undefined), "the wait for the line's Return");
      expect(ended).toBe(false);
      answer();
      expect((await waiting).toString()).toBe("글.\r");
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
```

The snippet was run but not typechecked, since the typecheck belongs to the broad gate (contract rule 2). The header comment of `korean-pane.test.ts` names no case by title, so the rename reaches no other statement in the code. `git grep -n -F "Return arrived"` at the target printed this case's title, `changelog.md:6`, and `frame/design.md` lines 20 and 51. The two frame lines state the fact correctly. That search is a sample, since a statement in other words escapes it.

```iadd
verdict: fixed c1a098546
answer: The case of the bar's changes in apps/desktop/test/korean-pane.test.ts took the record's paste-ready fix as it stands, judged against the record's grounds, which hold: the old case's stand-in page answered inside the call, so no look was ever in flight, and its last bar read the same before and after the Return. It is now two cases, one that waits on states with until for A5 (the bar of the bytes typed before the Return is up while no Return has arrived, and no later look puts up an unchanged bar) and one with a page that holds its answer, for A6 (the wait returns only after the look in flight landed). Both pass at c1a098546 (korean-pane.test.ts 14 passed, 3.4 s against the 5 s budget of the logic layer) and the typecheck exits 0. agentic mutate over korean-pane.ts at c1a098546, five mutants: the two the record names (the pending cut at the Return returning nothing before a Return; the await of the look in flight after the wait removed), and the guard after the wait, the guard of an unchanged bar and the first look, each removed. Result: 5 mutants, 5 red, 0 SURVIVED. The case's title no longer says the Return ended the looks. The phase record's sentence that the wait's end awaits the one in flight stays true of HEAD. No other place of the class changed: the same two units had the three other mutants already red in the build's batch.
```

## Confirmations

What matched: the change does what the issue asks. The two editors' runs show `type <said line>, then press Return` through `korean-said.ts#saidLine` (`editor-korean.ts:70`), which `barOf` (`editor-korean.ts:347-349`) and `barFor` (`korean-file-edit.ts:153-155`) frame. The terminal pane's bar says the line by the same function, asks for it once, names Return, and says that it shows what arrived (`korean-pane.ts:474-478`). The issue's comment asked for that. `글.` now reads `글, then a full stop (keys: r m f, then the . key)`, and `한 글` reads `한, then a space, then 글 (keys: g k s, then Space, then r m f)`. Read, and executed in the four test files of `## Probes`.

What matched: what worked before still works. The ending items keep their wording, since `endingItems` does not call `saidLine` (`editor-korean.ts:88-120`). The save-while-composing item rewrites an ending's instruction from its first `, then ` (`korean-file-edit.ts:49`), and that instruction holds no said text, so the rewrite reads as before. No replay reads a bar. In the terminal pane's run, `recorder.take()` now runs before the bar is shown and not after (`korean-input.test.ts:195-197`), so the events of a line still start after the previous line's take. A failed look inside `waitForTyped`'s loop rejects a promise that is awaited only in its `finally` (`korean-pane.ts:499-511`). That failure surfaces when the wait ends, and Vitest may also report it as an unhandled rejection. Before the change, a bar's evaluation failed at once and nothing watched the page during the wait, so this path reports a dead page and hides nothing. Read.

What matched: the diff touches no seam that *Probes and regression tests* has a round break. It splits no module. It removes, moves or narrows no case: the cases that pinned the old wording (`korean-pane.test.ts:116`, and the bar cases of `editor-korean.test.ts` and `korean-file-edit-run.test.ts`) still assert the place, the retry wording and the frame of each bar, with the new instruction. Read.

What matched: the version move has the shape of release 0.7.0's in `c29b40e82`. It changes `version` of `apps/desktop/package.json`, and in `.github/workflows/owlery-inspection.yml` the clone step's name, the tag `v0.8.0` and the branch `release/v0.8.0`. `docs/roadmap.md` *Releases and the tracker* has the release's first pull request move the version. `git grep -n -F "0.7.0"` outside `agentory/` and the documents printed no other pin, and `test/records-place-workflow-text.test.ts` passed at the target. Executed.

What matched: the suite is labelled honestly. `gaps.md` `## Not verified` names the broad gate as not run and gives it to the orchestrator, and `trail/phases/phase-1.md` names the files it ran. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file. Its output was "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.8.0." Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed three lines, and each case stands.

- `korean-said.test.ts:16` paired with `:27`: the first holds the full stop and the `.` key named in words. The second holds the empty part dropped before a leading space, the `run !== ""` guard of `saidText` and the guard in `saidKeys`'s `close`. A break of either guard fails `:27` and not `:16`, so the two do not hold one fact.
- `korean-said.test.ts:56` paired with `view-stage.test.ts:219`, `view-summary.test.ts:435` and `worktrees-folder.test.ts:26`: the bodies share only the shape of three calls each compared with a string. The subjects are unrelated, and the case holds how received bytes are said, which A5 states.
- `korean-said.test.ts:44` paired with `:49`: the first holds the throw for a character with no words, and the second holds the throw for spaces and full stops that stand in another order than the keys. Each guard of `saidLine` is broken by a mutant that fails one case and not the other.

The H1 cases of `korean-said.test.ts` at lines 16, 20 and 31 fail under no mutant of `korean-said.ts` that `editor-korean.test.ts:86` does not also fail under, since line 86 composes the same lines from the fixture. The frame's A3 and A4 name a case of H1 for them, and the proofer's rule on a new test reads each case against its own function's group, so no finding is opened on that overlap.

## Nits

| What differs | Location |
|---|---|
| H2 says the received part holds the bytes "since this typing's bar was shown". The code reads them since the run last took the receiver's bytes (`korean-pane.ts:251-255`), which is the same set the line's verdict reads. The two differ only for a byte that arrives between the previous line's read and this bar. | `agentory/threads/1797232019-the-typed-runs-bar-names-a-full-stop-as-the-sentences-own/frame/design.md` *Data & interfaces*, H2 |
| The changelog says "No change of it lands after the line's Return arrived". The looks go on until the line's wait ends, 300 ms after the Return (`korean-pane.ts:231-237`, `:499-511`). A6 says no change lands after the run's next bar, which the code keeps. | `agentory/threads/1797232019-the-typed-runs-bar-names-a-full-stop-as-the-sentences-own/changelog.md:6` |
| The changelog's last bullet says "The release's first pull request moves the version to 0.8.0". That predicts the order in which the release's pull requests merge, a state outside this branch (contract rule 19). Naming the item by its role would hold whatever the order: "This work item carries the release's version move to 0.8.0". | `agentory/threads/1797232019-the-typed-runs-bar-names-a-full-stop-as-the-sentences-own/changelog.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a Korean composition in the terminal pane survives the bar changing while the person types (the H2 row of *Alternatives considered*). The code matches the frame's claim: `showBar` evaluates one script over the debugging port, with no user gesture (`built-app.ts:329-333`). The script creates the bar only where it is missing, appends it to `body`, and sets its `textContent`, with `pointer-events:none` (`korean-pane.ts:515-526`). `waitForTyped` calls only `showBar` and a read of the receiver's file (`korean-pane.ts:489-512`). Nothing in either calls `focus`, `blur` or a selection, or touches the terminal's elements, and the run turns focus emulation off before its lines (`korean-input.test.ts:189`). The receiver is raw (`fixtures/receiver.sh:25`), so bytes arrive when the input method commits a syllable. The bar therefore changes just as the next syllable starts composing, for example while ㄱ composes after 한 arrived. Whether the macOS input method keeps that composition through the page's re-layout is something no code read shows. | `apps/desktop/test/korean-pane.ts:489-526`; `frame/questions.md` Q1 | a person, at the typed run of Q1; the orchestrator records the answer |
| The typecheck of finding 1's snippet. The round ran it under Vitest and did not typecheck it, since the typecheck belongs to the broad gate (contract rule 2). | `apps/desktop/test/korean-pane.test.ts` | the orchestrator, at the broad gate after the fix pass |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/korean-said.test.ts test/korean-pane.test.ts test/editor-korean.test.ts test/korean-file-edit-run.test.ts` in `<root>/apps/desktop` | exit 0: 4 files, 43 cases passed; `korean-pane.test.ts` took 3.5 s, 1.9 s of it in the case of finding 1 |
| `node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts` in `<root>/apps/desktop` | exit 0: 5 cases passed |
| `agentic mutate test/korean-pane.ts` with two mutants: `pending` returning nothing before a Return, and `ended` starting true; `--tests "node scripts/test-in-electron.mjs test/korean-pane.test.ts"` in `<clone>/apps/desktop` | baseline passed; mutant 1 SURVIVED, mutant 2 red |
| `agentic mutate test/korean-pane.ts` with the `finally` of `waitForTyped` not awaiting `watching`, same tests, in `<clone>/apps/desktop` | SURVIVED |
| `agentic mutate test/korean-pane.ts` with five mutants (`pending` returning nothing before a Return; the first look removed; the guard of an unchanged bar removed; the guard after the wait removed; `watching` not awaited), against `korean-pane.test.ts` holding finding 1's two cases, in `<clone>/apps/desktop` | baseline passed; 5 mutants, 5 red, 0 survived |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | three `paired` lines, judged under `## Confirmations` |
