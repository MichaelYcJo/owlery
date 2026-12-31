// A process that takes the hold of the run folder `OWLERY_RUN_DIR` names, as
// the daemon does, and stands in for a daemon whose thread a call holds, that
// is slow to answer, or that is stopping. `HELD_CASE` is a JSON text of what
// the case gives (`HeldDaemon` in `test/held-daemon-process.ts`). At a SIGTERM
// its code hears, it notes the signal in `signals`, writes the line of a stop
// to `daemon.log` where the case has it log, removes the `daemon.json` it
// wrote and ends, or stays where the case has it stay. It writes `held` last,
// before the open of the pipe `pipe`, which holds its thread until something
// opens the pipe to write. It ends by itself after two minutes at the latest,
// where its thread is free.
const { spawn } = require("node:child_process");
const { appendFileSync, constants, openSync, rmSync, writeFileSync, writeSync } = require("node:fs");
const { join } = require("node:path");

const { ws, named = false, holds = false, answersAfterMs, stays = false, logs = true, children = [] } = JSON.parse(process.env.HELD_CASE);
const at = (name) => join(process.env.OWLERY_RUN_DIR, name);
const descriptor = openSync(at("daemon.lock"), constants.O_RDWR | constants.O_CREAT | constants.O_TRUNC | constants.O_NONBLOCK | 0x20, 0o600);
writeSync(descriptor, `${process.pid}\n`);
let server;
process.on("SIGTERM", () => {
  appendFileSync(at("signals"), "t");
  if (logs) appendFileSync(at("daemon.log"), `owlery daemon ${process.pid} stopped at ${new Date().toISOString()}: signal SIGTERM, panes alive 0, agents working 0\n`);
  if (named) rmSync(at("daemon.json"), { force: true });
  server?.close();
  if (!stays) process.exit(0);
});
const started = children.map(({ file, args }) => spawn(file, args, { detached: true, stdio: "ignore" }).pid);
writeFileSync(at("children"), started.join(" "));
const ready = () => {
  writeFileSync(at("held"), "");
  if (holds) openSync(at("pipe"), "r");
};
if (named) {
  const { WebSocketServer } = require(ws);
  server = new WebSocketServer({ host: "127.0.0.1", port: 0 }, () => {
    writeFileSync(at("daemon.json"), JSON.stringify({ port: server.address().port, token: "t", pid: process.pid }));
    ready();
  });
  server.on("connection", (socket) => socket.on("message", () => setTimeout(() => socket.send(JSON.stringify({ type: "ready" })), answersAfterMs ?? 0)));
} else ready();
setTimeout(() => process.exit(0), 120_000);
