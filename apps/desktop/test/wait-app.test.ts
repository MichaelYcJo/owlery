// layer: app
// The wait of a work item's chain in the built app (#1248, the run on the
// real path for the issue's first three items). It starts the app once, in
// the background, on a temporary repository whose store holds two work items,
// each framed with a plan that waits for issues Owlery holds no work item
// for, and each chain at rest on that wait. The case presses what a person
// presses, and a second client of the daemon stands for another window. The
// stand-in for `gh` answers each read of an issue with an open one that nothing
// closes, so no wait ends by GitHub. The
// CLI is a script that fails every session, so a chain that starts stops at
// its build and no agent runs.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { START_WITHOUT_SUBJECT } from "../src/daemon/chain/record-names";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { crafterRouting, framedFiles } from "./chain-roles";
import { OPEN_ISSUE } from "./chain-run";
import { commitAll, write } from "./chain-work-item";
import { planNaming } from "./daemon-wait-cases";
import { newest } from "./daemon-route-commit-cases";
import { branchedWorktree, temporaryRepository, writeStore } from "./repositories";
import { type RoleStandIn, roleStandIn } from "./role-stand-in";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const FREED = { id: 1, title: "Greet without that work", records: "1798182901-greet-without-that-work", after: "#7 #8 #9" };
const HALTED = { id: 2, title: "Greet some other day", records: "1798182902-greet-some-other-day", after: "#7 #8" };
const GROUNDS = "That work is done in another repository.";
const says = (issue: number): string => `Owlery holds no work item for #${String(issue)} on \`main\``;

type Answer = Extract<ServerMessage, { type: "done" | "error" }>;
type Ready = Extract<ServerMessage, { type: "ready" }>;

