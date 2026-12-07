// layer: app
// #66's control beside the refusal of the control that opens a work item's
// pull request in the built app (`src/renderer/open-pull-request.ts`, phase 3
// of #64): the app started once, in the background, on a temporary
// repository whose main branch holds the records root, with a broad gate
// that passes after one second, and a bare remote of its own. The run folder
// stores one work item whose records hold a chain's cleared inspection and,
// after it, one commit by hand, which lapses it. The login shell, asked with
// no terminal, names a stand-in for `gh` first on its PATH, so a press pushes
// to that remote and opens its pull request at the stand-in, and nothing
// reaches GitHub; and it names a script CLI, which answers the work item's
// sessions as the fake roles do (`role-stand-in.ts`), so no real `claude`
// runs. The routing answers `Destination` with "stop before the pull
// request", so the chain the way back starts opens no pull request, and the
// press, which opens one whatever `Destination` answers, opens it.
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKER } from "../src/shared/protocol-repository";
import { BuiltApp, STOP_MS } from "./built-app";
import { commitInspection } from "./chain-roles";
import { bareRemote, ghStandIn, type GhStandIn } from "./chain-run";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { branchedWorktree, git, temporaryRepository, writeStore } from "./repositories";
import { type RoleStandIn, roleStandIn } from "./role-stand-in";
import { standIn } from "./stand-ins";

/** The work item's title and the folder of its records. */
const TITLE = "Greet back";
const RECORDS = "1796491517-greet-back";

