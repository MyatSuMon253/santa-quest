import { useLanguage } from "../language";
import { useRef, useState } from "react";
import { Art } from "../art";
import { shuffle, type RoundProps } from "../catalog";
import { useClock } from "./clock";
import type { GameId } from "../painter";

const TILES =
  "grid grid-cols-3 gap-2 mt-3 short:mt-0 short:col-start-1 short:row-span-full";
const TILE =
  "flex h-[clamp(44px,10svh,80px)] short:h-[clamp(44px,calc((100dvh-128px)/4),86px)] items-center justify-center rounded-xl border-2 border-blue-300/40 bg-[#284274] text-4xl shadow-[0_4px_#091430] enabled:hover:bg-[#415994]";

export function MerryMatch({ tone, finish, paused }: RoundProps) {
  const { my, t, games } = useLanguage();
  const [deck] = useState(() => shuffle([...PAIRS, ...PAIRS]));
  const [faceUp, setFaceUp] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [miss, setMiss] = useState(0);
  const delay = useRef(0);
  useClock(paused, (dt) => {
    if (!delay.current) return;
    delay.current = Math.max(0, delay.current - dt);
    if (delay.current) return;
    if (found.length === deck.length)
      finish(Math.max(0, 100 - 5 * Math.max(0, miss - 3)));
    else setFaceUp([]);
  });
  function handleFlip(n: number) {
    if (delay.current) return;
    tone(420);
    const first = faceUp[0];
    if (first === undefined) return setFaceUp([n]);
    if (deck[first] === deck[n]) {
      tone(870);
      setFound([...found, first, n]);
      setFaceUp([]);
      if (found.length === 10) delay.current = 650;
      return;
    }
    setFaceUp([first, n]);
    setMiss(miss + 1);
    delay.current = 800;
  }
  return (
    <>
      <p className="short:row-start-2">
        {my
          ? `${found.length / 2} / 6 တွဲ · ${miss} ကြိမ် မှား`
          : `${found.length / 2} / 6 pairs · ${miss} misses`}
      </p>
      <p className="short:row-start-4 font-sans text-sm my:leading-[1.85] text-blue-100">
        {t("Tap two cards to find a pair")}
      </p>
      <div className={TILES}>
        {deck.map((id, n) => {
          const open = faceUp.includes(n) || found.includes(n);
          return (
            <button
              key={n}
              aria-label={open ? games[id][0] : t("Card") + " " + (n + 1)}
              disabled={open}
              onClick={() => handleFlip(n)}
              className={
                TILE +
                " disabled:bg-purple-400/40 data-[found=true]:bg-emerald-400/30"
              }
              data-found={found.includes(n)}
            >
              {open ? (
                <Art sprite={id} className="h-full motion-safe:animate-enter" />
              ) : (
                "?"
              )}
            </button>
          );
        })}
      </div>
    </>
  );
}
const PAIRS: GameId[] = ["sprint", "catch", "maze", "lights", "run", "snow"];

