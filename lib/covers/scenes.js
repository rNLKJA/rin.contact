/**
 * Drawn scenes for personal posts, in the same dots as the 2C covers.
 *
 * Most posts plot their own numbers or their outline (lib/covers/posts.js). A
 * personal post may have neither a key number nor a shape worth showing, so it
 * can name a scene instead:
 *
 *   cover:
 *     kind: scene
 *     scene: shore-sunset
 *     alt: "What the picture shows"
 *
 * Each scene is also written to public/covers/scenes/<name>.svg, so a post can
 * place one in its body. Scenes are illustrations, never data: the alt text
 * says what is drawn, and like every post cover they are ink only.
 */
import {
  field,
  prng,
  paint,
  rect,
  disc,
  line,
  polyline,
  punch,
  setCell,
  cover,
  sdSegment,
  sdCircle,
} from "../dotmatrix/core.js";
import { textOnField, lineWidth } from "../dotmatrix/text.js";

const FAINT = 0.34;
const MEDIUM = 0.62;

/** Signed distance to a figure made of limbs [ax, ay, bx, by, width] and a head [x, y, r]. */
function figureDistance(x, y, { limbs, head }) {
  let d = sdCircle(x, y, head[0], head[1], head[2]);
  for (const [ax, ay, bx, by, w] of limbs) d = Math.min(d, sdSegment(x, y, ax, ay, bx, by) - w / 2);
  return d;
}

/** Draw a figure in full ink with a clear edge around it, so it reads on any ground. */
function figure(F, parts, halo = 1.1) {
  paint(F, (x, y) => (figureDistance(x, y, parts) < halo ? 1 : 0), { erase: true });
  paint(F, (x, y) => cover(figureDistance(x, y, parts)));
}

/**
 * People for the shore, one character per dot: "#" is lit. Drawn by hand,
 * because at this size a person is a dozen dots and every one counts.
 */
const PEOPLE = {
  waving: [
    "....##...#",
    "...####..#",
    "...####..#",
    "....##...#",
    ".........#",
    "..#######.",
    ".#######..",
    "#.#####...",
    "#.#####...",
    "#.#####...",
    "#.#####...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
  ],
  dress: [
    "....##....",
    "...####...",
    "..######..",
    "..#.##.#..",
    "..........",
    "...####...",
    "..######..",
    ".#.####.#.",
    ".#.####.#.",
    ".#.####.#.",
    "...####...",
    "..######..",
    "..######..",
    "...#..#...",
    "...#..#...",
    "...#..#...",
  ],
  tall: [
    "....##....",
    "...####...",
    "...####...",
    "....##....",
    "..........",
    "..########",
    ".#######..",
    "#.#####...",
    "#.#####...",
    "#.#####...",
    "#.#####...",
    "..#####...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
    "..##.##...",
  ],
  leaning: [
    "....##....",
    "...####...",
    "...####...",
    "....##....",
    "..........",
    "########..",
    "...######.",
    "...#####.#",
    "...#####.#",
    "...#####.#",
    "...#####.#",
    "...##.##..",
    "...##.##..",
    "...##.##..",
    "...##.##..",
    "...##.##..",
    "...##.##..",
    "...##.##..",
  ],
};

/**
 * Clear the space for a hand-drawn figure whose base is row `ground`, and return
 * the function that inks it.
 */
function stamp(F, rows, x, ground) {
  const top = ground - rows.length;
  const lit = [];
  rows.forEach((row, r) =>
    [...row].forEach((ch, c) => {
      if (ch === "#") lit.push([x + c, top + r]);
    })
  );
  for (const [cx, cy] of lit)
    paint(
      F,
      (px, py) => (Math.max(Math.abs(px - cx - 0.5), Math.abs(py - cy - 0.5)) < 1.5 ? 1 : 0),
      {
        erase: true,
      }
    );
  return () => lit.forEach(([cx, cy]) => setCell(F, cx, cy, 1));
}

