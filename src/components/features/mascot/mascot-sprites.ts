export type MascotId = "chaves";

export interface Point {
  x: number;
  y: number;
}

export interface MascotSprite {
  rows: string[];
  eyes: { x: number; y: number }[];
  grips: [Point, Point];
  eyeColor: string;
  phrases: string[];
}

export const MASCOT_COLORS: Record<string, string> = {
  k: "#1f1147",
  p: "#7c3aed",
  l: "#a78bfa",
  d: "#5b21b6",
  o: "#ff5a1f",
  s: "#ff8a5c",
  y: "#fde047",
  w: "#f5f2fc",
};

export const MASCOT_SPRITES: Record<MascotId, MascotSprite> = {
  chaves: {
    rows: [
      "................",
      "................",
      "................",
      "..oolllllllloo..",
      "..o.llllllll.o..",
      "..o.llllllll.o..",
      "..o.llllllll.o..",
      ".o..llllllll..o.",
      "o...llllllll...o",
      ".o..llllllll..o.",
      "..o.llllllll.o..",
      "..o.llllllll.o..",
      "..ooppppppppoo..",
      "....pp.pp.pp....",
      "....pp.pp.pp....",
      "................",
    ],
    eyes: [{ x: 5, y: 6 }, { x: 9, y: 6 }],
    grips: [{ x: 3, y: 3 }, { x: 12, y: 3 }],
    eyeColor: "#1f1147",
    phrases: ["Faltou fechar uma chave.", "return estudar();", "Eu te abraço em escopo.", "const hoje = 'mais um dia';"],
  },
};

export type FlightMode = "parachute" | "glide" | "jetpack";

export interface GearSprite {
  x: number;
  y: number;
  rows: string[];
}

export const GEAR_SPRITES: Record<FlightMode, GearSprite[]> = {
  parachute: [
    {
      x: -3,
      y: -14,
      rows: [
        ".......kkkkkkkk.......",
        ".....kkooowwoookk.....",
        "...kkoooowwwwooookk...",
        "..koooowwwwwwwwooook..",
        ".koooowwwwwwwwwwooook.",
        "koooowwwwwwwwwwwwooook",
        "koooowwwwwwwwwwwwooook",
        "kkkkkkkkkkkkkkkkkkkkkk",
      ],
    },
  ],
  glide: [
    {
      x: -5,
      y: -9,
      rows: [
        "............kk............",
        ".........kkkyykkk.........",
        "......kkkyyyyyyyykkk......",
        "...kkkyyyyyyyyyyyyyykkk...",
        ".kkooooooooooooooooooookk.",
        "kkkkkkkkkkkkkkkkkkkkkkkkkk",
      ],
    },
  ],
  jetpack: [
    { x: -3, y: 5, rows: [".kk.", "kllk", "kllk", "kook", "kllk", "kllk", "kkkk"] },
    { x: 15, y: 5, rows: [".kk.", "kllk", "kllk", "kook", "kllk", "kllk", "kkkk"] },
  ],
};

export const FLAME_SPRITES: GearSprite[] = [
  { x: -3, y: 12, rows: ["oyyo", "oyyo", ".yy.", ".oo.", "..o."] },
  { x: 15, y: 12, rows: ["oyyo", "oyyo", ".yy.", ".oo.", ".o.."] },
];

interface Ropes {
  left: Point[];
  right: Point[];
}

const ROPE_ANCHORS: Record<FlightMode, Ropes> = {
  parachute: {
    left: [{ x: -2, y: -7 }, { x: 4, y: -7 }],
    right: [{ x: 11, y: -7 }, { x: 17, y: -7 }],
  },
  glide: {
    left: [{ x: 3, y: -4 }],
    right: [{ x: 12, y: -4 }],
  },
  jetpack: { left: [], right: [] },
};

function linePixels(from: Point, to: Point): Point[] {
  const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y), 1);
  return Array.from({ length: steps + 1 }, (_, step) => ({
    x: Math.round(from.x + ((to.x - from.x) * step) / steps),
    y: Math.round(from.y + ((to.y - from.y) * step) / steps),
  }));
}

export function ropePixels(mode: FlightMode, grips: [Point, Point]): Point[] {
  const { left, right } = ROPE_ANCHORS[mode];
  const [leftGrip, rightGrip] = grips;
  return [
    ...left.flatMap((anchor) => linePixels(anchor, leftGrip)),
    ...right.flatMap((anchor) => linePixels(anchor, rightGrip)),
  ];
}
