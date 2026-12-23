// What the polar alignment page shows of a measurement. Pure helpers, no Vue, no stores.

/** Below this the alignment is good, in degrees (one arc minute) */
const GOOD_DEG = 1 / 60;
const CLOSE_DEG = 2 / 60;

/**
 * "-00° 09' 21''" becomes "9′ 21″": read from the tripod every character counts, and which way to
 * turn is said by the arrow, not by the sign.
 */
export function readoutValue(dms) {
  const parts = String(dms ?? '').match(/\d+/g);
  if (parts?.length !== 3) return '';
  const [degrees, minutes, seconds] = parts.map(Number);
  const two = (value) => String(value).padStart(2, '0');
  if (degrees) return `${degrees}° ${two(minutes)}′ ${two(seconds)}″`;
  return minutes ? `${minutes}′ ${two(seconds)}″` : `${seconds}″`;
}

/** Which way to turn the two knobs. In the south one looks at the other pole: both turn around. */
export function correction({
  azimuthCorDirectionLeft: left,
  altitudeCorDirectionTop: top,
  isSouthernHemisphere: south,
}) {
  return {
    altitude: top !== south ? 'up' : 'down',
    azimuth: left ? 'left' : 'right',
    azimuthLabel: left !== south ? 'west' : 'east',
  };
}

/** @returns {'ok' | 'warn' | 'danger'} */
export function errorLevel(totalErrorDeg) {
  if (totalErrorDeg < GOOD_DEG) return 'ok';
  return totalErrorDeg < CLOSE_DEG ? 'warn' : 'danger';
}
