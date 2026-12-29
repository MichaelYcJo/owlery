// layer: logic
// Over which file Owlery writes a branch's new name into a work item's
// `routing.md` again, where somebody took the whole file back while the commit
// of the name waited (`src/daemon/routing-again.ts`, #2037). The case reads a
// file in a folder of its own and starts no process. That a daemon writes the
// name before its next commit is `daemon-word-own-routing.test.ts`'s.
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, onTestFinished } from "vitest";
import { readsAsHead } from "../src/daemon/routing-again";
import { removeFolder } from "./remove-folder";

it("a routing reads as the head's whatever line ends the checkout gave it, and not where it holds another text, is gone, or the head holds none (#2037 S18)", () => {
  const folder = mkdtempSync(join(tmpdir(), "owlery-routing-"));
  onTestFinished(() => removeFolder(folder));
  const [file, head] = [join(folder, "routing.md"), "| Branch | one |\n"];
  writeFileSync(file, head.replaceAll("\n", "\r\n"));
  expect([readsAsHead(file, head), readsAsHead(file, `${head}Changed.\n`), readsAsHead(file, null)]).toEqual([true, false, false]);
  rmSync(file);
  expect(readsAsHead(file, head)).toBe(false);
});
