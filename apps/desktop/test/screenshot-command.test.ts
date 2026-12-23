// layer: logic
// The cases of the screenshot command's own functions (./screenshots.ts),
// which start no app and no process: the themes a run is asked for, the file of each view,
// the run's folder, a PNG file's size, the pane a work item's events go to,
// the order of the scene's work items and its refused workflow file
// (./screenshots-scene.ts). The run
// itself is ./screenshots.test.ts, and these cases are skipped where
// `OWLERY_SCREENSHOTS` is `1`, as `pnpm run screenshots` sets it.
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { isModelChoice } from "../src/shared/stage-models";
import { createdPane, pngSize, runFolder, shots, themesAsked } from "./screenshots";
import { REFUSED_MODEL, refusedWorkflowText, RUN, STORED, WORK_ITEMS } from "./screenshots-scene";

describe.skipIf(RUN)("the screenshot command, without the app", () => {
  it("captures the theme a first run opens in where no theme is asked for", () => {
    expect(themesAsked(undefined)).toEqual(["night-watch"]);
    expect(themesAsked("")).toEqual(["night-watch"]);
  });

  it("captures every theme where it is asked for all, and a named theme beside the first run's, in the themes' own order", () => {
    expect(themesAsked("all")).toEqual(["night-watch", "register", "desk"]);
    expect(themesAsked("desk")).toEqual(["night-watch", "desk"]);
    expect(themesAsked("desk, register")).toEqual(["night-watch", "register", "desk"]);
    expect(themesAsked("night-watch")).toEqual(["night-watch"]);
  });

  it("stands the stored work items first among the run's work items, in their order, so their ids count from 1", () => {
    expect(WORK_ITEMS.slice(0, STORED.length).map(({ title }) => title)).toEqual(STORED);
  });

  it("commits, for the view workflow-edit, a workflow file one of whose stages names a model the loaders refuse, on a line of its own", () => {
    expect(isModelChoice(REFUSED_MODEL)).toBe(false);
    const { stages } = JSON.parse(refusedWorkflowText()) as { stages: Record<string, { model: string }> };
    expect(Object.values(stages).filter(({ model }) => !isModelChoice(model)).map(({ model }) => model)).toEqual([REFUSED_MODEL]);
    expect(refusedWorkflowText().split("\n").filter((line) => line.includes(REFUSED_MODEL)).map((line) => line.trim())).toEqual([`"model": "${REFUSED_MODEL}"`]);
  });

  it("refuses a name that is no theme's, and names it", () => {
    expect(() => themesAsked("desk,letter")).toThrow("OWLERY_SCREENSHOT_THEMES names letter, and the themes are night-watch, register, desk, or all");
  });

  it("names one file for each view in each appearance of each theme, the shots of a release's proposal after every other", () => {
    expect(shots(["night-watch"]).map((shot) => shot.file)).toEqual([
      "night-watch-dark-summary.png",
      "night-watch-dark-inbox.png",
      "night-watch-dark-drafts.png",
      "night-watch-dark-publish-draft.png",
      "night-watch-dark-questions.png",
      "night-watch-dark-view.png",
      "night-watch-dark-find.png",
      "night-watch-dark-parked.png",
      "night-watch-dark-batch.png",
      "night-watch-dark-finished.png",
      "night-watch-dark-picked.png",
      "night-watch-dark-changes.png",
      "night-watch-dark-comment.png",
      "night-watch-dark-comments.png",
      "night-watch-dark-finding.png",
      "night-watch-dark-files.png",
      "night-watch-dark-files-finding.png",
      "night-watch-dark-file-edit.png",
      "night-watch-dark-file-held.png",
      "night-watch-dark-workflow-edit.png",
      "night-watch-dark-lapsed.png",
      "night-watch-dark-commits.png",
      "night-watch-dark-staging.png",
      "night-watch-dark-staged.png",
      "night-watch-dark-cleared-again.png",
      "night-watch-dark-pull-request-offered.png",
      "night-watch-dark-pull-request-retry.png",
      "night-watch-dark-pull-request-hotfix.png",
      "night-watch-dark-reviewed.png",
      "night-watch-dark-inspection-only.png",
      "night-watch-dark-inspection-alone.png",
      "night-watch-dark-direct.png",
      "night-watch-dark-judged-direct.png",
      "night-watch-dark-frame.png",
      "night-watch-dark-build.png",
      "night-watch-dark-took.png",
      "night-watch-dark-setup-failed.png",
      "night-watch-dark-held.png",
      "night-watch-dark-resume.png",
      "night-watch-dark-conversations.png",
      "night-watch-dark-menu.png",
      "night-watch-dark-route.png",
      "night-watch-dark-tabs.png",
      "night-watch-dark-rename.png",
      "night-watch-dark-tabs-more.png",
      "night-watch-dark-dialog.png",
      "night-watch-dark-issues.png",
      "night-watch-dark-issues-found.png",
      "night-watch-dark-issues-picked.png",
      "night-watch-dark-pick-asks.png",
      "night-watch-dark-pick-remembered.png",
      "night-watch-dark-settings.png",
      "night-watch-dark-accounts.png",
      "night-watch-dark-accounts-adding.png",
      "night-watch-dark-accounts-added.png",
      "night-watch-dark-usage.png",
      "night-watch-dark-machine.png",
      "night-watch-dark-machine-hold.png",
      "night-watch-dark-app-settings.png",
      "night-watch-dark-delete.png",
      "night-watch-dark-archive.png",
      "night-watch-dark-restore.png",
      "night-watch-dark-narrowed.png",
      "night-watch-dark-records.png",
      "night-watch-dark-check-move.png",
      "night-watch-dark-adoptions.png",
      "night-watch-dark-adoptions-plan.png",
      "night-watch-dark-adoptions-listed.png",
      "night-watch-dark-adoptions-search.png",
      "night-watch-dark-adoptions-counted.png",
      "night-watch-dark-adoptions-mark.png",
      "night-watch-dark-merge-conflict.png",
      "night-watch-dark-merge-lapsed.png",
      "night-watch-dark-merge-hotfix.png",
      "night-watch-dark-merge-check.png",
      "night-watch-dark-merge-stopped.png",
      "night-watch-dark-rewrite-failed.png",
      "night-watch-dark-merged.png",
      "night-watch-dark-check-failed.png",
      "night-watch-dark-pull-request-comments.png",
      "night-watch-dark-pull-request-merges-over.png",
      "night-watch-dark-way-back.png",
      "night-watch-dark-came-back-sheet.png",
      "night-watch-dark-release.png",
      "night-watch-dark-release-number.png",
      "night-watch-dark-release-number-kept.png",
      "night-watch-dark-settle.png",
      "night-watch-dark-carry.png",
      "night-watch-dark-records-earlier.png",
      "night-watch-dark-update-notice.png",
      "night-watch-dark-update.png",
      "night-watch-dark-update-download.png",
      "night-watch-dark-update-downloading.png",
      "night-watch-dark-update-failed.png",
      "night-watch-dark-update-restart.png",
      "night-watch-dark-update-waits.png",
      "night-watch-light-summary.png",
      "night-watch-light-inbox.png",
      "night-watch-light-drafts.png",
      "night-watch-light-publish-draft.png",
      "night-watch-light-questions.png",
      "night-watch-light-view.png",
      "night-watch-light-find.png",
      "night-watch-light-parked.png",
      "night-watch-light-batch.png",
      "night-watch-light-finished.png",
      "night-watch-light-picked.png",
      "night-watch-light-changes.png",
      "night-watch-light-comment.png",
      "night-watch-light-comments.png",
      "night-watch-light-finding.png",
      "night-watch-light-files.png",
      "night-watch-light-files-finding.png",
      "night-watch-light-file-edit.png",
      "night-watch-light-file-held.png",
      "night-watch-light-workflow-edit.png",
      "night-watch-light-lapsed.png",
      "night-watch-light-commits.png",
      "night-watch-light-staging.png",
      "night-watch-light-staged.png",
      "night-watch-light-cleared-again.png",
      "night-watch-light-pull-request-offered.png",
      "night-watch-light-pull-request-retry.png",
      "night-watch-light-pull-request-hotfix.png",
      "night-watch-light-reviewed.png",
      "night-watch-light-inspection-only.png",
      "night-watch-light-inspection-alone.png",
      "night-watch-light-direct.png",
      "night-watch-light-judged-direct.png",
      "night-watch-light-frame.png",
      "night-watch-light-build.png",
      "night-watch-light-took.png",
      "night-watch-light-setup-failed.png",
      "night-watch-light-held.png",
      "night-watch-light-resume.png",
      "night-watch-light-conversations.png",
      "night-watch-light-menu.png",
      "night-watch-light-route.png",
      "night-watch-light-tabs.png",
      "night-watch-light-rename.png",
      "night-watch-light-tabs-more.png",
      "night-watch-light-dialog.png",
      "night-watch-light-issues.png",
      "night-watch-light-issues-found.png",
      "night-watch-light-issues-picked.png",
      "night-watch-light-pick-asks.png",
      "night-watch-light-pick-remembered.png",
      "night-watch-light-settings.png",
      "night-watch-light-accounts.png",
      "night-watch-light-accounts-adding.png",
      "night-watch-light-accounts-added.png",
      "night-watch-light-usage.png",
      "night-watch-light-machine.png",
      "night-watch-light-machine-hold.png",
      "night-watch-light-app-settings.png",
      "night-watch-light-delete.png",
      "night-watch-light-archive.png",
      "night-watch-light-restore.png",
      "night-watch-light-narrowed.png",
      "night-watch-light-records.png",
      "night-watch-light-check-move.png",
      "night-watch-light-adoptions.png",
      "night-watch-light-adoptions-plan.png",
      "night-watch-light-adoptions-listed.png",
      "night-watch-light-adoptions-search.png",
      "night-watch-light-adoptions-counted.png",
      "night-watch-light-adoptions-mark.png",
      "night-watch-light-merge-conflict.png",
      "night-watch-light-merge-lapsed.png",
      "night-watch-light-merge-hotfix.png",
      "night-watch-light-merge-check.png",
      "night-watch-light-merge-stopped.png",
      "night-watch-light-rewrite-failed.png",
      "night-watch-light-merged.png",
      "night-watch-light-check-failed.png",
      "night-watch-light-pull-request-comments.png",
      "night-watch-light-pull-request-merges-over.png",
      "night-watch-light-way-back.png",
      "night-watch-light-came-back-sheet.png",
      "night-watch-light-release.png",
      "night-watch-light-release-number.png",
      "night-watch-light-release-number-kept.png",
      "night-watch-light-settle.png",
      "night-watch-light-carry.png",
      "night-watch-light-records-earlier.png",
      "night-watch-light-update-notice.png",
      "night-watch-light-update.png",
      "night-watch-light-update-download.png",
      "night-watch-light-update-downloading.png",
      "night-watch-light-update-failed.png",
      "night-watch-light-update-restart.png",
      "night-watch-light-update-waits.png",
      "night-watch-dark-release-proposal-asked.png",
      "night-watch-dark-release-proposal.png",
      "night-watch-dark-release-proposal-failed.png",
      "night-watch-light-release-proposal-asked.png",
      "night-watch-light-release-proposal.png",
      "night-watch-light-release-proposal-failed.png",
    ]);
    const all = shots(["night-watch", "register", "desk"]);
    expect(all).toHaveLength(594);
    expect(new Set(all.map((shot) => shot.file)).size).toBe(594);
    // The shots of a release's proposal stand after every other shot of every theme and appearance.
    expect(all[575]).toEqual({ theme: "desk", appearance: "light", view: "update-waits", file: "desk-light-update-waits.png" });
    expect(all.slice(576).map((shot) => `${shot.theme}-${shot.appearance}-${shot.view}`)).toEqual(["night-watch", "register", "desk"].flatMap((theme) => ["dark", "light"].flatMap((appearance) => ["release-proposal-asked", "release-proposal", "release-proposal-failed"].map((view) => `${theme}-${appearance}-${view}`))));
  });

  it("writes into a folder named by the run's start, or into the folder it is given", () => {
    expect(runFolder(undefined, "/app", new Date(Date.UTC(2026, 10, 22, 9, 15, 0, 123)))).toBe("/app/screenshots/20261122T091500Z");
    expect(runFolder("", "/app", new Date(Date.UTC(2026, 0, 2, 3, 4, 5)))).toBe("/app/screenshots/20260102T030405Z");
    expect(runFolder("/elsewhere/shots", "/app", new Date(0))).toBe("/elsewhere/shots");
    expect(runFolder("shots", "/app", new Date(0))).toBe(resolve("shots"));
  });

  it("reads a PNG file's width and height, and refuses bytes that are not a PNG file's", () => {
    // The first 24 bytes of a PNG file of 1440 by 900: its signature, and the length, the name and the first two fields of its header.
    const head = Buffer.from("89504e470d0a1a0a0000000d49484452000005a000000384", "hex");
    expect(pngSize(head)).toEqual({ width: 1440, height: 900 });
    expect(() => pngSize(Buffer.from("not a PNG file, and long enough to hold a header"))).toThrow("the bytes are not a PNG file's");
    expect(() => pngSize(head.subarray(0, 20))).toThrow("the bytes are not a PNG file's");
    const noHeader = Buffer.from(head);
    noHeader.write("IDAT", 12, "latin1");
    expect(() => pngSize(noHeader)).toThrow("the bytes are not a PNG file's");
    const noSignature = Buffer.from(head);
    noSignature[0] = 0x88;
    expect(() => pngSize(noSignature)).toThrow("the bytes are not a PNG file's");
  });

  it("feeds a work item's events to the pane its creation named, never to the setup pane that started before it, and refuses a work item without that pane", () => {
    const workItems = [
      { id: 1, title: "Rename the settings file", setup: null },
      { id: 2, title: "Fix the login redirect", setup: { paneId: 3 } },
      { id: 3, title: "Set up alone", setup: { paneId: 5 } },
    ];
    const sessions = [
      { id: 1, workItemId: 1 },
      { id: 3, workItemId: 2 },
      { id: 4, workItemId: 2 },
      { id: 5, workItemId: 3 },
    ];
    expect(createdPane({ workItems, sessions }, "Rename the settings file").id).toBe(1);
    expect(createdPane({ workItems, sessions }, "Fix the login redirect").id).toBe(4);
    expect(() => createdPane({ workItems, sessions }, "Set up alone")).toThrow("the daemon lists no pane of Set up alone");
    expect(() => createdPane({ workItems, sessions }, "Add an export of the history")).toThrow("the daemon lists no pane of Add an export of the history");
  });
});
