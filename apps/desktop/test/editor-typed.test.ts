// layer: app
// The editors' typed run (#1082): a person at a Korean input source types
// each line of `fixtures/korean-input.json`, each ending of a composition and
// a Hanja conversion into CodeMirror 6 and then into Monaco, drawn in turn in
// the app as it ships. `pnpm run editors:typed` sets `OWLERY_EDITOR_TYPED`
// and takes it. Without the variable the file starts no app and fetches no
// package. The run's own functions stand in `editor-korean.ts`, and their
// cases in `editor-korean.test.ts`. The run keeps its record item by item
// through `typed-record.ts`, with every event the page noted from the scene's
// noting to the typing's end, and reads its scene's pane after each item and
// as the typing ends, so a run that loses the pane names the reading after
// which it ended (#1230).
import { describe, expect, it } from "vitest";
import { alive, type BuiltApp } from "./built-app";
import { type BundledFile, CANDIDATES, type Candidate, fetchingOf, prepareCandidates, removeBundles } from "./editor-candidates";
import { barOf, documentOf, drawEditable, type EditorNoted, type EndsAt, endedBy, FRESH, HANJA, koreanItems, LEAVE, NOTE, type PaneRead, placed, TEXT, type TypedResult, type TypingEnd, typedLines, typedRunning } from "./editor-korean";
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

/** Takes every event the page has noted into `held`, the events the run has taken and put in no result yet, in the order noted. */
async function take(app: BuiltApp, held: EditorNoted[]): Promise<void> {
  held.push(...(await app.evaluate<EditorNoted[]>("window.owleryNoted.splice(0)")));
}

/**
 * The typing of one item, typed once more where the document read otherwise
 * than `expected`, since a slip of the hand is no failure of the component.
 * The bar names the item; the run reads the document once the act that ends
 * the item came, and moves the keyboard out of the editor itself where the
 * item asks it to. Every event taken from `held` and from the page up to the
 * read of the last typing goes into the result, in its three parts, and
 * `held` is left empty; where the typing throws, `held` keeps what it took.
 */
async function typedItem(app: BuiltApp, candidate: Candidate, item: { name: string; does: string; endsAt: EndsAt; leaves: boolean }, expected: string | null, place: [number, number], held: EditorNoted[]): Promise<Omit<TypedResult, "pane">> {
  let result: Omit<TypedResult, "pane"> | undefined;
  // Where in `held` the item's first typing begins, and where the typing it reads begins.
  let firstAt = 0;
  for (const again of [false, true]) {
    await app.evaluate(FRESH);
    await app.evaluate("(window.owleryNoteContext(), true)");
    await take(app, held);
    if (!again) firstAt = held.length;
    const readAt = held.length;
    await showBar(app, barOf(candidate.title, item.does, place[0], place[1], again));
    await untilNoted(app, (noted) => endedBy(item.endsAt, noted), `the act that ends ${item.name} in ${candidate.title}`);
    if (item.leaves) {
      // A wait that measures time on purpose, though the syllable it gives time to come is a state: the input source composes it after the press of its last key, and the keyboard leaves while it is composed. The page's text would tell of it. The wait stands until the person's run of #1230, since no other run sees a change of it hold.
      await pause(500, "the syllable composed before the keyboard leaves");
      if (!(await app.evaluate<boolean>(LEAVE))) throw new Error('the "New work item" button did not take the keyboard');
    }
    // A wait that measures time on purpose: a commit too many would show within it. It also gives the syllable the input source commits at the act, after the act's own event, time to come, which the page's text would tell of. That half stands until the person's run of #1230, since no other run sees a change of it hold.
    await pause(300, "what the act commits");
    const read = await app.evaluate<string>(TEXT);
    await take(app, held);
    result = { candidate: candidate.name, item: item.name, expected, read, again, notedBefore: held.slice(0, firstAt), notedFirst: held.slice(firstAt, again ? readAt : firstAt), noted: held.slice(again ? readAt : firstAt) };
    if (expected === null || read === expected) break;
  }
  held.length = 0;
  return result as Omit<TypedResult, "pane">;
}

