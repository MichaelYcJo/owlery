// The dialogs of a repository: its settings, with the plan that lists its
// bases, the row that keeps a worktree ready, the box that settles its releases, the
// part that shows its setup command and approves it, and the fields of the
// person's own setup, the dialog that takes its icon, the dialog of its new group, and
// the list of the hidden repositories, each with the button that shows it
// again. What each says is a function of a module of ./view/. The settings
// take the answer to their plan through the window's hold (./press), so a
// press in them acts on what the person saw under it. They stay open at a
// "Save" that was carried out and of which the daemon says something, as of a
// line or a pattern of the person's that does nothing now, so the person
// corrects it there or closes them, and at one the person changed a field after, so the next
// press saves that too.
import type { Repository } from "../shared/protocol-repository";
import { byId, held, request, send } from "./shared";
import { keepKeyboard } from "./keyboard";
import { accountChoices, offersAccounts } from "./view/accounts";
import { hiddenRepositories } from "./view/lists";
import { type PlanAnswered } from "./view/plan";
import { keepReadyField, readyRow } from "./view/ready-worktree";
import { idleMergesHint, mergesHint, mergesText, SETTLES_SAYS, settingsBases, settingsFields, settlesField, settlesRow } from "./view/settings";
import { OWN_COMMAND_SAYS, OWN_PATTERNS_SAYS, ownField, ownFields, type OwnFields, ownSays, repositoryPatterns } from "./view/repository-setup";
import { approvalField, type CommandMark, type CommandRow, commandRow } from "./view/setup-approval";
import { shownText } from "./view/shown-command";
import { type Asking, repositoryOf, opened, ask, dialogOpen, showAnswer, waiting } from "./dialog";
import type { DrawHold } from "./press";

const settingsDialog = byId<HTMLDialogElement>("settings-dialog");
const settingsName = byId<HTMLInputElement>("settings-name");
const settingsBase = byId<HTMLSelectElement>("settings-base");
const settingsMerges = byId<HTMLInputElement>("settings-merges");
const settingsMergesHint = byId("settings-merges-hint");
const settingsAccountField = byId("settings-account-field");
const settingsAccountMenu = byId<HTMLSelectElement>("settings-account");
const settingsReadyField = byId("settings-ready-field");
const settingsReady = byId<HTMLInputElement>("settings-ready");
const settingsCommandField = byId("settings-command-field");
const settingsCommand = byId<HTMLInputElement>("settings-command");
const settingsPatternsPart = byId("settings-patterns-part");
const settingsOwnField = byId("settings-own-field");
const settingsOwnCommand = byId<HTMLTextAreaElement>("settings-own-command");
const settingsOwnPatterns = byId<HTMLTextAreaElement>("settings-own-patterns");
const settingsSettlesField = byId("settings-settles-field");
const settingsSettles = byId<HTMLInputElement>("settings-settles");
const iconDialog = byId<HTMLDialogElement>("icon-dialog");
const iconField = byId<HTMLInputElement>("icon-field");
const groupDialog = byId<HTMLDialogElement>("group-dialog");
const groupName = byId<HTMLInputElement>("group-name");
export const hiddenDialog = byId<HTMLDialogElement>("hidden-dialog");
const SETTINGS: Asking = { dialog: settingsDialog, error: byId("settings-error"), button: byId<HTMLButtonElement>("settings-submit") };
const ICON: Asking = { dialog: iconDialog, error: byId("icon-error"), button: byId<HTMLButtonElement>("icon-submit") };
const GROUP: Asking = { dialog: groupDialog, error: byId("group-error"), button: byId<HTMLButtonElement>("group-submit") };
// The repository the settings dialog, the icon's dialog and the dialog of a new group are each open on.
let settingsOf: number | undefined;
let iconOf: number | undefined;
let groupOf: number | undefined;
// The plan the settings dialog asked for, to list the repository's bases: its request, and what the daemon answered.
let settingsPlanRequest: number | undefined;
let settingsPlan: PlanAnswered | null = null;
// The command the person ticked or cleared the settings dialog's box of, or null before a press of it.
let settingsMark: CommandMark | null = null;
// What the fields of the person's own setup held as the settings dialog opened, or at its last "Save" that was carried out and left it open, or null where it draws none.
let ownOpened: OwnFields | null = null;
// The "Save" that approved a command, unanswered.
let approving: number | undefined;
let hold: DrawHold;

/** The last part of a folder's path, which names a repository a person gave no name. */
function lastPart(folder: string): string {
  return folder.split("/").filter(Boolean).at(-1) ?? folder;
}

