// The work items, panes, sessions, times, machine and repository that
// several of the test files of the modules of src/renderer/view/ build their
// cases on, and the reading of a menu's entries without their descriptions.
// It is no test file.
import { type Ahead, inboxLine, lineText } from "../src/renderer/view/line";
import { type MenuEntry, type MenuRowItem } from "../src/renderer/view/menus";
import type { Machine } from "../src/shared/protocol-machine";
import type { Repository } from "../src/shared/protocol-repository";
import type { HeadlessInfo, PaneKindInfo, SessionInfo } from "../src/shared/protocol-sessions";
import type { CommitInfo, WorkItem, WorktreeSetup } from "../src/shared/protocol-work-item";

export const LOGIN: WorkItem = {
  id: 1,
  title: "Fix the login bug",
  repoId: 1,
  repo: "/r/project",
  repoName: "project",
  branch: "owlery/fix-the-login-bug",
  worktree: "/w/project/fix-the-login-bug",
  createdAt: 1234,
  baseCommit: null,
  baseBranch: null,
  aheadOfBase: null,
  behindBase: null,
  newCommits: null,
  commits: null,
  changes: null,
  pinned: false,
  muted: false,
  groupId: null,
  archivedAt: null,
  decisions: [],
  questions: [],
  unread: [],
  setup: null,
  chain: null,
  pullRequest: null,
};
/** A setup whose command runs in pane 3, begun at 1000, which copied two paths. */
export const RUNNING_SETUP: WorktreeSetup = { copied: [".env", "node_modules/"], copiedCount: 2, failedCopies: [], command: "pnpm install\n", paneId: 3, state: "running", exitCode: null, failure: null, startedAt: 1000, endedAt: null };
export const SEARCH: WorkItem = { ...LOGIN, id: 2, title: "Speed up search", branch: "owlery/speed-up-search", worktree: "/w/project/speed-up-search" };

// What the daemon offers today, as `ready` carries it.
export const KINDS: PaneKindInfo[] = [
  { kind: "shell", label: "Shell", reportsState: false, continues: false },
  { kind: "claude", label: "Claude Code", reportsState: true, continues: true },
];

export function session(id: number, fields: Partial<SessionInfo> = {}): SessionInfo {
  return { id, kind: "claude", alive: true, workItemId: 1, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null, ...fields };
}

/** A proofer's session of the work item 1 that works, but for the fields given. */
export function headless(id: number, fields: Partial<HeadlessInfo> = {}): HeadlessInfo {
  return { id, workItemId: 1, prompt: "Which file holds the login form?", state: "working", answer: "", error: null, usage: null, startedAt: 1234, errorOutput: "", stopped: null, role: { role: "proofer", stage: "round" }, ...fields };
}

/** What a daemon that keeps the caps sends of a Mac with 36 GB of memory, 6 performance cores and 25.1 GB free, where no cap is set and nothing runs. */
export const MACHINE: Machine = {
  reading: { memoryBytes: 38_654_705_664, cores: 12, performanceCores: 6, load: 3.9, disk: { freeBytes: 25_088_950_272, totalBytes: 494_384_795_648 } },
  agents: { proposed: 6, byCores: 6, byMemory: 27, set: null, running: 0, perAgentBytes: 679 * 1024 ** 2, measured: 0, queue: [] },
  worktrees: { proposed: null, set: null, standing: 1, perWorktreeBytes: null, keepFreeBytes: 10_000_000_000 },
  panes: { proposed: 8, set: null },
  heavy: { proposed: 1, byCores: 1, byMemory: 2, set: null, queue: [] },
  scrollback: { proposed: 5000, set: null },
};

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const NOW = 1_000_000_000_000;

export function commit(hash: string, subject: string, fields: Partial<CommitInfo> = {}): CommitInfo {
  return { hash, subject, at: NOW - 5 * MINUTE, added: 1, removed: 0, ...fields };
}

export const PROJECT: Repository = { id: 1, folder: "/r/project", name: "project", customName: null, icon: null, defaultBase: null, hidden: false, groups: [], records: { root: null, check: null, broadGate: null }, chain: { owl: false } };

/** A menu's entries without their descriptions, which a case of their own holds: an entry that opens a submenu with its items, and a row with its items, read the same way. */
export const plain = (entries: readonly (MenuEntry | MenuRowItem)[]): { label: string; [field: string]: unknown }[] =>
  entries.map(({ description: _says, ...entry }) => ("opens" in entry ? { ...entry, opens: plain(entry.opens) } : "row" in entry ? { ...entry, row: plain(entry.row) } : entry));

/** Three Shell panes of the work item 1, in the tabs' order. */
export const SHELL_TABS = [session(4, { kind: "shell" }), session(5, { kind: "shell" }), session(6, { kind: "shell" })];

/** The same panes as a daemon that keeps a pane's name and colour sends them, none named and none coloured. */
export const MARKED_TABS = SHELL_TABS.map((tab) => ({ ...tab, name: null, colour: null }));

/** What a daemon of an earlier build sends of the same Mac: no scrollback. */
export const { scrollback: _unsent, ...EARLIER_MACHINE } = MACHINE;

/** A work item's age on its line, read with the one pane given and beside the work items given, as the window reads it where the daemon sent no state (`inboxLine`, its `since`). */
export function lineAge(workItem: WorkItem, pane?: SessionInfo, beside: readonly WorkItem[] = [workItem]): number | null {
  return inboxLine(workItem, pane ? [pane] : [], KINDS, beside).since;
}

/** A work item's second row, read with the one pane given and beside the work items given, as the window reads it where the daemon sent no state (`lineText` over `inboxLine`). */
export function secondRow(workItem: WorkItem, pane: SessionInfo | undefined, searching: boolean, ahead: Ahead | null = null, beside: readonly WorkItem[] = [workItem]): ReturnType<typeof lineText> {
  return lineText(workItem, inboxLine(workItem, pane ? [pane] : [], KINDS, beside), pane, searching, ahead);
}
