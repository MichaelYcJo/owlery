// The bound of a wait for a state and the case limit of the layers `process`,
// `pty` and `app`, which `apps/desktop/test/waits.ts` gives every case and
// `apps/desktop/vitest.config.mts` reads for the projects' limit (issue
// #977). They stand in a module of their own, in plain JavaScript, since the
// configuration's loader warns at each run for a TypeScript module the
// configuration imports in this package, which is not one of ES modules. The
// module stands under `scripts/` beside `layers.mjs`, the configuration's
// other import, so the broad gate reads a change of it as one of the suite's
// harness (`scripts/gate-reruns.mjs#HARNESS`).

/**
 * The bound of a wait for a state, in milliseconds, where the case names no
 * longer one. The hosted runner takes a built-app file about twice as long
 * as the owner's Mac, where the files already gave their waits for a drawing
 * 30 s (issue #970).
 */
export const STATE_MS = 30_000;

/** The case limit of the layers `process`, `pty` and `app`, as a multiple of `STATE_MS`. */
export const CASE_LIMIT_RATIO = 2;

/** The case limit of the layers `process`, `pty` and `app`, in milliseconds. */
export const CASE_MS = STATE_MS * CASE_LIMIT_RATIO;
