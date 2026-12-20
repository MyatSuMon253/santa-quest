import type { GameId } from "./painter";

export const GAMES = {
  sprint: [
    "Run Santa Run",
    "Tap Left or Right to dodge trees. You can also swipe across the road or tap the lane you want. Each dodge earns 10 points.",
  ],
  magic: [
    "Catch the Christmas Magic",
    "Slide your finger along the bar or drag the basket. Catch ten gold stars for 10 points each. Coal costs 5 points.",
  ],
  build: [
    "Build Your Snowman",
    "Tap the snowballs from largest to smallest. Then give your snowman a face, a hat and a scarf.",
  ],
  run: [
    "Reindeer Run",
    "Jump over ten logs. Tap Jump or the scene just before each log reaches you.",
  ],
  stack: [
    "Cookie Stack",
    "Tap Drop when the cookie lines up with the stack. Closer to the center means more points. You get ten drops.",
  ],
  maze: [
    "Penguin Maze",
    "Tap the arrows or a highlighted tile to move one step. Collect three stars and reach the cabin. Each is worth 25 points.",
  ],
  drop: [
    "Sleigh Drop",
    "Tap Drop when Santa is directly above the chimney. Make five deliveries for 20 points each.",
  ],
  match: [
    "Merry Match",
    "Tap two cards at a time to find six pairs. Your first three mismatches are free. Each extra one costs 5 points.",
  ],
  catch: [
    "Gift Catch",
    "Slide your finger along the bar or drag the basket to catch ten falling presents. Each catch is worth 10 points.",
  ],
  lights: [
    "Tree Lights",
    "Watch the lights, then tap them in the same order. There are five patterns worth 20 points each.",
  ],
  snow: [
    "Snowball Pop",
    "Tap each snowman before he hides. Hit ten targets for a perfect score.",
  ],
  circuit: [
    "Frost Circuit",
    "Light all 16 bulbs. Each tap flips that bulb and its neighbors above, below, left and right. Solve two boards in 10 taps each for 50 points apiece.",
  ],
  bells: [
    "Bell Rush",
    "Tap each lane as the bell crosses the gold line. There are 25 bells and the tempo climbs. Perfect timing earns 4 points, close hits earn 2, and stray taps cost 1.",
  ],
  market: [
    "Midnight Market",
    "Pick three price tags that add up to the budget. Tap again to deselect. The third pick locks your answer. Five orders, 20 points each, with less time on every order.",
  ],
  flight: [
    "Aurora Flight",
    "Hold to climb and release to dive. Guide the center of the sleigh through ten shrinking gaps for 10 points each. Watch your momentum!",
  ],
  frost: [
    "Snowblind",
    "Memorize the numbered tiles. When the frost covers them, tap them in order starting with 1. One wrong tap ends that round. Five rounds grow from four to eight tiles.",
  ],
} satisfies Record<GameId, [string, string]>;

export const IDS = Object.keys(GAMES) as GameId[];

export const HARD: GameId[] = ["circuit", "bells", "market", "flight", "frost"];
export const CLASSIC = IDS.filter((id) => !HARD.includes(id));

export function shuffle<T>(items: readonly T[]) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export interface RoundProps {
  paused: boolean;
  finish: (points: number) => void;
  tone: (frequency: number) => void;
}
