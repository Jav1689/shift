import { holdPatterns } from './hold-patterns.js?v=8';

export function withHolds(chart) {
  const { ends, stars, omit } = holdPatterns[chart.id];
  // Endpoints and displaced taps both reference the original note order.
  const displaced = new Set(omit);
  const notes = chart.notes.flatMap((note, index) => {
    if (displaced.has(index)) return [];
    const end = ends[index];
    return end ? { ...note, endTime: end / 1000 } : note;
  });
  return { ...chart, notes, holdCount: Object.keys(ends).length, level: stars.toFixed(2) + '★' };
}
