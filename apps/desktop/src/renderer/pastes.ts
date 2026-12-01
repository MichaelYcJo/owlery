// What a pane's screen takes of a paste and of a drop: files on a disk as
// their paths, an image the clipboard holds as the path of the file the
// main process writes of it, and text as the terminal takes it. What a
// paste is read as is ./view/pane, `pasteAct`.
import { Terminal } from "@xterm/xterm";
import { droppedText, pasteAct } from "./view/pane";
import { type Screen } from "./screens";

/** Has the main process write the image the clipboard holds as a file, and pastes its path into the pane the screen holds, as a dropped file's path, where the clipboard held an image and the screen still holds that pane. */
export function pasteImage({ term, turns }: Screen): void {
  const pane = turns.pane;
  void window.owlery.pastedImage().then((path) => {
    const text = path === null ? "" : droppedText([path]);
    if (text !== "" && turns.pane === pane) term.paste(text);
  });
}

/**
 * Has the screen read a paste into its terminal before the terminal does
 * (./view/pane, `pasteAct`): files that are on a disk are pasted as their paths,
 * as dropped files are, a paste that holds text is left to the terminal,
 * and an image with no text is pasted as the path of the file the main
 * process writes from the clipboard (`pasteImage`). A paste that holds none
 * of them pastes nothing, where the terminal would send an empty paste. A
 * paste into the find bar's field is the field's.
 */
export function takesPastes(screen: Screen): void {
  const { element, term } = screen;
  element.addEventListener(
    "paste",
    (event) => {
      const data = event.clipboardData;
      if (!data || !(event.target instanceof Node && term.element?.contains(event.target))) return;
      const files = [...data.files];
      const chosen = pasteAct({
        paths: files.map((file) => window.owlery.pathOf(file)),
        text: data.getData("text/plain") !== "",
        image: [...data.items].some((item) => item.kind === "file" && item.type.startsWith("image/")),
      });
      if (chosen?.kind === "text") return;
      // The terminal's own listener stands under this element, and reads the event after it.
      event.preventDefault();
      event.stopPropagation();
      if (chosen?.kind === "paths") term.paste(chosen.text);
      else if (chosen?.kind === "image") pasteImage(screen);
    },
    { capture: true },
  );
}

/**
 * Has an element take the files a person drops on it, for the terminal of
 * the screen it holds: the terminal is handed the files' paths as a paste
 * (./view/pane, `droppedText`), so a program that asked for pastes in brackets
 * receives one, and it takes the keyboard, so its pane is in front. A drag
 * that carries no file is not taken, and neither is a drop anywhere else in
 * the window. The drop's own default is left alone: Electron starts no
 * navigation for a dropped file while `navigateOnDragDrop` is false, its
 * default, which src/main/main.ts does not change.
 */
export function takesDrops(element: HTMLElement, term: Terminal): void {
  element.addEventListener("dragover", (event) => {
    // An element takes a drop only where it answered the drag.
    if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
  });
  element.addEventListener("drop", (event) => {
    const text = droppedText([...(event.dataTransfer?.files ?? [])].map((file) => window.owlery.pathOf(file)));
    term.focus();
    // An empty paste would still send its brackets.
    if (text !== "") term.paste(text);
  });
}
