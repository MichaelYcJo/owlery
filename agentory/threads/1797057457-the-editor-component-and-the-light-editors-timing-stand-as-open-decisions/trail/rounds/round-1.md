# Review round 1: 1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions

```iadd
target: 436928ea against origin/release/v0.7.0
```

This is the first round, so no earlier record carries a coordinate or a verdict, and every fact below was established at the target. The round ran in a `git clone --no-local` of the branch at `436928ea` with its own `pnpm install`. Stage 1 read issue #1082, the diff against `374d3fd0` and the code it calls, before any record of the work item other than `routing.md`.

## Findings

### 1. `docs/architecture.md` says each ending of a Korean composition was replayed and arrived, though seven of the eight endings met no open composition

```iadd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:667`, `docs/architecture.ko.md:667`
evidence: read `apps/desktop/test/editor-korean.ts:98-107`, `apps/desktop/measurements/editor-component.md:208`, `docs/architecture.md:667`, `docs/architecture.ko.md:667`; executed `git grep -n -F "each ending of a composition" -- docs apps/desktop/measurements README.md` and `git grep -n -F "조합을 끝내는 방식마다" -- docs`
```

Why it matters: the section is the policy statement the framers of #180 and #1083 cite (H7), and the issue's second *Done when* item has it state what the measurement shows. Its Korean paragraph says: "Each line of the Korean input fixture and each ending of a composition, replayed through Electron's debugging port, arrived in both components". The replay does not end a composition by the act each ending names. In `endingItems` (`apps/desktop/test/editor-korean.ts:98-107`), the endings by a space, a digit, Enter, an arrow key, a press of the pointer, the save shortcut and Escape each send `{ type: "commit", text: syllable }` first, which `korean-pane.ts` sends as `Input.insertText`, and only then the key, the press or the shortcut. So in seven of the eight endings the act came after the syllable was already committed, and the only ending that met a syllable still composing was the keyboard leaving the editor. The measurement's document says so under its Korean table (`apps/desktop/measurements/editor-component.md:208`). The section drops it. A framer of #1083 who reads "the save shortcut" among the endings that arrived has no reason to plan for a save pressed while a syllable is still composing. Yet no run has sent that, and the light editor's save shortcut is #1083's own surface (H6). The same holds for a click and for Escape during a composition. The Korean twin says the same at the same line.

The search for the fact's words printed `docs/architecture.md:667` and `apps/desktop/measurements/editor-component.md:42`. The second describes the scenario ("is replayed"), stands where the order is stated, and needs no change. The Korean search printed `docs/architecture.ko.md:667`. A search on the words is a sample (contract rules 12 and 19), and a statement of the fact in other words would escape it. The round read each sentence of the new section and of `changelog.md` for it and found none other.

In `docs/architecture.md`, line 667, replace the paragraph's second sentence with:

```markdown
Each line of the Korean input fixture, replayed through Electron's debugging port, arrived in both components, and the syllable being composed stood in the document of both. Each ending of a composition arrived too, but the replay assumes the order of its events: in seven of the eight endings it commits the syllable before the key, the press of the pointer or the save shortcut that ends it, so none of those acts met a syllable still composing. Only the keyboard leaving the editor ended an open composition.
```

In `docs/architecture.ko.md`, line 667, replace the paragraph's second sentence with:

```markdown
한글 입력 픽스처의 줄마다 Electron의 디버깅 포트로 다시 넣었을 때 두 부품 모두에 그대로 들어갔고, 조합 중인 글자는 두 부품 모두 문서 안에 있었습니다. 조합을 끝내는 방식마다 넣은 것도 그대로 들어갔지만, 다시 넣기는 그 이벤트의 순서를 가정합니다. 여덟 방식 가운데 일곱에서는 조합을 끝내는 키, 포인터 누름, 저장 단축키보다 먼저 글자를 확정하므로, 그 어느 것도 아직 조합 중인 글자를 만나지 않았습니다. 열린 조합을 끝낸 것은 키보드가 편집기를 떠나는 방식 하나뿐입니다.
```

```iadd
verdict: fixed 6cf8849f9
answer: The finding holds: in `endingItems` (`apps/desktop/test/editor-korean.ts`) seven endings send `commit` before their act. `c87fb9be1` rewrote the paragraph's second sentence in both editions in my own words, in the past tense of the measured run and not the paste-ready present tense: each line arrived, each ending arrived in an order of events the replay assumed, in seven of the eight the replay committed the syllable before the key, the press of the pointer or the save shortcut, and only the keyboard leaving the editor ended a composition still open. Reading each sentence of the measurement's document for the fact found its lead, `apps/desktop/measurements/editor-component.md:3`, saying every replayed line and ending arrived with no word of the order, which the finding's word searches did not print; `6cf8849f9` added that sentence there, pointing to the sentence under the Korean table. The finding's two searches, run again at `17684a582`: `git grep -n -F "each ending of a composition" -- docs apps/desktop/measurements README.md` prints `apps/desktop/measurements/editor-component.md:42` alone, the scenario's description, which says the endings are replayed and stands as the round judged; `git grep -n -F "조합을 끝내는 방식마다" -- docs` prints `docs/architecture.ko.md:667`, the rewritten sentence, which now says the order was assumed. `editor-component.md:230` stands, since its bullet already says the order is assumed and cites the sentence under the table. `node scripts/documents-check.mjs` exited 0 at `17684a582`.
location: `docs/architecture.md:667`, `docs/architecture.ko.md:667`, `apps/desktop/measurements/editor-component.md:3`
```

### 2. A later run of the measurement can bundle a new `@codemirror/view` with core packages outside its ranges, and nothing refuses it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/editor-candidates.ts:139-144`, `apps/desktop/test/editor-candidates.ts:263-271`, `apps/desktop/test/editor-candidates.test.ts:127-142`
evidence: read `apps/desktop/test/editor-candidates.ts:55-57`, `apps/desktop/test/editor-candidates.ts:139-144`, `apps/desktop/test/editor-candidates.ts:263-271`, `apps/desktop/test/editor-candidates.ts:337-338`; executed `grep -nE "^  '?(style-mod|crelt|w3c-keyname|@marijn/find-cluster-break|@codemirror/(state|view))@" pnpm-lock.yaml` and a listing of each cached candidate package's `dependencies`
```

Why it matters: the frame keeps the harness in the tree so it measures again at a later commit (`docs/architecture.md` *Memory design*, read by `frame/design.md` *Grounding*). CodeMirror's candidate reads `@codemirror/state` and `@codemirror/view` from the app's install through `installed()` (`editor-candidates.ts:139-140`). It writes `@marijn/find-cluster-break` 1.0.4, `crelt` 1.0.7, `style-mod` 4.1.5 and `w3c-keyname` 2.2.8 by hand (`:141-144`). At the target those four are the versions `pnpm-lock.yaml` holds, and every range the fetched packages name is met. The guard `unpinned` (`:263-266`) checks only that each dependency's name is pinned. It never checks that the pinned version lies in the range the dependent names. So at a commit where the app moves `@codemirror/view` to a version that asks for a newer `style-mod`, the run bundles the new view with `style-mod` 4.1.5 and prints numbers for a closure that no install produces. That closure is not the copy the window's `renderer.js` holds either, which is the copy *CodeMirror 6's second copy of its core* reasons about. Nothing fails, and the heading line prints the versions without a word that one lies outside a range. The same blindness reaches every hand-written pin of both candidates.

The fix keeps the four core packages at the versions the app's install resolves beside `@codemirror/view` and `@codemirror/state`, as it already does for those two. It also has `unpinned` name a pinned version outside a dependent's range. Every range the fetched packages name at the target is a caret range or an exact version (`monaco-editor` names `marked` `14.0.0`, `dompurify` `3.4.17` and `@vscode/diff` `0.0.2-145`), and a range of another form is named rather than guessed. The first function's precondition is pnpm's isolated layout, in which a package's dependencies stand beside it under `node_modules/.pnpm/<package>@<version>/node_modules/`. The repository installs so, and `realpathSync` is the only path call that resolves the app's link. Two cases belong in `editor-candidates.test.ts` beside the case at `:127-142`: a pin outside a caret range is named, and a range of another form is named.

```ts
import { realpathSync } from "node:fs"; // beside the module's other imports of node:fs