/** Draws the settings dialog's menu of bases, from the plan the dialog holds, with `value` chosen where the menu lists it. */
function showSettingsBases(value: string): void {
  const menu = settingsBases(settingsPlan, repositoryOf(settingsOf)?.defaultBase ?? null);
  const options = (bases: readonly string[]): HTMLOptionElement[] => bases.map((base) => new Option(base, base));
  const group = (label: string, bases: readonly string[]): HTMLOptGroupElement[] => {
    if (bases.length === 0) return [];
    const element = document.createElement("optgroup");
    element.label = label;
    element.append(...options(bases));
    return [element];
  };
  settingsBase.replaceChildren(new Option("The repository's default branch", ""), ...group("Local", menu.local), ...group("Remote", menu.remote));
  settingsBase.value = ["", ...menu.local, ...menu.remote].includes(value) ? value : menu.value;
}

/**
 * Draws the settings dialog's row that keeps a worktree ready, from the
 * repository the daemon lists now and the plan the dialog holds: hidden
 * against a daemon of an earlier build, the command, and what it says of
 * keeping or of the ready worktree's state. `fresh` sets the box to whether
 * keeping is on, as the dialog opens; otherwise the box stays as the person
 * left it.
 */
function showSettingsReady(fresh: boolean): void {
  const repository = repositoryOf(settingsOf);
  if (!repository) return;
  const row = readyRow(repository, settingsPlan, Date.now(), ownNow());
  settingsReadyField.hidden = !row.shown;
  if (fresh) settingsReady.checked = row.on;
  settingsReady.disabled = !row.enabled;
  byId("settings-ready-command").textContent = row.command;
  byId("settings-ready-says").textContent = row.says;
}

/** The fields of the person's own setup as they stand in the settings dialog, or null where it draws none. */
function ownNow(): OwnFields | null {
  return ownOpened === null ? null : { command: settingsOwnCommand.value, patterns: settingsOwnPatterns.value };
}

/** The settings dialog's part of the repository's setup command as it stands now (./view/setup-approval, `commandRow`). */
function settingsCommandRow(repository: Repository): CommandRow {
  return commandRow(repository, settingsPlan, settingsMark, ownNow());
}

/** Draws the settings dialog's part of the repository's setup command: the command whole, the box that approves it and what it says; and, where the dialog draws the person's own setup, the patterns the repository names. */
function showSettingsCommand(): void {
  const repository = repositoryOf(settingsOf);
  if (!repository) return;
  const row = settingsCommandRow(repository);
  settingsCommandField.hidden = !row.shown;
  settingsCommand.checked = row.ticked;
  settingsCommand.disabled = !row.enabled;
  byId("settings-command-length").textContent = row.length;
  byId("settings-command-text").textContent = shownText(row.command);
  byId("settings-command-says").textContent = row.says;
  const patterns = repositoryPatterns(settingsPlan);
  settingsPatternsPart.hidden = ownOpened === null || patterns === null;
  byId("settings-patterns-text").textContent = shownText(patterns ?? "");
}

/** Draws the hints under the fields of the person's own setup, for the texts the fields hold. */
function showOwnSays(): void {
  byId("settings-own-command-says").textContent = ownSays(OWN_COMMAND_SAYS, settingsOwnCommand.value);
  byId("settings-own-patterns-says").textContent = ownSays(OWN_PATTERNS_SAYS, settingsOwnPatterns.value);
}

/** Draws the stored patterns of the branches the person merges that match no branch now, by the plan the settings dialog holds, and none from a "Save" on: the answer to it then stands in the dialog, and where it names patterns, the same words would stand twice. */
function showIdleMerges(): void {
  const answering = waiting(SETTINGS) || SETTINGS.error.textContent !== "";
  byId("settings-merges-idle").textContent = answering ? "" : idleMergesHint(settingsPlan);
}

/** Draws again what the settings dialog shows of the ready worktree and of the setup command's approval, where the dialog is open, once the daemon's lists arrive. */
export function redrawSettingsReady(): void {
  if (!settingsDialog.open) return;
  showSettingsReady(false);
  showSettingsCommand();
}

