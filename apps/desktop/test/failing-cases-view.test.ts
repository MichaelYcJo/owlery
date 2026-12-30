// layer: app
// The inbox's group "Failing on this machine" in the built app (#1587, S4,
// S9 and S11), on the real path: the daemon's entry (`src/daemon/main.ts`)
// turns the reads of the kept records on, and the app starts on a repository
// whose clone's shared git folder keeps records that the suite's own writer
// `scripts/kept-failures.mjs#keep` kept for failed gate runs in two
// worktrees on branches of their own. Each run failed one case, with a
// message that names the home folder, and its other test file outside every
// case. The repository holds one work item, and its `gh` is a stand-in that
// answers the drafts' read with one draft, so the group stands between the
// states' group and "Draft releases". The app starts in the background,
// where it keeps a clipboard of its own, so no case reads or writes the
// clipboard of the person at the machine.
import { writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { keep } from "../scripts/kept-failures.mjs";
import { issueText, proposedIssue } from "../src/renderer/failing-case-issue";
import { COPY_ISSUE, COPY_ISSUE_SAYS, issueCopiedSays, OUTSIDE_A_CASE } from "../src/renderer/view/failing-cases";
import type { FailingCase } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { draftsText, releaseNode, tagsText } from "./github-stand-in";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";

const HOUR = 3_600_000;
const FILE = "apps/desktop/test/a.test.ts";
const OUTSIDE = "apps/desktop/test/b.test.ts";
const CASE = "a group > fails";
const STATUS = `document.getElementById("status").textContent`;

describe("the inbox's group of the cases that fail on this machine in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let head = "";
  // The starts of the gate runs of `feat/one` and `feat/two`, the second the newer.
  const started = { one: Date.now() - 2 * HOUR, two: Date.now() - HOUR };

  /** The rows of the group as the window draws them: each row's name, file, repository, sentence of its branches with each branch, and message, with bars between them. */
  const rows = (): Promise<string[]> =>
    app.evaluate(
      `[...document.querySelectorAll("#inbox-lines .failing-case")].map((row) => [".title", ".file", ".repo", ".says"].map((part) => row.querySelector(part).textContent).concat([[...row.querySelectorAll(".branch")].map((branch) => branch.textContent).join(","), row.querySelector(".message")?.textContent ?? "no message"]).join("|"))`,
    );

  beforeAll(async () => {
    made = temporaryRepository("project");
    git(made.repo, "remote", "add", "origin", "https://github.com/case-owner/project");
    head = git(made.repo, "rev-parse", "HEAD").trim();
    for (const [branch, at] of [["feat/one", started.one], ["feat/two", started.two]] as const) {
      const worktree = join(made.base, branch.replace("/", "-"));
      git(made.repo, "worktree", "add", "--quiet", "-b", branch, worktree);
      const kept = keep(
        { folder: worktree, started: at, pid: 1, words: ["--all"] },
        { gate: true, reason: "failed", unhandled: [], files: [{ file: FILE, errors: [], cases: [{ name: CASE, errors: [`ENOENT: ${homedir()}/case-file.json\n    at read`] }] }, { file: OUTSIDE, errors: ["beforeAll failed"], cases: [] }] },
      );
      expect(kept).toHaveProperty("path");
    }
    // The drafts' read gives one draft, and the read of the runs at the tags none.
    writeFileSync(join(made.base, "tags.out"), tagsText([], []));
    writeFileSync(join(made.base, "drafts.out"), draftsText("ADMIN", [releaseNode("v0.7.0", new Date(Date.now() - HOUR).toISOString())]));
    const gh = standIn(join(made.base, "gh"), ['case "$*" in', `  *refPrefix*) cat '${join(made.base, "tags.out")}' ;;`, `  "api graphql"*) cat '${join(made.base, "drafts.out")}' ;;`, "  *) echo '[]' ;;", "esac"].join("\n"));
    // The login shell ends at once, so no pane of the person's starts.
    const shell = standIn(join(made.base, "shell"), "exit 0");
    const worktree = join(made.root, "stored");
    git(made.repo, "worktree", "add", "--quiet", "-b", "owlery/stored", worktree);
    const stored = { id: 1, title: "Stored", branch: "owlery/stored", worktree, createdAt: Date.now() - HOUR, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null, chain: { state: "stopped", says: "Stopped.", stages: [], since: Date.now() - 60_000 } };
    const repositories = [{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - HOUR, groups: [], workItems: [stored] }];
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        gh,
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories }));
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("draws the group after the states' group and before Draft releases, its head counting its rows, a row for each case, the failure outside every case among them, each naming its file, its repository, its branches the newest first and its message with the home folder written ~ (S4, S11)", async () => {
    await app.until(`document.querySelectorAll("#inbox-lines .failing-case").length === 2 && document.querySelectorAll("#inbox-lines .draft").length === 1`, "the inbox's group of two cases and the drafts' group");
    const heads = await app.evaluate<string[]>(`[...document.querySelectorAll("#inbox-lines h2")].map((head) => head.textContent)`);
    expect(heads.slice(-2)).toEqual(["Failing on this machine2", "Draft releases1"]);
    expect(heads).toHaveLength(3);
    const branches = "Failed in the broad gates of 2 branches:";
    expect(await rows()).toEqual([`${CASE}|${FILE}|project|${branches}|feat/two,feat/one|ENOENT: ~/case-file.json`, `${OUTSIDE_A_CASE}|${OUTSIDE}|project|${branches}|feat/two,feat/one|beforeAll failed`]);
    expect(await app.evaluate<string[]>(`[...document.querySelectorAll("#inbox-lines .failing-case .age")].map((age) => age.textContent)`)).toEqual([expect.stringMatching(/^1 h( \d+ min)?$/u), expect.stringMatching(/^1 h( \d+ min)?$/u)]);
    // The row is no line: no case counts in the inbox's sentence, and the stored work item's line stays the one selected.
    expect(await app.evaluate(`document.getElementById("inbox-summary").textContent`)).not.toMatch(/fail/iu);
    expect(await app.evaluate(`document.querySelectorAll("#inbox-lines .failing-case.line, #inbox-lines .failing-case[aria-current], #inbox-lines button.failing-case").length`)).toBe(0);
    expect(await app.evaluate(`document.querySelector("#inbox-lines .line.selected")?.dataset.workItem`)).toBe("1");
  });

  it("puts the issue Owlery proposes for the case on the app's clipboard at a press of Copy issue, and the status line says so (S9)", async () => {
    await app.until(`document.querySelectorAll("#inbox-lines .failing-case").length === 2`, "the group's two rows");
    const button = `#inbox-lines .failing-case[data-case=${JSON.stringify(CASE)}] button.copy-issue`;
    expect(await app.evaluate(`[document.querySelector(${JSON.stringify(button)}).textContent, document.querySelector(${JSON.stringify(button)}).title]`)).toEqual([COPY_ISSUE, COPY_ISSUE_SAYS]);
    // The clipboard of an app started in the background is its own, and starts empty.
    expect(await app.evaluate<string>("window.owlery.clipboardText()")).toBe("");
    await app.click(button);
    const failing: FailingCase = {
      file: FILE,
      name: CASE,
      branches: [
        { branch: "feat/two", head, startedAt: started.two },
        { branch: "feat/one", head, startedAt: started.one },
      ],
      message: "ENOENT: ~/case-file.json",
    };
    const says = issueCopiedSays({ failing });
    await app.until(`${STATUS}.includes(${JSON.stringify(says)})`, "the status line's sentence of the copied issue");
    expect(await app.evaluate<string>("window.owlery.clipboardText()")).toBe(issueText(proposedIssue(failing, "project")));
  });
});
