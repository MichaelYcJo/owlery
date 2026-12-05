// The dialog of a repository's conversations (#61), which a work item's pane
// bar opens: the conversations the agent's CLI keeps for the repository's
// folders, which it asks the daemon for at each opening, a field whose words
// filter them, and the bring-in of the one picked into the work item, in a
// new pane that comes in front once the daemon answers. What it says is
// ./view/conversations's.
import type { ListedConversation } from "../shared/protocol-conversations";
import { type Asking, ask, opened, repositoryOf, waiting } from "./dialog";
import { byId, held, request, send } from "./shared";
import { startSize } from "./stage";
import { conversationRows, conversationsSay } from "./view/conversations";

export const conversationsDialog = byId<HTMLDialogElement>("conversations-dialog");
const words = byId<HTMLInputElement>("conversations-words");
const list = byId("conversations-list");
const CONVERSATIONS: Asking = { dialog: conversationsDialog, error: byId("conversations-error"), button: byId<HTMLButtonElement>("conversations-submit") };
// The work item the dialog brings a conversation into, the request of its list, the daemon's answer or null until it answers, and the conversation picked.
let into: number | undefined;
let listRequest: number | undefined;
let listed: { conversations: ListedConversation[]; unread: number } | null = null;
let picked: string | null = null;

/** The work item the dialog is open on, archived ones among them. */
function workItemOf(id: number | undefined) {
  return [...held.workItems, ...held.archived].find((workItem) => workItem.id === id);
}

/** The label of the kind of pane a bring-in starts: the first that declares `resumes`. */
function agentLabel(): string {
  return held.paneKinds.find((kind) => kind.resumes === true)?.label ?? "The agent";
}

/**
 * Draws the dialog from the daemon's answer and the words typed: the rows in
 * the order and with the marks of ./view/conversations's `conversationRows`,
 * the one picked selected, what it says of an empty list and of the
 * conversations it could not read, and the button, which is on only for a
 * picked row no pane runs. It closes where the window's lists no longer hold
 * the work item or its repository.
 */
export function showConversations(): void {
  const workItem = workItemOf(into);
  const repository = repositoryOf(workItem?.repoId);
  if (workItem === undefined || repository === undefined) {
    if (conversationsDialog.open) conversationsDialog.close();
    return;
  }
  byId("conversations-head").textContent = `${agentLabel()} conversations of ${repository.name}`;
  const places = [
    { folder: workItem.worktree, name: "This work item" },
    { folder: repository.folder, name: "Main checkout" },
    ...[...held.workItems, ...held.archived].filter((other) => other.repoId === repository.id && other.id !== workItem.id).map((other) => ({ folder: other.worktree, name: other.title })),
  ];
  const names = new Map((held.accounts?.accounts ?? []).map((account) => [account.id, account.name]));
  const rows = conversationRows(listed?.conversations ?? [], places, words.value, names, Date.now());
  if (!rows.some((row) => row.conversation === picked && !row.running)) picked = null;
  list.replaceChildren(
    ...rows.map((row) => {
      const item = document.createElement("li");
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(row.conversation === picked));
      item.setAttribute("aria-disabled", String(row.running));
      item.title = row.folder;
      const facts = document.createElement("span");
      facts.className = "facts";
      facts.append(...[row.place, row.branch, row.age, row.accounts].map((text) => Object.assign(document.createElement("span"), { textContent: text })), ...row.marks.map((mark) => Object.assign(document.createElement("span"), { className: "flag", textContent: mark })));
      item.append(Object.assign(document.createElement("span"), { className: "title", textContent: row.title }), facts);
      if (!row.running) {
        item.addEventListener("click", () => {
          picked = row.conversation;
          showConversations();
        });
        item.addEventListener("dblclick", () => {
          picked = row.conversation;
          bringIn();
        });
      }
      return item;
    }),
  );
  const said = conversationsSay(listed, rows.length, agentLabel());
  const say = (id: string, text: string | null): void => {
    byId(id).textContent = text ?? "";
    byId(id).hidden = text === null;
  };
  say("conversations-empty", said.empty);
  say("conversations-unread", said.unread);
  CONVERSATIONS.button.disabled = picked === null || waiting(CONVERSATIONS);
}

/** Opens the dialog on a work item, with the keyboard in its field, and asks the daemon for the repository's conversations. */
export function openConversations(workItemId: number): void {
  const workItem = workItemOf(workItemId);
  if (workItem === undefined || !opened(CONVERSATIONS)) return;
  into = workItemId;
  listed = null;
  picked = null;
  words.value = "";
  listRequest = request();
  send({ type: "conversations", requestId: listRequest, repoId: workItem.repoId });
  showConversations();
  words.focus();
}

/** Takes the daemon's answer to the list the dialog asked for, and answers whether it was the dialog's. */
export function takeConversations(requestId: number, conversations: ListedConversation[], unread: number): boolean {
  if (requestId !== listRequest) return false;
  listRequest = undefined;
  if (!conversationsDialog.open) return true;
  listed = { conversations, unread };
  showConversations();
  return true;
}

/** Takes the daemon's refusal of the list, said in the dialog, and answers whether the request was the dialog's. */
export function takeConversationsRefusal(requestId: number, refusal: string): boolean {
  if (requestId !== listRequest) return false;
  listRequest = undefined;
  if (!conversationsDialog.open) return true;
  listed = { conversations: [], unread: 0 };
  showConversations();
  byId("conversations-empty").textContent = refusal;
  return true;
}

/** Sends the bring-in of the conversation picked into the dialog's work item, at the size a new pane takes. Its `started` closes the dialog, and its refusal is said in it. */
function bringIn(): void {
  const workItemId = into;
  const conversation = picked;
  if (workItemId === undefined || conversation === null || waiting(CONVERSATIONS)) return;
  ask(CONVERSATIONS, (requestId) => ({ type: "bringIn", requestId, workItemId, conversation, ...startSize() }));
}

/** Wires the field and the buttons of the dialog. */
export function initConversations(): void {
  byId("conversations-cancel").addEventListener("click", () => conversationsDialog.close());
  words.addEventListener("input", showConversations);
  conversationsDialog.addEventListener("close", () => {
    if (conversationsDialog.open) return;
    into = undefined;
    listRequest = undefined;
  });
  byId<HTMLFormElement>("conversations-form").addEventListener("submit", (event) => {
    event.preventDefault();
    bringIn();
  });
}