/** Friends on the shore, watching the sun go into the sea. */
function shoreSunset(F, rand) {
  const horizon = 26;
  const sun = { x: 85, y: 25, r: 14 };
  const shore = (x) => 40.5 + Math.sin(x / 17) * 1.4 - x * 0.012;

  // The sun, cut by the horizon, with a thin haze across its lower half.
  paint(F, (x, y) => {
    if (y > horizon) return 0;
    if (y > 18 && Math.floor(y) % 3 === 0) return 0;
    return cover(sdCircle(x, y, sun.x, sun.y, sun.r));
  });

  // The sea: short broken swells, denser and darker under the sun.
  for (let y = horizon + 1; y < 43; y += 2) {
    const depth = (y - horizon) / 16;
    const reach = sun.r * (1 - depth * 0.35);
    let x = Math.floor(rand() * 4);
    while (x < F.cols) {
      const len = 2 + Math.floor(rand() * (4 + depth * 5));
      for (let i = 0; i < len; i++) {
        const cx = x + i;
        if (y + 0.5 > shore(cx) - 1.5) continue;
        setCell(F, cx, y, Math.abs(cx - sun.x) < reach ? 1 : FAINT);
      }
      x += len + 2 + Math.floor(rand() * 4);
    }
  }

  // Wet sand: one clear line of foam, then loose grains.
  for (let x = 0; x < F.cols; x++) setCell(F, x, shore(x), MEDIUM);
  for (let i = 0; i < 95; i++) {
    const x = rand() * F.cols;
    const y = shore(x) + 2 + rand() * 8;
    setCell(F, x, y, FAINT);
  }

  // Two gulls.
  for (const [x, y] of [
    [57, 9],
    [64, 13],
  ]) {
    polyline(
      F,
      [
        [x - 3, y - 1.2],
        [x - 1.3, y - 1.6],
        [x, y],
        [x + 1.3, y - 1.6],
        [x + 3, y - 1.2],
      ],
      0.8,
      MEDIUM
    );
  }

  // The friends, side by side: one waves, two have an arm around the next.
  // Clear the ground for all of them first, so no one's edge cuts a neighbour.
  [
    stamp(F, PEOPLE.leaning, 41, 45),
    stamp(
      F,
      PEOPLE.waving.map((r) => [...r].reverse().join("")),
      8,
      45
    ),
    stamp(F, PEOPLE.dress, 20, 45),
    stamp(F, PEOPLE.tall, 31, 46),
    stamp(F, PEOPLE.dress, 52, 46),
  ].forEach((ink) => ink());
}

