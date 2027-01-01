// layer: app
// The end of a work item's path in the built app (#724, `frame/design.md` H5,
// S18, S19 and S25, on the real path): what happens now, as a chain of the
// daemon's goes through its stages with a stand-in for the agent
// (./role-stand-in.ts), as another window answers a question and lifts a wait,
// and as the daemon ends under a stage. The app starts once, in the
// background, on a temporary repository whose store holds the work items; a
// second client of the daemon stands for the other window. The page notes each
// request it sends (./late-answers.ts), so a case holds that what changes
// while the branch stands asks the daemon for no path. What the nodes say in
// each state is ./path-live.test.ts's.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { ISSUE_FILE, issueRecordText } from "../src/daemon/issue-record";
import type { PickedIssue } from "../src/daemon/issues";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";
import type { Chain } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { crafterRouting, framedFiles, parkedOnAQuestion } from "./chain-roles";
import { OPEN_ISSUE } from "./chain-run";
import { commitAll, TODAY, write } from "./chain-work-item";
import { planNaming } from "./daemon-wait-cases";
import { LATE, lateAnswers } from "./late-answers";
import { pathScene } from "./path-scene";
import { branchedWorktree, temporaryRepository } from "./repositories";
import { type RoleStandIn, roleStandIn } from "./role-stand-in";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const WORK = { id: 1, title: "Greet the reader", records: "1798182901-greet-the-reader" };
const ASKED = { id: 2, title: "Greet in two languages", records: "1798182902-greet-in-two-languages" };
const AFTER = { id: 3, title: "Greet by name", records: "1798182903-greet-by-name" };
const ASKS = "Which language comes first?";

/** The issue `WORK` was picked from, which the plan of `AFTER` is built after. */
const ISSUE: PickedIssue = { number: 7, title: WORK.title, url: "https://github.com/owner/project/issues/7", state: "open", labels: [], assignees: [], updatedAt: "", body: "", author: null, createdAt: "2026-12-14T10:00:00Z", comments: [] };

const STRIP = "#view-detail .approval .path-strip";
/** Each node of a strip as it is drawn: its mark, then its words. */
const nodesOf = (strip: string): string => `[...document.querySelectorAll(${JSON.stringify(`${strip} > .path-nodes > .path-node`)})].map((node) => node.querySelector(".state-icon").className.split(" ").at(-1) + " " + node.querySelector(".path-says").textContent)`;
/** The crafter's place of an approval line: its mark and its note. */
const crafterOf = (detail: string): string => `(() => { const place = document.querySelector(${JSON.stringify(`${detail} .approval .place[data-role="crafter"]`)}); return [place?.className.split(" ")[1], place?.querySelector(".note")?.textContent].join(" "); })()`;

