import test from 'node:test';
import assert from 'node:assert/strict';
import { correction, errorLevel, readoutValue } from '../tppaReadout.js';

test('a value drops the sign and the parts that are zero in front', () => {
  assert.equal(readoutValue("-00° 09' 21''"), '9′ 21″');
  assert.equal(readoutValue("00° 02' 05''"), '2′ 05″');
  assert.equal(readoutValue("01° 02' 05''"), '1° 02′ 05″');
  assert.equal(readoutValue("00° 00' 07''"), '7″');
  assert.equal(readoutValue(''), '');
  assert.equal(readoutValue(undefined), '');
});

test('the arrows follow the correction, the words the hemisphere', () => {
  const north = { azimuthCorDirectionLeft: true, altitudeCorDirectionTop: true };
  assert.deepEqual(correction({ ...north, isSouthernHemisphere: false }), {
    altitude: 'up',
    azimuth: 'left',
    azimuthLabel: 'west',
  });
  assert.deepEqual(correction({ ...north, isSouthernHemisphere: true }), {
    altitude: 'down',
    azimuth: 'left',
    azimuthLabel: 'east',
  });
  assert.deepEqual(
    correction({
      azimuthCorDirectionLeft: false,
      altitudeCorDirectionTop: false,
      isSouthernHemisphere: true,
    }),
    { altitude: 'up', azimuth: 'right', azimuthLabel: 'west' }
  );
});

test('one arc minute is good, two are close', () => {
  assert.equal(errorLevel(0.9 / 60), 'ok');
  assert.equal(errorLevel(1.5 / 60), 'warn');
  assert.equal(errorLevel(5 / 60), 'danger');
});
