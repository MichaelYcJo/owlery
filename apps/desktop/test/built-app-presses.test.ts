// layer: app
// The presses of the built app's harness (`apps/desktop/test/built-app-presses.ts`,
// issue #970). Each case lays a stage of its own over the window's page, a
// fixed layer above everything the app drew, and presses what stands on it
// through `BuiltApp`: a press waits until its element stands in the page, is
// enabled and holds still, a key and typed text wait until the element they
// name holds the keyboard, a press that never can fails with each condition
// that did not hold, a raw press through `cdp` is refused and goes through
// `rawInput`, a held press (`apps/desktop/test/built-app-held-press.ts`)
// waits as a click waits and sends its release when the case asks, and a wait
// for a state that names no bound waits `STATE_MS`.
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { atRestAfterFailure, BuiltApp, START_STOP_MS, STOP_MS } from "./built-app";
import { pause, STATE_MS } from "./waits";
import { KEYS, NOT_INPUT_SAYS, REFUSED_SAYS } from "./built-app-presses";

/** How long a change the stage makes to an element waits, in milliseconds, after the press was asked for. A press that does not wait arrives within it. */
const LATER_MS = 300;

/** A bound short on purpose, for a press whose fact is the message it fails with: the conditions it names hold for the whole bound. */
const FAILS_MS = 1_000;

/** How long, in real time, a case of the bound lets a wait run once it moved the wait's clock to a millisecond short of the bound. */
const SEEN_MS = 1_500;