/** Two first times: a climbing wall on the left, a snorkeller on the right. */
function climbAndSnorkel(F, rand) {
  const mid = 58;

  // The wall leans over the climber: a full edge, with faint panel seams.
  const edge = (y) => 40 + (50 - y) * 0.17;
  for (let y = 0; y < F.rows; y++) setCell(F, edge(y), y, 1);
  for (let y = 2; y < F.rows; y += 3)
    for (let x = 2; x < edge(y) - 2; x += 3) setCell(F, x, y, FAINT);

  // Holds, bolted on where a hand or a foot might go.
  const holds = [
    [7, 8, 1.7],
    [18, 5, 1.3],
    [29, 9, 1.9],
    [40, 6, 1.4],
    [9, 21, 1.4],
    [35, 19, 1.8],
    [15, 39, 1.5],
    [31, 37, 1.8],
    [7, 33, 1.7],
    [36, 45, 1.3],
    [22, 46, 1.4],
  ];
  for (const [x, y, r] of holds) {
    punch(F, x, y, r + 1);
    disc(F, x, y, r, MEDIUM);
  }

  // The rope runs from the top of the wall to the climber's waist.
  line(F, 24, 0, 22.5, 26, 0.6, MEDIUM);

  figure(F, {
    head: [23, 12.5, 2.05],
    limbs: [
      [23, 18.4, 22, 26.5, 3.4],
      [21.5, 17.5, 15.5, 15, 1.3],
      [15.5, 15, 18, 7, 1.3],
      [23.5, 17.5, 30, 17.5, 1.3],
      [30, 17.5, 29.5, 11, 1.3],
      [21.3, 26.5, 15.5, 30.5, 1.6],
      [15.5, 30.5, 15.5, 37.5, 1.5],
      [23, 26.5, 29, 28.5, 1.6],
      [29, 28.5, 30.5, 35.5, 1.5],
    ],
  });

  // The surface of the sea, two lines of gentle swell.
  const swell = (x) => 12 + Math.sin((x - mid) / 4.2) * 1.1;
  for (let x = mid; x < F.cols - 2; x++) {
    setCell(F, x, swell(x), MEDIUM);
    if (x % 3 !== 0) setCell(F, x, swell(x) + 3, FAINT);
  }

  // The snorkeller floats face down, tube above the water, fins trailing.
  figure(F, {
    head: [100, 16.6, 2.2],
    limbs: [
      [97, 17, 85, 18, 3.4],
      [85, 17.6, 75, 17, 1.6],
      [85, 18.6, 75.5, 21, 1.6],
      [75, 17, 69, 14.8, 2],
      [75.5, 21, 69.5, 23, 2],
      [95.5, 18.5, 101, 25, 1.3],
    ],
  });
  polyline(
    F,
    [
      [102.5, 18.5],
      [104.5, 17.5],
      [104.5, 6.5],
    ],
    1,
    1
  );

  // Bubbles, two fish, and the reef below.
  for (const [x, y, r] of [
    [108, 20, 0.9],
    [110, 16, 0.6],
  ])
    disc(F, x, y, r, MEDIUM);
  const fish = (x, y, s, dir) => {
    paint(F, (px, py) => cover((Math.hypot((px - x) / 1.7, py - y) - s) * 1.2));
    for (let i = 0; i <= s + 0.5; i++) {
      const tx = x - dir * (s * 1.7 + i);
      line(F, tx, y - i * 0.8, tx, y + i * 0.8, 0.9, 1);
    }
  };
  fish(86, 32, 2.1, 1);
  fish(107, 35, 1.6, -1);
  fish(71, 30, 1.4, 1);

  const reef = (x) => 45 - Math.sin((x - mid) / 7) * 1.6 - Math.sin((x - mid) / 2.9) * 0.8;
  for (let x = mid; x < F.cols - 2; x++)
    for (let y = Math.floor(reef(x)); y < F.rows; y++)
      if ((x + y) % 2 === 0) setCell(F, x, y, rand() < 0.25 ? MEDIUM : FAINT);
  for (const [x, h] of [
    [64, 8],
    [79, 6],
    [95, 9],
    [114, 7],
  ]) {
    const base = reef(x);
    line(F, x, base, x, base - h, 1, MEDIUM);
    line(F, x, base - h * 0.35, x - 2.5, base - h * 0.75, 0.9, MEDIUM);
    line(F, x, base - h * 0.5, x + 2.5, base - h * 0.95, 0.9, MEDIUM);
  }
}

const EIGHT = [".###.", "##.##", ".###.", "##.##", "##.##", ".###."];

/** Paths that leave one place in 2018, spread out, and meet again in 2026. */
function eightYears(F) {
  const x0 = 12;
  const x1 = 108;
  const y0 = 20;
  // One path a friend. Each keeps its place in the row at both ends and turns
  // back at its own time.
  const peaks = [0.44, 0.58, 0.4, 0.6, 0.42, 0.56];
  peaks.forEach((peak, i) => {
    const k = i - (peaks.length - 1) / 2;
    const at = (t) => {
      const u = t < peak ? t / peak : (1 - t) / (1 - peak);
      const ease = u * u * (3 - 2 * u);
      return y0 + k * (4 + 3 * ease);
    };
    for (let x = x0 + 3; x <= x1 - 3; x++) {
      const t = (x - x0) / (x1 - x0);
      const apart = Math.min(t, 1 - t);
      // Solid near the two meetings, sparser in the years between.
      const gap = apart > 0.3 ? 3 : apart > 0.16 ? 2 : 1;
      if ((x - x0) % gap === 0) setCell(F, x, at(t), apart > 0.3 ? FAINT : MEDIUM);
    }
    for (const x of [x0, x1]) rect(F, x - 1, y0 + k * 4 - 1, x + 1, y0 + k * 4 + 1);
  });
  const label = (str, x) => textOnField(F, str, x, 41, { v: 1 });
  // The dot font's 8 passes for a 6 at this size, so 2018 gets a hand-drawn one.
  const x8 = x0 - 2 + label("201", x0 - 2) + 1;
  EIGHT.forEach((row, r) => [...row].forEach((ch, c) => ch === "#" && setCell(F, x8 + c, 41 + r)));
  label("2026", x1 + 2 - lineWidth("2026"));
}

