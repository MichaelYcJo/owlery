// layer: app
// The dialog that publishes a draft release in the built app (#1259, *Scope*
// items 7 and 8), on the real path but for GitHub itself: "Publish…" after a
// draft's row in the inbox and after a closed release's row in the dialog
// "Open a release" (#1261), the dialog's wait for the note, the note the
// daemon composes from the clone's changelog fragments, the note written on
// the draft on GitHub in its place, the person's edit
// and box sent with the publish, the dialog closed at the daemon's answer
// and the row gone after the read that follows, and the refusals of GitHub
// and of a release published meanwhile. The app starts with one repository,
// whose history holds the release tags `v0.6.0` and `v0.7.0` with the
// changelog fragments of three pull requests, and whose remote names a
// GitHub address. The daemon's `gh` is the stand-in of ./github-stand-in.ts,
// which answers the drafts' read with the draft `v0.7.0` and the published
// `v0.6.0`, the read of the runs at the tags with the tag `v0.9.0`, whose
// run failed, and keeps the note a publish reads on its standard input. No
// case reaches GitHub.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { RELEASES_FILE } from "../src/daemon/releases";
import { READING_RELEASE_SAYS } from "../src/renderer/view/publish-draft";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { draftsText, githubStandIn, releaseNode, suiteNode, tagNode, tagsText } from "./github-stand-in";
import { pressRefresh } from "./refresh-press";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const HOUR = 3_600_000;
const NAME = "case-owner/project";
const PAGE = "https://github.com/case-owner/project/releases/tag/untagged-v0.7.0";
const DRAFT = releaseNode("v0.7.0", new Date(Date.now() - HOUR).toISOString(), { name: "Owlery 0.7.0", url: PAGE });
const OLDER = releaseNode("v0.6.0", new Date(Date.now() - 50 * HOUR).toISOString(), { isDraft: false });
/** The note of `v0.7.0` as H3 composes it from the clone's fragments: the two the range since `v0.6.0` adds, the oldest first. */
const NOTE = "#7\n## Seven\n\nSeven's body.\n\n#8\n## Eight";
const FAILED_RUN = "https://github.com/case-owner/project/actions/runs/91";
/** The item of the draft's row in the inbox, and its "Publish…". */
const ITEM = `#inbox-lines .draft-item:has(> .draft[data-draft="${PAGE}"])`;
const PUBLISH_ROW = `${ITEM} > button.publish`;
const DIALOG = `document.getElementById("publish-draft-dialog")`;

