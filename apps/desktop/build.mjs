// Bundles the main process, the script that shows notices, the daemon, the second thread of its stop, the chain command, the preload and the renderer into the folder the first argument names, `dist` where none is
// named, and copies the page, what it loads and the role bundle there. Every path it writes or removes is under that folder.
import { copyFile, cp, mkdir, readFile, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { runInThisContext } from "node:vm";
import * as esbuild from "esbuild";

const out = process.argv[2] ?? "dist";
await mkdir(out, { recursive: true });

const common = { bundle: true, sourcemap: true, logLevel: "warning" };
// The app's version, read from package.json and from nowhere else: the daemon writes it into the workflow of a connected repository, which fetches the pull request check at that version's tag.
const { version } = JSON.parse(await readFile("package.json", "utf8"));

await Promise.all([
  esbuild.build({
    ...common,
    entryPoints: ["src/main/main.ts"],
    outfile: join(out, "main.js"),
    platform: "node",
    format: "cjs",
    // Native and Electron modules load at run time, never bundled. So does electron-updater, from the package's `node_modules`, and only in a build that can update itself (src/main/update-source.ts).
    external: ["electron", "node-pty", "ws", "bufferutil", "utf-8-validate", "electron-updater"],
  }),
  // The course of a start that shows notices for the daemon, which `main.js` loads in such a start. It is a file of its own, so the daemon can read whether the app that stands there holds it (src/main/notice-process.ts).
  esbuild.build({
    ...common,
    entryPoints: ["src/main/notice-main.ts"],
    outfile: join(out, "notices.js"),
    platform: "node",
    format: "cjs",
    external: ["electron"],
  }),
  // The chain command, which a pane's session runs with Electron's Node through the launcher the daemon writes: it is built from the daemon's modules and stands beside the daemon's script, so it finds the role bundle where the daemon does.
  esbuild.build({
    ...common,
    entryPoints: ["src/daemon/chain-main.ts"],
    outfile: join(out, "chain.js"),
    platform: "node",
    format: "cjs",
    define: { OWLERY_VERSION: JSON.stringify(version) },
    // The command starts no pane, and the module it takes a pane's environment from loads node-pty, so the native module stays out of the bundle as it does for the daemon.
    external: ["node-pty"],
  }),
  // The second thread of a stop of the daemon, which the daemon starts from beside its own script.
  esbuild.build({
    ...common,
    entryPoints: ["src/daemon/held-stop-main.ts"],
    outfile: join(out, "held-stop.js"),
    platform: "node",
    format: "cjs",
  }),
  // The thread that reads the files git ignores in a worktree, which the daemon starts from beside its own script.
  esbuild.build({
    ...common,
    entryPoints: ["src/daemon/ignored-files-main.ts"],
    outfile: join(out, "ignored-files.js"),
    platform: "node",
    format: "cjs",
  }),
  // The program a crafter's git stores the work item's records by, which the daemon copies from beside its own script.
  esbuild.build({
    ...common,
    sourcemap: false,
    entryPoints: ["src/daemon/record-filter-main.ts"],
    outfile: join(out, "record-filter.js"),
    platform: "node",
    format: "cjs",
  }),
  esbuild.build({
    ...common,
    entryPoints: ["src/preload/preload.ts"],
    outfile: join(out, "preload.js"),
    platform: "node",
    format: "cjs",
    external: ["electron"],
  }),
  esbuild.build({
    ...common,
    entryPoints: ["src/renderer/renderer.ts"],
    outfile: join(out, "renderer.js"),
    platform: "browser",
    format: "iife",
  }),
]);

await copyFile("src/renderer/index.html", join(out, "index.html"));
await copyFile("src/renderer/themes.css", join(out, "themes.css"));
await copyFile("node_modules/@xterm/xterm/css/xterm.css", join(out, "renderer.css"));
// The drawings of the inspection's mark, which the page's style draws the mark's place from: the large mark, and the small one of a cleared line. They are AgenticSeal's and not under this repository's licence (TRADEMARKS.md).
await copyFile("assets/marks/owl.svg", join(out, "owl.svg"));
await copyFile("assets/marks/owl-icon-cream.svg", join(out, "owl-icon-cream.svg"));
// The app's icon, which the main process of an app started from a checkout gives the macOS Dock, where a packaged app shows its bundle's icon file: Owlery's emblem, the white owl on a black rounded square. It is Owlery's and not under this repository's licence (TRADEMARKS.md).
await copyFile("assets/icon/app-icon.png", join(out, "app-icon.png"));
// The role bundle, the plugin folder a role session loads for itself alone: the daemon and the chain command each find it beside their own script. The folder is replaced whole, so a file the tree no longer holds does not stay in the build.
await rm(join(out, "bundle"), { recursive: true, force: true });
await cp("role-bundle", join(out, "bundle"), { recursive: true });
// The two steps that write into the built copy of the bundle, each a module of the daemon bundled and run from memory, as scripts/settle.mjs runs the
// settle, and neither writes anything else. A step loads the built bundle first, so a file its loader refuses stops the build. The hash the daemon's
// script carries, below, is read through a module bundled the same way.
const bundled = async (path) => {
  const entry = resolve(path);
  const built = await esbuild.build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", write: false, logLevel: "warning" });
  const module = { exports: {} };
  runInThisContext(`(function (require, module, exports) {${built.outputFiles[0].text}\n})`, { filename: `${entry}, bundled` })(createRequire(entry), module, module.exports);
  return module.exports;
};
// Each stage's model, which the bundle's workflow file and inspector module name and no definition does, written into the built definition of its agent: a
// pane's session may start the stage's subagent with no model, and the definition's then holds (`writeDefinitionModels` of src/daemon/workflow.ts, which
// loads the built bundle's workflow first).
(await bundled("src/daemon/workflow.ts")).writeDefinitionModels(join(resolve(out), "bundle"));
// The stage agents, one definition for each pair of the protocol, which a stage that runs a definition of a repository's own workflow is launched as, and which
// the tree's bundle holds none of (`writeStageAgents` of src/daemon/adapters/claude-stage-agents.ts). They are written after the models, which they name none of.
(await bundled("src/daemon/adapters/claude-stage-agents.ts")).writeStageAgents(join(resolve(out), "bundle"));
// The daemon's script, built last: it carries the hash of the other files a packaged app copies beside it, `chain.js`, `held-stop.js`, `ignored-files.js`, `record-filter.js`, the role bundle as the steps above
// left it and the modules this build leaves out, so a change of any of them changes the script's bytes and with them its build (`copyHash` and
// `OUTSIDE_MODULES` of src/main/daemon-files.ts). A packaged app copies each of those modules the package holds beside the copy of this script.
const { copyHash, OUTSIDE_MODULES } = await bundled("src/main/daemon-files.ts");
await esbuild.build({
  ...common,
  entryPoints: ["src/daemon/main.ts"],
  outfile: join(out, "daemon.js"),
  platform: "node",
  format: "cjs",
  define: { OWLERY_VERSION: JSON.stringify(version) },
  banner: { js: `// The hash of the files a copy of this build holds beside this script: ${copyHash(resolve(out), resolve("node_modules"))}` },
  external: [...OUTSIDE_MODULES],
});
