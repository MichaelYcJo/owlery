// The judgment of the text a view of the screenshot run draws, before its shot
// (docs/design.md *A pull request that changes the window carries its
// screenshots*). A shot names no machine and no person, so a view whose text,
// the values of its fields among it, names the machine's temporary folder as
// `os.tmpdir()` gives it or as its real path, the home folder, or a folder
// under `/tmp` or `/private/tmp` other than the scene's, fails the run at that
// view. A pane draws on a canvas and has no text of the page, so its lines are
// read by no one here. The cases stand in ./screenshots-drawn-paths.test.ts.

import { realpathSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { SCENE_FOLDER } from "./screenshots-folder";

/** The page's own reading of what it draws: its visible text, and the value of each visible field, which `innerText` does not hold. Evaluated in the page. */
export const DRAWN_TEXT = `(() => {
  const fields = [...document.querySelectorAll("input, textarea, select")].filter((field) => field.getClientRects().length > 0).map((field) => field.value);
  return [document.body.innerText, ...fields].join("\\n");
})()`;

/** The folders a view may draw and the folders it may not, as the machine gives them. */
export type Judged = {
  /** The scene's folder as it is named and as its real path is, which a view may draw. */
  scene: readonly string[];
  /** The machine's temporary folder as `os.tmpdir()` gives it and as its real path, and the home folder. */
  machine: readonly string[];
};

/** What this machine gives as the folders a view may not draw: its temporary folder and the home folder, each as it is named and as its real path is; and the scene's folder, which a view may. */
export function judgedHere(scene: string): Judged {
  return { scene: [SCENE_FOLDER, scene], machine: [...new Set([tmpdir(), realpathSync(tmpdir()), homedir(), realpathSync(homedir())])] };
}

/** The roots a view may not draw under `/tmp` and `/private/tmp`, which the scene's folder stands in. */
const TEMPORARY = ["/tmp", "/private/tmp"];

const escaped = (path: string): string => path.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

/** The pattern of a path of the text that starts at `root`: not inside a longer name before it, and the rest of the path after it. */
const under = (root: string): RegExp => new RegExp(`(?<![A-Za-z0-9_.-])${escaped(root.replace(/\/+$/u, ""))}(?![A-Za-z0-9_.-])[^\\s"'<>)]*`, "gu");

/**
 * Each path of `text` that stands under a folder of the machine and is no part of the scene's folder. The scene's folder is taken out first, since it stands under `/tmp`, and so under the temporary folder where a machine's is `/tmp`. A root of one character, such as `/`, names nothing and is not read.
 */
export function foldersDrawn(text: string, { scene, machine }: Judged): string[] {
  let left = text;
  for (const folder of scene) left = left.replace(under(folder), "");
  const roots = [...machine, ...TEMPORARY].filter((root) => root.replace(/\/+$/u, "").length > 1);
  return [...new Set(roots.flatMap((root) => left.match(under(root)) ?? []))];
}

/** The sentence a view that draws a folder of the machine fails the run with, naming the view and each path. */
export function drawsMachine(view: string, paths: readonly string[], scene: string): string {
  return `the view ${view} draws ${paths.map((path) => `"${path}"`).join(", ")}, a folder of the machine that took the shot, and a shot names no machine: the scene's folders stand under ${scene}.`;
}