describe("#66's control beside the refusal of the control that opens a pull request in the built app", () => {
  const cleanups: Cleanups = [];
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let remote: string;
  let gh: GhStandIn;
  let roles: RoleStandIn;
  let worktree = "";
  let branch = "";
  let clearedAt = "";
  let lapsedBy = "";

  /** The branches the bare remote holds, each as `<name> <commit>`. */
  const branches = (): string[] => git(remote, "for-each-ref", "--format=%(refname:short) %(objectname)", "refs/heads").split("\n").filter((line) => line !== "");

  beforeAll(async () => {
    made = temporaryRepository();
    write(made.repo, "agentory/README.md", `${MARKER}\n`);
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "sleep 1" }, null, 2)}\n`);
    commitAll(made.repo, "chore: add the place for work records");
    remote = bareRemote(made.base, made.repo);
    gh = ghStandIn(cleanups, made.base);
    const at = await branchedWorktree({ folder: made.repo, title: TITLE, root: made.root });
    worktree = at.worktree;
    branch = at.branch;
    write(worktree, "greeting.txt", "A greeting\n");
    commitAll(worktree, "feat: greet");
    clearedAt = commitInspection(worktree, { workItem: RECORDS, branch, base: at.baseCommit ?? "", route: { route: "whole", destination: "stop", answered: "2026-12-06" } });
    // The commit by hand after the cleared inspection, which lapses it.
    write(worktree, "greeting.txt", "A greeting.\n");
    lapsedBy = commitAll(worktree, "fix: end the greeting");
    roles = roleStandIn(made.base, worktree);
    const shell = standIn(join(made.base, "shell"), `printf '\\n__owlery_cli=%s\\n__owlery_path=%s\\n__owlery_config=%s\\n' '${roles.cli}' '${dirname(gh.gh[0])}:/usr/bin:/bin' "\${CLAUDE_CONFIG_DIR:-}"`);
    const place = { id: 1, title: TITLE, createdAt: Date.now() - 60 * 60_000, worktree, baseCommit: at.baseCommit, baseBranch: at.baseBranch, branch, ownsBranch: true };
    // The daemon's `gh` is the case's own stand-in, and not the suite's, which answers no call.
    app = await BuiltApp.start({ SHELL: shell, OWLERY_WORKTREES: made.root }, { gh: gh.gh[0], writeRun: (runDir) => writeStore(runDir, made.repo, [place]) });
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
  }, 120_000);

  afterAll(async () => {
    roles?.stop();
    await app?.stop();
    for (const cleanup of cleanups) await cleanup();
    made?.remove();
  }, STOP_MS);

  const OFFER = `!document.getElementById("view-pull-request").hidden && !document.getElementById("pull-request-offer").hidden && !document.querySelector('[data-pull-request-act="open"]').hidden && document.querySelector('[data-pull-request-act="open"]')?.textContent === "Open pull request" && !document.querySelector('[data-pull-request-act="open"]').disabled`;
  const SAYS = `document.querySelector("[data-pull-request-says]")?.textContent`;
  const WAY_BACK = `document.querySelector("#pull-request-offer [data-way-back] .new-inspection")`;
  const SHOWN = `(${WAY_BACK} !== null && !${WAY_BACK}.hidden && getComputedStyle(${WAY_BACK}).display !== "none" && getComputedStyle(${WAY_BACK}.parentElement).display !== "none")`;
  /** The control hidden and drawn as nothing, and its place drawn as nothing too, so the section holds no empty place of the way back. */
  const GONE = `(${WAY_BACK}.hidden && getComputedStyle(${WAY_BACK}).display === "none" && getComputedStyle(${WAY_BACK}.parentElement).display === "none")`;

  it("stands New inspection beside the sentence of a lapsed head's refusal, which then names no pane's chain; a press of Open pull request is refused with nothing pushed, a press of New inspection brings the inspection back to cleared, and Open pull request then opens the pull request at the cleared head (acceptance row 3, *Done when* 3)", async () => {
    await app.until(`document.querySelector('#repositories button[data-work-item="1"]') !== null`, `the line of ${TITLE} in the sidebar`);
    await app.click(`#repositories button[data-work-item="1"]`);
    await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(TITLE)} && document.getElementById("view-inspection-head").textContent.startsWith("Inspection lapsed")`, `the view of ${TITLE}, lapsed`);
    const refusal = `The inspection cleared at \`${clearedAt.slice(0, 7)}\` lapsed at \`${lapsedBy.slice(0, 7)}\`, so the pull request does not open. \`greeting.txt\` changed after the cleared commit \`${clearedAt.slice(0, 7)}\`.`;
    await app.until(`${OFFER} && ${SAYS} === ${JSON.stringify(refusal)} && ${SHOWN} && ${WAY_BACK}.querySelector("button").textContent === "New inspection" && !${WAY_BACK}.querySelector("button").disabled`, "the refusal's sentence with New inspection beside it in the pull request section");
    // The control stands after the sentence and before the button.
    expect(await app.evaluate(`Boolean(document.querySelector("[data-pull-request-says]").compareDocumentPosition(${WAY_BACK}) & Node.DOCUMENT_POSITION_FOLLOWING) && Boolean(${WAY_BACK}.compareDocumentPosition(document.querySelector('[data-pull-request-act="open"]')) & Node.DOCUMENT_POSITION_FOLLOWING) && document.getElementById("pull-request-act").hidden`)).toBe(true);

    // The press of Open pull request is refused with the same sentence, and nothing is pushed or asked of gh.
    await app.click('[data-pull-request-act="open"]');
    await app.until(`document.getElementById("pull-request-refused").textContent === ${JSON.stringify(refusal)} && !document.querySelector('[data-pull-request-act="open"]').disabled && ${SHOWN} && !${WAY_BACK}.querySelector("button").disabled`, "the daemon's refusal under the control, with New inspection beside it");
    expect([branches(), gh.calls().filter((call) => call[1] === "create")]).toEqual([[], []]);

    // The press of New inspection in the section starts the chain: the gate, then the inspector, whose verdict clears the head the commit by hand left.
    await app.click("#pull-request-offer [data-way-back] .new-inspection button");
    // The daemon refuses a press while the work item's chain runs, and a read of the branch can show "Cleared at" before the chain rests. The foot's sentence of the chain reads the inspector's `clearedSays` only once the chain rested, and the daemon takes the chain off its running ones in the same turn (`daemon-chain-run.ts`, `rest` and its `finally`).
    await app.until(`document.getElementById("view-inspection-head").textContent.startsWith("Cleared at ") && document.getElementById("inspection-says").textContent.startsWith("The inspector cleared ") && ${OFFER} && ${SAYS}?.startsWith("The head commit \`") && ${GONE}`, "the inspection cleared again with the chain rested, the control offering the cleared head, and New inspection and its place drawn as nothing in the section");
    const head = git(worktree, "rev-parse", "HEAD").trim();
    expect(git(worktree, "show", `HEAD:agentory/threads/${RECORDS}/inspection.md`)).toContain(`target: ${lapsedBy} against`);
    expect(roles.prompts.length).toBe(1);

    // The press of Open pull request now pushes the cleared head and opens the pull request at the stand-in, with the inspection in its body.
    await app.click('[data-pull-request-act="open"]');
    await app.until(`document.querySelector('[data-pull-request-act="open"]').hidden && !document.getElementById("pull-request-open").hidden && document.getElementById("pull-request-number").textContent === "Pull request #1"`, "the pull request in place of the control");
    expect(branches()).toContain(`${branch} ${head}`);
    const created = gh.calls().findIndex((call) => call[1] === "create");
    expect(created).toBeGreaterThanOrEqual(0);
    expect(gh.bodies()[created]).toMatch(/^<!-- owlery:inspection -->\n/u);
  });
});
