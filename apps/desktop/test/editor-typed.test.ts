// layer: app
// The editors' typed run (#1082): a person at a Korean input source types
// each line of `fixtures/korean-input.json`, each ending of a composition and
// a Hanja conversion into CodeMirror 6 and then into Monaco, drawn in turn in
// the app as it ships. `pnpm run editors:typed` sets `OWLERY_EDITOR_TYPED`
// and takes it. Without the variable the file starts no app and fetches no
// package. The run's own functions stand in `editor-korean.ts`, and their
// cases in `editor-korean.test.ts`. The run keeps its record item by item
// through `typed-record.ts`, and reads its scene's pane after each item, so a
// run that loses the pane names the item after which it ended (#1230).
import { describe, expect, it } from "vitest";
import { alive, type BuiltApp } from "./built-app";
import { type BundledFile, CANDIDATES, type Candidate, fetchingOf, prepareCandidates, removeBundles } from "./editor-candidates";
import { barOf, documentOf, drawEditable, type EditorNoted, type EndsAt, endedBy, FRESH, HANJA, koreanItems, LEAVE, NOTE, type PaneRead, paneLine, placed, TEXT, type TypedResult, typedRunning, typedVerdicts } from "./editor-korean";
import { readFixture, showBar, versions } from "./korean-pane";
import { launch, printers, startOf, type Step as Scene } from "./memory";
import { keeping, typedRecord } from "./typed-record";
import { pause, until } from "./waits";

/** How long the run waits for a person's act: a person reads the bar, finds the keys and may step away, so the bound is the one the pane's typed run takes for a line (`korean-input.test.ts`), and no agent's run times it. */
const PERSON_MS = 600_000;

/** Waits until the noted events hold `ended`, as a person's act brings them. */
async function untilNoted(app: BuiltApp, ended: (noted: readonly EditorNoted[]) => boolean, what: string): Promise<void> {
  await until(async () => (ended(await app.evaluate<EditorNoted[]>("window.owleryNoted")) ? true : undefined), what, { ms: PERSON_MS, poll: 100 });
}

/**
 * The typing of one item, typed once more where the document read otherwise
 * than `expected`, since a slip of the hand is no failure of the component.
 * The events of the first typing stay beside the second's.
 * The bar names the item; the run reads the document once the act that ends
 * the item came, and moves the keyboard out of the editor itself where the
 * item asks it to.
 */
async function typedItem(app: BuiltApp, candidate: Candidate, item: { name: string; does: string; endsAt: EndsAt; leaves: boolean }, expected: string | null, place: [number, number]): Promise<Omit<TypedResult, "pane">> {
  let result: Omit<TypedResult, "pane"> | undefined;
  let first: EditorNoted[] = [];
  for (const again of [false, true]) {
    await app.evaluate(FRESH);
    await app.evaluate("window.owleryNoteContext(), window.owleryNoted.splice(0), true");
    await showBar(app, barOf(candidate.title, item.does, place[0], place[1], again));
    await untilNoted(app, (noted) => endedBy(item.endsAt, noted), `the act that ends ${item.name} in ${candidate.title}`);
    if (item.leaves) {
      // A wait that measures time on purpose: the input source composes the syllable after the press of its last key, and the keyboard leaves while it is composed.
      await pause(500, "the syllable composed before the keyboard leaves");
      if (!(await app.evaluate<boolean>(LEAVE))) throw new Error('the "New work item" button did not take the keyboard');
    }
    // A wait that measures time on purpose: what the input source commits at the act arrives after the act's own event.
    await pause(300, "what the act commits");
    const read = await app.evaluate<string>(TEXT);
    const noted = await app.evaluate<EditorNoted[]>("window.owleryNoted.splice(0)");
    result = { candidate: candidate.name, item: item.name, expected, read, again, noted, notedFirst: first };
    if (expected === null || read === expected) break;
    first = noted;
  }
  return result as Omit<TypedResult, "pane">;
}

