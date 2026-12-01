// The menu of a pane: its opening at a press of the right button on the
// pane's screen, its keys, its close, and what each of its items does for
// the pane the screen holds. What it holds is ./view/pane, `paneMenu`.
import { Terminal } from "@xterm/xterm";
import { held, part, send } from "./shared";
import { paneMenu, type PaneMenuAct } from "./view/pane";
import { type Screen, mac } from "./screens";
import { pasteImage } from "./pastes";
import { openFind } from "./find-bar";
import { openAccountChange, closePanes, accountOffer } from "./tabs";

// The menu of a pane, while it is open, and the terminal of the pane it is for, which takes the keyboard back when the menu closes.
export let paneMenuElement: HTMLElement | undefined;
export let paneMenuTerm: Terminal | undefined;

/** Closes the pane's menu where it is open. The terminal of the pane it was for takes the keyboard back, unless `giveKeyboard` is false, as where that pane leaves the stage. */
export function closeMenu(giveKeyboard = true): void {
  if (!paneMenuElement) return;
  paneMenuElement.remove();
  paneMenuElement = undefined;
  if (giveKeyboard) paneMenuTerm?.focus();
  paneMenuTerm = undefined;
}

/**
 * Does what an item of a pane's menu names, for the pane a screen holds.
 * The clipboard is the main process's (src/main/clipboard.ts). A paste is
 * handed to the terminal as a dropped path is, so a program that asked for
 * pastes in brackets receives one. It is the clipboard's text, and where the
 * clipboard holds none, the path of the image it holds, which the main
 * process writes as a file (`pasteImage`). A clipboard that holds neither
 * pastes nothing.
 * Before the terminal is cleared or reset the daemon is told to forget what
 * the pane printed: its replay draws the pane each time it comes onto the
 * stage, and would draw again what the person cleared. A clear asks the
 * daemon to keep the modes the pane's program set, such as pastes in
 * brackets, so the pane has them again when it comes back onto the stage,
 * as the cleared terminal has them now. A reset asks it to keep nothing,
 * since the reset ends those modes in the terminal.
 */
function menuAct(chosen: PaneMenuAct, screen: Screen): void {
  const { term, turns } = screen;
  const pane = turns.pane;
  if (pane === undefined) return;
  if (chosen === "copy") void window.owlery.copyText(term.getSelection());
  else if (chosen === "paste")
    void window.owlery.clipboardText().then((text) => {
      // The screen may have gone to another pane while the main process answered.
      if (turns.pane !== pane) return;
      if (text === "") pasteImage(screen);
      else term.paste(text);
    });
  else if (chosen === "selectAll") term.selectAll();
  else if (chosen === "find") openFind(screen);
  else if (chosen === "account") {
    const session = held.sessions.find((listed) => listed.id === pane);
    if (session) openAccountChange(session);
  } else if (chosen === "close") {
    const session = held.sessions.find((listed) => listed.id === pane);
    if (session) closePanes([session]);
  } else if (chosen === "clear") {
    send({ type: "forget", id: pane, keepModes: true });
    term.clear();
  } else {
    send({ type: "forget", id: pane });
    term.reset();
  }
}

/**
 * Opens the menu of the pane a screen holds, with its corner at a place in
 * the window, moved to stand inside the window where it would pass an edge.
 * Its items are `paneMenu`'s (./view/pane). The menu takes the keyboard: the up
 * and down arrows move through the items that can be pressed, and Escape
 * closes it. A press of an item closes the menu, gives the keyboard back to
 * the terminal and does what the item names. No menu is open when this is
 * called: the press that asks for a menu is a press outside the open one,
 * which closed it.
 */
export function openMenu(screen: Screen, at: { x: number; y: number }): void {
  const menu = document.createElement("div");
  menu.id = "pane-menu";
  menu.setAttribute("role", "menu");
  menu.tabIndex = -1;
  const buttons: HTMLButtonElement[] = [];
  const shown = held.sessions.find((listed) => listed.id === screen.turns.pane);
  for (const item of paneMenu(mac, screen.term.hasSelection(), shown !== undefined && accountOffer(shown) !== null)) {
    if (item === null) {
      const rule = document.createElement("div");
      rule.setAttribute("role", "separator");
      menu.append(rule);
      continue;
    }
    const button = document.createElement("button");
    button.setAttribute("role", "menuitem");
    button.disabled = !item.enabled;
    button.append(part("does", item.text), part("keys", item.keys));
    button.addEventListener("click", () => {
      closeMenu();
      menuAct(item.act, screen);
    });
    if (item.enabled) buttons.push(button);
    menu.append(button);
  }
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
    else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      // From the menu itself, where the keyboard starts, down goes to the first item and up to the last.
      const from = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const down = event.key === "ArrowDown";
      const next = from === -1 ? (down ? 0 : buttons.length - 1) : (from + (down ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    } else return;
    event.preventDefault();
  });
  // A press of the right button on the menu closes it, and the system's own menu stays away.
  menu.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    closeMenu();
  });
  document.body.append(menu);
  paneMenuElement = menu;
  paneMenuTerm = screen.term;
  const box = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(0, Math.min(at.x, window.innerWidth - box.width))}px`;
  menu.style.top = `${Math.max(0, Math.min(at.y, window.innerHeight - box.height))}px`;
  menu.focus();
}
