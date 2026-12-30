// The documents the built app's window shows, told apart for the harness of
// `apps/desktop/test/built-app.ts` (issue #1315). The debugging port lists the
// window's page before the window's first load has put the app's page in it,
// so the first document a session reads can be the window's empty first one,
// `about:blank`, and the window's own page then loads under the case. The
// start's wait here returns only once the window shows its own page, the file
// the app's main process loads, and that page has loaded, and it sets the mark
// that tells a later document from it in the same read that finds it, as the
// reload's wait does. A document the harness did not wait on carries no mark,
// so a failure that reads another mark, or none, says that the page loaded
// anew under the case, and how it came. The module reads the page through the
// session it is given, so its cases run with a stand-in session in
// `apps/desktop/test/page-documents.test.ts`.
import { held, type Truth, truthOf } from "./page-truth";
import { PAGE_POLL_MS, STATE_MS, until } from "./waits";

/** The window's global that holds the mark of the document the harness waited on last. */
const MARK = "window.__builtAppDocument";

/** What the module reads the window's page through. */
export interface PageReader {
  /** The value of an expression in the document the window shows. A promise is awaited. */
  evaluate<T>(expression: string): Promise<T>;
  /** Whether `error`, which `evaluate` threw, is the port's answer to a call that was out when the page started a navigation. */
  navigated(error: unknown): boolean;
}

/** What one read of the start's wait found: the window's own page loaded and marked, with the focus it reported, or the address and the state of the document it read. */
type StartRead = { own: true; focused: boolean } | { own: false; address: string; state: string };

/** How the page that loaded anew came, as its navigation's type names it, for the clause of a failure. A reload reads the type `reload` whoever asked for it, so `byPort` says whether the case asked for one through the debugging port's `Page.reload` since the harness set its last mark. */
function cameBy(type: string | null, byPort: boolean): string {
  if (type === "reload") return byPort ? "by a reload the case asked for through the debugging port's `Page.reload`" : "by a reload the page asked for";
  if (type === "navigate") return "by a new load of the window's page";
  return `by a navigation of the type ${JSON.stringify(type)}`;
}

/** The marks of the documents one window of the built app has shown, and the reads that set them. */
export class PageDocuments {
  /** The mark the document the harness waited on last carries: the start's, or the last `reload`'s. */
  private current = "";
  private marked = 0;
  /** Whether the case asked the window's page to reload through the debugging port's `Page.reload` since the harness set its last mark: `BuiltApp#cdp` sets it, and each mark the harness sets clears it. */
  portReloaded = false;

  /**
   * @param page The window's page, read through its debugging session.
   * @param ownPage The path of the file the app's main process loads into the window.
   */
  constructor(
    private readonly page: PageReader,
    private readonly ownPage: string,
  ) {}

  /** A mark no document of the window has carried. */
  private next(): string {
    return `${Date.now()}-${this.marked + 1}`;
  }

  /** Records that the window's document now carries `mark`. */
  private took(mark: string): void {
    this.marked += 1;
    this.current = mark;
    this.portReloaded = false;
  }

  /**
   * Waits until the window shows its own page, the file `ownPage` names, and
   * that page has loaded, `ms` at most, and gives what `document.hasFocus()`
   * answered there, before anything emulated the focus. The read that finds
   * the page sets its mark. A read that meets a navigation is the empty first
   * document leaving, and the wait reads again. Where the page has not come
   * within `ms`, it fails naming the page and what it last read.
   */
  async untilOwnPage(ms = STATE_MS): Promise<boolean> {
    const mark = this.next();
    // The empty first document stands at `about:blank`, whose path is `blank`, and the window refuses every navigation to another address (`src/main/main.ts`), so the path tells the window's own page.
    const own = `decodeURIComponent(location.pathname) === ${JSON.stringify(this.ownPage)} && document.readyState === "complete"`;
    const read = `(${own}) ? (${MARK} = ${JSON.stringify(mark)}, { own: true, focused: document.hasFocus() }) : { own: false, address: location.href, state: document.readyState }`;
    let last = "no read answered";
    const found = await until(
      async () => {
        try {
          const answer = await this.page.evaluate<StartRead>(read);
          if (answer.own) return answer;
          last = `the last read found ${answer.address} in the state ${JSON.stringify(answer.state)}`;
          return undefined;
        } catch (error) {
          if (!this.page.navigated(error)) throw error;
          last = "the last read met the page's navigation";
          return undefined;
        }
      },
      "the window's own page",
      { ms, poll: PAGE_POLL_MS, fails: () => `the window never showed its own page, ${this.ownPage}, loaded; ${last}` },
    );
    this.took(mark);
    return found.focused;
  }

  /**
   * Loads the window's page again, as the page asks for it with
   * `location.reload()`, and returns once the new document has loaded and
   * `shown` holds in it, `ms` at most counted from the call. The read that
   * finds it sets its mark. The port answers a call that is still out when the
   * page starts a navigation with an error, and the calls of this wait are the
   * ones that meet the navigation this call asked for, so it reads that answer
   * as the old page leaving and asks again. `fails` words the message of a
   * wait that ran out. It fails where `shown` is a promise in the new
   * document, since a promise is always true (`page-truth.ts`).
   */
  async reload(shown: string, what: string, ms: number, fails: () => Promise<string>): Promise<void> {
    // The bound counts from the call, so the wait below takes what is left of it once the page has been asked to reload.
    const deadline = Date.now() + ms;
    const mark = this.next();
    try {
      await this.page.evaluate("void (window.__builtAppLeaving = true, location.reload())");
    } catch (error) {
      if (!this.page.navigated(error)) throw error;
    }
    const arrived = `(window.__builtAppLeaving === undefined && document.readyState === "complete") ? ((truth) => truth === true ? (${MARK} = ${JSON.stringify(mark)}, true) : truth)(${truthOf(shown)}) : false`;
    const read = async (): Promise<true | undefined> => {
      try {
        return held(await this.page.evaluate<Truth>(arrived), what, shown) ? true : undefined;
      } catch (error) {
        if (!this.page.navigated(error)) throw error;
        return undefined;
      }
    };
    await until(read, what, { ms: Math.max(0, deadline - Date.now()), poll: PAGE_POLL_MS, fails });
    this.took(mark);
  }

  /**
   * Whether the page has loaded anew since the start or the last `reload`:
   * true where it carries no mark or another than the harness set last,
   * false where it carries that mark, and null where it cannot be read.
   */
  async anew(): Promise<boolean | null> {
    try {
      return (await this.page.evaluate<string | null>(`${MARK} ?? null`)) !== this.current;
    } catch {
      return null;
    }
  }

  /**
   * What a failure's message adds where the page has loaded anew since the
   * start or the last `reload`: that it did, and how the new page came. It
   * adds nothing where the page carries the mark the harness set last, or
   * where the page cannot be read.
   */
  async loadedAnew(): Promise<string> {
    try {
      const read = await this.page.evaluate<{ mark: string | null; type: string | null }>(`({ mark: ${MARK} ?? null, type: performance.getEntriesByType("navigation")[0]?.type ?? null })`);
      if (read.mark === this.current) return "";
      return `; the page loaded anew under the case, since the app's start or the case's last reload through \`reload\`, ${cameBy(read.type, this.portReloaded)}`;
    } catch {
      return "";
    }
  }
}
