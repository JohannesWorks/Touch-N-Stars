import test from 'node:test';
import assert from 'node:assert/strict';
import { gainOptions } from '../gainOptions.js';

test('round values over the range, with the current one among them', () => {
  assert.deepEqual(
    gainOptions({ min: 0, max: 300, current: 139 }),
    [0, 25, 50, 75, 100, 125, 139, 150, 175, 200, 225, 250, 275, 300]
  );
});

test('the list of the camera wins over its range', () => {
  assert.deepEqual(
    gainOptions({ list: [100, 200, 400], min: 100, max: 6400, current: 200 }),
    [100, 200, 400]
  );
});

test('a camera without a usable range offers the current value only', () => {
  assert.deepEqual(gainOptions({ min: -1, max: -1, current: 100 }), [100]);
  assert.deepEqual(gainOptions({ min: 'NaN', max: 'NaN', current: 0 }), [0]);
});