/** The version the app's install holds of `name`, a dependency of `of`, read beside `of` in pnpm's store, where the window's renderer.js takes it from. */
function installedBeside(of: string, name: string): string {
  const folder = realpathSync(join(APP_DIR, "node_modules", of));
  const modules = of.startsWith("@") ? join(folder, "..", "..") : join(folder, "..");
  return (JSON.parse(readFileSync(join(modules, name, "package.json"), "utf8")) as { version: string }).version;
}

// In CANDIDATES, CodeMirror 6's first six packages:
//   { name: "@codemirror/state", version: installed("@codemirror/state") },
//   { name: "@codemirror/view", version: installed("@codemirror/view") },
//   { name: "@marijn/find-cluster-break", version: installedBeside("@codemirror/state", "@marijn/find-cluster-break") },
//   { name: "crelt", version: installedBeside("@codemirror/view", "crelt") },
//   { name: "style-mod", version: installedBeside("@codemirror/view", "style-mod") },
//   { name: "w3c-keyname", version: installedBeside("@codemirror/view", "w3c-keyname") },

/** Whether `version` lies in `range`, where the range is that exact version or `^a.b.c`; null for a range of another form, which the caller names. */
export function inRange(version: string, range: string): boolean | null {
  if (range === version) return true;
  const parts = (text: string): [number, number, number] | null => (/^\d+\.\d+\.\d+$/.test(text) ? (text.split(".").map(Number) as [number, number, number]) : null);
  const have = parts(version);
  if (have !== null && parts(range) !== null) return false;
  const caret = range.startsWith("^") ? parts(range.slice(1)) : null;
  if (have === null || caret === null) return null;
  const [major, minor, patch] = caret;
  const [m, n, p] = have;
  if (major > 0) return m === major && (n > minor || (n === minor && p >= patch));
  if (minor > 0) return m === 0 && n === minor && p >= patch;
  return m === 0 && n === 0 && p === patch;
}

