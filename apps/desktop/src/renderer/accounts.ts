// The Accounts dialog: each account the daemon keeps, with its folder, its
// sign-in, its limit values and the buttons that act on it, the two ways to
// add one, and the sign-in pane drawn under the list (./sign-in-pane), with
// its entry in the sidebar's foot, hidden against a daemon that keeps no
// account. What it says is ./view/accounts's.
import { type ClientMessage } from "../shared/protocol";
import { byId, held, request, send } from "./shared";
import { askedSignIn, closeSignIn, showSignIn, SIGN_IN_SIZE, signInRefused } from "./sign-in-pane";
import { accountRemoval, accountRows } from "./view/accounts";
import { REFRESH_SAYS } from "./view/usage";
import { dialogOpen } from "./dialog";

export const accountsDialog = byId<HTMLDialogElement>("accounts-dialog");
const accountsError = byId("accounts-error");
const accountsButton = byId<HTMLButtonElement>("accounts-button");

// The requests the Accounts dialog sent, which its own place answers: the dialog stays open, and a refusal is said in it.
export const accountsAsked = new Set<number>();
// The account whose row shows the field that renames it, while one does.
let renamingAccount: number | undefined;

// The account whose row asks whether to remove it, while one does.
let removingAccount: number | undefined;

/** Sends a request of the Accounts dialog, and answers with its id. */
function askAccounts(message: (requestId: number) => ClientMessage): number {
  const requestId = request();
  accountsAsked.add(requestId);
  accountsError.textContent = "";
  send(message(requestId));
  return requestId;
}

/** Takes the daemon's answer to a request of the Accounts dialog: `done` closes a row's rename field and its question of a removal, and a refusal is said in the dialog with what was typed kept. It answers whether the request was the dialog's. */
export function takeAccountsAnswer(requestId: number, refusal: string | null): boolean {
  if (!accountsAsked.delete(requestId)) return false;
  if (refusal !== null) {
    signInRefused(requestId);
    accountsError.textContent = refusal;
    return true;
  }
  accountsError.textContent = "";
  renamingAccount = undefined;
  removingAccount = undefined;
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
  renamingAccount = undefined;
  removingAccount = undefined;
  accountsError.textContent = "";
  showAccounts();
  accountsDialog.showModal();
}

/**
 * Draws the Accounts dialog's rows: each account's name, with its folder and
 * its sign-in under it, the default said in words or the button that makes
 * it the default, the buttons that sign it in and read its sign-in again,
 * and the buttons that rename and remove it, its limit values and its last
 * refresh under its sign-in, and "Refresh usage" with what a refresh spends
 * said beside it; while it is renamed, the field
 * and its two buttons; and while its removal is asked, what the removal does
 * and clears, and its two buttons. The sign-in pane the dialog draws is
 * shown under the list.
 */
export function showAccounts(): void {
  byId("accounts-list").replaceChildren(
    // Whether a session runs under an account is read as the dialog is drawn: a session that starts later is refused its refresh by the daemon, in words.
    ...accountRows(held.accounts, Date.now(), held.sessions, held.headless).map((row) => {
      const item = document.createElement("li");
      item.dataset.account = String(row.id);
      const button = (text: string, act: () => void): HTMLButtonElement => {
        const made = document.createElement("button");
        made.type = "button";
        made.className = "quiet";
        made.textContent = text;
        made.addEventListener("click", act);
        return made;
      };
      const acts = document.createElement("span");
      acts.className = "account-acts";
      if (renamingAccount === row.id) {
        const field = document.createElement("input");
        field.autocomplete = "off";
        field.value = row.name;
        field.setAttribute("aria-label", `New name of ${row.name}`);
        const save = (): void => {
          const id = row.id;
          askAccounts((requestId) => ({ type: "renameAccount", requestId, id, name: field.value }));
        };
        field.addEventListener("keydown", (event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          save();
        });
        acts.append(
          button("Cancel", () => {
            renamingAccount = undefined;
            showAccounts();
          }),
          button("Rename", save),
        );
        item.append(field, acts);
        queueMicrotask(() => field.select());
        return item;
      }
      const removal = removingAccount === row.id && held.accounts !== null ? accountRemoval(held.accounts, row.id, held.repositories, held.workItems, held.archived) : null;
      if (removal !== null) {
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
          button("Cancel", () => {
            removingAccount = undefined;
            showAccounts();
          }),
          button("Remove the account", () => askAccounts((requestId) => ({ type: "removeAccount", requestId, id }))),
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
      for (const line of [...row.usage, ...(row.refreshed === null ? [] : [row.refreshed]), ...(row.offersRefresh ? [REFRESH_SAYS] : [])]) {
        const said = document.createElement("span");
        said.className = "account-usage";
        said.textContent = line;
        named.append(said);
      }
      if (row.isDefault) {
        const said = document.createElement("span");
        said.className = "is-default";
        said.textContent = "The default";
        acts.append(said);
      } else {
        const id = row.id;
        acts.append(button("Make the default", () => askAccounts((requestId) => ({ type: "setDefaultAccount", requestId, id }))));
      }
      if (row.offersSignIn) {
        const id = row.id;
        const signIn = button("Sign in", () => askedSignIn(askAccounts((requestId) => ({ type: "signIn", requestId, id, ...SIGN_IN_SIZE })), id));
        // `showSignIn` disables it while a sign-in this window started waits or runs.
        signIn.dataset.signIn = "";
        acts.append(signIn, button("Check sign-in", () => askAccounts((requestId) => ({ type: "readSignIn", requestId, id }))));
      }
      if (row.offersRefresh) {
        const id = row.id;
        acts.append(button("Refresh usage", () => askAccounts((requestId) => ({ type: "refreshUsage", requestId, id }))));
      }
      if (!row.fixed)
        acts.append(
          button("Rename", () => {
            renamingAccount = row.id;
            removingAccount = undefined;
            showAccounts();
          }),
          button("Remove…", () => {
            removingAccount = row.id;
            renamingAccount = undefined;
            showAccounts();
          }),
        );
      item.append(named, acts);
      return item;
    }),
  );
  // After the rows, so the rows' "Sign in" buttons it disables stand.
  showSignIn();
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

/** Adds the account a person hands over: the folder chosen in the system's dialog, which the daemon names from the folder's login, or by its last name where it holds none. A dialog that chose no folder adds nothing. */
function addAccount(): void {
  void window.owlery.pickFolder().then((folder) => {
    if (folder === null || !accountsDialog.open) return;
    askAccounts((requestId) => ({ type: "addAccount", requestId, folder }));
  });
}

/** Takes the daemon's word on how this window's add ended: where no account named from a login came of it, the dialog says why in its refusal line. */
export function takeAddEnded(says: string | null): void {
  if (says !== null && accountsDialog.open) accountsError.textContent = says;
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
