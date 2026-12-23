const STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000, 5000, 10000];
const MAX_STEPS = 12;

/**
 * Gains to pick from a list: the camera's own list if it has one, otherwise round values over its
 * range. The current value is always among them, so a select can show it.
 */
export function gainOptions({ list = [], min, max, current }) {
  const values = new Set(list);
  if (list.length === 0 && Number.isFinite(min) && Number.isFinite(max) && max > min) {
    const step = STEPS.find((size) => (max - min) / size <= MAX_STEPS) ?? max - min;
    values.add(min);
    for (let value = Math.ceil(min / step) * step; value <= max; value += step) values.add(value);
    values.add(max);
  }
  if (Number.isFinite(current)) values.add(current);
  return [...values].sort((a, b) => a - b);
}