/** Each dependency of a package of `packages` that `packages` does not pin, or pins outside the range the package names, as a sentence. A candidate pins every package its bundles can reach, each in the range its dependents name, so that no version is chosen at the run. */
export function unpinned(packages: readonly Package[], dependenciesOf: (name: string) => Readonly<Record<string, string>>): string[] {
  const pinned = new Map(packages.map((each) => [each.name, each.version]));
  return packages.flatMap(({ name, version }) =>
    Object.entries(dependenciesOf(name)).flatMap(([dependency, range]) => {
      const at = pinned.get(dependency);
      if (at === undefined) return [`${name}@${version} depends on ${dependency}, which the candidate does not pin`];
      const fits = inRange(at, range);
      if (fits === true) return [];
      return [fits === null ? `${name}@${version} depends on ${dependency} ${range}, a range this check does not read` : `${name}@${version} depends on ${dependency} ${range}, and the candidate pins ${at}`];
    }),
  );
}

/** The dependencies of the package `name` that `modules` holds, each with its range. */
function dependenciesIn(modules: string, name: string): Record<string, string> {
  return (JSON.parse(readFileSync(join(modules, name, "package.json"), "utf8")) as { dependencies?: Record<string, string> }).dependencies ?? {};
}
```

The case at `editor-candidates.test.ts:134` then hands `unpinned` records of ranges in place of lists of names. The comment over `CANDIDATES` (`editor-candidates.ts:124-133`) says the core packages stand "at the versions `pnpm-lock.yaml` holds", which the first change makes true at every commit. The fix pass owes the sentence of `apps/desktop/measurements/editor-component.md` *What was measured*, row "Versions", only where it changes what that row states.

```iadd
verdict: fixed 17684a582
answer: The finding holds, and the fix is the paste-ready one with one change: `installedBeside` takes the store's `node_modules` folder as the path up to the last `node_modules` of the package's real folder, in place of the paste-ready's two branches for a scoped and an unscoped name, since no caller passes an unscoped name and a mutant of that branch could not be turned red. The helpers stand in a module of `apps/desktop/test` that only the tests read, which adds no unit, and `apps/desktop/test/editor-candidates.ts` is *Scope* item 1. The fix replaces the mechanism of the four core pins, and the replaced lines, four constants, handled two kinds of install: an install that holds those versions beside `@codemirror/view` and `@codemirror/state`, which the fix keeps and the new case "CodeMirror's core is pinned at the versions the app's install resolves" holds by Node's own lookup from each package's real folder (green before the change at `763e3e54d`, and `agentic mutate` over the four constants printed `agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (4.0s)`), and an install that holds other versions, which is the defect the fix drops. `unpinned` keeps its refusal of an unpinned name (the existing case, now on records of ranges) and adds the range: a pin outside a caret or exact range, and a range of another form, which it names and does not guess (the new cases "name a pin outside the caret or exact range" and "a version in a range"). The guard was run over the cached packages of both candidates through a probe bundled in the crafter's scratch, and named nothing; the core resolved to 1.0.4, 1.0.7, 4.1.5 and 2.2.8. `agentic mutate` of `inRange`, `unpinned`'s range branches and `installedBeside`, 16 mutants at `e14347c6c`, left 3 alive: `m >= major` in the caret's first branch, `n >= minor` and `p > patch` in its second. `cabd0d932` added the versions 5.2.0 against `^4.1.0`, 0.4.5 and 0.3.2 against `^0.3.2`, and the run of those three printed `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (3.0s)`. The phase-1 run on the real path, `OWLERY_BACKGROUND=1 OWLERY_EDITOR_RUNS=1 OWLERY_EDITOR_SCENARIOS=before,open,korean pnpm run measure:editors` in `apps/desktop` at `cabd0d932`, exited 0 with 5 passed, printed every bundle at the bytes of the run at `2f61fd04` and every replayed line and ending arriving, so the published numbers stand as `frame/plan.md` *Alternatives considered* has them stand where a fix changes nothing a scenario does or reads. `17684a582` adds the pins' reading and the range's refusal to `changelog.md`. The sentence of `trail/phases/phase-1.md` *What this phase found* that gives the four core versions as those `pnpm-lock.yaml` holds, and says the build refuses only a name the candidate does not pin, states `a7399f311` and stays; at HEAD the four come from the install beside the two pinned packages, and a pin outside a dependent's range is refused too.
location: `apps/desktop/test/editor-candidates.ts`, `apps/desktop/test/editor-candidates.test.ts`, `agentory/threads/1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions/changelog.md`
```

### 3. The split of `measure` into `launch` leaves the Changes tab's read with no case, and a break of its wiring passes

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/memory.ts:620-623`, `apps/desktop/test/memory.test.ts:38-43`
evidence: executed, in the round's clone with `apps/desktop/test/memory.ts:622` edited to hand `launch` an `after` that answers `undefined`: `OWLERY_BACKGROUND=1 OWLERY_MEASURE_MEMORY=1 OWLERY_MEMORY_SCENARIOS=changes-open OWLERY_MEMORY_RUNS=1 node scripts/test-in-electron.mjs test/memory-measurement.test.ts test/memory.test.ts` in `apps/desktop`, exit 0, and the run printed no table of the Changes tab
```

Why it matters: the diff moves the Changes tab's read of `measure` out of the launch's body and into the `after` callback `measure` hands the new `launch` (`memory.ts:620-623`). The wiring is one argument, and the round broke it: with the callback answering nothing, both files passed and the print of `measure:memory` lost its table of the Changes tab's files, drawings and times without a failure. `apps/desktop/measurements/diff-view.md` was taken from that table. Phase 1 ran the wiring once on the real path and noted that no case asserts what it produces (`gaps.md` *Not done*), and a run is not a case that fails on the next break. One line in the measurement's own case holds it:

```ts
// apps/desktop/test/memory.test.ts, in the case "measures $scenario, run $run", after `runs.push(measured);`
if (scenario.startsWith("changes-")) expect(measured.changes, "the Changes tab's read, which `launch` hands back from `after`").toBeDefined();
```

Shown red by the same edit of `memory.ts:622` and the same command.

```iadd
verdict: fixed 17684a582
answer: The finding holds, and `ef53f0df7` adds the paste-ready assertion to the case "measures $scenario, run $run": a scenario of the Changes tab hands back a defined read. It was seen red against the break the round named, by `agentic mutate apps/desktop/test/memory.ts --replace "await launch(STEPS[scenario], start, changesRead);" "await launch(STEPS[scenario], start, async () => undefined);" --tests "env OWLERY_BACKGROUND=1 OWLERY_MEASURE_MEMORY=1 OWLERY_MEMORY_SCENARIOS=changes-open OWLERY_MEMORY_RUNS=1 node scripts/test-in-electron.mjs test/memory.test.ts"` in `apps/desktop`, whose baseline passed and which printed `red: the cases failed against the mutation (exit 1) (143.5s)`, failing at `AssertionError: the Changes tab's read, which `launch` hands back from `after`: expected undefined to be defined`. Without its variable the file collects no case under its suite (`OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/memory.test.ts`, exit 0, `(0 test)`). `17684a582` adds to `gaps.md` *Not done* that the split's read is now held by this case, beside phase 1's paragraph that said no case asserted it.
location: `apps/desktop/test/memory.test.ts`, `agentory/threads/1797057457-the-editor-component-and-the-light-editors-timing-stand-as-open-decisions/gaps.md`
```

### 4. The measurement's document says the window's `renderer.js` already holds `crelt`, which it does not

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/editor-component.md:262`
evidence: executed, in `apps/desktop` of the round's clone after its runs built `dist/`: `node -e` over `dist/renderer.js.map` listing the package of each source under `node_modules/`, which printed `@codemirror/state, @codemirror/view, @marijn/find-cluster-break, @xterm/addon-fit, @xterm/addon-search, @xterm/addon-web-links, @xterm/addon-webgl, @xterm/xterm, src, style-mod, w3c-keyname`, and `grep -c crelt dist/renderer.js`, which printed `0`; `git grep -n crelt -- apps/desktop/measurements docs`
```

Why it matters: H6 names the framers of #180 and #1083 as the readers of the surfaces table. Its row "Finding text in the file" says `@codemirror/search` "needs `@codemirror/state`, `@codemirror/view` and `crelt`, which the window's own `renderer.js` already holds". The built renderer holds the first two and no `crelt`, since the diff view's imports never reach it. A framer who sizes the find bar by this row counts one package too few in what the window's bundle gains. The same document's section on the second copy lists the copy without `crelt` (`editor-component.md:234`), so the two places disagree. The search printed no other statement that the renderer holds `crelt`.

```markdown
| Finding text in the file | Finding a name in a file opened at a line | `@codemirror/search` 6.7.3, MIT, with `openSearchPanel` and `searchKeymap`. No measured bundle takes it. It needs `@codemirror/state`, `@codemirror/view` and `crelt`. The window's own `renderer.js` already holds the first two, and `crelt`, which `@codemirror/view` names and the diff view's imports do not reach, would join it | The contribution `find`, which the measured entry does not import. `monaco-editor/features/register.all` adds it with the other contributions, and the editor's entry came to 8,421,161 bytes of script with them, against 5,827,434 without (`trail/phases/phase-1.md`) |
```

```iadd
verdict: fixed fc1a54512
answer: The finding holds: `grep -c crelt dist/renderer.js` printed 0 in `apps/desktop`, and the installed `@codemirror/view` names `crelt` `^1.0.6` among its dependencies. `fc1a54512` applies the paste-ready row, cut into sentences: the renderer holds the first two, and `crelt`, which `@codemirror/view` names and the diff view's imports do not reach, would join it. The finding's search, `git grep -n crelt -- apps/desktop/measurements docs`, run again at `17684a582`, prints `apps/desktop/measurements/editor-component.md:11` and `:48`, the versions the run fetched for the candidate, which say nothing of the renderer and stand, and `:262`, the corrected row.
```

## Confirmations

What matched: whether the change does what the issue asks, for its first *Done when* item. `docs/architecture.md` *The editor component* (`docs/architecture.md:659-667`) states the date 2026-12-12, the commit `2f61fd04`, the method and the command, and the memory and the time of both components. Each number it states matches `apps/desktop/measurements/editor-component.md`'s tables (`:136-149`, `:216-221`), recomputed by hand from the summary table, each added range as the lowest launch less the highest `before` to the highest less the lowest (read). `git diff --stat 2f61fd04 HEAD -- apps/desktop ':!apps/desktop/measurements'` printed nothing, so the harness that merges is the one that measured (executed). The Korean half of that item is read by a replay, and finding 1 is where the section states more than the replay shows.

What matched: whether H3, fixed before the numbers, gives CodeMirror 6 from the printed tables. Step (3)'s eight readings, recomputed from `editor-component.md:136-149`, give CodeMirror 6 wholly below Monaco on the memory of `loaded`, `open`, `editable` and `after`, on the first file's time in `open` (9 to 18 against 43 to 47 ms) and in `open-long` (12 to 20 against 48 to 81), and on the second file's time in `open-long` (4 to 5 against 15 to 21). The ranges overlap on the second file in `open` (11 to 13 against 9 to 20). Step (4) then chooses CodeMirror 6 (read).

What matched: whether the second copy of CodeMirror's core is stated as the correction row of `21fe86db` asks. `editor-component.md:232-234` names the copy, its 453,185 bytes and the five packages it holds, and says each CodeMirror 6 reading is heavier than the product would pay by that share. `docs/architecture.md:665` says the product pays less than the readings show. The listing of finding 4 shows `renderer.js` holds those five packages (executed).

What matched: whether the issue's second *Done when* item holds. Neither *Open decisions* table of either edition holds a decided row (`git grep` of G12 exited 1, executed). The light editor stands in row 4 of `docs/roadmap.md` *Milestones* with the link `architecture.md#the-editor-component`, on the owner's placement of 2026-11-24 that *Scope* item 9 cites (read). `node scripts/documents-check.mjs` passed (executed), and the five files that read the changed documents passed: `citations.test.ts`, `pr-check-hotfix.test.ts`, `pr-check-post.test.ts`, `tests-reading.test.ts` and `worktree-ports.test.ts` (executed).

