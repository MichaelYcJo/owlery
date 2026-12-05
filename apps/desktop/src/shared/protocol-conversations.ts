// The conversations the agent's CLI already keeps for a repository's
// folders, as the daemon lists them to a client that asks (`conversations`)
// and a client names one to bring into a work item (`bringIn`) (#61). A
// conversation is named by its id, an opaque text a client sends back
// unchanged, and no field names a vendor (docs/architecture.md, "What a
// session survives" and "Rules that keep it portable").

/** One conversation of a repository's list. */
export interface ListedConversation {
  /** The conversation's id, which a client sends back unchanged in a `bringIn`. */
  conversation: string;
  /** Its newest title, or else its first prompt, or null where it holds neither. */
  title: string | null;
  /** The folder its newest line naming a folder names: the repository's main checkout, a folder under it, or a worktree of one of its work items or a folder under one. */
  folder: string;
  /** The branch that line names, or null where it named none. */
  branch: string | null;
  /** Whether that folder no longer exists. */
  folderGone: boolean;
  /** Whether that branch no longer exists in the repository; false where it named none. */
  branchGone: boolean;
  /** The daemon's clock when the conversation was last written. */
  lastAt: number;
  /** The accounts, System default's among them, whose config folder keeps the conversation, in the daemon's order of accounts. */
  accountIds: number[];
  /** The live pane of the daemon that runs the conversation, or null where none does. */
  paneId: number | null;
}