describe("the presses of the built app's harness", () => {
  let app: BuiltApp | undefined;
  beforeAll(async () => {
    app = await BuiltApp.start({});
  }, START_STOP_MS);
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  /**
   * Lays `html` on a stage that covers the window above everything the app
   * drew, in place of the stage before, and runs `script` once it stands.
   * Each element the stage holds counts the clicks, the context menus and the
   * keys that reach it in `window.__reached`, by its id.
   */
  async function stage(html: string, script = ""): Promise<BuiltApp> {
    const started = app as BuiltApp;
    await started.evaluate(`(() => {
      document.getElementById("presses-stage")?.remove();
      const stage = document.createElement("div");
      stage.id = "presses-stage";
      stage.style.cssText = "position: fixed; inset: 0; z-index: 2147483646; background: white;";
      stage.innerHTML = ${JSON.stringify(html)};
      document.body.append(stage);
      window.__reached = {};
      window.__uncovering = false;
      const count = (event, kind) => { const id = event.target.id; window.__reached[id + " " + kind] = (window.__reached[id + " " + kind] ?? 0) + 1; };
      stage.addEventListener("click", (event) => count(event, "click"));
      stage.addEventListener("contextmenu", (event) => { event.preventDefault(); count(event, "contextmenu"); });
      stage.addEventListener("keydown", (event) => count(event, "key " + event.key));
      ${script}
    })()`);
    return started;
  }

  /** What reached the stage's elements, by the element's id and the kind of event. */
  const reached = (started: BuiltApp): Promise<Record<string, number>> => started.evaluate("window.__reached");

  /** The style of a button the cases press: a box of its own at a place of the stage. */
  const AT = (left: number, top: number): string => `position: absolute; left: ${String(left)}px; top: ${String(top)}px; width: 120px; height: 40px;`;

  it("clicks an element drawn after the press was asked for, once it stands in the page (A1)", async () => {
    const started = await stage("", `setTimeout(() => { const late = document.createElement("button"); late.id = "late"; late.textContent = "Late"; late.style.cssText = ${JSON.stringify(AT(40, 40))}; document.getElementById("presses-stage").append(late); }, ${String(LATER_MS)});`);
    await started.click("#late");
    expect(await reached(started)).toEqual({ "late click": 1 });
  });

  it("clicks an element that stood with no box, once it has one (A1)", async () => {
    const started = await stage(`<button id="shown" style="${AT(40, 40)} display: none;">Shown</button>`, `setTimeout(() => { document.getElementById("shown").style.display = "block"; }, ${String(LATER_MS)});`);
    await started.click("#shown");
    expect(await reached(started)).toEqual({ "shown click": 1 });
  });

  it("clicks an element that moves for a few frames once it holds still, and not while it moves (A1)", async () => {
    const started = await stage(
      `<button id="mover" style="${AT(40, 40)}">Mover</button>`,
      `const mover = document.getElementById("mover");
       window.__moves = 0;
       mover.addEventListener("pointerdown", () => { window.__movesAtPress = window.__moves; });
       const step = () => { if (window.__moves === 12) return; window.__moves += 1; mover.style.left = String(40 + window.__moves * 40) + "px"; requestAnimationFrame(step); };
       requestAnimationFrame(step);`,
    );
    await started.click("#mover");
    expect(await started.evaluate("window.__movesAtPress")).toBe(12);
    expect(await reached(started)).toEqual({ "mover click": 1 });
  });

  it("clicks a disabled element once it is enabled (A1)", async () => {
    const started = await stage(`<button id="off" disabled style="${AT(40, 40)}">Off</button>`, `setTimeout(() => { document.getElementById("off").disabled = false; }, ${String(LATER_MS)});`);
    await started.click("#off");
    expect(await reached(started)).toEqual({ "off click": 1 });
  });

  it('clicks an element under an aria-disabled="true" once the mark is gone (A1)', async () => {
    const started = await stage(
      `<div id="busy" aria-disabled="true"><button id="inside" style="${AT(40, 40)}">Inside</button></div>`,
      `document.getElementById("inside").addEventListener("pointerdown", () => { window.__busyAtPress = document.getElementById("busy").getAttribute("aria-disabled"); });
       setTimeout(() => { document.getElementById("busy").removeAttribute("aria-disabled"); }, ${String(LATER_MS)});`,
    );
    await started.click("#inside");
    expect(await started.evaluate("window.__busyAtPress")).toBeNull();
    expect(await reached(started)).toEqual({ "inside click": 1 });
  });

  it("clicks an element another covered, once it is uncovered (A1)", async () => {
    const started = await stage(`<button id="under" style="${AT(40, 40)}">Under</button><div id="cover" style="${AT(20, 20)} width: 200px; height: 100px;"></div>`, `setTimeout(() => { document.getElementById("cover").remove(); }, ${String(LATER_MS)});`);
    await started.click("#under");
    expect(await reached(started)).toEqual({ "under click": 1 });
  });

  it("presses the point of its element the case names, and waits while another element stands at that point, naming what stands there (A19)", async () => {
    const started = await stage(
      `<button id="wide" style="${AT(40, 40)}">Wide</button><div id="corner" style="${AT(40, 40)} width: 20px;"></div>`,
      `const wide = document.getElementById("wide");
       wide.addEventListener("click", (event) => { const box = wide.getBoundingClientRect(); window.__clickedAt = [event.clientX - box.left, event.clientY - box.top]; });`,
    );
    // A bound short on purpose: the case's fact is the message the press fails with while the corner covers the point, and the button's middle stands clear.
    await expect(started.click("#wide", { at: { x: 4 } }, FAILS_MS)).rejects.toThrow("the click of #wide was not sent in 1 s: at its point 4, 20 stands div#corner");
    expect(await reached(started)).toEqual({});
    // A negative number counts from the box's right or bottom edge, and the press answers where it pressed.
    expect(await started.click("#wide", { at: { x: -4, y: 4 } })).toEqual({ x: 156, y: 44 });
    expect(await started.evaluate("window.__clickedAt")).toEqual([116, 4]);
    await started.evaluate(`void setTimeout(() => document.getElementById("corner").remove(), ${String(LATER_MS)})`);
    await started.click("#wide", { at: { x: 4 } });
    expect(await started.evaluate("window.__clickedAt")).toEqual([4, 20]);
    expect(await reached(started)).toEqual({ "wide click": 2 });
  });

  /**
   * Lays a button on the stage whose page draws a cover over it as the
   * pointer comes onto it, after the harness's check and before its press,
   * and takes the cover away at the release of the press it took, with no
   * timer to say where a press lands; `every` draws it at each coming, and
   * otherwise at the first alone. Each pointer event, mouse
   * event, click and context menu the page's document hears in its capture
   * phase is noted in `window.__heard`, by its type and the id of its target.
   */
  function coveredAtThePress(every: boolean): Promise<BuiltApp> {
    return stage(
      `<button id="aimed" style="${AT(40, 40)}">Aimed</button>`,
      `window.__heard = [];
       // The document's listeners outlive the stage, so they are added once.
       if (window.__hearing !== true) for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click", "auxclick", "contextmenu"]) document.addEventListener(type, (event) => window.__heard?.push(type + " " + event.target.id), true);
       window.__hearing = true;
       // A window capture listener hears the release of a press the harness keeps from the page, which a document listener does not.
       if (window.__uncoverer !== true) window.addEventListener("pointerup", () => { if (window.__uncovering === true) for (const cover of document.querySelectorAll("#cover")) cover.remove(); }, true);
       window.__uncoverer = true;
       window.__uncovering = true;
       let covers = 0;
       document.getElementById("aimed").addEventListener("pointermove", () => {
         if (!${String(every)} && covers > 0) return;
         covers += 1;
         const cover = document.createElement("div");
         cover.id = "cover";
         cover.style.cssText = ${JSON.stringify(`${AT(20, 20)} width: 200px; height: 100px;`)};
         document.getElementById("presses-stage").append(cover);
       });`,
    );
  }

  it("keeps a press that lands on another element from every listener of the page under the window's capture phase, raises no click and no context menu, and sends it again once its element stands (A20)", async () => {
    for (const [button, raised] of [
      ["left", "click"],
      ["right", "contextmenu"],
    ] as const) {
      const started = await coveredAtThePress(false);
      await started.click("#aimed", { button, pointerFirst: true });
      const heard = await started.evaluate<string[]>("window.__heard");
      expect(heard.filter((event) => !event.endsWith(" aimed")), `what the cover took of the ${button} button's press`).toEqual([]);
      expect(heard.filter((event) => event === `${raised} aimed`)).toEqual([`${raised} aimed`]);
      expect(await reached(started)).toEqual({ [`aimed ${raised}`]: 1 });
    }
  });

  it("fails a press that lands on another element at each try, naming what each press landed on (A20)", async () => {
    const started = await coveredAtThePress(true);
    // A bound short on purpose: the case's fact is the message at the bound.
    await expect(started.click("#aimed", { pointerFirst: true }, FAILS_MS)).rejects.toThrow(/^the click of #aimed did not reach it in 1 s: each press sent landed elsewhere, on div#cover \(\d+ presses\)/u);
    expect(await started.evaluate<string[]>("window.__heard")).toEqual([]);
    expect(await reached(started)).toEqual({});
    // The page hears the next press once the failed one has ended: a press sent as the page stands, once the cover is gone.
    await started.until(`document.getElementById("cover") === null`, "the cover gone");
    const at = await started.evaluate<{ x: number; y: number }>(`(() => { const box = document.getElementById("aimed").getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    await started.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
    await started.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
    expect(await reached(started)).toEqual({ "aimed click": 1 });
  });

  it("sends a press again where its element moved between the check and the press and the press lands on an element that only holds it, so the text typed after it reaches the field (K12)", async () => {
    // Each element moves off the point once, as the pointer comes, after the harness's check and before its press. The field's form stands at the point then; so does the ground around the holder the check read for an element that takes no pointer.
    const moves = (id: string): string =>
      `window.__landed = [];
       const moving = document.getElementById(${JSON.stringify(id)});
       moving.addEventListener("pointermove", () => { moving.style.left = "400px"; }, { once: true });
       for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) document.getElementById("ground").addEventListener(type, (event) => window.__landed.push(type + " " + event.target.id));`;
    const once = (id: string): string[] => ["pointerdown", "mousedown", "pointerup", "mouseup", "click"].map((type) => `${type} ${id}`);
    const field = await stage(`<form id="ground" style="${AT(0, 0)} width: 800px; height: 200px;"><input id="field" style="${AT(40, 40)}"></form>`, moves("field"));
    await field.click("#field", { pointerFirst: true });
    expect(await field.evaluate("window.__landed"), "what the page heard of the presses").toEqual(once("field"));
    await field.type("#field", "Typed");
    expect(await field.evaluate(`document.getElementById("field").value`)).toBe("Typed");

    const inert = await stage(`<div id="ground" style="${AT(0, 0)} width: 800px; height: 200px;"><div id="holder" style="${AT(40, 40)}"><span id="inert" style="pointer-events: none;">Inert</span></div></div>`, moves("holder"));
    await inert.click("#inert", { pointerFirst: true });
    expect(await inert.evaluate("window.__landed"), "what the page heard of the presses").toEqual(once("holder"));
  });

  it("sends a press whose pointerdown lands on an element that holds its element, as the check reads its point, and keeps nothing of it from the page (A20, K13)", async () => {
    // The inner element takes no pointer, so the page finds the element that holds it at its middle, and the press lands there.
    const started = await stage(`<div id="holder" style="${AT(40, 40)}"><span id="inert" style="pointer-events: none;">Inert</span></div>`);
    await started.click("#inert");
    expect(await reached(started)).toEqual({ "holder click": 1 });
  });

  it("presses the right button and holds the modifier keys where the case asks, with the pointer brought there first (A1)", async () => {
    const started = await stage(
      `<button id="menu" style="${AT(40, 40)}">Menu</button>`,
      `const menu = document.getElementById("menu");
       menu.addEventListener("pointermove", () => { window.__moved = true; });
       menu.addEventListener("contextmenu", (event) => { window.__held = [event.shiftKey, event.metaKey]; });`,
    );
    await started.click("#menu", { button: "right", modifiers: 8, pointerFirst: true });
    expect(await started.evaluate("[window.__moved === true, window.__held]")).toEqual([true, [true, false]]);
    expect(await reached(started)).toEqual({ "menu contextmenu": 1 });
  });

  it("fails a press that never can, naming the selector and each condition that did not hold, and what stands at a covered element's middle (A2)", async () => {
    const started = await stage(
      `<button id="covered" disabled style="${AT(40, 40)}">Covered</button><div id="cover" style="${AT(20, 20)} width: 200px; height: 100px;"></div>
       <div id="flat" style="${AT(40, 200)} height: 0px;"></div>
       <button id="restless" style="${AT(40, 300)}">Restless</button>
       <div id="held" aria-disabled="true"><button id="busy" style="${AT(40, 400)}">Busy</button></div>`,
      `const restless = document.getElementById("restless");
       let frames = 0;
       const step = () => { if (!restless.isConnected) return; frames += 1; restless.style.left = String(40 + (frames % 2) * 40) + "px"; requestAnimationFrame(step); };
       requestAnimationFrame(step);`,
    );
    await expect(started.click("#nowhere", {}, FAILS_MS)).rejects.toThrow("the click of #nowhere was not sent in 1 s: no element of it stands in the page");
    await expect(started.click("#covered", {}, FAILS_MS)).rejects.toThrow('the click of #covered was not sent in 1 s: at its middle stands div#cover; it is disabled');
    await expect(started.click("#flat", {}, FAILS_MS)).rejects.toThrow("the click of #flat was not sent in 1 s: its element has no box: it is 120 by 0");
    await expect(started.click("#restless", {}, FAILS_MS)).rejects.toThrow("the click of #restless was not sent in 1 s: its box was not the same at two frames in a row");
    await expect(started.click("#busy", {}, FAILS_MS)).rejects.toThrow('the click of #busy was not sent in 1 s: div#held saying "Busy", which holds it, holds aria-disabled="true"');
    expect(await reached(started)).toEqual({});
  });

  it("sends a key and typed text only once the element named holds the keyboard, and names where the keyboard is where it never does (A3)", async () => {
    const started = await stage(
      `<input id="field" style="${AT(40, 40)}"><input id="other" style="${AT(40, 120)}"><input id="never" style="${AT(40, 200)}">`,
      `document.getElementById("other").focus();
       setTimeout(() => { document.getElementById("field").focus(); }, ${String(LATER_MS)});`,
    );
    await started.key("#field", KEYS.Escape);
    expect(await reached(started)).toEqual({ "field key Escape": 1 });
    await started.evaluate(`void (document.getElementById("other").focus(), setTimeout(() => document.getElementById("field").focus(), ${String(LATER_MS)}))`);
    await started.type("#field", "typed words");
    expect(await started.evaluate(`[document.getElementById("field").value, document.getElementById("other").value]`)).toEqual(["typed words", ""]);
    await expect(started.key("#never", KEYS.Enter, FAILS_MS)).rejects.toThrow("the key Enter of #never was not sent in 1 s: the keyboard is on input#field");
    await expect(started.type("#never", "lost", FAILS_MS)).rejects.toThrow('the text "lost" of #never was not sent in 1 s: the keyboard is on input#field');
    expect(await started.evaluate(`document.getElementById("never").value`)).toBe("");
  });

  it("sends a key down as keyDown where it types text, as rawKeyDown where it types none, and as the stroke names it otherwise, with the modifier keys on both", async () => {
    // Each key notes the field's value at its release: a key down as rawKeyDown types none of its text.
    const started = await stage(`<input id="field" style="${AT(40, 40)}">`, `const field = document.getElementById("field"); field.focus(); window.__keys = []; field.addEventListener("keydown", (event) => window.__keys.push([event.key, event.metaKey])); field.addEventListener("keyup", (event) => window.__keys.push(["up " + event.key, event.metaKey, field.value]));`);
    await started.key("#field", { ...KEYS.Space, modifiers: 0 });
    await started.key("#field", { ...KEYS.Space, down: "rawKeyDown" });
    await started.key("#field", { ...KEYS.Backspace, down: "keyDown" });
    await started.key("#field", { ...KEYS.ArrowLeft, modifiers: 4 });
    expect(await started.evaluate("window.__keys")).toEqual([
      [" ", false],
      ["up  ", false, " "],
      [" ", false],
      ["up  ", false, " "],
      ["Backspace", false],
      ["up Backspace", false, ""],
      ["ArrowLeft", true],
      ["up ArrowLeft", true, ""],
    ]);
  });

  it("refuses an Input method through cdp before anything is sent, and sends one through rawInput as the page stands (A4)", async () => {
    const started = await stage(`<button id="off" disabled style="${AT(40, 40)}">Off</button><div id="cover" style="${AT(20, 200)}"></div><input id="field" style="${AT(40, 300)}">`, `document.getElementById("field").focus(); document.getElementById("cover").addEventListener("pointerdown", () => { window.__coverPressed = true; });`);
    expect(() => started.cdp("Input.dispatchKeyEvent", { type: "rawKeyDown", ...KEYS.Escape })).toThrow(REFUSED_SAYS("Input.dispatchKeyEvent"));
    expect(() => started.cdp("Input.insertText", { text: "refused" })).toThrow(REFUSED_SAYS("Input.insertText"));
    // A key sent after the refusal is the first to arrive: the refused one was never sent.
    await started.key("#field", KEYS.Enter);
    expect(await reached(started)).toEqual({ "field key Enter": 1 });
    expect(await started.evaluate(`document.getElementById("field").value`)).toBe("");
    // The raw press arrives where it is sent, on what stands there.
    const at = await started.evaluate<{ x: number; y: number }>(`(() => { const box = document.getElementById("cover").getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
    await started.rawInput("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
    await started.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
    expect(await started.evaluate("window.__coverPressed")).toBe(true);
    expect(() => started.rawInput("Runtime.evaluate", { expression: "1" })).toThrow(NOT_INPUT_SAYS("Runtime.evaluate"));
  });

  it("names in a failed wait where the last click's release landed, where its element moved away at the press, and names no click where a press of the right button reached its element", async () => {
    const started = await stage(
      `<button id="away" style="${AT(40, 40)}">Away</button><div id="behind" style="${AT(0, 0)} width: 400px; height: 200px; z-index: -1;"></div><button id="right" style="${AT(40, 300)}">Right</button>`,
      `const away = document.getElementById("away"); away.addEventListener("pointerdown", () => { away.style.left = "260px"; });`,
    );
    await started.click("#away");
    // A bound short on purpose: the case's fact is the failed wait's message.
    await expect(started.until("false", "nothing", FAILS_MS)).rejects.toThrow('the window never showed nothing; the last click aimed at #away and its press arrived on it, its release landed on div#behind, the window heard no blur while the button was down, and no click reached it');
    await started.click("#right", { button: "right" });
    await expect(started.until("false", "nothing", FAILS_MS)).rejects.toThrow(/^the window never showed nothing$/u);
  });

  /**
   * Lays a button on the stage whose page draws a cover over it as the
   * harness notes a press, after its check and before its press, and takes
   * the cover away at the release of the press it took, with no timer to say
   * where a press lands; `every` draws it at each note, and otherwise at the
   * first alone. Each `pointerdown` and `pointerup` the
   * window hears before the harness's note does is noted in
   * `window.__landed`, by its type and the id of its target, and `notes`
   * gives the harness its note back as a plain value once the case is done.
   */
  async function coveredAtTheNote(every: boolean): Promise<{ started: BuiltApp; notes: () => Promise<void> }> {
    const started = await stage(
      `<button id="aimed" style="${AT(40, 40)}">Aimed</button>`,
      `window.__landed = [];
       // The window's listeners outlive the stage, so they are added once, and they hear each press before the note the harness adds later.
       if (window.__landing !== true) for (const type of ["pointerdown", "pointerup"]) window.addEventListener(type, (event) => window.__landed?.push(type + " " + event.target.id), true);
       window.__landing = true;
       // The cover goes at the release of the press it took, which this window capture listener hears before the note keeps it from the page, so no timer decides where a press lands.
       if (window.__uncoverer !== true) window.addEventListener("pointerup", () => { if (window.__uncovering === true) for (const cover of document.querySelectorAll("#cover")) cover.remove(); }, true);
       window.__uncoverer = true;
       window.__uncovering = true;
       let covers = 0;
       let note = window.__builtAppPress;
       Object.defineProperty(window, "__builtAppPress", { configurable: true, get: () => note, set: (value) => {
         note = value;
         if (!${String(every)} && covers > 0) return;
         covers += 1;
         const cover = document.createElement("div");
         cover.id = "cover";
         cover.style.cssText = ${JSON.stringify(`${AT(20, 20)} width: 200px; height: 100px;`)};
         document.getElementById("presses-stage").append(cover);
       } });`,
    );
    return { started, notes: () => started.evaluate(`void (() => { const note = window.__builtAppPress; delete window.__builtAppPress; window.__builtAppPress = note; })()`) };
  }

  it("holds a press of an element only once it holds still, keeps a press that lands on another element from the page and sends it again, and clicks it at its release (H1, S1)", async () => {
    const started = await stage(
      `<button id="mover" style="${AT(40, 40)}">Mover</button>`,
      `const mover = document.getElementById("mover");
       window.__moves = 0;
       mover.addEventListener("pointerdown", (event) => { window.__movesAtPress = [window.__moves, event.buttons]; });
       const step = () => { if (window.__moves === 12) return; window.__moves += 1; mover.style.left = String(40 + window.__moves * 40) + "px"; requestAnimationFrame(step); };
       requestAnimationFrame(step);`,
    );
    const held = await started.press("#mover");
    // The press arrives once the button holds still, with the main button down as a person's press reports it.
    expect(await started.evaluate("window.__movesAtPress")).toEqual([12, 1]);
    // The button is down, so nothing has clicked yet.
    expect(await reached(started)).toEqual({});
    await held.release();
    expect(await reached(started)).toEqual({ "mover click": 1 });

    const covered = await coveredAtTheNote(false);
    try {
      const again = await covered.started.press("#aimed");
      // The press on the cover was released before the press was sent again.
      expect(await started.evaluate("window.__landed")).toEqual(["pointerdown cover", "pointerup cover", "pointerdown aimed"]);
      expect(await reached(started)).toEqual({});
      await again.release();
      expect(await started.evaluate("window.__landed")).toEqual(["pointerdown cover", "pointerup cover", "pointerdown aimed", "pointerup aimed"]);
      expect(await reached(started)).toEqual({ "aimed click": 1 });
    } finally {
      await covered.notes();
    }
  });

  it("fails a held press that never can, or that lands on another element at each try, in the words of a click (H1, S1)", async () => {
    const started = await stage(`<button id="off" disabled style="${AT(40, 200)}">Off</button>`);
    // A bound short on purpose: the case's fact is the message at the bound.
    await expect(started.press("#off", FAILS_MS)).rejects.toThrow("the held press of #off was not sent in 1 s: it is disabled");
    const covered = await coveredAtTheNote(true);
    try {
      await expect(covered.started.press("#aimed", FAILS_MS)).rejects.toThrow(/^the held press of #aimed did not reach it in 1 s: each press sent landed elsewhere, on div#cover \(\d+ presses\)/u);
      expect(await reached(started)).toEqual({});
    } finally {
      await covered.notes();
    }
  });

  it("names in a failed wait where a held press's release landed, where its element moved away at the press, and whether the window heard a blur of its own between them and how long before the release, and names no click where the held press clicked its element (H2, S2)", async () => {
    const started = await stage(
      `<button id="away" style="${AT(40, 40)}">Away</button><div id="behind" style="${AT(0, 0)} width: 400px; height: 200px; z-index: -1;"></div><button id="still" style="${AT(40, 300)}">Still</button>`,
      `const away = document.getElementById("away"); away.addEventListener("pointerdown", () => { away.style.left = "260px"; });`,
    );
    // The press takes the keyboard from the other button, whose own blur is not the window's.
    await started.evaluate(`document.getElementById("still").focus()`);
    await (await started.press("#away")).release();
    // A bound short on purpose: the case's fact is the failed wait's message.
    await expect(started.until("false", "nothing", FAILS_MS)).rejects.toThrow("the window never showed nothing; the last click aimed at #away and its press arrived on it, its release landed on div#behind, the window heard no blur while the button was down, and no click reached it");
    await started.evaluate(`void (document.getElementById("away").style.left = "40px")`);
    const blurred = await started.press("#away");
    await started.evaluate(`void window.dispatchEvent(new Event("blur"))`);
    await blurred.release();
    await expect(started.until("false", "nothing", FAILS_MS)).rejects.toThrow(/its press arrived on it, its release landed on div#behind, the window heard a blur while the button was down, \d+ ms before the release, and no click reached it$/u);
    await (await started.press("#still")).release();
    await expect(started.until("false", "nothing", FAILS_MS)).rejects.toThrow(/^the window never showed nothing$/u);
    // The page raises the click of a release away from its press on the element that holds both, the stage, and not on #away.
    expect(await reached(started)).toEqual({ "presses-stage click": 2, "still click": 1 });
  });

  /**
   * Whether `wait`, which names no bound, still waits one millisecond before
   * `STATE_MS` from its call and has failed at `STATE_MS`, as the harness's
   * clock reads it. The case moves the clock the waits read, `Date`, and
   * leaves the timers alone, so each wait goes on reading the page as it
   * does, and the case spends about two seconds where the bound is 30 s.
   * The clock stands still from the call, so the wait takes its deadline at
   * the time the case moves from.
   */
  async function boundOf(wait: () => Promise<unknown>): Promise<{ before: boolean; at: string }> {
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const called = Date.now();
      let ended: Error | "passed" | undefined;
      const waiting = wait().then(
        () => (ended = "passed"),
        (error: Error) => (ended = error),
      );
      vi.setSystemTime(called + STATE_MS - 1);
      // A wait that measures time on purpose: real time, in which the wait reads the page and its clock a few times over, slowed or not.
      await pause(SEEN_MS, "the real time in which the wait reads the page and its clock a few times over");
      const before = ended === undefined;
      vi.setSystemTime(called + STATE_MS);
      await waiting;
      return { before, at: ended instanceof Error ? ended.message : String(ended) };
    } finally {
      vi.useRealTimers();
    }
  }

  it(`waits ${String(STATE_MS / 1000)} s for a state, for a press and for the keyboard, where the case names no bound (A5)`, async () => {
    const started = await stage(`<input id="field" style="${AT(40, 40)}">`);
    // The bound is the 30 s the frame's H4 names.
    expect(STATE_MS).toBe(30_000);
    expect(await boundOf(() => started.until("false", "nothing"))).toEqual({ before: true, at: expect.stringMatching(/^the window never showed nothing/u) });
    expect(await boundOf(() => started.click("#nowhere"))).toEqual({ before: true, at: "the click of #nowhere was not sent in 30 s: no element of it stands in the page" });
    expect(await boundOf(() => started.press("#nowhere"))).toEqual({ before: true, at: "the held press of #nowhere was not sent in 30 s: no element of it stands in the page" });
    expect(await boundOf(() => started.key("#field", KEYS.Enter))).toEqual({ before: true, at: expect.stringMatching(/^the key Enter of #field was not sent in 30 s: the keyboard is on /u) });
    expect(await boundOf(() => started.type("#field", "never"))).toEqual({ before: true, at: expect.stringMatching(/^the text "never" of #field was not sent in 30 s: the keyboard is on /u) });
  });

  it(`waits ${String(STATE_MS / 1000)} s for a reloaded page to show what the case names, where it names no bound (A5)`, async () => {
    const started = app as BuiltApp;
    expect(await boundOf(() => started.reload("false", "nothing"))).toEqual({ before: true, at: expect.stringMatching(/^the window never showed nothing/u) });
  });
});
