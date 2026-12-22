// The held press of the built app's window, which `BuiltApp#press` hands its
// work to (`apps/desktop/test/built-app.ts`): a press of the main button at
// the middle of an element, whose release the case sends later, so that the
// case reads the window while the button is down. It waits for its element
// as `BuiltApp#click` waits, with `built-app-presses.ts#standingExpression`,
// and the page notes what the press and the release arrive on, so a failed
// `BuiltApp#until` after it names where a press or a release missed, and
// whether the window heard a `blur` between them
// (`built-app-presses.ts#missedPress`). A press whose `pointerdown` lands on
// another element is kept from the page, released there, and sent again once
// its element stands. Until issue #1450 the cases that held a press across a
// draw of the daemon's sent it through `BuiltApp#rawInput` at a point read
// once from the element's box, and a slowed run failed one of them with no
// word of where its press or its release landed. The cases stand in
// `apps/desktop/test/built-app-presses.test.ts`.
import { type Call, type Evaluate, KEPT, notReached, notSent, type Point, type Standing, standingExpression } from "./built-app-presses";
import { until } from "./waits";

/** A press whose button is still down: the point it pressed, and the release, sent at that point. */
export interface HeldPress {
  at: Point;
  release(): Promise<void>;
}

/** The page's expression that answers whether the page was kept from the last press, which landed elsewhere, leaving the note to hear its release. */
const LANDED_ELSEWHERE = `window.__builtAppPress?.kept === true`;

/** The debugging port's press or release of the main button at `at`, as `BuiltApp#click` sends them; the page reads the main button as held from the press to the release. */
function mainButton(type: "mousePressed" | "mouseReleased", at: Point): Record<string, unknown> {
  return { type, ...at, button: "left", clickCount: 1 };
}

/**
 * A press of the main button at the middle of the element `selector` finds,
 * once the element stands for a press there, enabled and still, sent alone.
 * Where its `pointerdown` landed on another element, the page was kept from
 * it, and it is released, waits again and is sent again, `ms` at most in all.
 * It answers the point it pressed and the release at that point; where the
 * bound passes it throws with `BuiltApp#click`'s words, naming each condition
 * the last read found that did not hold and what each press landed on.
 */
export async function holdPress(call: Call, evaluate: Evaluate, selector: string, ms: number): Promise<HeldPress> {
  const what = "the held press";
  let last: Standing = { unmet: [] };
  const landed: string[] = [];
  const at = await until(
    async () => {
      last = await evaluate<Standing>(standingExpression(selector, false, "left"));
      const point = last.at;
      if (last.unmet.length > 0 || point === undefined) return undefined;
      await call("Input.dispatchMouseEvent", mainButton("mousePressed", point));
      if (!(await evaluate<boolean>(LANDED_ELSEWHERE))) return point;
      // The release goes to the page that was kept from the press, and `KEPT` then ends the note.
      await call("Input.dispatchMouseEvent", mainButton("mouseReleased", point));
      landed.push(String(await evaluate<string | null>(KEPT)));
      return undefined;
    },
    `${what} of ${selector}`,
    { ms, poll: 0, fails: () => (landed.length === 0 ? notSent(what, selector, ms, last.unmet) : notReached(what, selector, ms, landed, last.unmet)) },
  );
  return {
    at,
    release: async () => {
      await call("Input.dispatchMouseEvent", mainButton("mouseReleased", at));
    },
  };
}
