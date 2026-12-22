// A release that holds the merges into the branch `release/x`, as
// `releases.json` keeps it (`src/daemon/release-hold.ts`, #1739), which
// `watch-merge.test.ts` and `daemon-release-hold.test.ts` write into a run
// folder before a daemon starts on it.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { holdSays } from "../src/daemon/release-hold";
import { RELEASES_FILE } from "../src/daemon/releases";
import { type ListedRelease, type Release, type ReleaseClose, releaseMergeWords } from "../src/shared/protocol-release";
import type { ServerMessage } from "../src/shared/protocol";
import { NOW } from "./chain-work-item";

/** The release's pull request into `main`, as the store keeps it. */
export const RELEASE_PULL_REQUEST = { number: 80, url: "https://github.com/owner/project/pull/80" };

/** The close of the release while its pull request is open, changed as the case says, with no `holdsSince` where the case gives none, as an earlier build wrote it. */
export const closeOf = (more: Partial<ReleaseClose> = {}): ReleaseClose => ({ pullRequest: RELEASE_PULL_REQUEST, mergeCommit: null, tagged: false, says: null, readAt: NOW, ...more });

/** Release 0.8.0 of the run folder's first repository on `release/x`, `closing` with its pull request open and the merge of that one the person's, changed as the case says. */
export const heldRelease = (more: Partial<Release> = {}): Release => ({
  id: 1,
  repositoryId: 1,
  version: "0.8.0",
  branch: "release/x",
  remote: "origin",
  defaultBranch: "main",
  cutFrom: null,
  milestone: null,
  issues: [7],
  versionMove: 7,
  order: "",
  answers: { route: { route: "whole", destination: "pull-request" }, workItemMerges: { by: "owlery", words: "Merge each", at: NOW }, releaseMerge: { by: "person", words: releaseMergeWords("person", "main"), at: NOW } },
  request: null,
  state: "closing",
  stopped: null,
  openedAt: NOW,
  close: closeOf(),
  proposal: null,
  numberTaken: null,
  ...more,
});

/** What a work item held by the release is told while the release's pull request has not merged. */
export const HELD = holdSays(heldRelease());

/** Writes the release into the run folder's `releases.json`. */
export const writeRelease = (runDir: string, release: Release): void => writeFileSync(join(runDir, RELEASES_FILE), JSON.stringify({ nextReleaseId: 2, releases: [release] }), { mode: 0o600 });

/** The release as the newest lists among a client's messages carry it. */
export const latestRelease = (messages: readonly ServerMessage[]): ListedRelease | undefined => messages.flatMap((m) => (m.type === "ready" || m.type === "inbox" ? (m.releases ?? []) : [])).at(-1);
