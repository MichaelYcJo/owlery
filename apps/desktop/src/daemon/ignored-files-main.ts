// The entry the build bundles into `dist/ignored-files.js`: the thread that
// reads the files git ignores in a worktree, which
// `ignored-reads.ts#inThread` starts for one read and ends after it.
import { parentPort, workerData } from "node:worker_threads";
import { type IgnoredRead, readIgnored } from "./ignored-files";

parentPort?.postMessage(readIgnored(workerData as IgnoredRead));
