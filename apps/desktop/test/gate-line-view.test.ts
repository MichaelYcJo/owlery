// layer: app
// The gate's line at a work item's view's foot in the built app, while the
// daemon's chain runs the checks of the work item's inspector module (#768),
// and the line of a session beside it, with its whole prompt behind a press
// (#2004). No daemon of today starts a session with no role, so the window
// hears of the sessions through its own socket, as from its daemon.
// It starts the app once, in the background, on a temporary repository whose
// main branch holds the records root, a workflow that names the inspector
// module `m`, and `m`, whose checks are the broad gate and then `lint`, with a
// command for each in `config.json`. The broad gate's command waits for a
// file, then passes. `lint`'s prints a line, waits for another file, then
// exits with 1. The run folder stores one work item on a branch of its own,
// whose records hold its routing, of a route that takes no review round, with its
// chain stored `running`, as the daemon's end leaves one. So the daemon starts
// that chain again at its start, from the records, and the chain owes the
// gate. The login shell is a script that names a script CLI, so no real
// `claude` runs: the chain stops at `lint`'s failure, before the inspection.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import type { ServerMessage } from "../src/shared/protocol";
import { MARKER } from "../src/shared/protocol-repository";
import type { HeadlessInfo } from "../src/shared/protocol-sessions";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { BUNDLE, MODULE_M } from "./chain-command-run";
import { TODAY, commitAll, write } from "./chain-work-item";
import { pressRefresh } from "./refresh-press";
import { branchedWorktree, temporaryRepository, writeStore } from "./repositories";
import { standIn } from "./stand-ins";

/** The work item's title and the folder of its records. */
const TITLE = "Check the greeting";
const RECORDS = "1795400740-check-the-greeting";

/** The gate's line as the page draws it: the words before the command, the command, the state's word beside the mark, each button's words and title, the sentence under the line and what the command printed under it, or null where no gate's line stands. */
interface Drawn {
  head: string;
  command: string;
  state: string;
  buttons: [string, string][];
  answer: string;
  printed: string | null;
}

