// layer: pty
// The watch's merge beside a removal of the repository that arrives between
// the last look and the start of `gh`, and then waits for a pane's session to
// end (`src/daemon/merge-ask.ts#askMerge`, `src/daemon/work-item-writes.ts`,
// `frame/design.md` S23 of #2218), on the world of `watch-merge-cases.ts` with
// its stand-in for `gh`. The other cases of the merge beside such an act start
// no pane and stand in `daemon-merge-taken-away.test.ts`.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { answerTo } from "./taken-away";
import { CASE_MS, until } from "./waits";
import { atLastRead, merges, readsOn } from "./watch-merge-last-read";

it("asks no merge where the removal comes once the last look let it, and while that removal waits for a session to end (S23)", async () => {
  // It ends too once the case's folder is gone, where the case fails or is cut before it lets the program go.
  const lingers = `trap 'while [ ! -e "$HOLD" ] && [ -e "$HOLD.trapped" ]; do sleep 0.02; done; exit 0' HUP; : > "$HOLD.trapped"; while [ -e "$HOLD.trapped" ]; do sleep 0.05; done`;
  let ended = "";
  const w = await atLastRead({ endWaitMs: CASE_MS, commandFor: () => ({ command: "/bin/sh", args: ["-c", lingers], env: { HOLD: (ended = join(w.made.base, "pane-ends")) } }) });
  const started = await answerTo(w.c, { type: "start", kind: "shell", cols: 80, rows: 24, workItemId: w.second.id });
  if (started.type !== "started") throw new Error(JSON.stringify(started));
  await until(() => (existsSync(`${ended}.trapped`) ? true : undefined), "the pane's program, which ends once the case lets it");
  const answers: { type: string }[] = [];
  // The person's press arrives in the wait between the last look and the start of `gh`, in which the daemon reads the environment `gh` runs with.
  const { writes, repositories } = w.d["parts"];
  const held = writes.held.bind(writes);
  let looked = false;
  writes.held = (id) => {
    const why = held(id);
    if (id === w.first.id && why === null && !looked) {
      looked = true;
      queueMicrotask(() => repositories.removeRepository({ send: (text: string) => answers.push(JSON.parse(text) as { type: string }) } as never, { type: "removeRepository", requestId: 1, id: 1, workItems: [w.first.id, w.second.id], running: { panes: [started.session.id], headless: [] } }));
    }
    return why;
  };
  await readsOn(w);
  expect([looked, merges(w), answers]).toEqual([true, [], []]);
  writeFileSync(ended, "");
  await w.c.until(() => answers[0]);
  expect(answers[0]).toMatchObject({ type: "done" });
  expect(merges(w)).toEqual([]);
});
