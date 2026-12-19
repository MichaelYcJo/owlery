// The scale the built app's page draws at in a run of the suite. Each start of
// the app, `apps/desktop/test/built-app.ts#BuiltApp.start`, passes Chromium's
// switch `--force-device-scale-factor` with the scale `OWLERY_TEST_SCALE`
// names in the suite's environment, and 1, one pixel to the point, where the
// variable is absent or empty. Without the switch the app drew at the scale of
// whichever display stood first, two pixels to the point on the owner's Mac on
// one day and one on another, and one on the hosted runner, so a case that
// read within a device pixel passed one run and failed another of the same
// tree (issue #1445). A run that reads the page as a display of two pixels to
// the point draws it sets `OWLERY_TEST_SCALE=2`. A value that is no decimal
// number greater than 0 is refused before the app starts. The cases of the
// page a start draws stand in `apps/desktop/test/page-scale.test.ts`, and
// those of the scale a run's environment asks for in
// `apps/desktop/test/page-scale-setting.test.ts`.

/** The variable that names the scale. */
export const SCALE_VARIABLE = "OWLERY_TEST_SCALE";

/** The scale where the variable names none: one pixel to the point, the scale the hosted runner's display draws at. */
export const DEFAULT_SCALE = 1;

/** A decimal number as the variable may write it: digits, and a point with digits after it. */
const DECIMAL = /^[0-9]+(\.[0-9]+)?$/;

/**
 * The scale `env` asks for: `DEFAULT_SCALE` where `SCALE_VARIABLE` is absent
 * or empty, and the number it holds where it holds a decimal number greater
 * than 0. It throws for every other value, naming the variable and the value
 * as given.
 */
export function scaleOf(env: NodeJS.ProcessEnv = process.env): number {
  const value = env[SCALE_VARIABLE];
  if (value === undefined || value === "") return DEFAULT_SCALE;
  const scale = DECIMAL.test(value) ? Number(value) : 0;
  if (scale > 0) return scale;
  throw new Error(`${SCALE_VARIABLE} holds ${JSON.stringify(value)}, which is no decimal number greater than 0, so the app does not start`);
}

/** The switch that has the app draw its page at `scale`. */
export function scaleSwitch(scale: number): string {
  return `--force-device-scale-factor=${String(scale)}`;
}
