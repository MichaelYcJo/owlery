// The Accounts dialog: each account the daemon keeps, with its folder, its
// sign-in and the buttons that act on it, the two ways to add one, and the
// sign-in pane drawn under the list (./sign-in-pane), with its entry in the
// sidebar's foot, hidden against a daemon that keeps no account. It keeps the
// logins alone: an account's usage and "Refresh usage" stand in the usage
// panel (./usage). What it says is ./view/accounts's.
import { type ClientMessage } from "../shared/protocol";
import { byId, held, request, send } from "./shared";
import { keepKeyboard } from "./keyboard";
import { askedSignIn, closeSignIn, showSignIn, SIGN_IN_SIZE, signInRefused } from "./sign-in-pane";
import { accountRemoval, accountRows } from "./view/accounts";
import { dialogOpen } from "./dialog";
import { tell } from "./sidebar";

export const accountsDialog = byId<HTMLDialogElement>("accounts-dialog");
const accountsError = byId("accounts-error");
const accountsButton = byId<HTMLButtonElement>("accounts-button");

// The openings of the Accounts dialog, counted, so an answer is known for the one that asked.
let opening = 0;
// The requests the Accounts dialog sent, each with the opening that sent it, which shows a refusal while it stands.
export const accountsAsked = new Map<number, number>();
// The account whose row shows the field that renames it, while one does, with what the person typed in the field, which a draw writes into the field it makes, and the request that asks for that name, whose answer alone closes the field.
let renaming: { account: number; typed: string; requestId?: number | undefined } | undefined;

// The account whose row asks whether to remove it, while one does, and the request that question sent, whose answer alone closes it.
let removing: { account: number; requestId?: number | undefined } | undefined;

/** Sends a request of the Accounts dialog, and answers with its id. */
function askAccounts(message: (requestId: number) => ClientMessage): number {
  const requestId = request();
  accountsAsked.set(requestId, opening);
  accountsError.textContent = "";
  send(message(requestId));
  return requestId;
}

/** Says a refusal in the dialog's line, after one that another request left there and the person may not have read. A press of the dialog that asks the daemon clears the line. */
function sayRefused(refusal: string): void {
  const said = accountsError.textContent;
  accountsError.textContent = said === "" || said === refusal ? refusal : `${said} ${refusal}`;
}

/** Takes the daemon's answer to a request of the Accounts dialog: `done` closes the rename field or the question of a removal that sent the request, and no other, so a name the person types for another account stands. A refusal is said in the dialog with what was typed kept, and in the status line where the opening that asked is gone. It answers whether the request was the dialog's. */
export function takeAccountsAnswer(requestId: number, refusal: string | null): boolean {
  const asked = accountsAsked.get(requestId);
  if (asked === undefined) return false;
  accountsAsked.delete(requestId);
  if (refusal !== null) {
    signInRefused(requestId);
    if (accountsDialog.open && asked === opening) sayRefused(refusal);
    else tell(`Refused in Accounts: ${refusal}`);
    return true;
  }
  if (renaming?.requestId === requestId) renaming = undefined;
  if (removing?.requestId === requestId) removing = undefined;
  // The `accounts` that carries a change draws the list again, and a request that changed nothing sends none.
  if (accountsDialog.open) showAccounts();
  return true;
}

/** Shows the Accounts dialog's entry in the sidebar's foot where the daemon keeps accounts, and hides it against a daemon of an earlier build. */
export function showAccountsEntry(): void {
  accountsButton.hidden = held.accounts === null;
}

/** Opens the Accounts dialog, against a daemon that keeps accounts and where no other dialog is open: from its entry in the sidebar's foot, from the application menu and from the usage panel (./usage). */
export function openAccounts(): void {
  if (held.accounts === null || dialogOpen()) return;
  opening += 1;
  renaming = undefined;
  removing = undefined;
  accountsError.textContent = "";
  showAccounts();
  accountsDialog.showModal();
}

/**
 * Draws the Accounts dialog's rows: each account's name, with its folder and
 * its sign-in under it, the default said in words or the button that makes
 * it the default, the buttons that sign it in and read its sign-in again,
 * and the buttons that rename and remove it; while it is renamed, the field
 * and its two buttons; and while its removal is asked, what the removal does
 * and clears, and its two buttons. The sign-in pane the dialog draws is
 * shown under the list. The keyboard stays on the button or in the field it
 * was on (./keyboard).
 */
