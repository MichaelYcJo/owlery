// layer: app
// The control that opens a work item's pull request in the built app
// (`src/renderer/open-pull-request.ts`, H7 of #64), and the control that
// retries a stopped pull request stage in its place
// (`src/renderer/pull-request-retry.ts`, #1374), and the sentence that stands
// with no button on the direct route (#2064): the app started in the
// background on a temporary repository with a bare remote of its own, whose
// login shell names a stand-in for `gh` first on its PATH, so a press pushes
// to that remote and opens its pull request at the stand-in, and nothing
// reaches GitHub. Its daemon's run folder is the case's own.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { NO_RECORDS } from "../src/shared/new-inspection";
import type { Chain } from "../src/shared/protocol-chain";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { commitInspection } from "./chain-roles";
import { bareRemote, ghStandIn, type GhStandIn } from "./chain-run";
import { type Cleanups } from "./chain-work-item";
import { client } from "./daemon-run";
import { commitFile, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

describe("the control that opens a work item's pull request in the built app", () => {
  const cleanups: Cleanups = [];
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let remote: string;
  let gh: GhStandIn;
  let clearedAt: string;
  let stoppedAt: string;
  let stoppedWorktree: string;
  let directWorktree: string;
  const heads: Record<string, string> = {};

  /** Opens the view of a work item by a click on its line in the inbox. */
  async function openView(workItemId: number, title: string): Promise<void> {
    await app.click("#nav-inbox");
    await app.until(`document.getElementById("inbox-screen").hidden === false && document.querySelector('#inbox-lines button[data-work-item="${String(workItemId)}"]') !== null`, `the inbox with the line of ${title}`);
    await app.click(`#inbox-lines button[data-work-item="${String(workItemId)}"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(title)}`, `the view of ${title}`);
  }

  /** The branches the bare remote holds, each as `<name> <commit>`. */
  const branches = (): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");

  beforeAll(async () => {
    made = temporaryRepository();
    remote = bareRemote(made.base, made.repo);
    gh = ghStandIn(cleanups, made.base);
    // The login shell, asked with no terminal, names the stand-in's folder first on its PATH; a pane it would start ends at once.
    const shell = join(made.base, "shell");
    standIn(shell, `if [ ! -t 0 ]; then printf '\\n__owlery_path=%s\\n' '${dirname(gh.gh[0])}:/usr/bin:/bin'; fi\nexit 0`);
    const cutAt = git(made.repo, "rev-parse", "HEAD").trim();
    const workItem = (id: number, title: string, branch: string) => {
      const worktree = join(made.root, branch.replace("/", "-"));
      git(made.repo, "worktree", "add", "--quiet", "-b", branch, worktree);
      mkdirSync(join(worktree, "agentory"), { recursive: true });
      writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
      return { id, title, branch, worktree, createdAt: Date.now() - 60 * 60_000, baseCommit: cutAt, baseBranch: "main", pinned: false, muted: false, groupId: null, archivedAt: null };
    };
    // The first is cleared at its head by the records a chain commits; the second stands on a hotfix branch with one commit and no record; the third on Owlery's branch with one commit and no record.
    const cleared = workItem(1, "Cleared work", "owlery/cleared-work");
    clearedAt = commitInspection(cleared.worktree, { workItem: "1-cleared-work", branch: cleared.branch, base: cutAt });
    const hotfix = workItem(2, "Login hotfix", "hotfix/login");
    heads.hotfix = commitFile(hotfix.worktree, "login.ts");
    const plain = workItem(3, "Plain work", "owlery/plain-work");
    commitFile(plain.worktree, "plain.ts");
    // The fourth is cleared at its head too, and its chain stored stopped where its pull request stage failed at its push, with no pull request stored.
    const stopped = workItem(4, "Stopped work", "owlery/stopped-work");
    // The chain's start reads the broad gate's command, which the stage alone does not run, from the worktree's records configuration, committed with the routing.
    writeFileSync(join(stopped.worktree, "agentory", "config.json"), JSON.stringify({ "Broad gate": "true" }));
    stoppedAt = commitInspection(stopped.worktree, { workItem: "4-stopped-work", branch: stopped.branch, base: cutAt });
    stoppedWorktree = stopped.worktree;
    // The fifth is on the person's direct route, with nothing built and no pull request. Its chain stopped before it declared the work item, and the person changed the route to direct after that, so #66's control offers a start that the daemon refuses there. It offers one only at a head with a place for records, so this work item's base, `records`, holds that place, which is then no build of the branch.
    const undeclared: Chain = { state: "stopped", says: "The work item could not be declared: the commit was refused.", since: Date.now() - 20 * 60_000, stages: [] };
    const direct = { ...workItem(5, "Direct work", "owlery/direct-work"), route: { route: "direct", destination: null, answeredAt: 1 }, chain: undeclared, baseBranch: "records" };
    directWorktree = direct.worktree;
    git(directWorktree, "add", "agentory");
    git(directWorktree, "commit", "--quiet", "-m", "chore: add the place for work records");
    git(directWorktree, "branch", "records");
    direct.baseCommit = git(directWorktree, "rev-parse", "HEAD").trim();
    const failedAt = Date.now() - 10 * 60_000;
    const chain: Chain = { state: "stopped", says: "The pull request stage failed: git push to origin failed: refused.", since: failedAt, stages: [{ kind: "pull-request", round: 1, state: "failed", failure: "git push to origin failed: refused", startedAt: failedAt - 5_000, endedAt: failedAt, headlessId: null, refusals: 0, gate: null }] };
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems: [cleared, hotfix, plain, { ...stopped, chain }, direct] };
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        // The daemon's `gh` is the case's own stand-in, and not the suite's, which answers no call.
        gh: gh.gh[0],
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 6, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] }));
        },
      },
    );
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    for (const cleanup of cleanups) await cleanup();
    made?.remove();
  }, STOP_MS);

  afterEach(...atRestAfterFailure(() => app));

  const OFFER = `!document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-offer").hidden && !document.querySelector('[data-pull-request-act="open"]').hidden && document.getElementById("pull-request-open").hidden && document.querySelector('[data-pull-request-act="open"]')?.textContent === "Open pull request" && !document.querySelector('[data-pull-request-act="open"]').disabled`;
  const SAYS = `document.querySelector("[data-pull-request-says]")?.textContent`;
  /** What the view shows once the press opened the pull request, which is the work item's own, numbered in the order the cases open them. */
  const opened = (number: number): string => `document.querySelector('[data-pull-request-act="open"]').hidden && !document.getElementById("pull-request-open").hidden && document.getElementById("pull-request-number").textContent === "Pull request #${String(number)}"`;

  it("offers Open pull request at a cleared head, and a press pushes the head, opens the pull request through gh and shows it with its checks in place of the control (acceptance rows 1 and 14)", async () => {
    await openView(1, "Cleared work");
    await app.until(`${OFFER} && ${SAYS} === ${JSON.stringify(`The head commit \`${clearedAt.slice(0, 7)}\` holds a cleared inspection, so the pull request opens with the inspection in its body.`)}`, "the control at the cleared head");
    await app.click('[data-pull-request-act="open"]');
    await app.until(opened(1), "the pull request in place of the control");
    expect(branches()).toContain(`owlery/cleared-work ${git(made.repo, "rev-parse", "owlery/cleared-work").trim()}`);
    expect(gh.calls().slice(0, 4).map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr list", "pr create", "pr view"]);
    expect(gh.bodies()[2]).toMatch(/^<!-- owlery:inspection -->\n/u);
  });

  it("says on a hotfix branch that the pull request opens without a cleared inspection, and a press opens it with the hotfix body (acceptance row 4)", async () => {
    await openView(2, "Login hotfix");
    await app.until(`${OFFER} && ${SAYS} === "The branch's name starts with the hotfix prefix \`hotfix/\`, so the pull request opens without a cleared inspection, and its check \`inspection\` concludes neutral until one is cleared. No pull request has opened that way in this repository yet."`, "the control on the hotfix branch");
    const before = gh.calls().length;
    await app.click('[data-pull-request-act="open"]');
    await app.until(opened(2), "the hotfix pull request in place of the control");
    expect(branches()).toContain(`hotfix/login ${heads.hotfix ?? ""}`);
    const created = gh.calls().findIndex((call, index) => index >= before && call[1] === "create");
    expect(gh.bodies()[created]).toMatch(/^## Opened under the hotfix exception\n/u);
  });

  it("keeps the control pressable beside the refusal's sentence, and shows the daemon's refusal of a press under it, with nothing pushed (acceptance rows 3 and 9)", async () => {
    await openView(3, "Plain work");
    // The branch holds no records root, so no chain runs for it: the sentence says to set the records up, and no start of a chain stands beside it (W17 of #927).
    const refusal = `The head commit holds no inspection, so the pull request does not open. ${NO_RECORDS}`;
    await app.until(`${OFFER} && ${SAYS} === ${JSON.stringify(refusal)} && document.querySelector("#pull-request-offer [data-way-back] .new-inspection:not([hidden])") === null`, "the control beside the refusal, with no start of a chain");
    const calls = gh.calls().length;
    await app.click('[data-pull-request-act="open"]');
    await app.until(`document.getElementById("pull-request-refused").textContent === ${JSON.stringify(refusal)} && !document.querySelector('[data-pull-request-act="open"]').disabled`, "the daemon's refusal under the control");
    expect(branches().some((line) => line.startsWith("owlery/plain-work "))).toBe(false);
    expect(gh.calls().length - calls).toBe(0);
  });

  it("says on the direct route, with no button, the start of its stopped chain among them, that it takes no inspection and that nothing is built, and after a commit of the branch how the pull request opens; and the daemon refuses an earlier window's press with the sentence that stands then, with nothing pushed (#2064, S12, S13 and S19)", async () => {
    const lead = "The work item's route takes no inspection, so Owlery opens no pull request on it.";
    const before = `${lead} Nothing is built on the branch, so there is nothing to open one for.`;
    const after = `${lead} The pane's agent or you open it with \`gh\` or on GitHub, and Owlery shows it here once it is open from a branch of the same name in this repository. The check \`inspection\` does not judge it.`;
    const stands = (says: string): string => `!document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-offer").hidden && ${SAYS} === ${JSON.stringify(says)} && [...document.querySelectorAll("#pull-request-offer button")].every((button) => button.getClientRects().length === 0)`;
    // A second client of the daemon stands for a window of an earlier build, which draws the button and sends its press.
    const { port, token } = JSON.parse(readFileSync(join(app.userData, "run", "daemon.json"), "utf8")) as { port: number; token: string };
    const earlier = await client(`ws://127.0.0.1:${String(port)}`, token);
    await earlier.message("ready");
    const press = async (requestId: number): Promise<string> => {
      earlier.send({ type: "openPullRequest", requestId, workItemId: 5 });
      return (await earlier.message("error", (m) => m.requestId === requestId)).message;
    };
    await openView(5, "Direct work");
    await app.until(stands(before), "the sentence of the direct route with nothing built, and no button in the section");
    const creates = (): number => gh.calls().filter((call) => call[1] === "create").length;
    const created = creates();
    expect(await press(1)).toBe(before);
    commitFile(directWorktree, "typo.ts");
    await app.until(stands(after), "the sentence of the direct route with a build, and no button in the section");
    expect(await press(2)).toBe(after);
    expect(branches().some((line) => line.startsWith("owlery/direct-work "))).toBe(false);
    expect(creates()).toBe(created);
  });

  /** The calls of `gh` after the first `from` that a pull request stage makes, each as `pr <subcommand>`: the watch reads the other work items' pull requests meanwhile, with `gh pr view`. */
  const stageCalls = (from: number): string[] => gh.calls().slice(from).map((call) => call.slice(0, 2).join(" ")).filter((call) => ["pr list", "pr create", "pr edit"].includes(call));

  it("offers Retry pull request in place of Open pull request where the chain stopped at its failed pull request stage, shows the daemon's refusal of a press under it with nothing pushed, stands again where the stage fails again, and a press runs that stage, which pushes the head and opens the pull request in place of the control (#1374, S1, S4, S7, S10)", async () => {
    await openView(4, "Stopped work");
    const RETRY = `!document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-retry").hidden && document.getElementById("pull-request-retry-act").textContent === "Retry pull request" && !document.getElementById("pull-request-retry-act").disabled && document.getElementById("pull-request-offer").hidden && document.querySelector('[data-pull-request-act="open"]').hidden`;
    const RETRY_SAYS = `document.querySelector("#pull-request-retry [data-retry-says]")?.textContent`;
    await app.until(`${RETRY} && ${RETRY_SAYS} === ${JSON.stringify(`The pull request stage stopped where it failed (git push to origin failed: refused), and a press runs it again at the cleared commit \`${stoppedAt.slice(0, 7)}\`.`)}`, "the retry in place of Open pull request");
    // A change no commit holds: the chain's start refuses with its own sentence, which stands under the button, and nothing is pushed.
    writeFileSync(join(stoppedWorktree, "notes.txt"), "A note\n");
    const calls = gh.calls().length;
    await app.click("#pull-request-retry-act");
    const refusal = "The worktree holds a change no commit holds, at notes.txt. A round reads a committed tree: commit the change or remove it first.";
    await app.until(`${RETRY} && document.querySelector("#pull-request-retry [data-retry-refused]").textContent === ${JSON.stringify(refusal)}`, "the daemon's refusal under the retry");
    expect(branches().some((line) => line.startsWith("owlery/stopped-work "))).toBe(false);
    expect(stageCalls(calls)).toEqual([]);
    rmSync(join(stoppedWorktree, "notes.txt"));
    // GitHub refuses the create: the chain stops again with what gh said, the refusal of the last press is gone, and the control stands again, pressable.
    gh.answer("create", { err: "pull request create failed: GraphQL: Head sha can't be blank\n", exit: 1 });
    await app.click("#pull-request-retry-act");
    await app.until(`${RETRY} && ${RETRY_SAYS}.startsWith("The pull request stage stopped where it failed (gh pr create exited with code 1: ") && document.querySelector("#pull-request-retry [data-retry-refused]").textContent === ""`, "the retry standing again after the stage failed again");
    gh.answer("create", {});
    await app.click("#pull-request-retry-act");
    await app.until(`document.getElementById("pull-request-retry").hidden && ${opened(3)}`, "the pull request in place of the retry");
    expect(branches()).toContain(`owlery/stopped-work ${git(made.repo, "rev-parse", "owlery/stopped-work").trim()}`);
    expect(stageCalls(calls)).toEqual(["pr list", "pr list", "pr create", "pr list", "pr list", "pr create"]);
  });
});
