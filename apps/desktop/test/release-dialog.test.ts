// layer: app
// The dialog "Open a release" in the built app (#919, `frame/design.md` A1,
// "in the window"). It starts the app once, in the background, on a
// temporary repository that holds a records place and whose remote `origin`
// is a bare repository beside it, with a stand-in for the person's `gh`
// (./release-gh.ts), and registers the repository through the form. Through
// Electron's debugging port it opens the dialog from the repository's menu,
// picks the issues of the milestone it lists, types the version, names the
// issue that moves it and presses the control that opens the release, which
// stops at a milestone it cannot make, then continues the opening from the
// dialog's list of releases, once to a stop at an issue it cannot read and
// once to its end. Once the release is open, the dialog names the issues of
// its milestone as the daemon follows it through the stand-in, and hands over
// one a person added to the milestone (#1238), and the plan of a version typed
// stays while a refresh reads the milestone again, and while the lists carry a
// later read of the release's close (#1928). With thirty issues in the milestone
// the list of releases scrolls, and its presses end clear of the scroll bar
// (#1778). The repository's `.worktreesetup` notes each
// worktree whose setup runs. The repository names no broad gate, so the
// chain of each work item the release hands over stops before any stage, and
// no agent starts. A later case of the same app presses the dialog's ask for
// the daemon's proposal (#1677) while the stand-in holds, or fails, each read
// of a picked issue, so no session of the orchestrator starts, and the ask is
// withdrawn or refused before one could. A second app starts on a run folder that holds a release
// whose kept answer gave Owlery its merge under an earlier build's words, and
// the dialog asks that answer again, and a closed release, whose row draws its
// tag and its merge commit in the fixed-width face (#1107). With more disk kept
// free than the harness's machine has, the ask's session, and in an app of its
// own the one that judges a release's number, wait and start nothing (#1258).
// Nothing reaches a network.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { RELEASES_FILE } from "../src/daemon/releases";
import { HAND_OVER, RELEASE_MERGE_ASKED, TAKE_NUMBER } from "../src/renderer/view/release";
import { UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import { PROPOSAL_ASKING, PROPOSAL_INTRO, PROPOSE_LABEL, WITHDRAW_LABEL } from "../src/renderer/view/release-proposal";
import { diskHoldSays } from "../src/shared/machine";
import { type Release, releaseMergeWords } from "../src/shared/protocol-release";
import { MARKER } from "../src/shared/protocol-repository";
import { approveInApp } from "./approve-in-app";
import { alive, atRestAfterFailure, BuiltApp, FRAMES_PAST, STOP_MS } from "./built-app";
import { KEYS } from "./built-app-presses";
import { pressRefresh } from "./refresh-press";
import { milestone, releaseGh, viewed } from "./release-gh";
import { settling } from "./release-settle-world";
import { git, temporaryRepository } from "./repositories";
import { until, within } from "./waits";

describe("the dialog Open a release in the built app (A1)", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let remote: string;
  let gh: ReturnType<typeof releaseGh>;
  let setups: string;

  const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
  const text = (id: string): Promise<string> => value(`document.getElementById(${JSON.stringify(id)}).textContent`);
  /** Sets a field's or a menu's value as a person's typing or choice does, with the event the dialog reads. */
  const put = (id: string, to: string, event: "input" | "change"): Promise<unknown> => value(`(() => { const field = document.getElementById(${JSON.stringify(id)}); field.value = ${JSON.stringify(to)}; field.dispatchEvent(new Event(${JSON.stringify(event)}, { bubbles: true })); })()`);
  /** Opens the dialog from the repository's menu. */
  const openDialog = async (): Promise<void> => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await value(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    await app.until(`document.getElementById("release-dialog").open`, "the dialog Open a release");
  };

  // The hook starts the built app and registers the repository through the form, which took 1.4 s, and 2.9 s slowed, on 2026-12-15. Its limit stands above the bound of each of its waits for a state, `STATE_MS`, so a wait that runs out names what it read before Vitest ends the hook.
  beforeAll(async () => {
    made = temporaryRepository();
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    setups = join(made.base, "setups");
    // The setup holds a pair of backticks, which the release's row shows as the command holds them.
    writeFileSync(join(made.repo, ".worktreesetup"), `echo \`basename "$PWD"\` >> '${setups}'\n`);
    git(made.repo, "add", "agentory", ".worktreesetup");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records place and the setup");
    remote = join(made.base, "remote.git");
    git(made.base, "init", "--quiet", "--bare", remote);
    git(made.repo, "remote", "add", "origin", remote);
    git(made.repo, "push", "--quiet", "origin", "main");
    gh = releaseGh(made.base);
    gh.write("milestones.json", [milestone(4, "Goal: releases", "open", "The goal.")]);
    gh.write("issues.json", [7, 8].map((number) => ({ number, title: `Issue ${String(number)}`, url: `https://github.com/owner/project/issues/${String(number)}`, labels: [], assignees: [], updatedAt: "2026-12-14T00:00:00Z" })));
    gh.write("view-7.json", viewed(7, "Issue 7"));
    gh.write("view-8.json", viewed(8, "Issue 8"));
    // The milestone of the release, as the daemon follows it once the release is open (#1238): the two issues the opening hands over, two more a person added on GitHub, and one closed.
    gh.write("milestone-issues.json", [...[7, 8, 9, 10].map((number) => ({ number, title: `Issue ${String(number)}`, html_url: `https://github.com/owner/project/issues/${String(number)}`, state: "open" })), { number: 5, title: "Issue 5", html_url: "https://github.com/owner/project/issues/5", state: "closed" }]);
    gh.write("view-9.json", viewed(9, "Issue 9"));
    gh.write("view-10.json", viewed(10, "Issue 10"));
    app = await BuiltApp.start({ OWLERY_WORKTREES: made.root }, { gh: gh.gh[0] });
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await app.click("#new-work-item");
    await app.until(`document.getElementById("work-item-dialog").open`, "the form");
    await app.click("#work-item-register-only");
    await put("work-item-repo", made.repo, "input");
    await app.click("#work-item-create");
    await app.until(`!document.getElementById("work-item-dialog").open`, "the form closed");
    await app.until(`document.querySelector('#repositories section[data-repository="1"]')`, "the repository's row");
    // The repository holds no check, so its registration offers to set one up, which the case lets go: a check would name a broad gate, and the chains would start their stages.
    await app.until(`document.getElementById("records-dialog").open`, "the dialog of the records and the check");
    await app.click("#records-cancel");
    await app.until(`!document.getElementById("records-dialog").open`, "the dialog of the records and the check closed");
    // The hand-overs run the setup, so the person has approved it.
    await approveInApp(app.userData, 1, readFileSync(join(made.repo, ".worktreesetup"), "utf8"));
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("labels the field of the number as the number the release is planned to take, lists the milestone and its issues, plans the version, and opens the release at the press; where the opening stops, Continue shows the plan of the release's version read after its last move, with its setup, and runs that setup: the remote holds the branch at main's commit, the issues are moved, each work item's setup ran, and the dialog lists the release open (A1, A9)", async () => {
    await openDialog();
    // The field of the number says that the number is the one the release is planned to take (#1672's P4).
    expect(await value<string>(`document.getElementById("release-version").closest("label").firstChild.textContent.trim()`)).toBe("The number the release is planned to take");
    await app.until(`document.getElementById("release-milestone").options.length === 1 && document.querySelectorAll("#release-issues input").length === 2`, "the milestone and its two issues");
    expect(await value<string>(`document.getElementById("release-milestone").options[0].textContent`)).toBe("Goal: releases · 0 open issues");
    await app.click(`#release-issues li:nth-child(2) input`);
    await app.click(`#release-issues li:nth-child(1) input`);
    expect(await value<string[]>(`[...document.querySelectorAll("#release-picks li span")].map((pick) => pick.textContent)`)).toEqual(["#8 Issue 8", "#7 Issue 7"]);
    await put("release-version", "0.8.0", "input");
    await app.until(`document.getElementById("release-plan").textContent.startsWith("Cuts release/next on origin from main.")`, "the plan of the version");
    // Owlery's answer on who merges the release reads as the words that say a skipped check lets the merge go (#1395).
    expect(await value<string[]>(`[...document.getElementById("release-merger").options].map((option) => option.textContent)`)).toEqual(["I merge it into main and tag it", "Owlery merges it into main and tags it when the release closes, once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running, so a check GitHub skipped lets the merge go"]);
    await put("release-version-move", "7", "change");
    // The milestone cannot be made at the first press, so the opening stops there, after the push of the branch, and the dialog lists it stopped.
    gh.fail("make", 1, "gh: Validation Failed (HTTP 422)");
    await app.click("#release-submit");
    await app.until(`document.getElementById("release-releases").textContent.startsWith("Release 0.8.0, on release/next: stopped at the milestone.")`, "the release listed stopped at the milestone");
    // With the version still typed, the release's moves drop the plan read before the press pushed the branch, and the dialog asks it again: the row and the plan under the version say what the release takes now.
    const setup = `Each work item then runs the repository's setup command: echo \`basename "$PWD"\` >> '${setups}'`;
    const pushed = `Takes release/next, which origin already holds, as it stands. Makes the milestone "release: 0.8.0". ${setup}`;
    expect(await value<string>(`document.getElementById("release-version").value`)).toBe("0.8.0");
    await app.until(`document.querySelector("#release-releases li button").textContent === "Continue with this setup"`, "the plan of the release's version in its row");
    expect(await text("release-releases")).toContain(pushed);
    expect(await text("release-plan")).toBe(pushed);
    // A plan asked before the continue moves the release is held at its read of the milestones, which reads the list before the milestone is made.
    gh.gate();
    await put("release-version", "0.8.0", "input");
    await until(() => (gh.gated().length === 1 ? true : undefined), "the plan's read of the milestones held", { read: () => gh.gated() });
    // Issue 8 cannot be read at the hand-over, so the continue stops there, after it made the milestone: the stop drops the plan the continue ran, and the row says what the release takes now.
    gh.write("view-8.json", "{ not json");
    await app.click("#release-releases li button");
    // The version is typed again and again from the press on, so the dialog sends no later ask of the plan while the continue runs and after it stops.
    let typing = true;
    const typed = (async () => {
      while (typing) await put("release-version", "0.8.0", "input");
    })();
    await app.until(`document.getElementById("release-releases").textContent.startsWith("Release 0.8.0, on release/next: stopped at the hand-over of the issues.")`, "the release listed stopped at the hand-over");
    gh.write("view-8.json", viewed(8, "Issue 8"));
    // The held plan answers after the stop with what it read before the milestone was made, and the dialog lets it go: the row never says the continue makes the milestone. A bound whose running out is the result.
    gh.open();
    const stale = await within(async () => ((await text("release-releases")).includes(`Makes the milestone "release: 0.8.0".`) ? true : undefined), { ms: 1_000 });
    typing = false;
    await typed;
    expect(stale).toBeUndefined();
    const planned = `Takes release/next, which origin already holds, as it stands. Takes the open milestone "release: 0.8.0" and adds a paragraph to its description. ${setup}`;
    await app.until(`document.querySelector("#release-releases li button").textContent === "Continue with this setup"`, "the plan of the release's version in its row after the second stop");
    expect(await text("release-releases")).toContain(planned);
    // With another version typed, whose plan the daemon refuses while release 0.8.0 holds release/next (#1672's O5), a press of Continue asks the plan of the release's own version again, and sends nothing.
    await put("release-version", "0.9.0", "input");
    await app.until(`document.getElementById("release-plan").textContent === "Release 0.8.0 of this repository is still opening on release/next, and a repository holds one release on that branch at a time: continue its opening from the list of releases, and open the next release once it has closed"`, "the refused plan of another version");
    await app.evaluate(`document.querySelector("#release-releases li button").focus()`);
    await app.key("#release-releases li button", KEYS.Enter);
    await app.until(`document.querySelector("#release-releases li button").textContent === "Continue with this setup"`, "the plan of the release's version in its row again");
    // "Continue" and "Continue with this setup" are two controls, so an Enter pressed again as the plan comes runs no setup nobody read (#1855's K9).
    expect(await value(`document.activeElement === document.body`)).toBe(true);
    expect(await text("release-releases")).toContain(planned);
    // A daemon that does not know the press refuses it, and the dialog says so in the window's words, which name "Restart Daemon…". The press goes out once under a type no daemon knows, as a later window's reaches an earlier daemon.
    await app.evaluate(`(() => { const send = WebSocket.prototype.send; WebSocket.prototype.send = function (said) { const message = JSON.parse(said); if (message.type !== "continueRelease") return send.call(this, said); WebSocket.prototype.send = send; send.call(this, JSON.stringify({ ...message, type: "continueReleaseOfALaterBuild" })); }; })()`);
    await app.click("#release-releases li button");
    await app.until(`document.getElementById("release-error").textContent !== ""`, "the refusal of the press the daemon does not know");
    expect(await text("release-error")).toBe(UNKNOWN_REQUEST_SAYS);
    // The refusal draws the row again, so the press is on without a wait for the daemon's next lists.
    expect(await value(`document.querySelector("#release-releases li button").disabled`)).toBe(false);
    // The refusal scrolled the dialog to its foot.
    await app.evaluate(`document.querySelector("#release-releases li button").scrollIntoView()`);
    await app.click("#release-releases li button");
    await app.until(`!document.getElementById("release-dialog").open`, "the dialog closed at the release's opening");
    // Each work item the continue handed over ran the setup the row showed, and none was refused as changed.
    const ran = await until(() => {
      const lines = existsSync(setups) ? readFileSync(setups, "utf8").split("\n").filter((line) => line !== "") : [];
      return lines.length === 2 ? lines : undefined;
    }, "the setup of the two work items");
    expect(ran.sort()).toEqual(["issue-7", "issue-8"]);
    expect(git(remote, "rev-parse", "refs/heads/release/next").trim()).toBe(git(made.repo, "rev-parse", "main").trim());
    expect([gh.moved(7), gh.moved(8)]).toEqual([true, true]);
    expect(gh.calls().filter((call) => call.startsWith("issue edit "))).toEqual(["issue edit 8 --milestone release: 0.8.0", "issue edit 7 --milestone release: 0.8.0"]);
    // The row says the release is open, and after it what its close waits for once the daemon read the close (#1107).
    await openDialog();
    await app.until(`document.getElementById("release-releases").textContent.startsWith("Release 0.8.0, on release/next: open.")`, "the release listed open");
    await app.click("#release-cancel");
  });

  it("names the open release's issues in its row, the daemon's reading of its milestone, and offers Hand over on each open one no work item was made from, once the row says what a hand-over's work item runs; a press holds every other Hand over while it waits, a refusal is said above the dialog's foot, and a press that holds hands the issue over with that setup, after which the row offers nothing for it (#1238 S1, S2, W1 to W3)", async () => {
    const lines = `[...document.querySelectorAll("#release-releases > li > ul > li")]`;
    const offered = `document.querySelectorAll("#release-releases > li > ul button:not([disabled])").length`;
    const handOver = (issue: number): Promise<unknown> => value(`${lines}.find((line) => line.querySelector("span").textContent.startsWith("#${String(issue)} ")).querySelector("button").click()`);
    await openDialog();
    // The opening handed #7 and #8 over, so the row offers "Hand over" on #9 and #10 alone, once the plan of the release's version says what a hand-over's work item runs.
    await app.until(`${lines}.length === 4 && ${offered} === 2`, "the release's open issues, with Hand over on the two no work item was made from");
    expect(await value<string[]>(`${lines}.map((line) => [line.querySelector("span").textContent, line.querySelectorAll("button").length].join("|"))`)).toEqual(["#7 Issue 7|0", "#8 Issue 8|0", "#9 Issue 9, with no work item of the release|1", "#10 Issue 10, with no work item of the release|1"]);
    const setup = `A hand-over's work item copies no ignored file, then runs the repository's setup command: echo \`basename "$PWD"\` >> '${setups}'`;
    // The row's sentences after the issues, apart from the hint of the person's word on the release's number, which the open release offers too (#1699).
    expect(await value<string[]>(`[...document.querySelectorAll("#release-releases > li > p:not([id^='release-word-'])")].map((sentence) => sentence.textContent)`)).toEqual(["The milestone's closed issues: #5.", setup]);
    // While the press of #9 waits on its read of the issue's milestone, no "Hand over" sends; ended there, the press is refused, and the refusal stands above the dialog's foot.
    gh.hold("milestone", true);
    await handOver(9);
    const [held] = await until(() => (gh.held().length === 1 ? gh.held() : undefined), "the press's read of the issue's milestone held");
    await app.until(`${offered} === 0`, "every Hand over held while the press waits");
    await handOver(10);
    gh.hold("milestone", false);
    process.kill(held as number, "SIGTERM");
    await app.until(`document.getElementById("release-error").textContent !== "" && ${offered} === 2`, "the ended press's refusal, with Hand over sending again");
    // #9 is not in the milestone on GitHub as the press reads it, so the press is refused with the daemon's sentence.
    await handOver(9);
    await app.until(`document.getElementById("release-error").textContent.includes("add it to the milestone on GitHub first")`, "the refusal of an issue the milestone does not hold");
    // Once the issue stands in the milestone, the press hands it over: the dialog stays open, the description gains the issue's line, the work item ran the setup the row showed, and the row offers nothing for #9.
    gh.write("in-9", "");
    // The answer that comes while the button is down waits for its release, as the dialog's other answers do (#1855's K11).
    await app.evaluate(`document.getElementById("release-head").scrollIntoView()`);
    const press = await app.press("#release-head");
    await handOver(9);
    await until(() => (gh.description().includes("Owlery took #9 on") ? true : undefined), "the hand-over the daemon did");
    // A bound whose running out is the result.
    const drawn = await within(async () => ((await value<boolean>(`${offered} > 0`)) ? true : undefined), { ms: 1_000 });
    await press.release();
    expect(drawn).toBeUndefined();
    await app.until(`${lines}.map((line) => line.querySelector("span").textContent).includes("#9 Issue 9") && ${offered} === 1 && document.getElementById("release-error").textContent === ""`, "the row once #9 was handed over");
    expect(await value<boolean>(`document.getElementById("release-dialog").open`)).toBe(true);
    expect(gh.description()).toMatch(/Owlery took #9 on: handed over from release\/next on \d{4}-\d{2}-\d{2}\.$/u);
    const ran = await until(() => {
      const lines = readFileSync(setups, "utf8").split("\n").filter((line) => line !== "");
      return lines.includes("issue-9") ? lines : undefined;
    }, "the setup of the work item of #9");
    expect(ran.sort()).toEqual(["issue-7", "issue-8", "issue-9"]);
    // The press of #10 while #9's waited sent nothing: no read of #10's milestone stands among the calls.
    expect(gh.calls().filter((call) => call.startsWith("issue view 10 "))).toEqual([]);
    await app.click("#release-cancel");
  });

  it("keeps the plan of the version typed when a read of the open release's milestone fails, when one reads another issue, and when the lists carry a later read of the release's close, since a read moves no release (round 1's finding 1, #1928 S1)", async () => {
    const plan = `document.getElementById("release-plan").textContent`;
    const says = `[...document.querySelectorAll("#release-releases > li > p:not([id^='release-word-'])")].map((sentence) => sentence.textContent)`;
    const lines = `[...document.querySelectorAll("#release-releases > li > ul > li > span")].map((line) => line.textContent)`;
    // The counts are of the `planRelease` messages the window sends for each version. The one of the version typed holds the plan the case keeps: the daemon refuses it before it calls `gh`, since release 0.8.0 holds release/next, so no call of the stand-in tells of it. A plan the dialog drops is asked again and adds to that count. The one of 0.8.0 holds the plan the dialog asks for the setup, once at an opening. Each message is counted as it is sent, so a late answer changes neither count (#1707).
    await app.evaluate(`(() => { window.plansAsked = []; const send = WebSocket.prototype.send; WebSocket.prototype.send = function (said) { const message = JSON.parse(said); if (message.type === "planRelease") window.plansAsked.push(message.version); if (window.daemonSocket !== this) { window.daemonSocket = this; this.addEventListener("message", (event) => { const heard = JSON.parse(event.data); if (heard.type === "inbox") window.lastInbox = heard; }); } return send.call(this, said); }; })()`);
    const plansAsked = (): Promise<number[]> => value<number[]>(`["0.8.0", "0.9.0"].map((asked) => window.plansAsked.filter((version) => version === asked).length)`);
    await openDialog();
    await put("release-version", "0.9.0", "input");
    await app.until(`${plan} !== "" && !${plan}.startsWith("Asking")`, "the plan of the version typed");
    const planned = await text("release-plan");
    // Each read is the refresh's look, pressed once the window's earlier request has ended (./refresh-press.ts), and each changes what the row shows, so the lists reach the window.
    gh.fail("milestone-issues", 1, "HTTP 502: Bad Gateway");
    await pressRefresh(app, "page");
    await app.until(`${says}.some((sentence) => sentence.startsWith("The latest read of the milestone failed") && sentence.includes("HTTP 502"))`, "the row with the failed read");
    gh.write("milestone-issues.json", [...[7, 8, 9, 10, 11].map((number) => ({ number, title: `Issue ${String(number)}`, html_url: `https://github.com/owner/project/issues/${String(number)}`, state: "open" })), { number: 5, title: "Issue 5", html_url: "https://github.com/owner/project/issues/5", state: "closed" }]);
    await pressRefresh(app, "page");
    await app.until(`${lines}.some((line) => line.startsWith("#11 ")) && !${says}.some((sentence) => sentence.startsWith("The latest read"))`, "the row with #11 read");
    // A plan dropped at either draw reads "Asking what the release takes…" until the answer to its new ask comes, so once the plan reads as typed again a drop's ask stands in its count.
    await app.until(`${plan} === ${JSON.stringify(planned)}`, "the plan of the version typed after the two reads");
    expect(await plansAsked()).toEqual([1, 1]);
    // The daemon reads a close again by a timer of two minutes and sends its new time with the lists it sends next for another reason, so the case hands the window the last lists the daemon sent with the time and the sentence of the release's close changed, as such lists carry them. The sentence tells that the row was drawn from them.
    const waits = "The close waits for the merge of #9.";
    await app.evaluate(`(() => { const lists = window.lastInbox; window.daemonSocket.dispatchEvent(new MessageEvent("message", { data: JSON.stringify({ ...lists, releases: lists.releases.map((release) => ({ ...release, close: { pullRequest: null, mergeCommit: null, tagged: false, ...release.close, says: ${JSON.stringify(waits)}, readAt: (release.close?.readAt ?? 0) + 120000 } })) }) })); })()`);
    await app.until(`document.getElementById("release-releases").textContent.includes(${JSON.stringify(waits)})`, "the row with the sentence of the later read of the close");
    await app.until(`${plan} === ${JSON.stringify(planned)}`, "the plan of the version typed after the later read of the close");
    expect(await plansAsked()).toEqual([1, 1]);
    await app.click("#release-cancel");
  });

  it("ends each press of the releases' list, Hand over on the rows of a release's issues among them, 16 points or more before the list's room for its rows ends once the list scrolls, so the scroll bar covers none (#1778 S7)", async () => {
    gh.write("milestone-issues.json", Array.from({ length: 30 }, (_, at) => ({ number: 20 + at, title: `Issue ${String(20 + at)}`, html_url: `https://github.com/owner/project/issues/${String(20 + at)}`, state: "open" })));
    await openDialog();
    await pressRefresh(app, "page");
    await app.until(`document.querySelectorAll("#release-releases > li > ul button").length === 30`, "Hand over on each of the thirty issues");
    const read = await value<{ scrolls: boolean; presses: string[]; least: number }>(`(async () => {
      await ${FRAMES_PAST};
      const list = document.getElementById("release-releases");
      const end = list.getBoundingClientRect().left + list.clientLeft + list.clientWidth;
      const presses = [...list.querySelectorAll("button")];
      return { scrolls: list.scrollHeight > list.clientHeight, presses: [...new Set(presses.map((press) => press.textContent))].sort(), least: Math.min(...presses.map((press) => end - press.getBoundingClientRect().right)) };
    })()`);
    expect({ ...read, least: Math.round(read.least) }).toEqual({ scrolls: true, presses: [HAND_OVER, TAKE_NUMBER].sort(), least: 16 });
    await app.click("#release-cancel");
  });

  it("asks for the proposal at its press while the press that opens the release stays on, withdraws the ask at its press, at an issue let go and at the dialog's close and says no withdrawal, and says the daemon's sentence of an ask that failed with the fields as they stood (#1677, A2, A3, A6)", async () => {
    const issuesListed = `document.querySelectorAll("#release-issues input").length === 2`;
    /** The process of the next read of an issue the stand-in holds, after the `count` it held before. */
    const heldRead = (count: number): Promise<number> => until(() => gh.held()[count], "the ask's read of an issue held", { read: () => gh.held() });
    await openDialog();
    await app.until(issuesListed, "the milestone's two issues");
    expect(await value<boolean>(`document.getElementById("release-propose").disabled`)).toBe(true);
    expect(await text("release-proposal-says")).toBe(PROPOSAL_INTRO);
    await app.click(`#release-issues li:nth-child(1) input`);
    await app.click(`#release-issues li:nth-child(2) input`);
    // Each read of a picked issue is held, so an ask runs until something ends it.
    gh.hold("view", true);
    let count = gh.held().length;
    await app.click("#release-propose");
    await app.until(`document.getElementById("release-propose").textContent === ${JSON.stringify(WITHDRAW_LABEL)}`, "the press that withdraws the ask");
    expect(await text("release-proposal-says")).toBe(PROPOSAL_ASKING);
    expect(await value<boolean>(`document.getElementById("release-submit").disabled`)).toBe(false);
    const first = await heldRead(count);
    await app.click("#release-propose");
    await until(() => (alive(first) ? undefined : true), "the held read ended by the withdrawal");
    await app.until(`document.getElementById("release-propose").textContent === ${JSON.stringify(PROPOSE_LABEL)}`, "the press that asks again");
    expect(await text("release-proposal-says")).toBe(PROPOSAL_INTRO);
    // The daemon answers the withdrawn ask with the sentence of its withdrawal, which the window says nowhere. A bound whose running out is the result.
    const said = await within(async () => ((await text("release-proposal-refusal")) !== "" || (await text("status")).includes("withdrawn") ? true : undefined), { ms: 1_000 });
    expect(said).toBeUndefined();
    // Letting a picked issue go withdraws the ask that runs.
    count = gh.held().length;
    await app.click("#release-propose");
    const third = await heldRead(count);
    await app.click(`#release-issues li:nth-child(2) input`);
    await until(() => (alive(third) ? undefined : true), "the held read ended by the issue let go");
    expect(await value<string>(`document.getElementById("release-propose").textContent`)).toBe(PROPOSE_LABEL);
    // The dialog's close withdraws the ask that runs.
    count = gh.held().length;
    await app.click("#release-propose");
    const second = await heldRead(count);
    await app.click("#release-cancel");
    await until(() => (alive(second) ? undefined : true), "the held read ended by the dialog's close");
    gh.hold("view", false);
    // An ask whose read of an issue fails says the daemon's sentence under the press as a refusal, and the version typed stays.
    await openDialog();
    await app.until(issuesListed, "the milestone's two issues again");
    await app.click(`#release-issues li:nth-child(1) input`);
    await put("release-version", "0.9.0", "input");
    gh.fail("view", 1, "gh: Could not resolve to an issue");
    await app.click("#release-propose");
    await app.until(`document.getElementById("release-proposal-refusal").textContent !== ""`, "the ask's refusal under the press");
    expect(await text("release-proposal-refusal")).toMatch(/^Owlery could not read issue .+, so it proposes nothing: /u);
    expect(await value<boolean>(`document.getElementById("release-proposal-says").hidden`)).toBe(true);
    expect(await value<string>(`document.getElementById("release-version").value`)).toBe("0.9.0");
    expect(await value<string>(`document.getElementById("release-propose").textContent`)).toBe(PROPOSE_LABEL);
    await app.click("#release-cancel");
  });

  it("says under the press that the ask waits for disk space, with the two ways on, while the disk holds the ask's session back (D11 of #1258)", async () => {
    // More is kept free than the harness's disk has free.
    await app.click("#machine-button");
    await app.until(`document.getElementById("machine-dialog").open`, "the Machine dialog");
    await app.click("#machine-diskKeptFree");
    await value(`document.getElementById("machine-diskKeptFree").select()`);
    await app.type("#machine-diskKeptFree", "100");
    await app.click("#machine-submit");
    await app.until(`!document.getElementById("machine-dialog").open`, "the Machine dialog closed");
    await openDialog();
    await app.until(`document.querySelectorAll("#release-issues input").length === 2`, "the milestone's two issues");
    await app.click(`#release-issues li:nth-child(1) input`);
    await app.click("#release-propose");
    await app.until(`document.getElementById("release-proposal-says").textContent.startsWith("Waiting for disk space")`, "what holds the ask");
    expect(await text("release-proposal-says")).toBe(diskHoldSays(25_088_950_272, 100e9, "session"));
    expect(await value<string>(`document.getElementById("release-propose").textContent`)).toBe(WITHDRAW_LABEL);
    await app.click("#release-cancel");
  });
});

describe("a release whose number waits for the disk, in the built app (D11 of #1258)", () => {
  let app: BuiltApp | undefined;
  afterAll(async () => {
    await app?.stop();
  }, STOP_MS);

  it("says in the release's row that the close waits for disk space, with the two ways on, in the place of the sentence that the orchestrator proposes the number", async () => {
    const w = await settling();
    // The dialog is offered on a repository that holds a records root.
    mkdirSync(join(w.repo, "agentory"), { recursive: true });
    writeFileSync(join(w.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(w.repo, "add", "agentory");
    git(w.repo, "commit", "--quiet", "-m", "chore: the records place");
    app = await BuiltApp.start(
      { OWLERY_WORKTREES: w.root },
      {
        gh: join(w.folder, "gh"),
        writeRun: (folder) => {
          for (const file of ["repositories.json", RELEASES_FILE]) copyFileSync(join(w.base, "run", file), join(folder, file));
          writeFileSync(join(folder, "limits.json"), JSON.stringify({ diskKeptFree: 100 }));
        },
      },
    );
    await app.until(`document.querySelector('#repositories section[data-repository="1"]')`, "the repository's row");
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    const row = `document.querySelector("#release-releases li > span.sentence")?.textContent`;
    await app.until(`${row}?.includes("Waiting for disk space")`, "what holds the release's close");
    expect(await app.evaluate<string>(row)).toBe(`Release 0.8.0, on release/next: open. ${diskHoldSays(25_088_950_272, 100e9, "session")}`);
    await app.click("#release-cancel");
  }, 120_000);
});

describe("a release that asks again who merges it, in the built app (#1107, round 1's finding 5)", () => {
  let app: BuiltApp;
  let made: ReturnType<typeof temporaryRepository>;
  let runDir: string;

  // The hook starts the built app on a run folder that holds the repository and a release open on it whose answer gave Owlery its merge under an earlier build's words, and whose remote the repository does not hold, so each read of its close fails at the fetch and moves nothing.
  beforeAll(async () => {
    made = temporaryRepository();
    // The dialog is offered on a repository that holds a records root.
    mkdirSync(join(made.repo, "agentory"));
    writeFileSync(join(made.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(made.repo, "add", "agentory");
    git(made.repo, "commit", "--quiet", "-m", "chore: the records place");
    const earlier = { by: "owlery" as const, words: "Owlery merges it into main and tags it: Owlery records this answer, and closes no release yet", at: 0 };
    const release: Release = { id: 1, repositoryId: 1, version: "0.8.0", branch: "release/v0.8.0", remote: "upstream", defaultBranch: "main", cutFrom: null, milestone: null, issues: [7], versionMove: 7, order: "", answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "person", words: "Open each pull request", at: 0 }, releaseMerge: earlier }, request: null, state: "open", stopped: null, openedAt: 0, close: null, proposal: null, numberTaken: null };
    // An open release beside it that holds the words of releases 0.9.0 and 0.10.0, which still read as Owlery's merge (#1395).
    const granted: Release = { ...release, id: 3, version: "0.6.0", branch: "release/v0.6.0", answers: { ...release.answers, releaseMerge: { by: "owlery", words: "Owlery merges it into main and tags it when the release closes, once every check of its pull request has passed, Owlery's inspection among them", at: 0 } } };
    // A closed release beside it, whose close no read moves, so its row keeps its tag and its merge commit.
    const closed: Release = { ...release, id: 2, version: "0.7.0", branch: "release/v0.7.0", answers: { ...release.answers, releaseMerge: { by: "person", words: "I merge it into main and tag it", at: 0 } }, state: "closed", close: { pullRequest: { number: 70, url: "https://github.com/owner/project/pull/70" }, mergeCommit: "4b825dc642cb6eb9a060e54bf8d69288fbee4904", tagged: true, says: null, readAt: 0 } };
    app = await BuiltApp.start(
      { OWLERY_WORKTREES: made.root },
      {
        gh: releaseGh(made.base).gh[0],
        writeRun: (folder) => {
          runDir = folder;
          writeFileSync(join(folder, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: made.repo, name: null, icon: null, defaultBase: null, hidden: false, addedAt: 1, groups: [], workItems: [] }] }), { mode: 0o600 });
          writeFileSync(join(folder, RELEASES_FILE), JSON.stringify({ nextReleaseId: 4, releases: [release, closed, granted] }), { mode: 0o600 });
        },
      },
    );
    await app.until(`document.querySelector('#repositories section[data-repository="1"]')`, "the repository's row");
  }, 120_000);

  afterEach(...atRestAfterFailure(() => app));

  afterAll(async () => {
    await app?.stop();
    made?.remove();
  }, STOP_MS);

  it("lists the release with the sentence that its close leaves the merge to the person and the two answers, and keeps the one pressed with its words, after which the row asks nothing", async () => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    await app.until(`document.querySelectorAll("#release-releases li.asks > button").length === 2`, "the release's row with the two answers");
    expect(await app.evaluate<string>(`document.querySelector("#release-releases li > span.sentence").textContent`)).toContain(RELEASE_MERGE_ASKED);
    const words = releaseMergeWords("person", "main");
    expect(await app.evaluate<string[]>(`[...document.querySelectorAll("#release-releases li.asks > button")].map((button) => button.textContent)`)).toEqual([words, releaseMergeWords("owlery", "main")]);
    await app.click(`#release-releases li.asks > button`);
    // The open release, whose number is not taken yet, still offers "Take this number" of the person's word on it (#1699), and no answer.
    await app.until(`document.querySelectorAll("#release-releases li > button").length === 0 && !document.querySelector("#release-releases li > span.sentence").textContent.includes(${JSON.stringify(RELEASE_MERGE_ASKED)})`, "the release's row once its answer was kept");
    const kept = JSON.parse(readFileSync(join(runDir, RELEASES_FILE), "utf8")) as { releases: Release[] };
    expect(kept.releases[0]?.answers.releaseMerge).toMatchObject({ by: "person", words });
    await app.click("#release-cancel");
  });

  it("draws the closed release's tag and merge commit in the fixed-width face, each a code element, and shows no backtick of its sentence (round 2's finding 2)", async () => {
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Open a release…").click()`);
    await app.until(`document.querySelectorAll("#release-releases li").length === 3`, "the three releases' rows");
    const row = `document.querySelectorAll("#release-releases li > span.sentence")[1]`;
    expect(await app.evaluate<string>(`${row}.textContent`)).toBe("Release 0.7.0, on release/v0.7.0: closed, tagged v0.7.0 on the merge commit 4b825dc.");
    // The release kept with the words of releases 0.9.0 and 0.10.0 asks nothing and carries no asked sentence (#1395).
    expect(await app.evaluate<string>(`document.querySelectorAll("#release-releases li")[2].textContent`)).not.toContain(RELEASE_MERGE_ASKED);
    expect(await app.evaluate<number>(`document.querySelectorAll("#release-releases li")[2].querySelectorAll(":scope > button").length`)).toBe(0);
    expect(await app.evaluate<string[]>(`[...${row}.querySelectorAll("code")].map((code) => code.textContent)`)).toEqual(["v0.7.0", "4b825dc"]);
    expect(await app.evaluate<string>(`getComputedStyle(${row}.querySelector("code")).fontFamily`)).toBe(await app.evaluate<string>(`getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim()`));
    await app.click("#release-cancel");
  });
});