describe("the dialog that publishes a draft release in the built app", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let gh: ReturnType<typeof githubStandIn>;

  /** The calls of `gh release` the stand-in noted. */
  const releaseCalls = (): string[] => gh.calls().filter((call) => call.startsWith("release "));
  /** What the dialog says, part by part, with bars between them. */
  const said = (): Promise<string> => app.evaluate(`["head", "repository", "tag", "reading", "says", "error"].map((part) => document.getElementById("publish-draft-" + part)).map((place) => place.hidden ? "" : place.textContent).join("|")`);
  /** Waits until the dialog shows the note it read. */
  const noteShown = (): Promise<void> => app.until(`${DIALOG}.open && !document.getElementById("publish-draft-note-field").hidden && document.getElementById("publish-draft-note").value === ${JSON.stringify(NOTE)}`, "the dialog with the note");
  const openFromRow = async (): Promise<void> => {
    await app.click(PUBLISH_ROW);
    await app.until(`${DIALOG}.open`, "the dialog that publishes the draft");
  };
  const cancel = async (): Promise<void> => {
    await app.click("#publish-draft-cancel");
    await app.until(`!${DIALOG}.open`, "the dialog closed");
  };

  beforeAll(async () => {
    made = temporaryRepository("project");
    const commit = (subject: string, seconds: number): void => {
      git(made.repo, "add", "-A");
      const date = `@${String(seconds)} +0000`;
      execFileSync("git", ["commit", "--quiet", "-m", subject], { cwd: made.repo, env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
    };
    const fragment = (directory: string, text: string): void => {
      mkdirSync(join(made.repo, "agentory/threads", directory), { recursive: true });
      writeFileSync(join(made.repo, "agentory/threads", directory, "changelog.md"), text);
    };
    // The records root, which the dialog "Open a release" is offered on, and the fragment of the release before `v0.6.0`.
    fragment("1797000006-six", "# Changelog: six\n");
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    commit("feat: six (#6)", 1_800_000_001);
    git(made.repo, "tag", "v0.6.0");
    fragment("1797000007-seven", "# Changelog: seven\n\nSeven's body.\n");
    commit("feat: seven (#7)", 1_800_000_002);
    fragment("1797000008-eight", "# Changelog: eight\n");
    commit("feat: eight (#8)", 1_800_000_003);
    git(made.repo, "tag", "v0.7.0");
    git(made.repo, "remote", "add", "origin", `https://github.com/${NAME}`);
    gh = githubStandIn(made.base, made.repo);
    gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME) });
    gh.answer("api graphql tags", { out: tagsText(["v0.7.0", "v0.6.0"], [tagNode("v0.9.0", [suiteNode("v0.9.0", new Date(Date.now() - 3 * HOUR).toISOString(), { workflowRun: { url: FAILED_RUN, event: "push", workflow: { id: "W_package", name: "package" } } })])]) });
    // The login shell ends at once, so no pane of the person's starts.
    const shell = standIn(join(made.base, "shell"), "exit 0");
    const worktree = join(made.root, "stored");
    git(made.repo, "worktree", "add", "--quiet", "-b", "owlery/stored", worktree);
    const stored = { id: 1, title: "Stored", branch: "owlery/stored", worktree, createdAt: Date.now() - HOUR, baseCommit: null, baseBranch: null, pinned: false, muted: false, groupId: null, archivedAt: null, chain: { state: "stopped", says: "Stopped.", stages: [], since: Date.now() - 60_000 } };
    const repositories = [{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: Date.now() - HOUR, groups: [], workItems: [stored] }];
    // A closed release of the repository, whose tag the draft names, and whose close no read moves (#1261).
    const closed = { id: 1, repositoryId: 1, version: "0.7.0", branch: "release/v0.7.0", remote: "origin", defaultBranch: "main", cutFrom: null, milestone: null, issues: [7], versionMove: 7, order: "", answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: 0 }, releaseMerge: { by: "person", words: "I merge it into main and tag it", at: 0 } }, request: null, state: "closed", stopped: null, openedAt: 0, close: { pullRequest: { number: 70, url: "https://github.com/case-owner/project/pull/70" }, mergeCommit: "4b825dc642cb6eb9a060e54bf8d69288fbee4904", tagged: true, says: null, readAt: 0 } };
    app = await BuiltApp.start(
      { SHELL: shell, OWLERY_WORKTREES: made.root },
      {
        gh: gh.gh[0],
        writeRun: (runDir) => {
          writeFileSync(join(runDir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories }));
          writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [closed] }), { mode: 0o600 });
        },
      },
    );
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden && document.querySelector(${JSON.stringify(ITEM)}) && document.querySelector("#inbox-lines .failed-tag")`, "the inbox's group with the draft's row and the failed tag's row");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("offers Publish… after the draft's row and none on the failed tag's row, and its press, which selects no line, opens the dialog that reads the release, then shows the note of the fragments since the release tag before it with the box ticked, and Cancel publishes nothing (Publish offered, The note)", async () => {
    expect(await app.evaluate(`[...document.querySelector(${JSON.stringify(ITEM)}).children].map((child) => child.className + ":" + (child.className.includes("publish") ? child.textContent : "")).join()`)).toBe("draft:,quiet publish:Publish…");
    expect(await app.evaluate(`document.querySelector("#inbox-lines .failed-tag").closest("li").querySelectorAll("button").length`)).toBe(1);
    // The read of the releases the dialog's ask makes waits until the case lets it go, so the dialog's wait shows.
    gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME), wait: true });
    await openFromRow();
    expect(await said()).toBe(`Publish Owlery 0.7.0|project|v0.7.0|${READING_RELEASE_SAYS}||`);
    expect(await app.evaluate(`[document.getElementById("publish-draft-note-field").hidden, document.getElementById("publish-draft-latest-field").hidden, document.getElementById("publish-draft-submit").disabled].join()`)).toBe("true,true,true");
    expect(await app.evaluate(`document.querySelector("#inbox-lines .line.selected")?.dataset.workItem`)).toBe("1");
    gh.go("api graphql");
    await noteShown();
    expect(await said()).toBe("Publish Owlery 0.7.0|project|v0.7.0||The note holds the changelog fragments of 2 pull requests merged since v0.6.0.|");
    expect(await app.evaluate(`[document.getElementById("publish-draft-latest").checked, document.getElementById("publish-draft-latest").disabled, document.getElementById("publish-draft-submit").disabled].join()`)).toBe("true,false,false");
    await cancel();
    expect(releaseCalls()).toEqual([]);
  });

  it("shows GitHub's refusal of the publish above the buttons, keeps the note the person typed and offers Publish again (GitHub refuses)", async () => {
    gh.answer("release edit", { exit: 1, err: "HTTP 422: Validation Failed (https://api.github.com/repos/case-owner/project/releases/1)\nrelease edit failed\n" });
    await openFromRow();
    await noteShown();
    await app.evaluate(`(() => { const field = document.getElementById("publish-draft-note"); field.focus(); field.setSelectionRange(field.value.length, field.value.length); })()`);
    await app.type("#publish-draft-note", "\n\nA line of the person's.");
    await app.click("#publish-draft-submit");
    await app.until(`document.getElementById("publish-draft-error").textContent !== ""`, "the refusal in the dialog");
    expect(await app.evaluate(`document.getElementById("publish-draft-error").textContent`)).toBe("HTTP 422: Validation Failed (https://api.github.com/repos/case-owner/project/releases/1)");
    expect(await app.evaluate(`document.getElementById("publish-draft-error").nextElementSibling.classList.contains("end")`)).toBe(true);
    expect(await app.evaluate(`[document.getElementById("publish-draft-note").value, document.getElementById("publish-draft-submit").disabled, ${DIALOG}.open].join("|")`)).toBe(`${NOTE}\n\nA line of the person's.|false|true`);
    expect(releaseCalls()).toEqual(["release edit v0.7.0 --draft=false --latest --notes-file -"]);
    await cancel();
  });

  it("closes the dialog Open a release at Publish… of a closed release's row whose build waits as a draft, and opens the dialog that publishes that draft (#1261)", async () => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    await app.until(`[...document.querySelectorAll("#release-releases li button")].map((button) => button.textContent).join() === "Open the draft,Publish…"`, "the closed release's row with its two presses");
    await app.click(`#release-releases li button:nth-of-type(2)`);
    await noteShown();
    expect(await app.evaluate(`document.getElementById("release-dialog").open`)).toBe(false);
    expect((await said()).split("|").slice(0, 3).join("|")).toBe("Publish Owlery 0.7.0|project|v0.7.0");
    await cancel();
  });

  it("opens the field with the note the draft holds on GitHub in place of the composed note, under the sentence that says so, sends that note back with the publish, and publishes nothing where the note on GitHub changed since the dialog opened (round 1, finding 1; round 2, finding 1)", async () => {
    const body = "Written on GitHub.\n\nA second line.";
    gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME, body) });
    try {
      await openFromRow();
      await app.until(`${DIALOG}.open && !document.getElementById("publish-draft-note-field").hidden`, "the dialog with its field");
      expect(await app.evaluate(`document.getElementById("publish-draft-note").value`)).toBe(body);
      expect(await said()).toBe("Publish Owlery 0.7.0|project|v0.7.0||The draft holds a note written on GitHub, so the field opens with it in place of the note Owlery composed from the changelog fragments.|");
      // The note the dialog opened with goes back with the publish, so the daemon reaches GitHub's call, which refuses here, and publishes nothing.
      const before = releaseCalls().length;
      gh.answer("release edit", { exit: 1, err: "HTTP 422: Validation Failed\n" });
      await app.click("#publish-draft-submit");
      await app.until(`document.getElementById("publish-draft-error").textContent === "HTTP 422: Validation Failed"`, "GitHub's refusal in the dialog");
      expect(releaseCalls().length).toBe(before + 1);
      // A line written on GitHub after the dialog opened: the press publishes nothing and the dialog says so.
      gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME, `${body}\n\nA line written later.`) });
      await app.click("#publish-draft-submit");
      await app.until(`document.getElementById("publish-draft-error").textContent.startsWith("The note of the release")`, "the refusal of a note changed on GitHub");
      expect(await app.evaluate(`document.getElementById("publish-draft-error").textContent`)).toBe("The note of the release v0.7.0 on GitHub changed since the dialog opened, so Owlery publishes nothing: open the dialog again to read it.");
      expect(releaseCalls().length).toBe(before + 1);
      await cancel();
    } finally {
      gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME) });
    }
  });

  it("publishes the note as the person changed it with the box as they left it, holds Publish off until GitHub answers, closes at the answer, and the row goes once the read after it finds the release published (Publish, The person's edit)", async () => {
    gh.answer("release edit", { wait: true });
    await openFromRow();
    await noteShown();
    await app.evaluate(`(() => { const field = document.getElementById("publish-draft-note"); field.focus(); field.setSelectionRange(field.value.length, field.value.length); })()`);
    await app.type("#publish-draft-note", "\n\nInstall it from the releases page.");
    await app.click("#publish-draft-latest");
    await app.click("#publish-draft-submit");
    const publish = "release edit v0.7.0 --draft=false --latest=false --notes-file -";
    await app.until(`document.getElementById("publish-draft-submit").disabled`, "Publish off while the publish's answer is awaited");
    // The daemon read the release again before its publish, which waits once noted: GitHub then reads the release as published, and the publish's answer is let go.
    await until(() => (releaseCalls().includes(publish) ? true : undefined), "the stand-in's note of the publish", { read: releaseCalls });
    expect(await app.evaluate(`${DIALOG}.open`)).toBe(true);
    gh.answer("api graphql", { out: draftsText("ADMIN", [{ ...DRAFT, isDraft: false }, OLDER], NAME) });
    gh.go("release edit");
    await app.until(`!${DIALOG}.open`, "the dialog closed at the publish's answer");
    await app.until(`!document.querySelector(${JSON.stringify(ITEM)})`, "the draft's row gone after the read that follows the publish");
    expect(gh.notes()).toBe(`${NOTE}\n\nInstall it from the releases page.`);
  });

  it("shows the refusal of a release that GitHub reads as published meanwhile in place of the note, with no field and Publish off (Published or deleted meanwhile)", async () => {
    gh.answer("api graphql", { out: draftsText("ADMIN", [DRAFT, OLDER], NAME) });
    await pressRefresh(app);
    await app.until(`document.querySelector(${JSON.stringify(PUBLISH_ROW)})`, "the draft's row again");
    gh.answer("api graphql", { out: draftsText("ADMIN", [{ ...DRAFT, isDraft: false }, OLDER], NAME) });
    await openFromRow();
    await app.until(`document.getElementById("publish-draft-error").textContent !== ""`, "the refusal of the ask for the note");
    expect(await said()).toBe(`Publish Owlery 0.7.0|project|v0.7.0|||The release v0.7.0 of ${NAME} is published already, so Owlery composes no note.`);
    expect(await app.evaluate(`[document.getElementById("publish-draft-note-field").hidden, document.getElementById("publish-draft-submit").disabled].join()`)).toBe("true,true");
    await cancel();
  });
});