/** Each item typed into one component, the Hanja conversion last, after the person gave the editor the keyboard with a click. Each item's result goes to `took` with the scene's pane, read once the item's document and events were read and before the next item's bar. */
async function typedInto(app: BuiltApp, candidate: Candidate, files: readonly BundledFile[], pane: () => Promise<PaneRead>, took: (result: TypedResult) => void): Promise<void> {
  const items = koreanItems(readFixture().lines);
  await drawEditable(app, candidate, files);
  // The events of the component drawn before are not this one's.
  await app.evaluate("window.owleryNoted.splice(0), true");
  await showBar(app, `${candidate.title}: click the editor above this bar to give it the keyboard.`);
  await untilNoted(app, (noted) => noted.some((event) => event.type === "focusin" && event.inEditor), `the editor of ${candidate.title} given the keyboard`);
  const count = items.length + 1;
  for (const [index, item] of items.entries()) {
    const typed = await typedItem(app, candidate, { ...item, leaves: item.rest.some((act) => act.type === "leave") }, documentOf(item.expected), [index, count]);
    took({ ...typed, pane: await pane() });
  }
  const hanja = await typedItem(app, candidate, { ...HANJA, leaves: false }, null, [items.length, count]);
  took({ ...hanja, pane: await pane() });
  await app.evaluate("(window.owleryCandidate.close(), true)");
}

/** The page's expression that answers the label of the scene's one pane's tab in the window's strip of tabs, which holds the panes' tabs alone. */
const TAB_LABEL = `document.querySelector("#tabs .tab .label")?.textContent ?? null`;

/** The page's expression that answers whether the strip of tabs still holds a pane's tab whose label reads `label`. */
const tabStands = (label: string): string => `[...document.querySelectorAll("#tabs .tab .label")].some((each) => each.textContent === ${JSON.stringify(label)})`;

describe.runIf(typedRunning(process.env))("the editors' typed run", () => {
  it("takes a person's Korean typed into each component, and prints what read otherwise and what only eyes read", async () => {
    // The packager takes every file of `dist/`, so the bundles leave it with the run, a run a person stops with Ctrl-C among them.
    process.once("exit", removeBundles);
    const record = typedRecord<TypedResult>("owlery-editors-typed-", versions(new Date()));
    // Written to the run's own output: the suite's runner shows nothing a case hands to `console.log`.
    process.stdout.write(`\nThe record of the typing is kept in ${record.path}, item by item.\n\n`);
    // The scene's count of panes, and its pane's tab, as the scene's steps left them.
    let scene = 0;
    let tab: string | null = null;
    try {
      await keeping(record, async () => {
        const files = await prepareCandidates(fetchingOf(process.env));
        // `OWLERY_BACKGROUND` stays as the command's own environment has it: a person's run opens the app as it ships, with the keyboard.
        const start = startOf(process.env);
        const steps: Scene = async (app, repository, started) => {
          // The work item is made through the debugging port, which needs the page to report the focus, and the page reports it only once a person's click gave the window the focus. The person's own typing needs none emulated.
          if (start === "person") await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
          scene = await placed(app, repository, started);
          if (start === "person") await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: false });
          tab = await app.evaluate<string | null>(TAB_LABEL);
          if (tab === null) throw new Error("the strip of tabs holds no tab of the scene's pane");
          await app.evaluate(NOTE);
          return scene;
        };
        const { left } = await launch(
          steps,
          start,
          async (app, daemon) => {
            const pane = async (): Promise<PaneRead> => ({ printers: printers(app.pid, daemon).length, daemon: alive(daemon), tab: await app.evaluate<boolean>(tabStands(tab as string)) });
            for (const candidate of CANDIDATES) await typedInto(app, candidate, files, pane, (result) => record.took(result));
            await showBar(app, "The run is over: its terminal names what read otherwise and asks what only eyes read.");
            return undefined;
          },
          [],
        );
        expect(left, "the processes that were still there after the stop").toEqual([]);
      });
    } finally {
      removeBundles();
      process.off("exit", removeBundles);
      // The lines of the items typed, whatever ended the case after its first item: the count of the scene's printers in `launch` among them.
      if (record.results.length > 0) process.stdout.write(`\n${[...typedVerdicts(record.results), "", paneLine(record.results, scene), "", `Every event the typing produced is in ${record.path}.`].join("\n")}\n\n`);
    }
    // A person types each line, each ending and a Hanja conversion into each component, about half a minute each, so the limit is an hour and no agent's run times it.
  }, 3_600_000);
});
