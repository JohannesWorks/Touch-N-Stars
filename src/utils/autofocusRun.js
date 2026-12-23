// State of an autofocus run for the display, put together from what the backend offers:
// Hocus Focus' live run (PINS only) or N.I.N.A.'s events, the plugin's info and the log.

const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

/** Points on both sides of the focus plus the one in it. N.I.N.A. measures on when it needs more. */
export function expectedPoints(offsetSteps, measured) {
  return Math.max(2 * (offsetSteps || 4) + 1, measured);
}

/**
 * @param {object} input
 * @param {object|null} input.hfRun  last response of /hocusfocus/autofocus/last-run of this run
 * @param {object[]} input.events    AUTOFOCUS-POINT-ADDED events of this run
 * @param {'complete'|'failed'|null} input.finish  how this run ended, as far as known without Hocus Focus
 * @param {number} input.offsetSteps points per side from the profile
 * @returns {{ phase: 'running'|'done'|'failed', points: {position: number, hfr: number}[],
 *   total: number, step: 'start'|'point'|'check', best: number|null }}
 */
export function describeAutofocusRun({ hfRun, events = [], finish = null, offsetSteps }) {
  // A point without stars has HFR 0 and counts as measured, but not as a value
  const points = (hfRun?.Points ?? events)
    .filter((point) => isNumber(point.Position) && isNumber(point.HFR))
    .map((point) => ({ position: point.Position, hfr: point.HFR }));

  let phase = 'running';
  if (hfRun) {
    if (!hfRun.InProgress) {
      phase = finish !== 'failed' && isNumber(hfRun.FinalFocuserPosition) ? 'done' : 'failed';
    }
  } else if (finish) {
    phase = finish === 'failed' ? 'failed' : 'done';
  }

  const total = expectedPoints(offsetSteps, points.length);
  let step = points.length >= total ? 'check' : 'point';
  // Hocus Focus first measures where the focuser stands, which is not a point of the curve
  if (hfRun?.InProgress && !points.length && !hfRun.InitialHFR) step = 'start';

  const values = points.map((point) => point.hfr).filter((hfr) => hfr > 0);
  return { phase, points, total, step, best: values.length ? Math.min(...values) : null };
}

/** The result of a finished run from Hocus Focus' run or N.I.N.A.'s last report. */
export function autofocusResult(hfRun, report) {
  const result = hfRun
    ? {
        position: hfRun.FinalFocuserPosition,
        hfr: hfRun.FinalHFR ?? hfRun.EstimatedFinalHFR,
        before: hfRun.InitialFocuserPosition,
        seconds: hfRun.DurationSeconds,
      }
    : {
        position: report?.CalculatedFocusPoint?.Position,
        hfr: report?.CalculatedFocusPoint?.Value,
        before: report?.InitialFocusPoint?.Position,
        seconds: secondsOf(report?.Duration),
      };
  if (!isNumber(result.position)) return null;
  const position = Math.round(result.position);
  const before = isNumber(result.before) ? Math.round(result.before) : null;
  return {
    position,
    hfr: isNumber(result.hfr) && result.hfr > 0 ? result.hfr : null,
    before,
    change: before === null ? null : position - before,
    seconds: isNumber(result.seconds) ? result.seconds : null,
  };
}

// "00:01:27.4712114"
function secondsOf(duration) {
  const match = /^(\d+):(\d+):(\d+)/.exec(duration ?? '');
  return match ? Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]) : null;
}