export function TreeLights({ tone, finish, paused }: RoundProps) {
  const { t } = useLanguage();
  const [patterns] = useState(() =>
    Array.from({ length: 5 }, (_, i) =>
      Array.from({ length: i + 2 }, () => Math.floor(Math.random() * 4)),
    ),
  );
  const [round, setRound] = useState(0);
  const [lit, setLit] = useState(-1);
  const [mode, setMode] = useState<"Watch" | "Repeat" | "Correct!" | "Miss">(
    "Watch",
  );
  const [pos, setPos] = useState(0);
  const [points, setPoints] = useState(0);
  const elapsed = useRef(0);
  const pattern = patterns[round];
  useClock(paused, (dt) => {
    const time = (elapsed.current += dt);
    if (mode === "Watch") {
      const index = Math.floor((time - 600) / 700);
      if (index >= pattern.length) {
        setMode("Repeat");
        setLit(-1);
        return;
      }
      const next = index >= 0 && (time - 600) % 700 < 410 ? pattern[index] : -1;
      if (next !== lit) {
        setLit(next);
        if (next !== -1) tone(330 + next * 110);
      }
      return;
    }
    if (time > 240 && lit !== -1) setLit(-1);
    if (mode === "Repeat" || time < 960) return;
    if (round === 4) return finish(points);
    setPos(0);
    setMode("Watch");
    setRound(round + 1);
    elapsed.current = 0;
  });
  function handleBulb(n: number) {
    tone(330 + n * 110);
    setLit(n);
    elapsed.current = 0;
    if (pattern[pos] !== n) return setMode("Miss");
    if (pos === pattern.length - 1) {
      setPoints(points + 20);
      setMode("Correct!");
    } else setPos(pos + 1);
  }
  return (
    <>
      <p aria-live="polite" className="short:row-start-2">
        {t(mode)} · {round + 1} / 5
      </p>
      <div className="short:row-start-3 mx-auto my-4 flex justify-center gap-3">
        {pattern.map((_, n) => (
          <span
            key={n}
            className="size-3 rotate-45 bg-blue-300/30 data-[done=true]:bg-amber-300"
            data-done={n < pos || mode === "Correct!"}
          />
        ))}
      </div>
      <p className="short:row-start-4 font-sans text-sm my:leading-[1.85] text-blue-100">
        {mode === "Repeat"
          ? t("Tap the lights in order")
          : t("Remember the order")}
      </p>
      <div className="relative mx-auto grid w-full max-w-[min(300px,calc(100dvh-245px))] short:col-start-1 short:row-span-full short:max-w-[min(300px,calc(100dvh-104px))] grid-cols-2 gap-6 p-5">
        {["bg-red-600", "bg-emerald-600", "bg-blue-600", "bg-amber-500"].map(
          (color, n) => (
            <button
              key={n}
              aria-pressed={n === lit}
              disabled={mode !== "Repeat"}
              onClick={() => handleBulb(n)}
              className={
                "relative aspect-square rounded-full border-4 border-white/40 text-5xl brightness-75 before:absolute before:-top-4 before:left-[35%] before:h-4 before:w-[30%] before:rounded-t before:bg-amber-300 aria-pressed:scale-110 aria-pressed:brightness-150 aria-pressed:shadow-[0_0_30px_#fff] " +
                color
              }
            >
              {n + 1}
            </button>
          ),
        )}
      </div>
    </>
  );
}

export function SnowballPop({ paused, finish, tone }: RoundProps) {
  const { my, t } = useLanguage();
  const [hole, setHole] = useState(-1);
  const [count, setCount] = useState(0);
  const [hits, setHits] = useState(0);
  const [hit, setHit] = useState(false);
  const elapsed = useRef(0);
  useClock(paused, (dt) => {
    elapsed.current += dt;
    const duration = count ? 1450 - 55 * count : 500;
    if (elapsed.current > duration - 240 && hole !== -1) setHole(-1);
    if (elapsed.current < duration) return;
    if (count === 10) return finish(hits * 10);
    elapsed.current = 0;
    setCount(count + 1);
    setHole(Math.floor(Math.random() * 9));
    setHit(false);
  });
  function handlePop(n: number) {
    if (n !== hole || hit) return;
    setHits(hits + 1);
    setHit(true);
    tone(870);
  }
  return (
    <>
      <p className="short:row-start-2">
        {hits} {my ? "ချက် ထိ" : "hits"} · {count} / 10
      </p>
      <p className="short:row-start-4 font-sans text-sm my:leading-[1.85] text-blue-100">
        {t("Tap the snowman before he hides")}
      </p>
      <div className={TILES}>
        {Array.from({ length: 9 }, (_, n) => (
          <button
            key={n}
            onClick={() => handlePop(n)}
            className={TILE}
            aria-label={
              n === hole && !hit ? t("Snowman") : t("Snowdrift") + " " + (n + 1)
            }
          >
            {n === hole &&
              (hit ? (
                <span className="text-amber-300">+10</span>
              ) : (
                <Art
                  className="h-full motion-safe:animate-enter"
                  sprite="snow"
                />
              ))}
          </button>
        ))}
      </div>
    </>
  );
}