/** Each item typed into one component, the Hanja conversion last, after the person gave the editor the keyboard with a click. Each item's result goes to `took` with the scene's pane, read once the item's document and events were read and before the next item's bar. The events of the drawing and of the wait for the click go into the first item's `notedBefore`. */
async function typedInto(app: BuiltApp, candidate: Candidate, files: readonly BundledFile[], pane: () => Promise<PaneRead>, took: (result: TypedResult) => void, held: EditorNoted[]): Promise<void> {
  const items = koreanItems(readFixture().lines);
  await drawEditable(app, candidate, files);
  await take(app, held);
  await showBar(app, `${candidate.title}: click the editor above this bar to give it the keyboard.`);
  await untilNoted(app, (noted) => noted.some((event) => event.type === "focusin" && event.inEditor), `the editor of ${candidate.title} given the keyboard`);
  const count = items.length + 1;
  for (const [index, item] of items.entries()) {
    const typed = await typedItem(app, candidate, { ...item, leaves: item.rest.some((act) => act.type === "leave") }, documentOf(item.expected), [index, count], held);
    took({ ...typed, pane: await pane() });
  }
  const hanja = await typedItem(app, candidate, { ...HANJA, leaves: false }, null, [items.length, count], held);
  took({ ...hanja, pane: await pane() });
  await app.evaluate("(window.owleryCandidate.close(), true)");
}

/** The page's expression that answers the label of the scene's one pane's tab in the window's strip of tabs, which holds the panes' tabs alone. */
const TAB_LABEL = `document.querySelector("#tabs .tab .label")?.textContent ?? null`;

/** The page's expression that answers whether the strip of tabs still holds a pane's tab whose label reads `label`. */
const tabStands = (label: string): string => `[...document.querySelectorAll("#tabs .tab .label")].some((each) => each.textContent === ${JSON.stringify(label)})`;

describe.runIf(typedRunning(process.env))("the editors' typed run", () => {
  it("takes a person's Korean typed into each component, and prints what read otherwise and what only eyes read", async () => {
    // The bundles leave the run's app folder with the run's process, a run a person stops with Ctrl-C among them, so no other file of the run starts an app beside them.
    process.once("exit", removeBundles);
    const record = typedRecord<TypedResult, TypingEnd>("owlery-editors-typed-", versions(new Date()));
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
            // The events the run took and put in no result yet; at the typing's end they go into `typingEnd` with what the page still holds.
            const held: EditorNoted[] = [];
            const typingEnd = async (): Promise<void> => {
              await take(app, held);
              record.typingEnded({ noted: [...held], pane: await pane() });
            };
            try {
              for (const candidate of CANDIDATES) await typedInto(app, candidate, files, pane, (result) => record.took(result), held);
              await showBar(app, "The run is over: its terminal names what read otherwise and asks what only eyes read.");
            } catch (error) {
              // A page that cannot be read at the typing's end leaves `typingEnd` at null, and the case fails with the error that ended the typing.
              await typingEnd().catch(() => undefined);
              throw error;
            }
            await typingEnd();
            return undefined;
          },
          [],
        );
        expect(left, "the processes that were still there after the stop").toEqual([]);
      });
    } finally {
      removeBundles();
      process.off("exit", removeBundles);
      // The lines of the items typed and of the scene's pane, whatever ended the case, the count of the scene's printers in `launch` among them. A case that ended before the typing's first reading prints the pane's line that says so.
      process.stdout.write(`\n${typedLines(record.results, record.typingEnd, scene, record.path).join("\n")}\n\n`);
    }
    // A person types each line, each ending and a Hanja conversion into each component, about half a minute each, so the limit is an hour and no agent's run times it.
  }, 3_600_000);
});
