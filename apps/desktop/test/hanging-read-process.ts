// A process whose file read never ends, that then stops through
// `src/daemon/stop-limit.ts#stopWithin` as the daemon does, in a process of
// its own, since the stop ends it. The case of `stop-reads.test.ts` bundles
// this file with esbuild and runs it with Electron's Node, with the path it
// reads as its argument. It prints a line once its read is under way.
import { readFile } from "node:fs/promises";
import { stopWithin } from "../src/daemon/stop-limit";

void readFile(process.argv[2] ?? "").catch(() => {});
console.log("reading");
void stopWithin(async () => {}, 0, { log: (line) => console.log(line) });