/** Opens a repository's settings: the name a person gave it, the base of its new work items, in a menu of the bases the daemon is asked for, and the patterns of the branches the person merges, with the default branch the same plan names in the hint under them and those of the patterns that match no branch it lists, the row that keeps a worktree ready, which shows the command the same plan reads, the box that settles its releases, the part that shows the repository's setup command and approves it, and the fields of the person's own setup, as the daemon's list holds them. */
export function openSettings(repositoryId: number): void {
  const repository = repositoryOf(repositoryId);
  if (!repository || !opened(SETTINGS)) return;
  settingsOf = repositoryId;
  settingsName.value = repository.customName ?? "";
  // An empty name gives the repository the last part of its folder as its name.
  settingsName.placeholder = lastPart(repository.folder);
  settingsPlan = null;
  settingsMark = null;
  const own = ownFields(repository);
  settingsOwnField.hidden = own === null;
  settingsOwnCommand.value = own?.command ?? "";
  settingsOwnPatterns.value = own?.patterns ?? "";
  // Read back from the fields, which hold every line break as one character, so a field the person leaves alone reads as unchanged.
  ownOpened = own === null ? null : { command: settingsOwnCommand.value, patterns: settingsOwnPatterns.value };
  showSettingsBases(repository.defaultBase ?? "");
  // The account's menu is shown only where there is an account to choose, and its first choice leaves the repository to the default.
  settingsAccountField.hidden = !offersAccounts(held.accounts);
  settingsAccountMenu.replaceChildren(...(held.accounts ? accountChoices(held.accounts, "The default", held.accounts.defaultId) : []).map(({ value, label }) => new Option(label, value)));
  settingsAccountMenu.value = String(repository.accountId ?? "");
  settingsMerges.value = mergesText(repository);
  settingsMergesHint.textContent = mergesHint(null);
  showIdleMerges();
  showSettingsReady(true);
  showSettingsCommand();
  showOwnSays();
  const settles = settlesRow(repository);
  settingsSettlesField.hidden = !settles.shown;
  settingsSettles.checked = settles.on;
  byId("settings-settles-says").textContent = SETTLES_SAYS;
  settingsName.select();
  askSettingsPlan(repository);
}

/** Asks the plan the settings dialog reads: it lists the repository's bases as the form's menu lists them, names its setup, and creates nothing. */
function askSettingsPlan(repository: Repository): void {
  settingsPlanRequest = request();
  send({ type: "planWorkItem", requestId: settingsPlanRequest, repo: repository.folder, title: "" });
}

/** Takes the daemon's answer to the settings dialog's plan, or its refusal, which the dialog shows under what it says of a "Save" answered meanwhile, once a held press has ended, unless the dialog closed or opened anew by then. It answers whether the message was of that plan. */
export function takeSettingsPlan(requestId: number, plan: PlanAnswered): boolean {
  if (requestId !== settingsPlanRequest) return false;
  hold.draw(() => {
    if (requestId !== settingsPlanRequest || !settingsDialog.open) return;
    settingsPlanRequest = undefined;
    settingsPlan = plan;
    // The base a person chose while the daemon was asked stays chosen.
    showSettingsBases(settingsBase.value);
    settingsMergesHint.textContent = mergesHint("error" in plan ? null : plan.defaultBranch);
    if ("error" in plan) {
      const { textContent: said, classList } = SETTINGS.error;
      if (said === "") showAnswer(SETTINGS, plan.error);
      else showAnswer(SETTINGS, `${said}\n${plan.error}`, classList.contains("carried-out"));
    }
    showIdleMerges();
    showSettingsReady(false);
    showSettingsCommand();
  });
  return true;
}

/** Sends what the settings dialog changed since it opened, or since its last "Save" that was carried out and left it open, and closes it where it changed nothing. The dialog stays open at the answer where the daemon says something of the "Save", or where the person changed a field since the press, which closing would lose. */
function saveSettings(): void {
  const repository = repositoryOf(settingsOf);
  if (!repository) return;
  // A hidden menu of accounts changes no account.
  const fields = { ...settingsFields(repository, settingsName.value, settingsBase.value, settingsAccountField.hidden ? String(repository.accountId ?? "") : settingsAccountMenu.value, settingsMerges.value), ...settlesField(repository, settingsSettles.checked), ...approvalField(repository, settingsCommandRow(repository)), ...ownField(ownOpened, ownNow()), ...keepReadyField(repository, settingsReady.checked, settingsPlan, ownNow()) };
  if (Object.keys(fields).length === 0) settingsDialog.close();
  else {
    const sent = ownNow();
    let changed = false;
    settingsDialog.addEventListener("input", () => (changed = true), { once: true });
    const said = (text: string | undefined): string | undefined => {
      ownOpened = sent;
      return text ?? (changed ? "The settings are saved as they were when you pressed Save. Press it again to save what you changed since." : undefined);
    };
    ask({ ...SETTINGS, said }, (requestId) => {
      approving = typeof fields.setupApproved === "string" ? requestId : undefined;
      return { type: "setRepository", requestId, id: repository.id, ...fields };
    });
    showIdleMerges();
  }
}