What matched: whether a run without its variables measures nothing (A2). Without `OWLERY_MEASURE_EDITORS` and `OWLERY_EDITOR_TYPED`, `editor-measurement.test.ts` collected `0 test` and `editor-typed.test.ts` skipped its one case, and the clone held no `node_modules/.cache` and no `dist/candidates` after the run (executed). `launchesOf` and `replaysOf` answer none without the variable (`editor-measurement.ts:69-70`, `editor-korean.ts:128-129`, read), and the three logic files that hold them passed, 26 cases (executed).

What matched: whether the harness cleans `dist/candidates`. `prepareCandidates` removes the folder before it writes (`editor-candidates.ts:331`). The measurement's `afterAll` removes it, and an `exit` handler removes it after Ctrl-C, which `launch` turns into `process.exit(130)` (`editor-measurement.test.ts:34-40`, `memory.ts:654-660`). The typed run holds the same in a `finally` (`editor-typed.test.ts:78-111`, read).

What matched: whether what worked before still works where the diff split a module. `korean-input.test.ts`, `korean-pane.test.ts` and `memory-measurement.test.ts` passed at the target, 59 cases (executed). `memory.test.ts` ran `changes-open` through the new `launch` and printed its samples (executed, in the run of finding 3). The body of `replaySteps` is the one that stood in `Typing.replay`, with the check of an ended composition run at the same point, after the wait and before the call (`korean-pane.ts:104-115`, read).

