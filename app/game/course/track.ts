// Rules and geometry of the race. Pure functions, no React.

export const MIN_LAPS = 1;
export const MAX_LAPS = 5;
export const DEFAULT_LAPS = 2;
export const CELL_COUNT = 40;
export const ROAD = 100;
export const VIEWBOX = "70 60 1440 1060";

// Points along the middle of the road, in driving order. The first one is the start line.
const POINTS = [
  [1150, 1000], [900, 1000], [600, 1000], [320, 1000], [200, 970], [150, 870], [150, 700],
  [150, 500], [180, 370], [280, 300], [320, 200], [420, 140], [650, 135], [900, 135],
  [1180, 135], [1360, 170], [1430, 280], [1380, 380], [1260, 400], [1050, 370], [850, 350],
  [650, 420], [480, 500], [430, 610], [500, 720], [640, 740], [850, 700], [1100, 640],
  [1300, 630], [1420, 710], [1430, 850], [1400, 960], [1300, 1000],
];

// Smooth closed curve through the points (Catmull-Rom), sampled finely.
const curve: number[][] = [];
POINTS.forEach((b, i) => {
  const n = POINTS.length;
  const a = POINTS[(i - 1 + n) % n];
  const c = POINTS[(i + 1) % n];
  const d = POINTS[(i + 2) % n];
  for (let j = 0; j < 20; j++) {
    const t = j / 20;
    curve.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t
      + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t
      + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
});

const distances = [0];
for (let i = 1; i <= curve.length; i++) {
  const p = curve[i % curve.length];
  const q = curve[i - 1];
  distances.push(distances[i - 1] + Math.hypot(p[0] - q[0], p[1] - q[1]));
}
const LENGTH = distances[curve.length];

// Rounded so that the server and the browser render the same markup.
const round = (v: number) => Math.round(v * 10) / 10;

/** Point at a distance along the road, shifted `side` units across it. */
function at(distance: number, side = 0) {
  const point = (d: number) => {
    const u = ((d % LENGTH) + LENGTH) % LENGTH;
    let i = 0;
    while (distances[i + 1] < u) i++;
    const p = curve[i];
    const q = curve[(i + 1) % curve.length];
    const f = (u - distances[i]) / (distances[i + 1] - distances[i] || 1);
    return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  };
  const p = point(distance);
  const a = point(distance - 6);
  const b = point(distance + 6);
  const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return {
    x: round(p[0] - Math.sin(angle) * side),
    y: round(p[1] + Math.cos(angle) * side),
    angle,
  };
}

const SIZE = LENGTH / CELL_COUNT;
const path = (from: number, to: number) =>
  Array.from({ length: 13 }, (_, i) => at(from + ((to - from) * i) / 12))
    .map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`)
    .join(" ");

export const ROAD_PATH =
  curve.map((p, i) => `${i ? "L" : "M"}${round(p[0])} ${round(p[1])}`).join(" ") + " Z";

export const CELLS = Array.from({ length: CELL_COUNT }, (_, i) => {
  const from = i * SIZE;
  // The sharper the bend, the more the cell costs.
  let turn = 0;
  let last = at(from).angle;
  for (let s = 1; s <= 8; s++) {
    const angle = at(from + (SIZE * s) / 8).angle;
    turn += Math.atan2(Math.sin(angle - last), Math.cos(angle - last));
    last = angle;
  }
  const degrees = Math.abs((turn * 180) / Math.PI);
  const middle = from + SIZE / 2;

  return {
    cost: degrees < 24 ? 1 : degrees < 62 ? 2 : 3,
    path: path(from, from + SIZE),
    line: [at(from, -ROAD / 2), at(from, ROAD / 2)],
    label: at(middle, -28),
    pawns: [at(middle, -25), at(middle, 25)],
  };
});

/**
 * Spends the dice points cell by cell. A turn always moves at least one cell,
 * so a player can never stay stuck in front of an expensive cell.
 */
export function advance(position: number, points: number, finish: number): number {
  let next = position;
  let left = points;
  while (next < finish) {
    const cost = CELLS[(next + 1) % CELL_COUNT].cost;
    if (cost > left && next > position) break;
    left -= cost;
    next++;
    if (left <= 0) break;
  }
  return next;
}