describe("the wait of a chain in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let roles: RoleStandIn;
  const worktrees = new Map<number, string>();

  /** The place at the view's foot as a person sees it: its sentence, its issues and the buttons shown, or null where none stands. */
  const place = (): Promise<{ says: string; issues: string[]; buttons: string[]; refusal: string } | null> =>
    app.evaluate(`(() => {
      const place = document.getElementById("view-wait");
      if (!place.checkVisibility()) return null;
      const seen = (selector) => [...place.querySelectorAll(selector)].filter((each) => each.checkVisibility()).map((each) => each.textContent);
      return { says: seen("#wait-says")[0] ?? "", issues: seen("#wait-issues li"), buttons: seen("button"), refusal: document.getElementById("wait-refusal").textContent };
    })()`);
  /** The open dialog: each row's words with whether it is checked and can be, what changed, the grounds, the refusal, whether Start is on, and the element with the keyboard. */
  const dialog = (): Promise<{ rows: [string, boolean, boolean][]; changed: string; why: string; error: string; on: boolean; focus: string }> =>
    app.evaluate(`(() => {
      const text = (id) => document.getElementById(id).textContent;
      return {
        rows: [...document.querySelectorAll("#without-issues li")].map((row) => [row.textContent, row.querySelector("input").checked, !row.querySelector("input").disabled]),
        changed: text("without-changed"), why: document.getElementById("without-why").value, error: text("without-error"),
        on: !document.getElementById("without-submit").disabled, focus: document.activeElement.id,
      };
    })()`);
  /** A second client of the daemon at its hello: asks what `message` holds, where it holds one, and answers with the first message `take` takes. */
  async function second<T>(take: (message: ServerMessage) => T | undefined, message?: ClientMessage): Promise<T> {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${port}`);
    try {
      return await new Promise<T>((resolve, reject) => {
        socket.addEventListener("open", () => {
          socket.send(JSON.stringify({ type: "hello", token }));
          if (message !== undefined) socket.send(JSON.stringify(message));
        });
        socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")));
        socket.addEventListener("message", (event) => {
          const taken = take(JSON.parse(String(event.data)) as ServerMessage);
          if (taken !== undefined) resolve(taken);
        });
      });
    } finally {
      socket.close();
    }
  }
  const elsewhere = (message: ClientMessage): Promise<Answer> => second((answer) => (answer.type === "done" || answer.type === "error" ? answer : undefined), message);
  const chainOf = async (id: number): Promise<Chain | null> => (await second<Ready>((message) => (message.type === "ready" ? message : undefined))).workItems.find((workItem) => workItem.id === id)?.chain ?? null;
  const openView = async ({ id, title }: { id: number; title: string }): Promise<void> => {
    await app.click(`#repositories button[data-work-item="${String(id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
  };
  const listed = (count: number): Promise<void> => app.until(`document.querySelectorAll("#wait-issues li").length === ${String(count)} && document.getElementById("view-wait").checkVisibility()`, `the place with ${String(count)} issues`);
  const openDialog = async (): Promise<void> => {
    await app.click("#wait-without");
    await app.until(`document.getElementById("without-dialog").open`, "the dialog of Start without…");
  };

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    const places: Parameters<typeof writeStore>[2][number][] = [];
    for (const { id, title, records, after } of [FREED, HALTED]) {
      const at = await branchedWorktree({ folder: made.repo, title, root: made.root });
      const files = { ...framedFiles(planNaming(after)), "routing.md": crafterRouting(at.branch) };
      for (const [file, text] of Object.entries(files)) write(at.worktree, `agentory/threads/${records}/${file}`, text);
      commitAll(at.worktree, "chore: record the frame of the work item");
      worktrees.set(id, at.worktree);
      places.push({ id, title, createdAt: Date.now() - id * 60_000, worktree: at.worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch: at.branch, ownsBranch: true });
    }
    roles = roleStandIn(made.base, made.base);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${roles.cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const writeRun = (runDir: string): void => {
      mkdirSync(runDir, { recursive: true });
      writeStore(runDir, made.repo, places);
      const file = join(runDir, "repositories.json");
      const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { chain: unknown }[] }[] };
      for (const item of stored.repositories[0]?.workItems ?? []) item.chain = { state: "rested", says: "The build waits.", stages: [], since: Date.now(), waits: "prerequisites" };
      writeFileSync(file, JSON.stringify(stored), { mode: 0o600 });
    };
    const gh = standIn(join(made.base, "gh"), `case "$*" in "api graphql "*"query IssueDone("*) echo '${OPEN_ISSUE}' ;; *) echo "the case answers no other call of gh: $*" >&2; exit 1 ;; esac`);
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun, gh });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    roles?.stop();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("lists what the build waits for, and takes one issue out with grounds typed before another window took a second one, in one commit of the plan and the routing (S1, S2)", async () => {
    await openView(FREED);
    await listed(3);
    expect(await place()).toEqual({ says: "The build waits for the work it is built after.", issues: [7, 8, 9].map(says), buttons: ["Start without…", "Stop"], refusal: "" });
    // The place says the chain's sentence, so the inspection's foot does not say it twice.
    expect(await app.evaluate(`document.getElementById("inspection-says").textContent`)).toBe("");
    await openDialog();
    expect(await dialog()).toEqual({ rows: [7, 8, 9].map((issue) => [says(issue), true, true]), changed: "", why: "", error: "", on: false, focus: "without-why" });
    await app.type("#without-why", GROUNDS);
    await app.click('#without-issues input[data-issue="8"]');
    expect(await elsewhere({ type: "startBuildWithout", requestId: 1, workItemId: FREED.id, issues: [9], grounds: "Another window took it." })).toMatchObject({ type: "done" });
    await app.until(`document.querySelectorAll("#without-issues li").length === 2`, "the dialog's list without #9");
    expect(await dialog()).toEqual({ rows: [[says(7), true, true], [says(8), false, true]], changed: "The build no longer waits for #9.", why: GROUNDS, error: "", on: true, focus: "" });
    await app.click("#without-submit");
    await app.until(`!document.getElementById("without-dialog").open`, "the dialog closed");
    await listed(1);
    expect((await place())?.issues).toEqual([says(8)]);
    const worktree = worktrees.get(FREED.id) ?? "";
    const directory = `agentory/threads/${FREED.records}`;
    expect(newest(worktree)).toMatchObject({ subject: START_WITHOUT_SUBJECT, paths: [`${directory}/frame/plan.md`, `${directory}/routing.md`] });
    expect(readFileSync(join(worktree, directory, "frame/plan.md"), "utf8")).toContain("build-after: #8\n");
    expect(readFileSync(join(worktree, directory, "routing.md"), "utf8")).toMatch(/by the person, in the work item's view: the build starts without waiting for #7\. Grounds: That work is done in another repository\./u);
  });

  it("starts the chain where the person takes the last issue out, with the keyboard alone (S3)", async () => {
    await app.evaluate(`document.getElementById("wait-without").focus()`);
    await app.key("#wait-without", KEYS.Enter);
    await app.until(`document.getElementById("without-dialog").open`, "the dialog of Start without…");
    await app.type("#without-why", GROUNDS);
    await app.key("#without-why", KEYS.Enter);
    await app.until(`!document.getElementById("without-dialog").open && document.getElementById("view-wait").hidden`, "the dialog closed and the place gone");
    // The stand-in fails the build's session, so the chain that started stops at that stage.
    const chain = await until(async () => {
      const read = await chainOf(FREED.id);
      return read?.state === "stopped" ? read : undefined;
    }, "the chain that started, stopped at its build");
    expect(chain.stages.map(({ kind }) => kind)).toEqual(["build"]);
    expect(await app.evaluate(`document.activeElement.id`)).toBe("view-facts");
  });

  it("stops the chain at Stop, offers Continue chain in its place, whose press rests the chain on the wait again, and sends the person no notice of their own press (S10)", async () => {
    await openView(HALTED);
    await listed(2);
    await app.evaluate(`document.getElementById("wait-stop").focus()`);
    await app.key("#wait-stop", KEYS.Enter);
    await app.until(`document.getElementById("view-wait").hidden`, "the place gone");
    expect(await app.evaluate(`document.getElementById("inspection-says").textContent`)).toMatch(/^A person stopped the chain on \d{4}-\d{2}-\d{2}\. It waited for the work its build is built after: #7 and #8\.$/u);
    expect(await app.evaluate(`document.activeElement.id`)).toBe("view-facts");
    expect(await app.evaluate(`document.querySelector("#view-inspection .new-inspection button").textContent`)).toBe("Continue chain");
    await app.click("#view-inspection .new-inspection button");
    await listed(2);
    expect(await app.evaluate(`document.querySelector("#view-inspection .new-inspection").hidden`)).toBe(true);
    // The window raised none for its own press while the view was in front, nor for one of another window while another view is.
    await openView(FREED);
    expect(await elsewhere({ type: "stopWaiting", requestId: 1, workItemId: HALTED.id })).toMatchObject({ type: "done" });
    await openView(HALTED);
    await app.until(`document.querySelector("#view-inspection .new-inspection button").checkVisibility()`, "Continue chain");
    expect(await app.evaluate(`window.__notifications.filter(({ title }) => title === ${JSON.stringify(HALTED.title)})`)).toEqual([]);
    await app.click("#view-inspection .new-inspection button");
    await listed(2);
  });

  it("says why a word was refused where another window took its issue under the press, with the list that is left and the grounds as typed (S5)", async () => {
    await openDialog();
    await app.type("#without-why", GROUNDS);
    await app.click('#without-issues input[data-issue="8"]');
    // The window holds its draws while the mouse is down, so the press sends the issue the person read.
    const held = await app.press("#without-submit");
    expect(await elsewhere({ type: "startBuildWithout", requestId: 1, workItemId: HALTED.id, issues: [7], grounds: "Another window took it." })).toMatchObject({ type: "done" });
    await until(async () => ((await chainOf(HALTED.id))?.waitsFor?.length === 1 ? true : undefined), "the daemon's list without #7");
    await held.release();
    await app.until(`document.getElementById("without-error").textContent !== ""`, "the refusal");
    const refused = await dialog();
    expect(refused).toMatchObject({ rows: [[says(8), false, true]], changed: "The build no longer waits for #7.", why: GROUNDS, on: false });
    expect(refused.error).toMatch(/^Nothing was written: .*plan\.md does not name #7 among the work its build is built after\.$/u);
    await app.click("#without-cancel");
    await app.until(`!document.getElementById("without-dialog").open`, "the dialog closed");
    await listed(1);
  });

  it("says that the wait is over where it ends under the open dialog, with the grounds as typed and Start off, and why nothing was stopped where it ends under a press of Stop (S7, S11)", async () => {
    await openDialog();
    await app.type("#without-why", GROUNDS);
    expect(await elsewhere({ type: "stopWaiting", requestId: 1, workItemId: HALTED.id })).toMatchObject({ type: "done" });
    await app.until(`document.getElementById("without-changed").textContent !== ""`, "what changed");
    expect(await dialog()).toMatchObject({ rows: [[says(8), true, false]], changed: "The chain no longer waits for this work, so nothing is left to start without.", why: GROUNDS, on: false, focus: "without-why" });
    await app.click("#without-cancel");
    await app.until(`!document.getElementById("without-dialog").open`, "the dialog closed");
    // The button that opened the dialog is gone, so the keyboard stands in the column it was in.
    await app.until(`document.activeElement.id === "view-facts"`, "the keyboard in the right column");
    await app.click("#view-inspection .new-inspection button");
    await listed(1);
    // The window holds its draws while the mouse is down, so the press reaches a button whose wait another window ended meanwhile.
    const held = await app.press("#wait-stop");
    expect(await elsewhere({ type: "stopWaiting", requestId: 1, workItemId: HALTED.id })).toMatchObject({ type: "done" });
    await held.release();
    await app.until(`document.getElementById("wait-refusal").textContent !== ""`, "the refusal");
    expect(await place()).toEqual({ says: "", issues: [], buttons: [], refusal: "Nothing was stopped: the chain waits neither for its request nor for the work its build is built after." });
  });
});
