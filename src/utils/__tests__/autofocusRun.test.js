import test from 'node:test';
import assert from 'node:assert/strict';
import { autofocusResult, describeAutofocusRun } from '@/utils/autofocusRun';

const points = (...hfrs) => hfrs.map((HFR, i) => ({ Position: 25024 - i * 6, HFR }));
const hf = (rest) => ({ InProgress: true, InitialHFR: 1.4, Points: [], ...rest });

test('Hocus Focus measures the starting value before the first point', () => {
  assert.equal(
    describeAutofocusRun({ hfRun: hf({ InitialHFR: null }), offsetSteps: 4 }).step,
    'start'
  );
  assert.equal(describeAutofocusRun({ hfRun: hf(), offsetSteps: 4 }).step, 'point');
});

test('counts the points; one without stars is no best value', () => {
  const run = describeAutofocusRun({ hfRun: hf({ Points: points(2.6, 2.2, 0) }), offsetSteps: 4 });
  assert.equal(run.total, 9);
  assert.equal(run.points.length, 3);
  assert.equal(run.best, 2.2);
});

test('more points than expected raise the total', () => {
  const run = describeAutofocusRun({ events: points(5, 4, 3, 2), offsetSteps: 1 });
  assert.equal(run.total, 4);
  assert.equal(run.step, 'check');
});

test('Hocus Focus is done only with a final position', () => {
  const over = { InProgress: false, Points: points(2.6) };
  assert.equal(
    describeAutofocusRun({ hfRun: hf({ ...over, FinalFocuserPosition: 25000 }) }).phase,
    'done'
  );
  assert.equal(describeAutofocusRun({ hfRun: hf(over) }).phase, 'failed');
});

test('without Hocus Focus the end comes from log and events', () => {
  assert.equal(describeAutofocusRun({ events: [] }).phase, 'running');
  assert.equal(describeAutofocusRun({ finish: 'complete' }).phase, 'done');
  assert.equal(describeAutofocusRun({ finish: 'failed' }).phase, 'failed');
});

test('the result compares with the position before', () => {
  assert.deepEqual(
    autofocusResult(null, {
      CalculatedFocusPoint: { Position: 25002.4, Value: 1.8 },
      InitialFocusPoint: { Position: 25010 },
      Duration: '00:01:27.4712114',
    }),
    { position: 25002, hfr: 1.8, before: 25010, change: -8, seconds: 87 }
  );
  assert.equal(autofocusResult(null, null), null);
});
