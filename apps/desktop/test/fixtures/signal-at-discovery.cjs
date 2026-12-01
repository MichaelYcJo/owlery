// A preload the daemon's script takes through `NODE_OPTIONS=--require`: as
// the daemon renames its `daemon.json` into place, it sends itself SIGTERM,
// so the signal comes at the first moment a process that reads the file can
// send one. `writeDiscovery` writes the file whole
// (`src/daemon/whole-file.ts#writeWholeFile`), renaming a partial file into
// place with `fs.renameSync`, which the built script looks up on the module
// at each call, so this wrapper is the function it calls. Read by the
// daemon's log of how a daemon ended, in `test/daemon-restart.test.ts`.
const fs = require("node:fs");
const rename = fs.renameSync;
fs.renameSync = function renameThenSignal(from, to) {
  const out = rename.apply(this, arguments);
  if (String(to).endsWith("/daemon.json")) process.kill(process.pid, "SIGTERM");
  return out;
};
