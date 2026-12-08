// layer: app
// The control that opens a work item's pull request in the built app
// (`src/renderer/open-pull-request.ts`, H7 of #64): the app started in the
// background on a temporary repository with a bare remote of its own, whose
// login shell names a stand-in for `gh` first on its PATH, so a press pushes
// to that remote and opens its pull request at the stand-in, and nothing
// reaches GitHub. Its daemon's run folder is the case's own.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { commitInspection } from "./chain-roles";
import { bareRemote, ghStandIn, type GhStandIn } from "./chain-run";
import { type Cleanups } from "./chain-work-item";
import { commitFile, git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

describe("the control that opens a work item's pull request in the built app", () => {
  const cleanups: Cleanups = [];
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let remote: string;
  let gh: GhStandIn;
  let clearedAt: string;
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
    const repository = { id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - 60 * 60_000, groups: [], workItems: [cleared, hotfix, plain] };
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        // The daemon's `gh` is the case's own stand-in, and not the suite's, which answers no call.
        gh: gh.gh[0],
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 4, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] }));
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

  afterEach(atRestAfterFailure(() => app));

  const OFFER = `!document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-offer").hidden && !document.querySelector('[data-pull-request-act="open"]').hidden && document.getElementById("pull-request-open").hidden && document.querySelector('[data-pull-request-act="open"]')?.textContent === "Open pull request" && !document.querySelector('[data-pull-request-act="open"]').disabled`;
  const SAYS = `document.querySelector("[data-pull-request-says]")?.textContent`;
  const OPENED = `document.querySelector('[data-pull-request-act="open"]').hidden && !document.getElementById("pull-request-open").hidden && document.getElementById("pull-request-number").textContent === "Pull request #1"`;

  it("offers Open pull request at a cleared head, and a press pushes the head, opens the pull request through gh and shows it with its checks in place of the control (acceptance rows 1 and 14)", async () => {
    await openView(1, "Cleared work");
    await app.until(`${OFFER} && ${SAYS} === ${JSON.stringify(`The head commit \`${clearedAt.slice(0, 7)}\` holds a cleared inspection, so the pull request opens with the inspection in its body.`)}`, "the control at the cleared head");
    await app.click('[data-pull-request-act="open"]');
    await app.until(OPENED, "the pull request in place of the control");
    expect(branches()).toContain(`owlery/cleared-work ${git(made.repo, "rev-parse", "owlery/cleared-work").trim()}`);
    expect(gh.calls().slice(0, 3).map((call) => call.slice(0, 2).join(" "))).toEqual(["pr list", "pr create", "pr view"]);
    expect(gh.bodies()[1]).toMatch(/^<!-- owlery:inspection -->\n/u);
  });

  it("says on a hotfix branch that the pull request opens without a cleared inspection, and a press opens it with the hotfix body (acceptance row 4)", async () => {
    await openView(2, "Login hotfix");
    await app.until(`${OFFER} && ${SAYS} === "The branch's name starts with the hotfix prefix \`hotfix/\`, so the pull request opens without a cleared inspection, and its check \`inspection\` concludes neutral until one is cleared. No pull request has opened that way in this repository yet."`, "the control on the hotfix branch");
    const before = gh.calls().length;
    await app.click('[data-pull-request-act="open"]');
    await app.until(OPENED, "the hotfix pull request in place of the control");
    expect(branches()).toContain(`hotfix/login ${heads.hotfix ?? ""}`);
    const created = gh.calls().findIndex((call, index) => index >= before && call[1] === "create");
    expect(gh.bodies()[created]).toMatch(/^## Opened under the hotfix exception\n/u);
  });

  it("keeps the control pressable beside the refusal's sentence, and shows the daemon's refusal of a press under it, with nothing pushed (acceptance rows 3 and 9)", async () => {
    await openView(3, "Plain work");
    const refusal = "The head commit holds no inspection, so the pull request does not open. The work item's pane takes the inspection through its chain.";
    await app.until(`${OFFER} && ${SAYS} === ${JSON.stringify(refusal)}`, "the control beside the refusal");
    const calls = gh.calls().length;
    await app.click('[data-pull-request-act="open"]');
    await app.until(`document.getElementById("pull-request-refused").textContent === ${JSON.stringify(refusal)} && !document.querySelector('[data-pull-request-act="open"]').disabled`, "the daemon's refusal under the control");
    expect(branches().some((line) => line.startsWith("owlery/plain-work "))).toBe(false);
    expect(gh.calls().length - calls).toBe(0);
  });
});
