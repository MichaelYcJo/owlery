// The entry the build bundles into `dist/held-stop.js`: the second thread of a
// stop of the daemon, which `held-stop.ts#startHeldStop` starts.
import { workerData } from "node:worker_threads";
import { type HeldStop, endHeld } from "./held-stop";

void endHeld(workerData as HeldStop);
