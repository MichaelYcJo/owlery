// What macOS holds a process as, read with the system's `lsappinfo`. A case
// reads it to see that a process has no place in the Dock.
import { execFileSync } from "node:child_process";

/**
 * The system's type of the process `pid`: `UIElement` has no place in the Dock
 * and is not brought to the front by its start, and `Foreground` has both.
 * `lsappinfo` prints it as `"ApplicationType"="UIElement"` where `-only` holds,
 * and from macOS 27.3, which prints the whole block in its place, as the
 * block's field `type="UIElement"`. Every type the output names is given, so a
 * form that names none or two fails the case that expects one.
 */
export function appKinds(pid: number): string[] {
  const info = execFileSync("/usr/bin/lsappinfo", ["info", "-only", "ApplicationType", String(pid)], { encoding: "utf8" });
  return [...info.matchAll(/(?:"ApplicationType"|\btype)="([A-Za-z]+)"/g)].map((match) => match[1] as string);
}