What matched: whether the tests protect the seams the diff touches. The round broke the two seams the split makes. Dropping the `before` hook from `replaySteps` turned `korean-input.test.ts` red at "names a composition that something outside the window ended, and types the line once" (executed). The break of `measure`'s `after` passed every case, which is finding 3.

The file-size notice: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it names no file to judge. `apps/desktop/test/memory.ts` stands at 701 lines.

Case candidates, each line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`:

- `gated` `editor-measurement.test.ts:18`: stands. It is the measurement, which `pnpm run measure:editors` runs and which takes a launch of two apps for each case, as `memory.test.ts` is gated.
- `gated` `editor-typed.test.ts:75`: stands. It is a person's run at a Korean input source (Q1), which no agent's run can take.
- `paired` `editor-measurement.test.ts:46` with `memory.test.ts:38`: stands. The bodies share a shape and drive two different measurements, `measureEditor` and `measure`, whose samples and tables differ, so no fact is held twice.
- `unreached` `editor-candidates.test.ts` (file): stands. Its subject is the harness's fetch and pins in `apps/desktop/test`, the guard of acceptance row A4, and it runs in the `logic` layer of every suite run. The phase's mutation run turned each of its 16 mutants red.
- `unreached` exports `BUNDLES`, `FileKind`, `packageOf`, `SETUPS` and `Package` of `editor-candidates.ts`; `replayed`, `Act`, `KoreanItem` and `QUESTIONS` of `editor-korean.ts`; `EditorRead`, `EditorMeasured`, `stepsOf`, `COMPONENT_SCENARIOS`, `ComponentScenario`, `EDITOR_SCENARIOS`, `EditorScenario`, `KOREAN`, `Launch` and `OpenedFile` of `editor-measurement.ts`; `Repository` and `Launched` of `memory.ts`: each stands. Each is used inside its own module, by a function or a type another file imports, so no code is dead. Only the `export` reaches no other file.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the pull request carries `Closes #1082` while row Q1 stands open. The issue's first *Done when* item names Korean input on macOS. The section states it by a replay and owes a person's typing, by Q1's default. `routing.md` closes the issue only where every item is met | `routing.md` *Why this way*, `frame/questions.md` Q1 | the orchestrator |
| The typecheck, the lint and the whole suite at the target. The round ran only the files named in its rows, so the suite stands `unverified` (contract rule 2) | the broad gate | the orchestrator |
| Korean typed by a person into both components, and whether the order the replay assumes at each ending is the order a macOS Korean input source sends (acceptance row A8) | `apps/desktop/test/editor-typed.test.ts`, `pnpm --filter @owlery/desktop run editors:typed` | a person, as Q1 names |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/editor-candidates.test.ts test/editor-korean.test.ts test/editor-measurement-plan.test.ts test/editor-measurement.test.ts test/editor-typed.test.ts` in `apps/desktop` | exit 0: 3 files and 26 cases passed, `editor-measurement.test.ts` `(0 test)`, `editor-typed.test.ts` 1 skipped |
| `replaySteps` with `await before?.(step);` removed by the `Edit` tool, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts test/korean-pane.test.ts`, then the line restored | exit 1: `korean-input.test.ts` failed "names a composition that something outside the window ended, and types the line once"; the other 28 passed |
| `measure`'s `after` replaced by a callback that answers `undefined`, then `OWLERY_BACKGROUND=1 OWLERY_MEASURE_MEMORY=1 OWLERY_MEMORY_SCENARIOS=changes-open OWLERY_MEMORY_RUNS=1 node scripts/test-in-electron.mjs test/memory-measurement.test.ts test/memory.test.ts`, then the line restored | exit 0: 31 passed, and the print held no table of the Changes tab |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/korean-input.test.ts test/korean-pane.test.ts test/memory-measurement.test.ts` at the target | exit 0: 59 passed, 1 skipped |
| `node scripts/documents-check.mjs` and the first `git grep` of G12, at the repository's top | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin."; the search exited 1 with no line |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/citations.test.ts test/pr-check-hotfix.test.ts test/pr-check-post.test.ts test/tests-reading.test.ts test/worktree-ports.test.ts` | exit 0: 5 files, 60 cases passed |
| `node -e` listing the packages of `dist/renderer.js.map`, and `grep -c crelt dist/renderer.js` | the packages of finding 4; `0` |
| `git clone --no-local` status after every edit was restored | `git status --porcelain` printed nothing |
