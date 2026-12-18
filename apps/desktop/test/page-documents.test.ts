// layer: logic
// The documents of the built app's window told apart, `page-documents.ts`
// (issue #1315), read through a stand-in for the window's debugging session:
// each document is a context of `node:vm` that runs the expressions the module
// sends, and the stand-in answers each read from the document the case put
// next, or as the port answers a call that met a navigation. The harness's
// calls of the module are read in the built app by
// `apps/desktop/test/built-app-navigation.test.ts`.
import { createContext, runInContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { PageDocuments, type PageReader } from "./page-documents";

/** The path of the file the stand-in's window loads as its own page. */
const OWN = "/app/dist/index.html";

/** One document of the stand-in window: its globals, which the module's expressions read and write. */
type Doc = Record<string, unknown>;

/** A document at `address`, in the state `readyState`, that reports `focused` and came by a navigation of `type`, where it names one. */
function doc(address: string, readyState: string, { focused = false, type = "navigate" as string | null, shown = true } = {}): Doc {
  const location = Object.assign(new URL(address), { reload: () => undefined });
  const context: Doc = {
    location,
    document: { readyState, hasFocus: () => focused },
    performance: { getEntriesByType: (kind: string) => (kind === "navigation" && type !== null ? [{ type }] : []) },
    shown,
  };
  context.window = context;
  return createContext(context);
}

/** The window's empty first document, which the port lists before the window's own page is in it. */
const blank = (focused = false): Doc => doc("about:blank", "complete", { focused, type: null });
/** The window's own page, in the state `readyState`. */
const own = (readyState = "complete", options: Parameters<typeof doc>[2] = {}): Doc => doc(`file://${OWN}`, readyState, options);

/** What the stand-in answers a read with: a document, or the port's answer to a call that met a navigation. */
type Step = Doc | "navigated";

/** The error the stand-in throws for a read that met a navigation. */
class Navigated extends Error {}

/** A stand-in for the window's debugging session. Each read takes the next step the case gave it, and the last step answers every read after it. */
function standInPage(...steps: Step[]): PageReader & { reads: string[] } {
  const reads: string[] = [];
  return {
    reads,
    async evaluate<T>(expression: string): Promise<T> {
      reads.push(expression);
      const step = steps.length > 1 ? steps.shift() : steps[0];
      if (step === "navigated") throw new Navigated("Inspected target navigated or closed");
      return runInContext(expression, step as Doc) as T;
    },
    navigated: (error) => error instanceof Navigated,
  };
}

describe("the start's wait for the window's own page", () => {
  it("returns only once the window shows its own page loaded, marks that page in the read that finds it, and reports the focus that page answered", async () => {
    const first = blank(false);
    const loading = own("loading");
    const loaded = own("complete", { focused: true });
    const documents = new PageDocuments(standInPage(first, loading, loaded), OWN);
    expect(await documents.untilOwnPage(5_000)).toBe(true);
    expect(first.__builtAppDocument).toBeUndefined();
    expect(loading.__builtAppDocument).toBeUndefined();
    expect(loaded.__builtAppDocument).toEqual(expect.any(String));
  });

  it("reads again where a read meets the window's navigation to its own page", async () => {
    const loaded = own("complete", { focused: false });
    const documents = new PageDocuments(standInPage(blank(true), "navigated", loaded), OWN);
    expect(await documents.untilOwnPage(5_000)).toBe(false);
    expect(loaded.__builtAppDocument).toEqual(expect.any(String));
  });

  it("takes no page of another file for the window's own", async () => {
    const other = doc("file:///app/dist/other.html", "complete");
    const documents = new PageDocuments(standInPage(other), OWN);
    await expect(documents.untilOwnPage(300)).rejects.toThrow(/never showed its own page/);
    expect(other.__builtAppDocument).toBeUndefined();
  });

  it("fails naming the window's own page and what it last read, where that page does not come", async () => {
    const documents = new PageDocuments(standInPage(blank()), OWN);
    await expect(documents.untilOwnPage(300)).rejects.toThrow(`the window never showed its own page, ${OWN}, loaded; the last read found about:blank in the state "complete"`);
  });

  it("fails at once on a read that fails for another reason than a navigation", async () => {
    const page = standInPage(blank());
    page.evaluate = async () => {
      throw new Error("the debugging port refused the call");
    };
    const documents = new PageDocuments(page, OWN);
    await expect(documents.untilOwnPage(5_000)).rejects.toThrow(/^the debugging port refused the call$/);
  });
});

describe("the clause a failure adds where the page loaded anew", () => {
  it("adds nothing while the window shows the page the start marked", async () => {
    const loaded = own();
    const documents = new PageDocuments(standInPage(loaded), OWN);
    await documents.untilOwnPage(5_000);
    expect(await documents.loadedAnew()).toBe("");
  });

  it("says that the page loaded anew under the case, and that a reload the page asked for brought it", async () => {
    const loaded = own();
    const page = standInPage(loaded, own("complete", { type: "reload" }));
    const documents = new PageDocuments(page, OWN);
    await documents.untilOwnPage(5_000);
    expect(await documents.loadedAnew()).toBe("; the page loaded anew under the case, since the app's start or the case's last reload through `reload`, by a reload the page asked for");
  });

  it("says that the case asked for the reload through the debugging port, where it did since the harness's last mark", async () => {
    const documents = new PageDocuments(standInPage(own(), own("complete", { type: "reload" })), OWN);
    await documents.untilOwnPage(5_000);
    documents.portReloaded = true;
    expect(await documents.loadedAnew()).toBe("; the page loaded anew under the case, since the app's start or the case's last reload through `reload`, by a reload the case asked for through the debugging port's `Page.reload`");
  });

  it("takes a reload after the harness's next mark for one the page asked for, though the case asked for one through the port before that mark", async () => {
    const before = own();
    const after = own("complete", { type: "reload" });
    const documents = new PageDocuments(standInPage(before, before, after, own("complete", { type: "reload" })), OWN);
    await documents.untilOwnPage(5_000);
    documents.portReloaded = true;
    await documents.reload("shown", "the page shown", 5_000, async () => "never");
    expect(await documents.loadedAnew()).toMatch(/, by a reload the page asked for$/);
  });

  it("says how the new page came by the type of the navigation that brought it", async () => {
    const said: Record<string, string> = {};
    for (const type of ["navigate", "back_forward", null]) {
      const documents = new PageDocuments(standInPage(own(), own("complete", { type })), OWN);
      await documents.untilOwnPage(5_000);
      said[String(type)] = (await documents.loadedAnew()).replace("; the page loaded anew under the case, since the app's start or the case's last reload through `reload`, ", "");
    }
    expect(said).toEqual({ navigate: "by a new load of the window's page", back_forward: 'by a navigation of the type "back_forward"', null: "by a navigation of the type null" });
  });

  it("adds nothing where the page cannot be read", async () => {
    const documents = new PageDocuments(standInPage(own(), "navigated"), OWN);
    await documents.untilOwnPage(5_000);
    expect(await documents.loadedAnew()).toBe("");
  });
});

describe("the read of whether the page loaded anew", () => {
  it("reads false while the window shows the page the start marked, true once a page with no mark or another mark is in it, and null where the page cannot be read", async () => {
    const loaded = own();
    const marked = own();
    marked.__builtAppDocument = "another mark";
    const documents = new PageDocuments(standInPage(loaded, loaded, own(), marked, "navigated"), OWN);
    await documents.untilOwnPage(5_000);
    expect(await documents.anew()).toBe(false);
    expect(await documents.anew()).toBe(true);
    expect(await documents.anew()).toBe(true);
    expect(await documents.anew()).toBeNull();
  });
});

describe("the reload's wait", () => {
  it("returns once the new document has loaded and shows what the case waits for, and marks that document", async () => {
    const before = own();
    const after = own("complete", { type: "reload" });
    const loading = own("loading", { type: "reload" });
    const unshown = own("complete", { type: "reload", shown: false });
    const page = standInPage(before, before, "navigated", loading, unshown, after);
    const documents = new PageDocuments(page, OWN);
    await documents.untilOwnPage(5_000);
    await documents.reload("shown", "the page shown", 5_000, async () => "never");
    expect(before.__builtAppLeaving).toBe(true);
    expect([loading.__builtAppDocument, unshown.__builtAppDocument]).toEqual([undefined, undefined]);
    expect(after.__builtAppDocument).toEqual(expect.any(String));
    expect(after.__builtAppDocument).not.toBe(before.__builtAppDocument);
    expect(await documents.loadedAnew()).toBe("");
  });

  it("reads the port's answer to its own call of the reload as the page leaving", async () => {
    const after = own("complete", { type: "reload" });
    const documents = new PageDocuments(standInPage(own(), "navigated", after), OWN);
    await documents.untilOwnPage(5_000);
    await documents.reload("shown", "the page shown", 5_000, async () => "never");
    expect(after.__builtAppDocument).toEqual(expect.any(String));
  });

  it("does not take the document it asked to leave for the new one", async () => {
    const before = own();
    const documents = new PageDocuments(standInPage(before, before), OWN);
    await documents.untilOwnPage(5_000);
    await expect(documents.reload("shown", "the page shown", 300, async () => "the window never showed the page shown")).rejects.toThrow(/^the window never showed the page shown$/);
  });
});
