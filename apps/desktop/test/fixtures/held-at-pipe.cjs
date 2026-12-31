// A preload the daemon's script takes through `NODE_OPTIONS=--require`: once a
// named pipe `hold-here` stands in the run folder, it notes this process in
// `holding` and opens the pipe on the daemon's thread, which no writer ends.
// So a call holds the thread of a daemon that served its window before, as a
// look at a folder of a disk that stopped answering does. The app and its
// other processes run no `daemon.js`, and the preload does nothing there. Read
// by `test/held-daemon-app.test.ts`.
const { existsSync, openSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const runDir = process.env.OWLERY_RUN_DIR;
if (runDir !== undefined && String(process.argv[1]).endsWith("/daemon.js")) {
  setInterval(() => {
    if (!existsSync(join(runDir, "hold-here"))) return;
    writeFileSync(join(runDir, "holding"), String(process.pid));
    openSync(join(runDir, "hold-here"), "r");
  }, 50).unref();
}
