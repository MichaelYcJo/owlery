// layer: app
// A delegated merge that GitHub did not make, in the built app (#1641's M11
// and M12): the app's daemon asks the merge of a cleared work item through a
// stand-in for `gh`, which refuses it, and the window raises one
// notification, whose click opens the work item's view with the sentence
// under the pull request and "Merge" pressable, and the line stands under
// "Needs you". The world and the stand-in are those of the daemon's cases
// (`watch-merge-cases.ts`), and the login shell is a stand-in, so nothing
// reaches GitHub and no shell of the person's starts.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { WATCH_ASKS_AGAIN } from "../src/daemon/merge-end";
import type { HookRan } from "../src/daemon/repositories";
import { BuiltApp, STOP_MS } from "./built-app";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { delegated, urlOf } from "./watch-merge-cases";

/** The app of the case. It has a hook of its own, since the one of `watch-merge-cases.ts` has Vitest's 10 s and the stop takes up to `STOP_MS`. The hooks run in the reverse order of their registration, so the app ends before that one removes the world. */
let running: BuiltApp | undefined;
afterEach(async () => {
  const app = running;
  running = undefined;
  await app?.stop();
}, STOP_MS);

const SAYS = "GitHub did not merge the pull request";
const HELD = `Owlery's merge did not go through: gh pr merge exited with code 1: GraphQL: Required status check "check" is expected. ${WATCH_ASKS_AGAIN}`;
const HOOK = "The repository's push hook ran in the repository's main checkout.";

describe("a delegated merge GitHub did not make, in the built app", () => {
  it("raises one notification that says so, whose click opens the view with why under the pull request, where the repository's push hook ran and Merge pressable, and says it on the line under Needs you", async () => {
    // The first pull request's read waits until the window is connected, so the refusal comes after the window's first lists, and the second's check runs.
    const { gh, file, made } = await delegated((files) => {
      files.set("view-held-1");
      files.set("running-2");
      files.set("refuse-1", 'GraphQL: Required status check "check" is expected.');
    });
    // The push of the first pull request's head ran the repository's hook in the main checkout (#2086, S52).
    const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: { head: string }; hookRan?: HookRan }[] }[] };
    const first = store.repositories[0]!.workItems.find(({ id }) => id === 1)!;
    first.hookRan = { commit: first.pullRequest.head, says: HOOK };
    const shell = join(made.base, "login-shell");
    standIn(shell, `if [ ! -t 0 ]; then printf '\\n__owlery_path=%s\\n' '${dirname(gh.gh[0])}:/usr/bin:/bin'; exit 0; fi\nexec sleep 3600`);
    const app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { gh: gh.gh[0], writeRun: (runDir) => writeFileSync(join(runDir, "repositories.json"), JSON.stringify(store), { mode: 0o600 }) });
    running = app;
    const LINE = '#inbox-lines button[data-work-item="1"]';
    await app.click("#nav-inbox");
    await app.until(`document.querySelector('${LINE}') !== null`, "the work item's line");
    const raised = () => app.evaluate<{ title: string; body: string }[]>("window.__notifications.filter(({ title }) => title === 'First work').map(({ title, body }) => ({ title, body }))");
    expect(await raised()).toEqual([]);
    gh.set("view-released-1");
    await app.until(`document.querySelector('${LINE} .says')?.textContent === ${JSON.stringify(SAYS)}`, "the line that says GitHub did not merge the pull request");
    expect(await app.evaluate(`[document.querySelector('${LINE}').closest("ul").previousElementSibling?.querySelector(".word")?.textContent, document.querySelector('${LINE} .state-icon').getAttribute("aria-label")]`)).toEqual(["Needs you", "Needs you"]);
    expect(await raised()).toEqual([{ title: "First work", body: SAYS }]);
    // The same refusal read again tells nothing more, nor does it once a read that found the check running took the hold away and the next set it again.
    const line = (says: boolean) => `(document.querySelector('${LINE} .says')?.textContent === ${JSON.stringify(SAYS)}) === ${String(says)}`;
    const readAgain = async (): Promise<void> => {
      const reads = () => gh.calls().filter((call) => call.includes(` pr view ${urlOf(1)} `)).length;
      const read = reads();
      await app.click("#refresh-lists");
      await until(() => (reads() > read ? true : undefined), "the daemon's read of the pull request again", { read: () => gh.calls() });
      // The button takes no press while its reads run.
      await app.until(`document.getElementById("refresh-lists").getAttribute("aria-busy") === null`, "the lists read again");
    };
    await readAgain();
    gh.set("running-1");
    await readAgain();
    await app.until(line(false), "the line of a pull request whose check runs");
    gh.unset("running-1");
    await readAgain();
    await app.until(line(true), "the line that says the refusal again");
    expect(await raised()).toHaveLength(1);
    await app.evaluate("window.__notifications.find(({ title }) => title === 'First work').onclick()");
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === "First work"`, "the work item's view");
    expect(await app.evaluate(`[document.getElementById("pull-request-held").textContent, document.getElementById("pull-request-act").textContent, document.getElementById("pull-request-act").disabled, document.getElementById("pull-request-push-hooks").textContent]`)).toEqual([HELD, "Merge", false, HOOK]);
    expect(await raised()).toHaveLength(1);
    expect(gh.calls().filter((line) => line.includes(" pr merge "))).toHaveLength(1);
  }, 120_000);
});