describe("the gate's line in the built app, under a module whose checks are the broad gate and lint", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  /** The files the two commands wait for, and the commands. */
  let broadPasses = "";
  let lintEnds = "";
  let broad = "";
  let lint = "";

  /** The gate's line of the view in front, as `Drawn` reads it. */
  const drawn = (): Promise<Drawn | null> =>
    app.evaluate(`(() => {
      const line = document.querySelector("#view-chain li.gate");
      if (!line) return null;
      const command = line.querySelector(".command").textContent;
      const prompt = line.querySelector(".prompt").textContent;
      return { head: prompt.slice(0, prompt.length - command.length).trim(), command, state: line.querySelector(".state:not(.state-icon)").textContent, buttons: [...line.querySelectorAll("button")].map((button) => [button.textContent, button.title]), answer: line.querySelector(".answer").textContent, printed: line.querySelector(".error-output")?.textContent ?? null };
    })()`);
  /** The expression that is true while the gate's line says the words and the state given. */
  const says = (head: string, state: string): string => `(() => { const line = document.querySelector("#view-chain li.gate"); return Boolean(line) && line.querySelector(".prompt").textContent.startsWith(${JSON.stringify(`${head} `)}) && line.querySelector(".state:not(.state-icon)").textContent === ${JSON.stringify(state)}; })()`;

  /** A session of the work item with no role, whose prompt is the person's own words, at work but for the fields given. */
  const session = (fields: Partial<HeadlessInfo> = {}): HeadlessInfo => ({ id: 1_000, workItemId: 1, prompt: "Read the greeting", state: "working", answer: "", error: null, usage: null, startedAt: 1_234, errorOutput: "", stopped: null, role: null, accountId: 0, ...fields });
  /** Gives the window a message as from its daemon: it comes to the socket the refresh's request of `beforeAll` went out on. */
  const told = (message: ServerMessage): Promise<unknown> => app.evaluate(`window.__socket.dispatchEvent(new MessageEvent("message", { data: ${JSON.stringify(JSON.stringify(message))} }))`);

  beforeAll(async () => {
    made = temporaryRepository();
    broadPasses = join(made.base, "broad-passes");
    lintEnds = join(made.base, "lint-ends");
    broad = `until [ -e '${broadPasses}' ] || [ ! -d '${made.base}' ]; do sleep 0.1; done`;
    lint = `echo lint ran; until [ -e '${lintEnds}' ] || [ ! -d '${made.base}' ]; do sleep 0.1; done; exit 1`;
    // The main branch: the records root, the workflow `mine` that names the module `m`, and `m`, whose checks are the broad gate and then `lint`.
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": broad, "Heavy commands": { lint }, Workflow: "mine" }, null, 2)}\n`);
    const owlChain = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as object;
    write(made.repo, "agentory/workflows/mine.json", JSON.stringify({ ...owlChain, workflow: "mine", inspector: "m" }));
    write(made.repo, "agentory/inspectors/m.json", JSON.stringify({ ...MODULE_M, checks: [...MODULE_M.checks, { name: "lint", command: { config: "lint" } }] }));
    write(made.repo, "agentory/inspectors/m/guide.md", "# The guide of m\n");
    write(made.repo, "agentory/inspectors/m/record.md", "# The record of m\n");
    commitAll(made.repo, "chore: add the place for work records and the module m");
    // The work item's branch: its routing, in a commit of its own as a chain commits it, of the inspection alone, so the chain owes the gate after no round and hands no failed check to a crafter's pass (#147).
    const at = await branchedWorktree({ folder: made.repo, title: TITLE, root: made.root });
    write(at.worktree, `agentory/threads/${RECORDS}/routing.md`, routingText(RECORDS, at.branch, TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
    commitAll(at.worktree, "chore: declare the work item's routing");
    // The daemon runs the CLI at its start, to read its version, and starts no session of it here.
    const cli = standIn(join(made.base, "cli"), `if [ "$*" = "--version" ]; then echo '2.1.330 (Claude Code)'; exit 0; fi\nexit 1`);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const place = { id: 1, title: TITLE, createdAt: Date.now() - 60 * 60_000, worktree: at.worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true };
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        writeRun: (runDir) => {
          writeStore(runDir, made.repo, [place]);
          // The chain as the daemon's end left it: `running`, so the next daemon starts it again from the records.
          const file = join(runDir, "repositories.json");
          const store = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { chain: unknown }[] }[] };
          for (const item of store.repositories[0]?.workItems ?? []) item.chain = { state: "running", says: "Owlery is reading the work item's records.", stages: [], since: Date.now() - 60_000 };
          writeFileSync(file, JSON.stringify(store), { mode: 0o600 });
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click(`#repositories button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(TITLE)}`, `the view of ${TITLE}`);
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (said) { window.__socket = this; WebSocket.prototype.send = send; send.call(this, said); }; })()`);
    await pressRefresh(app, "page");
  }, 120_000);

  afterAll(async () => {
    // A command still waiting for its file ends with the app.
    writeFileSync(broadPasses, "");
    writeFileSync(lintEnds, "");
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("names the check that runs, with its command and Stop, says Broad gate for the broad gate, and names the check that failed, with the failure's sentence and Show output, which shows what its command printed (acceptance row 13 of #768), and leaves the keyboard on Stop, the check's and a session's, over a draw of the same run, and on nothing where one draw puts the next check's Stop in its place (#1855's K6)", async () => {
    await app.until(says("Broad gate", "working"), "the broad gate's line at work");
    expect(await drawn()).toEqual({ head: "Broad gate", command: broad, state: "working", buttons: [["Stop", "Stop the command of the broad gate"]], answer: "", printed: null });

    // A draw while the same command runs leaves the keyboard on its "Stop", and one while a session works on that session's. The list is drawn again only where a line of it changed, so the window hears of a session.
    const stop = `#view-chain li.gate button[data-answer="gate:stop"]`;
    const onStop = `document.activeElement === document.querySelector('${stop}')`;
    const hold = (selector: string): Promise<unknown> => app.evaluate(`(() => { window.__held = document.querySelector('${selector}'); window.__held.focus(); })()`);
    await hold(stop);
    await told({ type: "headless", headless: session() });
    expect(await app.evaluate(`[window.__held.isConnected, ${onStop}]`)).toEqual([false, true]);
    const stopSession = "#view-chain li:not(.gate) button";
    await hold(stopSession);
    await told({ type: "headless", headless: session({ answer: "It greets." }) });
    expect(await app.evaluate(`[window.__held.isConnected, document.activeElement === document.querySelector('${stopSession}')]`)).toEqual([false, true]);
    await told({ type: "headlessDropped", id: session().id });

    // The person presses "Stop", thinks better of it and lets go beside it. The broad gate passes and lint starts meanwhile, so the one draw at the release puts lint's "Stop" in the place of the broad gate's, and an Enter pressed then stops no command the person has not seen.
    await app.evaluate(`(() => { const parse = JSON.parse; window.__lintRuns = false; JSON.parse = (...from) => { const read = parse(...from); if (read?.workItems?.some((item) => item.chain?.stages.some((stage) => stage.gate?.check === "lint" && stage.state === "working"))) window.__lintRuns = true; return read; }; window.__restore = () => { JSON.parse = parse; }; })()`);
    await app.press(stop);
    expect(await app.evaluate(onStop)).toBe(true);
    writeFileSync(broadPasses, "");
    await app.until(`window.__lintRuns`, "the daemon's lists with lint at work, while the button is down");
    expect((await drawn())?.head).toBe("Broad gate");
    const beside = await app.evaluate<{ x: number; y: number }>(`(() => { const box = document.getElementById("view-title").getBoundingClientRect(); return { x: box.left + 2, y: box.top + box.height / 2 }; })()`);
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...beside, button: "left", buttons: 1 });
    await app.rawInput("Input.dispatchMouseEvent", { type: "mouseReleased", ...beside, button: "left", clickCount: 1 });
    await app.evaluate(`window.__restore()`);
    await app.until(says("lint", "working"), "lint's line at work");
    expect(await app.evaluate(`document.activeElement === document.body`)).toBe(true);
    expect(await drawn()).toEqual({ head: "lint", command: lint, state: "working", buttons: [["Stop", "Stop the command of the check lint"]], answer: "", printed: null });

    writeFileSync(lintEnds, "");
    await app.until(says("lint", "failed"), "lint's line failed");
    expect(await drawn()).toEqual({ head: "lint", command: lint, state: "failed", buttons: [["Show output", "Show what the command of the check lint printed"]], answer: "In the work item's worktree, with the files there that git ignores, the command exited with code 1.", printed: null });
    // The chain's sentence names the check too. The daemon sends the failed stage first, and the sentence in a later `inbox`, once it has removed the run's folder and judged what follows the failure (`src/daemon/daemon-gate.ts`), so the sentence is waited for as the line is.
    await app.until(`document.getElementById("inspection-says").textContent.includes("The check lint failed: in the work item's worktree, with the files there that git ignores, the command exited with code 1.")`, "the chain's sentence of lint's failure");

    await app.click(`#view-chain li.gate button[data-answer="gate:output"]`);
    await app.until(`document.querySelector("#view-chain li.gate .error-output")?.textContent === "lint ran\\n"`, "what lint printed under its line");
    expect((await drawn())?.printed).toBe("lint ran\n");
    // The press put the keyboard on the button, and the drawing that brought the text left it on the button drawn anew (#1855).
    expect(await app.evaluate(`document.activeElement === document.querySelector('#view-chain li.gate button[data-answer="gate:output"]')`)).toBe(true);
  });

  it("says the words of a session with no role on one line, cut with an ellipsis, and shows its whole prompt under the line at a press of Show prompt, with its line breaks and to be selected, inside a list that scrolls; the prompt, the list's scroll and the keyboard stay while the answer grows and the session ends, and the next press takes the prompt away (A3 to A5 of #2004)", async () => {
    const prompt = Array.from({ length: 40 }, (_, at) => `Line ${String(at + 1)} of what the session was asked about the greeting of the page, which is long.`).join("\n");
    const line = "#view-chain li:not(.gate)";
    const show = `${line} button[data-keyboard^="session-prompt "]`;
    /** What the session's line draws: its buttons, whether its name stands on one line and is cut, what stands under the line in order, and whether the keyboard is on the prompt's button. */
    const drawnSession = (): Promise<unknown> =>
      app.evaluate(`(() => {
        const item = document.querySelector(${JSON.stringify(line)});
        const name = item.querySelector(".session-name");
        const style = getComputedStyle(name);
        return { name: name.textContent, oneLine: name.getBoundingClientRect().height < 2 * parseFloat(style.fontSize), cut: name.scrollWidth > name.clientWidth && style.textOverflow === "ellipsis", buttons: [...item.querySelectorAll("button")].map((button) => button.textContent), under: [...item.children].slice(1).map((part) => [part.className, part.textContent]), keyboard: document.activeElement === document.querySelector(${JSON.stringify(show)}) };
      })()`);
    const base = { name: prompt, oneLine: true, cut: true };
    await told({ type: "headless", headless: session({ prompt }) });
    expect(await drawnSession()).toEqual({ ...base, buttons: ["Stop", "Show prompt"], under: [["answer", ""]], keyboard: false });

    await app.click(show);
    expect(await drawnSession()).toEqual({ ...base, buttons: ["Stop", "Hide prompt"], under: [["whole-prompt", prompt], ["answer", ""]], keyboard: true });
    // Forty lines of the prompt stand as forty rows at least, the person can select them, and the list keeps its greatest height and scrolls.
    expect(
      await app.evaluate(`(() => {
        const list = document.getElementById("view-chain");
        const whole = list.querySelector(".whole-prompt");
        list.scrollTop = 200;
        return { rows: whole.getBoundingClientRect().height >= 40 * parseFloat(getComputedStyle(whole).fontSize), select: getComputedStyle(whole).userSelect, bound: list.getBoundingClientRect().height <= 0.4 * list.parentElement.getBoundingClientRect().height + 1, scroll: list.scrollTop };
      })()`),
    ).toEqual({ rows: true, select: "text", bound: true, scroll: 200 });

    await told({ type: "headless", headless: session({ prompt, answer: "It greets." }) });
    expect(await drawnSession()).toEqual({ ...base, buttons: ["Stop", "Hide prompt"], under: [["whole-prompt", prompt], ["answer", "It greets."]], keyboard: true });
    await told({ type: "headless", headless: session({ prompt, state: "finished", answer: "It greets the page." }) });
    expect(await drawnSession()).toEqual({ ...base, buttons: ["Hide prompt"], under: [["whole-prompt", prompt], ["answer", "It greets the page."]], keyboard: true });
    expect(await app.evaluate(`document.getElementById("view-chain").scrollTop`)).toBe(200);

    // The person scrolls back up to the button, which stands above the prompt.
    await app.evaluate(`document.getElementById("view-chain").scrollTop = 0`);
    await app.click(show);
    expect(await drawnSession()).toEqual({ ...base, buttons: ["Show prompt"], under: [["answer", "It greets the page."]], keyboard: true });
    await told({ type: "headlessDropped", id: session().id });
  });

  it("opens the prompt at a press of Show prompt that a session's message, or the dropping of another session, arrives under, and draws what the message changed after the release (#2004)", async () => {
    const line = `#view-chain li:has(button[data-keyboard="stop-session 1000"])`;
    const show = `${line} button[data-keyboard^="session-prompt "]`;
    const ended = session({ id: 999, state: "finished" });
    /** The words of the prompt's button and what stands under the session's line, and how many sessions' lines stand. */
    const read = (): Promise<unknown> => app.evaluate(`(() => { const item = document.querySelector(${JSON.stringify(line)}); return [item.querySelector(${JSON.stringify(`button[data-keyboard^="session-prompt "]`)}).textContent, [...item.children].slice(1).map((part) => part.textContent), document.querySelectorAll("#view-chain li:not(.gate)").length]; })()`);
    await told({ type: "headless", headless: ended });
    await told({ type: "headless", headless: session() });

    const opens = await app.press(show);
    await told({ type: "headless", headless: session({ answer: "It greets." }) });
    expect(await read()).toEqual(["Show prompt", [""], 2]);
    await opens.release();
    await app.until(`document.querySelector(${JSON.stringify(show)}).textContent === "Hide prompt" && document.querySelector(${JSON.stringify(`${line} .answer`)}).textContent === "It greets."`, "the prompt open and the answer drawn after the release");
    expect(await read()).toEqual(["Hide prompt", ["Read the greeting", "It greets."], 2]);

    const hides = await app.press(show);
    await told({ type: "headlessDropped", id: ended.id });
    expect(await read()).toEqual(["Hide prompt", ["Read the greeting", "It greets."], 2]);
    await hides.release();
    await app.until(`document.querySelector(${JSON.stringify(show)}).textContent === "Show prompt" && document.querySelectorAll("#view-chain li:not(.gate)").length === 1`, "the prompt taken away and the dropped session's line gone after the release");
    await told({ type: "headlessDropped", id: session().id });
  });
});
