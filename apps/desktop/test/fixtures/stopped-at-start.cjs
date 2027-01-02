// A preload the daemon's script takes through `NODE_OPTIONS=--require`: right
// before a daemon names its address in the run folder's `daemon.json`, which it
// writes last in its start, it stops its own process with SIGSTOP, as a process
// stands that the system gives no time. It holds the run folder then and listens
// there, and answers nobody until the case sends it SIGCONT. The app and its
// other processes run no `daemon.js`, and the preload does nothing there. Read
// by `test/window-without-daemon-app.test.ts`.
const fs = require("node:fs");
const { basename } = require("node:path");

if (process.env.OWLERY_RUN_DIR !== undefined && String(process.argv[1]).endsWith("/daemon.js")) {
  const { renameSync } = fs;
  fs.renameSync = (from, to) => {
    if (basename(String(to)) === "daemon.json") process.kill(process.pid, "SIGSTOP");
    renameSync(from, to);
  };
}
