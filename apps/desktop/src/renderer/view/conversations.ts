// The list of a repository's conversations that a work item's view's head
// opens (#61), apart from the dialog that draws it (../conversations-dialog):
// its rows in their order, each with its title, its place, its branch, its
// age, its accounts and its marks, the words that filter them, and what the
// dialog says of an empty list and of the conversations that could not be
// read. Like every module of this folder, it draws nothing.
import type { ListedConversation } from "../../shared/protocol-conversations";
import { ageOf, counted } from "./words";

/** One row of the list: the conversation it brings in, what it shows, and whether it stands in the work item's own folder. */
export interface ConversationRow {
  conversation: string;
  title: string;
  /** The folder its newest line names, as the daemon sent it, which the row's tooltip shows. */
  folder: string;
  /** That folder as a person knows it: the work item, the main checkout or the other work item it stands in, with the folder under it after a comma. */
  place: string;
  branch: string;
  age: string;
  accounts: string;
  marks: string[];
  here: boolean;
  /** Whether a pane of the daemon runs it, so a bring-in of it is refused and the dialog offers none. */
  running: boolean;
}

/** The part of `folder` under `root`: empty where it is `root`, and null where it stands elsewhere. */
function under(folder: string, root: string): string | null {
  if (folder === root) return "";
  return folder.startsWith(`${root}/`) ? folder.slice(root.length + 1) : null;
}

/**
 * The rows of the list, from the conversations the daemon sent: the ones in
 * the work item's own folder first, the first of `places`, then the others,
 * each newest first. `places` are the folders a person knows, each with its
 * name: the work item's worktree, the repository's main checkout, and the
 * worktrees of its other work items. A row names its place by the deepest of
 * them its folder stands in, and its accounts by `names`, or by its id where
 * the window holds none. A row is kept where every word of `words` stands, in
 * any case, in its title, its place, its folder, its branch or its accounts.
 */
export function conversationRows(listed: readonly ListedConversation[], places: readonly { folder: string; name: string }[], words: string, names: ReadonlyMap<number, string>, now: number): ConversationRow[] {
  const own = places[0]?.folder;
  // An empty word, which the split leaves at the ends, stands in every text.
  const wanted = words.toLowerCase().split(/\s+/u);
  return listed
    .map((conversation) => {
      const at = places
        .map((place) => ({ name: place.name, rest: under(conversation.folder, place.folder), depth: place.folder.length }))
        .filter((place): place is { name: string; rest: string; depth: number } => place.rest !== null)
        .sort((a, b) => b.depth - a.depth)[0];
      const row: ConversationRow = {
        conversation: conversation.conversation,
        title: conversation.title ?? "Untitled conversation",
        folder: conversation.folder,
        place: at === undefined ? conversation.folder : at.rest === "" ? at.name : `${at.name}, ${at.rest}`,
        branch: conversation.branch ?? "No branch",
        age: `${ageOf(conversation.lastAt, now)} ago`,
        accounts: conversation.accountIds.map((id) => names.get(id) ?? String(id)).join(", "),
        marks: [...(conversation.folderGone ? ["Folder gone"] : []), ...(conversation.branchGone ? ["Branch gone"] : []), ...(conversation.paneId !== null ? ["Runs in a pane"] : [])],
        here: own !== undefined && under(conversation.folder, own) !== null,
        running: conversation.paneId !== null,
      };
      return { row, lastAt: conversation.lastAt };
    })
    .filter(({ row }) => {
      const text = [row.title, row.place, row.folder, row.branch, row.accounts].join(" ").toLowerCase();
      return wanted.every((word) => text.includes(word));
    })
    .sort((a, b) => Number(b.row.here) - Number(a.row.here) || b.lastAt - a.lastAt)
    .map(({ row }) => row);
}

/**
 * What the dialog says over its rows: that the list is asked for, before the
 * daemon answers (`answered` null); that the agent, named `agent`, keeps no
 * conversation in the repository's folders; or that no row holds the words,
 * where no row of a list that holds some is `shown`; and how many
 * conversations could not be read, or null where every one was.
 */
export function conversationsSay(answered: { conversations: readonly ListedConversation[]; unread: number } | null, shown: number, agent: string): { empty: string | null; unread: string | null } {
  if (answered === null) return { empty: `Reading the conversations ${agent} keeps…`, unread: null };
  const empty = answered.conversations.length === 0 ? `${agent} keeps no conversation in this repository's folders.` : shown === 0 ? "No conversation holds these words." : null;
  const unread = answered.unread === 0 ? null : `${counted(answered.unread, "conversation", "conversations")} could not be read, so ${answered.unread === 1 ? "it is" : "they are"} not listed.`;
  return { empty, unread };
}