describe("what happens now at the end of a work item's path, in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let roles: RoleStandIn;
  let questionId = 0;
  const { countAnew, quiet, sent } = lateAnswers(() => app);

  const strip = (): Promise<string[]> => app.evaluate(nodesOf(STRIP));
  /** Waits until the strip of the view ends in these nodes, and gives every node it holds then. */
  const endsIn = async (nodes: readonly string[]): Promise<string[]> => {
    let all: string[] = [];
    const holds = async (): Promise<string[] | undefined> => {
      all = await strip();
      return JSON.stringify(all.slice(-nodes.length)) === JSON.stringify(nodes) ? all : undefined;
    };
    return until(holds, `a path that ends in ${nodes.join(", ")}`, { read: () => all });
  };
  const openView = async ({ id, title }: { id: number; title: string }): Promise<void> => {
    await app.click(`#repositories button[data-work-item="${String(id)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
  };
  /** A second client of the daemon: sends `message` and gives the daemon's answer to it. */
  async function elsewhere(message: ClientMessage & { requestId: number }): Promise<ServerMessage> {
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const socket = new WebSocket(`ws://127.0.0.1:${String(port)}`);
    try {
      return await new Promise((resolve, reject) => {
        socket.addEventListener("open", () => {
          socket.send(JSON.stringify({ type: "hello", token }));
          socket.send(JSON.stringify(message));
        });
        socket.addEventListener("error", () => reject(new Error("the daemon refused a second client")));
        socket.addEventListener("message", (event) => {
          const answer = JSON.parse(String(event.data)) as ServerMessage;
          if ("requestId" in answer && answer.requestId === message.requestId) resolve(answer);
        });
      });
    } finally {
      socket.close();
    }
  }
  /** Waits until the stand-in was asked `count` sessions in all, so the next act stands on a session at work. */
  const askedOf = (count: number): Promise<unknown> => until(() => roles.prompts.length >= count || undefined, `${String(count)} sessions asked`, { read: () => roles.prompts.length });

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    const place = async ({ id, title }: { id: number; title: string }) => {
      const at = await branchedWorktree({ folder: made.repo, title, root: made.root });
      return { id, title, branch: at.branch, worktree: at.worktree, createdAt: Date.now() - 60 * 60_000 + id, baseCommit: at.baseCommit, baseBranch: at.baseBranch, pinned: false, muted: false, groupId: null, archivedAt: null, ownsBranch: true };
    };
    const work = await place(WORK);
    write(work.worktree, `agentory/threads/${WORK.records}/${ISSUE_FILE}`, issueRecordText(ISSUE, Date.now()));
    const scene = pathScene(work.worktree, { workItem: WORK.records, branch: work.branch, base: work.baseCommit ?? "", route: { route: "whole", destination: "stop", answered: TODAY } });
    scene.plan(1);
    scene.phase(1);
    const parked = await parkedOnAQuestion({ repo: made.repo, root: made.root, id: ASKED.id, title: ASKED.title, workItem: ASKED.records, asks: ASKS, at: Date.now() - 60_000 });
    questionId = parked.questionId;
    const after = await place(AFTER);
    for (const [file, text] of Object.entries({ ...framedFiles(planNaming("#7")), "routing.md": crafterRouting(after.branch) })) write(after.worktree, `agentory/threads/${AFTER.records}/${file}`, text);
    commitAll(after.worktree, "chore: record the frame of the work item");
    const waits: Chain = { state: "rested", says: "The build waits.", stages: [], since: Date.now(), waits: "prerequisites" };
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems: [work, parked.stored, { ...after, chain: waits }] };
    roles = roleStandIn(made.base, work.worktree, parked.stored.worktree, after.worktree);
    roles.hold(true);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${roles.cli}' '/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const gh = standIn(join(made.base, "gh"), `case "$*" in "api graphql "*"query IssueDone("*) echo '${OPEN_ISSUE}' ;; *) echo "the case answers no other call of gh: $*" >&2; exit 1 ;; esac`);
    const writeRun = (runDir: string): void => {
      mkdirSync(runDir, { recursive: true });
      writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 4, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] }), { mode: 0o600 });
    };
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { writeRun, gh });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.evaluate(LATE);
  }, 120_000);

  afterAll(async () => {
    roles?.stop();
    await app?.stop();
    made?.remove();
  }, STOP_MS);
  afterEach(...atRestAfterFailure(() => app));

  it("names the stage at work until it ends in its step, and asks for the path only where the branch moved (S18, S25)", async () => {
    await openView(WORK);
    expect(await endsIn(["finished Plan 1 phase", "finished Phase 1"])).toHaveLength(2);
    await app.until(`${crafterOf("#view-detail")} === "finished 1 phase"`, "the phases counted in the crafter's place");
    expect(await elsewhere({ type: "startInspection", requestId: 1, workItemId: WORK.id })).toMatchObject({ type: "inspectionStarted" });
    await askedOf(1);
    expect(await endsIn(["working Reviewing"])).toEqual(["finished Plan 1 phase", "finished Phase 1", "working Reviewing"]);
    // A list that changes nothing of the branch draws the end anew and asks for no path.
    await quiet("readPath");
    await countAnew();
    for (const title of ["Greet by surname", AFTER.title]) {
      expect(await elsewhere({ type: "renameWorkItem", requestId: 2, id: AFTER.id, title, branch: false })).toMatchObject({ type: "done" });
      await app.until(`document.querySelector('#repositories button[data-work-item="${String(AFTER.id)}"]').textContent.includes(${JSON.stringify(title)})`, `the list with ${title}`);
    }
    expect([(await strip()).at(-1), (await sent("readPath")).length]).toEqual(["working Reviewing", 0]);
    // The preview says the same, on marks and not on buttons.
    await app.click("#nav-inbox");
    await app.click(`#inbox-lines button[data-work-item="${String(WORK.id)}"]`);
    const PREVIEW = "#inbox-preview-detail";
    await app.until(`${nodesOf(`${PREVIEW} .path-strip`)}.at(-1) === "working Reviewing" && ${crafterOf(PREVIEW)} === "finished 1 phase"`, "the preview with the stage at work");
    expect(await app.evaluate(`document.querySelectorAll("${PREVIEW} .path-node > button").length`)).toBe(0);

    await openView(WORK);
    roles.hold(false);
    // The review ended in its step, and the chain went on through the run of the tests and the inspection to its rest.
    expect(await endsIn(["finished Review 1 no problem", "finished Tests passed", "finished Inspection cleared"])).toHaveLength(5);
    roles.hold(true);
  });

  it("asks the person's question until another window answers it, and then says who has the work (S19)", async () => {
    const before = roles.prompts.length;
    await openView(ASKED);
    // The record of a question the work is parked with names no step it was asked at, so it stands in the group without an order.
    expect(await endsIn([`waiting Needs you ${ASKS}`])).toEqual(["stack Order unknown 1 step, 1 question open", `waiting Needs you ${ASKS}`]);
    expect(await elsewhere({ type: "answerQuestions", requestId: 1, workItemId: ASKED.id, answers: [{ questionId, answer: "Korean" }] })).toMatchObject({ type: "done" });
    await askedOf(before + 1);
    expect(await endsIn(["working Reviewing"])).toEqual(["stack Order unknown 1 step", "working Reviewing"]);
  });

  it("names the work a build waits for, opens it at a press, goes on once another window lifts the wait, and says that the work stopped once the daemon that ran it is gone (S19, S25)", async () => {
    const before = roles.prompts.length;
    await openView(AFTER);
    const waits = "waiting Waits for “Greet the reader”";
    expect(await endsIn([waits])).toEqual(["finished Plan 1 phase", waits]);
    await app.click(`${STRIP} .path-node.waiting > .press`);
    await app.until(`document.getElementById("view-title").textContent === "Greet the reader"`, "the view of the work it waits for");
    await openView(AFTER);
    expect(await elsewhere({ type: "startBuildWithout", requestId: 1, workItemId: AFTER.id, issues: [7], grounds: "That work is done elsewhere." })).toMatchObject({ type: "done" });
    await askedOf(before + 1);
    expect(await endsIn(["working Building phase 1"])).toEqual(["finished Plan 1 phase", "working Building phase 1"]);
    expect(await app.evaluate(crafterOf("#view-detail"))).toBe("working Phase 1 of 1");

    // The daemon ends under the stage, and the next one, which the window starts, starts the stage again and finds no agent that answers.
    roles.refuse();
    const first = app.daemonPid() as number;
    process.kill(first, "SIGKILL");
    await until(() => (app.daemonPid() === first ? undefined : app.daemonPid()), "the daemon the window started next");
    await app.until(`document.querySelector('#repositories button[data-work-item="${String(AFTER.id)}"]') !== null`, "the lists of the next daemon");
    await openView(AFTER);
    expect(await endsIn(["waiting Stopped while building phase 1"])).toEqual(["finished Plan 1 phase", "waiting Stopped while building phase 1"]);
  });
});
