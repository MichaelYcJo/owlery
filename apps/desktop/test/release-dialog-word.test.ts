// layer: app
// The person's word on a release's number in the dialog "Open a release" of
// the built app (issue #1699, `frame/design.md` F1): the run on the real path
// of the row's field and its press. It starts the app once, in the
// background, on a run folder that holds a repository and a release open on
// it whose merge the person kept and whose close took a number the
// orchestrator proposed with its grounds, so the release waits for the
// person's word. The repository's remote `origin` is a bare repository beside
// it that holds the release's branch and the tag `v0.8.0` of the last
// release, and the word's read of the remote's tags runs through the person's
// git there, through a stand-in for the remote's side of the read that the
// case holds for one read, to see the press off while it waits. The stand-in for the person's `gh` answers the close's read of
// the pull requests into the release's branch with none, so the close reads
// to its wait, and fails every other call, so nothing reaches GitHub or a
// network. The release has no work item, so once the word is taken the close
// reads that it has nothing to close, and opens no pull request. Two more
// releases stand in the run folder after it, for issue #1777's F1: one kept as
// planned with the daemon's sentence of why the orchestrator proposed none,
// which waits for the word, and one in the form release 0.15.0 wrote, which
// takes no word. Their branches stand nowhere on the remote, so their closes
// read to a failed fetch and call nothing that changes anything.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { NUMBER_SAYS, WORD_REFUSED } from "../src/daemon/release-number";
import { RELEASES_FILE } from "../src/daemon/releases";
import { TAKE_NUMBER, WORD_EMPTY, WORD_HINTS } from "../src/renderer/view/release";
import { type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { atRestAfterFailure, BuiltApp, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { git, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

describe("the person's word on a release's number in the built app (#1699's F1)", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let runDir: string;
  let calls: string;
  let pack: string;

  const GROUNDS = "`feat!:` #20 changes the protocol, so the major number rises";
  /** The daemon's sentence of the release kept as planned: it says the release keeps its planned number. */
  const KEPT_SAYS = NUMBER_SAYS.noChange("1.1.0");
  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  /** Sets the field's value as a person's typing does, with the event the dialog reads. */
  const type = (id: string, to: string): Promise<unknown> => value(`(() => { const field = document.getElementById(${JSON.stringify(id)}); field.value = ${JSON.stringify(to)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  const sentence = `document.querySelector("#release-releases li > span.sentence")`;
  const kept = (): Release | undefined => (JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")) as { releases: Release[] }).releases[0];

  // The hook makes the repository and its remote, writes the run folder and starts the built app, which reads the release's close at its start.
  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
    const remote = join(made.base, "remote.git");
    git(made.base, "init", "--quiet", "--bare", remote);
    git(made.repo, "remote", "add", "origin", remote);
    git(made.repo, "tag", "v0.8.0");
    git(made.repo, "push", "--quiet", "origin", "main", "main:refs/heads/release/next", "v0.8.0");
    // The remote's side of a read of it, which the case sets once the close waits: it notes the read, and holds it while the file `hold` stands.
    pack = join(made.base, "upload-pack");
    standIn(pack, [`d='${made.base}'`, 'touch "$d/read"', 'while [ -e "$d/hold" ] && [ -e "$0" ]; do sleep 0.05; done', 'exec git upload-pack "$@"'].join("\n"));
    // The stand-in for `gh` answers the read of the pull requests into a branch with none, and fails every other call after it notes it.
    const folder = join(made.base, "gh-word");
    mkdirSync(folder);
    calls = join(folder, "calls");
    const gh = standIn(join(folder, "gh"), [`printf '%s\\n' "$*" >> '${calls}'`, 'case "$1 $2" in', '  "api repos/{owner}/{repo}/pulls?"*) exit 0 ;;', "esac", "exit 97"].join("\n"));
    const release: Release = {
      id: 1,
      repositoryId: 1,
      version: "1.0.0",
      branch: "release/next",
      remote: "origin",
      defaultBranch: "main",
      cutFrom: null,
      milestone: null,
      issues: [7],
      versionMove: 7,
      order: "",
      answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: 0 }, releaseMerge: { by: "person", words: releaseMergeWords("person", "main"), at: 0 } },
      request: null,
      state: "open",
      stopped: null,
      openedAt: 0,
      close: null,
      proposal: null,
      numberTaken: { planned: "0.9.0", proposed: "1.0.0", grounds: GROUNDS, says: null, word: null, milestoneSays: null, at: 0 },
    };
    // The release kept as planned, whose sentence says it keeps its planned number, and the entry as release 0.15.0 wrote it: no key `word`, `proposed` or `milestoneSays` in its `numberTaken`.
    const keptAsPlanned: Release = { ...release, id: 2, version: "1.1.0", branch: "release/v1.1.0", numberTaken: { planned: "1.1.0", proposed: null, grounds: null, says: KEPT_SAYS, word: null, milestoneSays: null, at: 0 } };
    const earlier = { ...release, id: 3, version: "1.2.0", branch: "release/v1.2.0", numberTaken: { planned: "1.1.5", grounds: GROUNDS, says: null, at: 0 } } as unknown as Release;
    app = await BuiltApp.start(
      { OWLERY_WORKTREES: made.root },
      {
        gh,
        writeRun: (run) => {
          runDir = run;
          writeFileSync(join(run, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [] }] }), { mode: 0o600 });
          writeFileSync(join(run, RELEASES_FILE), JSON.stringify({ nextReleaseId: 4, releases: [release, keptAsPlanned, earlier] }), { mode: 0o600 });
        },
      },
    );
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`document.querySelector('#repositories section[data-repository="1"]')`, "the repository's row");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("shows the planned number, the proposed one with its grounds as code and the close's wait; says under the field that an empty one sends nothing; holds the press off while the daemon reads the remote's tags, and refuses under the field a number whose tag the remote holds, keeping the person's text; and takes another number at Return in the field, which keeps the keyboard across a redraw and opens no release: releases.json holds it with the word, the row says it and offers no field, and the close no longer waits", async () => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    const waits = NUMBER_SAYS.waitsForWord("1.0.0");
    await app.until(`${sentence}?.textContent.includes(${JSON.stringify(waits)}) && document.getElementById("release-word-1") !== null`, "the release's row with the close's wait and the field of the word");
    expect(await value<string>(`${sentence}.textContent`)).toContain("The release takes 1.0.0, planned as 0.9.0, the number the orchestrator proposed on these grounds: ");
    expect(await value<string[]>(`[...${sentence}.querySelectorAll("code")].map((code) => code.textContent)`)).toEqual([GROUNDS]);
    expect(await value<string>(`document.getElementById("release-word-1").value`)).toBe("1.0.0");
    expect(await value<string>(`document.getElementById("release-word-press-1").textContent`)).toBe(TAKE_NUMBER);
    expect(await value<string>(`document.getElementById("release-word-hint-1").textContent`)).toBe(WORD_HINTS.waits);
    expect(await value<boolean>(`document.getElementById("release-word-refusal-1").hidden`)).toBe(true);
    // An empty field sends nothing, and says so under the field.
    await type("release-word-1", "  ");
    await app.click("#release-word-press-1");
    await app.until(`document.getElementById("release-word-refusal-1").hidden === false && document.getElementById("release-word-refusal-1").textContent === ${JSON.stringify(WORD_EMPTY)}`, "the sentence of an empty field under it");
    // The number of the remote's tag is refused under the field, which keeps the person's text, and nothing is kept. The press is off while the daemon reads the remote's tags, which the remote holds until the case has read that.
    git(made.repo, "config", "remote.origin.uploadpack", pack);
    writeFileSync(join(made.base, "hold"), "");
    await type("release-word-1", "0.8.0");
    await app.click("#release-word-press-1");
    await until(() => (existsSync(join(made.base, "read")) ? true : undefined), "the word's read of the remote's tags");
    expect(await value<[boolean, boolean]>(`[document.getElementById("release-word-press-1").disabled, document.getElementById("release-word-refusal-1").hidden]`)).toEqual([true, true]);
    rmSync(join(made.base, "hold"));
    const tagged = WORD_REFUSED.tagged("0.8.0");
    await app.until(`document.getElementById("release-word-refusal-1")?.hidden === false && document.getElementById("release-word-refusal-1").textContent === ${JSON.stringify(tagged)}`, "the refusal of the tag under the field");
    expect(await value<string>(`document.getElementById("release-word-1").value`)).toBe("0.8.0");
    expect(await value<boolean>(`document.getElementById("release-word-press-1").disabled`)).toBe(false);
    expect(kept()).toMatchObject({ version: "1.0.0", numberTaken: { word: null } });
    // Another number, with white space at its ends, typed in the field the keyboard is in, keeps the keyboard and the place typed in across a redraw of the dialog.
    await app.click("#release-word-1");
    await type("release-word-1", " 0.10.0 ");
    await value(`document.getElementById("release-word-1").setSelectionRange(3, 3)`);
    await type("release-version", "0.11.0");
    expect(await value<[string, number, number]>(`[document.activeElement.id, document.activeElement.selectionStart, document.activeElement.selectionEnd]`)).toEqual(["release-word-1", 3, 3]);
    // The daemon refuses the plan of the version typed while the release holds release/next, with the release's number in its sentence, so the sentence tells which number the plan was read under.
    const planUnder = (version: string): string => `document.getElementById("release-plan").textContent.startsWith("Release ${version} of this repository is open on release/next")`;
    await app.until(planUnder("1.0.0"), "the plan of the version typed, read before the word");
    // Return in the field sends the word, and not the dialog's press that opens a release, so no refusal of an opening stands. The lists that answer the word draw the row with no field, and the close, read again, goes on from its wait.
    await app.key("#release-word-1", KEYS.Enter);
    await app.until(`document.getElementById("release-word-1") === null && ${sentence}.textContent.includes("The release takes 0.10.0, planned as 0.9.0, the number you gave; the orchestrator proposed 1.0.0 on these grounds: ")`, "the row of the number the person gave, with no field");
    // The word gave the release another number, which moves it, so the plan read before it is dropped and asked again (#1928 S2).
    await app.until(planUnder("0.10.0"), "the plan of the version typed, asked again after the word");
    expect(kept()).toMatchObject({ version: "0.10.0", numberTaken: { planned: "0.9.0", proposed: "1.0.0", grounds: GROUNDS } });
    expect(typeof kept()?.numberTaken?.word).toBe("number");
    expect(await value<string>(`document.getElementById("release-error").textContent`)).toBe("");
    expect(await value<boolean>(`document.getElementById("release-dialog").open`)).toBe(true);
    await app.until(`!${sentence}.textContent.includes("The close waits for your word")`, "the close's sentence that no longer waits for the word");
    // The stand-in noted the close's reads of the pull requests into the release's branch, and no call that changes anything on GitHub.
    const noted = readFileSync(calls, "utf8").split("\n").filter((line) => line !== "");
    expect(noted.some((line) => line.startsWith("api repos/{owner}/{repo}/pulls?base=release%2Fnext"))).toBe(true);
    expect(noted.filter((line) => /^(pr (create|merge|edit)|release |api .*-X)/u.test(line))).toEqual([]);
    await app.click("#release-cancel");
  });
  it("says after a word of another number that the daemon's sentence of a release kept as planned is what held before the word, with no sentence that the release keeps its planned number standing as a present one, and offers no field on a release whose number release 0.15.0 took (issue #1777's F1)", async () => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    const second = `document.querySelector("#release-releases > li:nth-child(2) > span.sentence")`;
    const third = `document.querySelector("#release-releases > li:nth-child(3) > span.sentence")`;
    await app.until(`document.getElementById("release-word-2")?.closest("li") === document.querySelector("#release-releases > li:nth-child(2)") && ${third} !== null && ${third}.textContent.includes("The release takes 1.2.0")`, "the kept release's row with its field, and the third release's row");
    // Before the word the daemon's sentence stands as it is, and the field's hint is the one before the step's.
    expect(await value<string>(`${second}.textContent`)).toContain(KEPT_SAYS);
    // The release of release 0.15.0 offers no field and no press, and its row does not wait for the word.
    expect(await value<boolean>(`document.getElementById("release-word-3") === null && document.getElementById("release-word-press-3") === null`)).toBe(true);
    expect(await value<string>(`${third}.textContent`)).toContain("The release takes 1.2.0, planned as 1.1.5, the number the orchestrator proposed on these grounds: ");
    expect(await value<string>(`${third}.textContent`)).not.toContain("The close waits for your word");
    expect(await value<string>(`${second}.textContent`)).not.toContain("The release takes 1.1.5");
    await type("release-word-2", "1.1.5");
    await app.click("#release-word-press-2");
    const marked = `The release takes 1.1.5, planned as 1.1.0, the number you gave. Before your word this held: ${KEPT_SAYS}`;
    await app.until(`document.getElementById("release-word-2") === null && ${second}.textContent.includes(${JSON.stringify(marked)})`, "the row of the number the person gave, with the daemon's sentence marked as what held before the word");
    const stored = (JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")) as { releases: Release[] }).releases.find((each) => each.id === 2);
    expect(stored).toMatchObject({ version: "1.1.5", numberTaken: { planned: "1.1.0", says: KEPT_SAYS } });
    expect(typeof stored?.numberTaken?.word).toBe("number");
    await app.click("#release-cancel");
  });
});
