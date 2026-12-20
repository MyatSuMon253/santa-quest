import type { GameId } from "./painter";

const MEMORIES = {
  circuit:
    "I’ll think of you every time the village lights come on. They’re my favorite sight on the way home.",
  market:
    "I’m glad you came to the night market with me. I’d have spent the whole budget on gingerbread!",
  bells:
    "I’m still humming the tune we played on the bells. Even the reindeer are tapping their hooves.",
  flight:
    "I saved you the best seat in the sleigh. Let’s fly under the northern lights again next Christmas.",
  frost:
    "The numbers in the snow will melt away, but I’ll remember our little game all winter.",
  sprint:
    "Thanks for steering me through those snowy trees. My boots are still full of snow!",
  magic:
    "I saved one of those golden stars you were catching. It’s shining over your window tonight.",
  build:
    "Your snowman made me smile. I waved to him on my way home to the North Pole.",
  run: "The reindeer are still talking about jumping those logs with you.",
  stack:
    "I’m glad we made time for cookies together. I saved the last one for you.",
  maze: "That little penguin made it home for Christmas because of you.",
  drop: "Flying over the rooftops with you was my favorite part of Christmas Eve.",
  match:
    "You found all six pairs! I could use your help with my drawer of Christmas socks.",
  catch:
    "Thanks for helping me catch those flying presents. Next year I’m tying them down!",
  lights:
    "Every time the lights twinkle on my tree, I’ll remember playing that little tune with you.",
  snow: "Those snowmen loved playing hide-and-seek with you. One is still behind my sleigh!",
} satisfies Record<GameId, string>;

const WISHES = [
  "This Christmas, I hope someone makes you feel as loved as you make your friends feel.",
  "I hope the new year brings you a lovely surprise just when you need it most.",
  "I wish you more evenings with your favorite people, laughing so hard you forget what started it.",
];

interface ChristmasWishProps {
  name: string;
  game: GameId;
  gift: number;
}

export function ChristmasWish({ name, game, gift }: ChristmasWishProps) {
  return (
    <article className="rounded-2xl border-4 border-double border-[#d5a14b] bg-[#fff5da] px-4 py-4 text-[#292443]">
      <h1 className="text-[clamp(32px,9vw,42px)] leading-none text-[#a42839]">
        Merry Christmas,{" "}
        <bdi
          dir="auto"
          className="block font-sans text-2xl font-bold leading-relaxed [overflow-wrap:anywhere]"
        >
          {name}!
        </bdi>
      </h1>
      <div className="mt-2 space-y-2 font-sans text-[15px] leading-relaxed">
        <p>{MEMORIES[game]}</p>
        <p>{WISHES[gift]}</p>
      </div>
      <p className="mt-2 text-2xl text-[#12624d]">With love, Santa</p>
    </article>
  );
}