export function showAccounts(): void {
  const list = byId("accounts-list");
  const rows = (): HTMLLIElement[] =>
    accountRows(held.accounts, Date.now()).map((row) => {
      const item = document.createElement("li");
      item.dataset.account = String(row.id);
      const button = (text: string, does: string, act: () => void): HTMLButtonElement => {
        const made = document.createElement("button");
        made.dataset.keyboard = `${does} ${String(row.id)}`;
        made.type = "button";
        made.className = "quiet";
        made.textContent = text;
        made.addEventListener("click", act);
        return made;
      };
      const acts = document.createElement("span");
      acts.className = "account-acts";
      if (renaming?.account === row.id) {
        const asked = renaming;
        const field = document.createElement("input");
        field.autocomplete = "off";
        field.value = asked.typed;
        field.dataset.keyboard = `new-name ${String(row.id)}`;
        field.setAttribute("aria-label", `New name of ${row.name}`);
        const save = (): void => {
          const id = row.id;
          asked.requestId = askAccounts((requestId) => ({ type: "renameAccount", requestId, id, name: field.value }));
        };
        field.addEventListener("input", () => {
          asked.typed = field.value;
          // A name typed on after "Rename" was pressed is not the one the daemon was asked for, so that answer leaves the field.
          asked.requestId = undefined;
        });
        field.addEventListener("keydown", (event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          save();
        });
        acts.append(
          button("Cancel", "keep-name", () => {
            renaming = undefined;
            showAccounts();
          }),
          button("Rename", "save-name", save),
        );
        item.append(field, acts);
        return item;
      }
      const question = removing?.account === row.id ? removing : undefined;
      const removal = question !== undefined && held.accounts !== null ? accountRemoval(held.accounts, row.id, held.repositories, held.workItems, held.archived) : null;
      if (question !== undefined && removal !== null) {
        const asks = document.createElement("span");
        asks.className = "account-name";
        const says = document.createElement("span");
        says.textContent = removal.says;
        asks.append(says);
        for (const line of removal.cleared) {
          const cleared = document.createElement("span");
          cleared.className = "account-folder";
          cleared.textContent = line;
          asks.append(cleared);
        }
        const id = row.id;
        acts.append(
          button("Cancel", "keep", () => {
            removing = undefined;
            showAccounts();
          }),
          button("Remove the account", "remove", () => {
            question.requestId = askAccounts((requestId) => ({ type: "removeAccount", requestId, id }));
          }),
        );
        item.append(asks, acts);
        return item;
      }
      const named = document.createElement("span");
      named.className = "account-name";
      const name = document.createElement("span");
      name.textContent = row.name;
      const folder = document.createElement("span");
      folder.className = "account-folder";
      folder.textContent = row.folder;
      named.append(name, folder);
      if (row.signIn !== null) {
        const signIn = document.createElement("span");
        signIn.className = "account-sign-in";
        signIn.textContent = row.signIn;
        named.append(signIn);
      }
      if (row.isDefault) {
        const said = document.createElement("span");
        said.className = "is-default";
        said.textContent = "The default";
        acts.append(said);
      } else {
        const id = row.id;
        acts.append(button("Make the default", "make-default", () => askAccounts((requestId) => ({ type: "setDefaultAccount", requestId, id }))));
      }
      if (row.offersSignIn) {
        const id = row.id;
        const signIn = button("Sign in", "sign-in", () => askedSignIn(askAccounts((requestId) => ({ type: "signIn", requestId, id, ...SIGN_IN_SIZE })), id));
        // `showSignIn` disables it while a sign-in this window started waits or runs.
        signIn.dataset.signIn = "";
        acts.append(signIn, button("Check sign-in", "check-sign-in", () => askAccounts((requestId) => ({ type: "readSignIn", requestId, id }))));
      }
      if (!row.fixed)
        acts.append(
          button("Rename", "rename", () => {
            renaming = { account: row.id, typed: row.name };
            removing = undefined;
            showAccounts();
            // The press alone selects the name and puts the keyboard in its field: a later draw leaves both as the person has them.
            list.querySelector("input")?.select();
          }),
          button("Remove…", "ask-removal", () => {
            removing = { account: row.id };
            renaming = undefined;
            showAccounts();
          }),
        );
      item.append(named, acts);
      return item;
    });
  keepKeyboard(list, () => {
    list.replaceChildren(...rows());
    // After the rows, so the rows' "Sign in" buttons it disables stand.
    showSignIn();
  });
}

/** Draws the Accounts dialog where it is open, at an `accounts` message, through the hold: its draw replaces each account's row with its buttons. One function, so the hold keeps it once per press. The answer to the person's own request draws it at once (`takeAccountsAnswer`). */
export function drawAccountsDialog(): void {
  if (accountsDialog.open) showAccounts();
}

/** Adds an account whose folder the daemon makes, with no name: the daemon opens its sign-in at once, drawn under the list, and names the account from the login once the sign-in ends with one. */
function addMadeAccount(): void {
  askedSignIn(
    askAccounts((requestId) => ({ type: "addAccount", requestId, ...SIGN_IN_SIZE })),
    null,
  );
}

/** Adds the account a person hands over: the folder chosen in the system's dialog, which the daemon names from the folder's login, or by its last name where it holds none. A dialog that chose no folder adds nothing, and neither does a folder chosen for an opening of the Accounts dialog that is gone. */
function addAccount(): void {
  const from = opening;
  void window.owlery.pickFolder().then((folder) => {
    if (folder === null || !accountsDialog.open || from !== opening) return;
    askAccounts((requestId) => ({ type: "addAccount", requestId, folder }));
  });
}

/** Takes the daemon's word on how this window's add ended: where no account named from a login came of it, the dialog says why in its refusal line, and the status line where the dialog is closed. */
export function takeAddEnded(says: string | null): void {
  if (says === null) return;
  if (accountsDialog.open) sayRefused(says);
  else tell(says);
}

/** Wires the Accounts dialog's entry in the sidebar's foot, its buttons and the application menu's item that opens it. */
export function initAccounts(): void {
  accountsButton.addEventListener("click", openAccounts);
  byId("accounts-close").addEventListener("click", () => accountsDialog.close());
  byId<HTMLFormElement>("accounts-form").addEventListener("submit", (event) => {
    event.preventDefault();
    addMadeAccount();
  });
  byId("accounts-folder").addEventListener("click", addAccount);
  byId("accounts-sign-in-close").addEventListener("click", closeSignIn);
  window.owlery.onAccountsMenu(openAccounts);
}
