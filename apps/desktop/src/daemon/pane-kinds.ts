import type { PaneKindInfo } from "../shared/protocol-sessions";

/**
 * The kinds of pane the daemon offers, in the order a client shows them. A
 * client reads the label, whether the kind reports its agent's state,
 * whether a pane of it can start on the latest conversation of its folder,
 * whether it is launched under an account and whether an ended pane of it
 * resumes its conversation by its id from here, and names no kind itself
 * (docs/architecture.md, "Rules that keep it portable"). A shell declares no
 * `resumes`, since its process is not brought back.
 */
export const PANE_KINDS: readonly PaneKindInfo[] = [
  { kind: "shell", label: "Shell", reportsState: false, continues: false, accounts: true },
  { kind: "claude", label: "Claude Code", reportsState: true, continues: true, accounts: true, resumes: true },
];