const CAR = [
  "...########...",
  "..#........#..",
  ".#..........#.",
  ".############.",
  "##############",
  "#..########..#",
  "##############",
  "##############",
  ".##........##.",
  ".##........##.",
];

/** A long drive alone: one car on the left of a straight road, into the sun. */
function longDrive(F, rand) {
  const horizon = 23;
  const vx = 66;

  // The sun, half up, with short rays.
  paint(F, (x, y) => (y > horizon ? 0 : cover(sdCircle(x, y, vx, horizon, 10.5))));
  for (let i = 1; i < 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    for (let r = 13.5; r < (i % 2 ? 19 : 16.5); r += 1.5)
      setCell(F, vx + Math.cos(a) * r, horizon + Math.sin(a) * r, MEDIUM);
  }

  // Low hills either side of the sun, and the line of the plain.
  const hill = (x) => horizon - 2.6 - Math.sin(x / 9) * 1.6 - Math.sin(x / 4.3 + 1) * 0.7;
  for (let x = 0; x < F.cols; x++) {
    if (Math.abs(x - vx) > 12) setCell(F, x, hill(x), MEDIUM);
    setCell(F, x, horizon, Math.abs(x - vx) < 12 ? 1 : MEDIUM);
  }

  // The road: two solid edges and a broken centre line, widening towards us.
  const left = (y) => vx - 1.5 - (y - horizon) * 1.75;
  const right = (y) => vx + 1.5 + (y - horizon) * 1.35;
  const centre = (y) => (left(y) + right(y)) / 2;
  for (let i = 0; i < 260; i++) {
    const y = horizon + 2 + rand() * (F.rows - horizon - 2);
    const x = rand() * F.cols;
    if (x < left(y) - 2 || x > right(y) + 2) setCell(F, x, y, FAINT);
  }
  line(F, left(horizon + 1), horizon + 1, left(50), 50, 1.1, 1);
  line(F, right(horizon + 1), horizon + 1, right(50), 50, 1.1, 1);
  for (const [y, end] of [
    [26, 27.5],
    [30, 32.5],
    [36, 39.5],
    [44, 49],
  ])
    line(F, centre(y), y, centre(end), end, 0.9, 1);

  // Gum trees: a leaning trunk, a fork, and clumps of leaves.
  const gum = (x, y, k, lean) => {
    const top = y - 15 * k;
    const clumps = [
      [x + lean * 3 * k, top - 1 * k, 4.2 * k],
      [x + lean * 3 * k - 5 * k, top + 3 * k, 3.2 * k],
      [x + lean * 3 * k + 5 * k, top + 2.2 * k, 3.4 * k],
    ];
    for (const [cx, cy, r] of clumps) punch(F, cx, cy, r + 1);
    line(F, x, y, x + lean * 2 * k, top + 6 * k, 1.5 * k, 1);
    line(F, x + lean * 2 * k, top + 6 * k, clumps[1][0], clumps[1][1], 0.9, 1);
    line(F, x + lean * 2 * k, top + 6 * k, clumps[2][0], clumps[2][1], 0.9, 1);
    for (const [cx, cy, r] of clumps)
      paint(F, (px, py) => cover(sdCircle(px, py, cx, cy, r)) * (rand() < 0.55 ? 1 : MEDIUM));
  };
  gum(14, 41, 1.45, 1);
  gum(107, 33, 1, -1);

  stamp(F, CAR, 41, 45)();
}

export const SCENES = {
  "long-drive": longDrive,
  "shore-sunset": shoreSunset,
  "climb-and-snorkel": climbAndSnorkel,
  "eight-years": eightYears,
};

/** Render a scene into a field of the given grid. Deterministic per scene. */
export function renderScene(name, grid) {
  const draw = SCENES[name];
  if (!draw) throw new Error(`No scene called "${name}" in lib/covers/scenes.js`);
  const F = field(grid.cols, grid.rows);
  draw(F, prng(`scene:${name}`));
  return F;
}
