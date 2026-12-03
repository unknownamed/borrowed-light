export const nights = [
  {
    title: "The first roll", story: "At dusk, a neighbour leaves a roll of family negatives beside your own. Her exposure is already running. Your work can wait.",
    after: "By closing time, two rolls are dry and the next printer finds a clear bench.",
    benches: ["North", "South"], grid: ["...XX...", "XX....XX"],
    jobs: [["Contact sheet", 2], ["Test strip", 1], ["First print", 2]],
  },
  {
    title: "The delayed train", story: "A late train brings the school photography club to the darkroom. Their booked lamps light up in blue. Find room for your exhibition prints in the gaps.",
    after: "The group catches the last bus. Nobody has to restart a print.",
    benches: ["North", "South", "West"], grid: ["X....XXX", "...XX...", "XX....XX"],
    jobs: [["River study", 3], ["Window series", 2], ["Proof pair", 2], ["Station print", 3]],
  },
  {
    title: "Before the shutters lift", story: "It is the last night before the neighbourhood show. A booking with an unreadable signature stays protected. Leave every tray ready for tomorrow.",
    after: "Morning reaches the darkroom. Your prints hang alongside everyone else’s, and every lamp is off.",
    benches: ["North", "South", "West"], grid: ["....XX..", "..X.....", "X...X..."],
    jobs: [["Last train", 3], ["Family album", 2], ["Corner shop", 2], ["Dawn proof", 1], ["Canal dusk", 1], ["Market row", 2]],
  },
];

export function available(night, placed, job, row, slot) {
  const length = night.jobs[job][1] + 1;
  if (row < 0 || !night.grid[row] || slot < 0 || slot + length > night.grid[row].length) return false;
  const end = slot + length;
  for (let t = slot; t < end; t++) if (night.grid[row][t] !== ".") return false;
  return placed.every(p => p.row !== row || p.slot >= end || p.slot + night.jobs[p.job][1] + 1 <= slot);
}

export function solve(night, placed = []) {
  const next = night.jobs.map((_, i) => i).filter(i => !placed.some(p => p.job === i))
    .sort((a, b) => night.jobs[b][1] - night.jobs[a][1])[0];
  if (next === undefined) return placed;
  for (let row = 0; row < night.grid.length; row++) {
    for (let slot = 0; slot < night.grid[row].length; slot++) {
      if (!available(night, placed, next, row, slot)) continue;
      const result = solve(night, [...placed, { job: next, row, slot }]);
      if (result) return result;
    }
  }
  return null;
}