/** Reads the settings dialog's plan again at the daemon's refusal of a "Save" that approved a command, since it refuses one the file no longer holds: the dialog then shows the command it holds now, if any, its box as the approval has it. */
export function settingsRefused(requestId: number): void {
  if (requestId !== approving) return;
  approving = undefined;
  const repository = repositoryOf(settingsOf);
  if (repository && settingsDialog.open) askSettingsPlan(repository);
}

/** Opens the dialog that takes a repository's icon, with the one it has selected in the field. */
export function openIcon(repositoryId: number): void {
  const repository = repositoryOf(repositoryId);
  if (!repository || !opened(ICON)) return;
  iconOf = repositoryId;
  iconField.value = repository.icon ?? "";
  iconField.select();
}

/** Draws the list of the hidden repositories, each with the button that shows it again, which keeps the keyboard where it had it (./keyboard), and closes the dialog where none is hidden any more. */
export function showHidden(): void {
  const { hidden } = hiddenRepositories(held.repositories);
  if (hidden.length === 0 && hiddenDialog.open) hiddenDialog.close();
  const list = byId("hidden-list");
  const rows = hidden.map((repository) => {
    const name = document.createElement("span");
    name.textContent = repository.name;
    // Two repositories of one name are told apart by their folders.
    name.title = repository.folder;
    const show = document.createElement("button");
    show.type = "button";
    show.className = "quiet";
    show.textContent = "Show";
    show.dataset.keyboard = `show ${String(repository.id)}`;
    show.addEventListener("click", () => send({ type: "setRepository", requestId: request(), id: repository.id, hidden: false }));
    const item = document.createElement("li");
    item.append(name, show);
    return item;
  });
  keepKeyboard(list, () => list.replaceChildren(...rows));
}

/** Opens the dialog that takes the name of a repository's new group, with an empty field. */
export function openGroup(repositoryId: number): void {
  const repository = repositoryOf(repositoryId);
  if (!repository || !opened(GROUP)) return;
  groupOf = repositoryId;
  byId("group-head").textContent = `New group in ${repository.name}`;
  groupName.value = "";
  groupName.focus();
}

export function openHidden(): void {
  if (dialogOpen()) return;
  showHidden();
  hiddenDialog.showModal();
}

/** Wires the buttons of the settings dialog, the icon's dialog, the dialog of a new group and the list of the hidden repositories, with the window's hold. */
export function initRepositoryDialogs(draws: DrawHold): void {
  hold = draws;
  byId("settings-cancel").addEventListener("click", () => settingsDialog.close());
  // The mark is of the command the box stands under, so a plan with another command leaves it.
  settingsCommand.addEventListener("change", () => {
    const repository = repositoryOf(settingsOf);
    if (repository) settingsMark = { repo: repository.folder, command: settingsCommandRow(repository).command, ticked: settingsCommand.checked };
  });
  // The person's own command runs in place of the repository's, and either field can be the setup a ready worktree needs, so both parts above follow what is typed.
  for (const field of [settingsOwnCommand, settingsOwnPatterns]) {
    field.addEventListener("input", () => {
      showSettingsReady(false);
      showSettingsCommand();
      showOwnSays();
    });
  }
  byId<HTMLFormElement>("settings-form").addEventListener("submit", (event) => {
    event.preventDefault();
    saveSettings();
  });
  byId("icon-cancel").addEventListener("click", () => iconDialog.close());
  byId<HTMLFormElement>("icon-form").addEventListener("submit", (event) => {
    event.preventDefault();
    // The daemon takes one character, or none, and refuses more.
    const id = iconOf;
    if (id !== undefined) ask(ICON, (requestId) => ({ type: "setRepository", requestId, id, icon: iconField.value }));
  });
  byId("group-cancel").addEventListener("click", () => groupDialog.close());
  byId<HTMLFormElement>("group-form").addEventListener("submit", (event) => {
    event.preventDefault();
    // The daemon stores the name without the white space at its ends, and refuses an empty one.
    const repoId = groupOf;
    if (repoId !== undefined) ask(GROUP, (requestId) => ({ type: "addGroup", requestId, repoId, name: groupName.value }));
  });
  byId("hidden-close").addEventListener("click", () => hiddenDialog.close());
}
