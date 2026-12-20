import { useLanguage } from "../language";
import { useEffect, useState } from "react";
import { shuffle, type RoundProps } from "../catalog";
import { Art } from "../art";

const SIZE = 7;
const EXIT = SIZE * SIZE - 1;
const DIRS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -SIZE, ArrowDown: SIZE };

export function PenguinMaze({ finish, paused, tone }: RoundProps) {
  const { my, t } = useLanguage();
  const [maze] = useState(createMaze);
  const [pos, setPos] = useState(0);
  const [stars, setStars] = useState(maze.stars);
  const points = 25 * (3 - stars.length);
  function handleMove(next: number) {
    if (pos === EXIT || !maze.floor.has(next) || !adjacent(pos, next)) return;
    setPos(next);
    if (stars.includes(next)) {
      setStars(stars.filter((n) => n !== next));
      tone(900);
    } else tone(next === EXIT ? 720 : 270);
  }
  useEffect(() => {
    if (paused) return;
    function handleKey(e: KeyboardEvent) {
      if (!(e.key in DIRS)) return;
      e.preventDefault();
      handleMove(pos + DIRS[e.key as keyof typeof DIRS]);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });
  return (
    <>
      <p className="short:row-start-2">
        {my && "★ "}
        {3 - stars.length} / 3 {t("stars")} · {points + (pos === EXIT ? 25 : 0)}{" "}
        {t("points")}
      </p>
      <p className="short:row-start-3 font-sans text-sm my:leading-[1.85] text-blue-100">
        {t("Tap a lit tile or use the arrows")}
      </p>
      <div className="mx-auto my-3 grid w-full max-w-[min(336px,calc(100dvh-300px))] short:col-start-1 short:row-span-full short:my-0 short:max-w-[min(336px,calc(100dvh-110px))] grid-cols-7 overflow-hidden rounded-xl bg-blue-950">
        {Array.from({ length: 49 }, (_, n) => (
          <button
            key={n}
            disabled={!maze.floor.has(n) || !adjacent(n, pos)}
            onClick={() => handleMove(n)}
            aria-label={t("Tile") + " " + (n + 1)}
            className="aspect-square min-h-0 min-w-0 border border-sky-100/10 text-xl leading-none data-[wall=true]:bg-[#70a5d6] data-[wall=true]:shadow-[inset_0_4px_#b4dafa,inset_0_-5px_#5081c0] enabled:bg-blue-700/50 enabled:hover:bg-blue-500"
            data-wall={!maze.floor.has(n)}
          >
            {n === pos ? (
              <Art sprite="maze" className="size-full" />
            ) : stars.includes(n) ? (
              <span className="text-amber-300">★</span>
            ) : n === EXIT ? (
              "🏠"
            ) : (
              ""
            )}
          </button>
        ))}
      </div>
      {pos === EXIT ? (
        <button
          className="short:row-start-4 rounded-lg bg-emerald-700 px-6 py-2"
          onClick={() => finish(points + 25)}
        >
          {t("Home! Continue")}
        </button>
      ) : (
        <div className="flex justify-center gap-2 short:mt-2 short:row-start-4">
          {Object.entries(DIRS).map(([key, step], n) => (
            <button
              key={key}
              aria-label={t(key as keyof typeof DIRS)}
              onClick={() => handleMove(pos + step)}
              disabled={
                !maze.floor.has(pos + step) || !adjacent(pos, pos + step)
              }
              className="h-13 min-w-11 max-w-16 flex-1 rounded-xl border-2 border-blue-300 bg-blue-500/50 font-sans text-2xl disabled:opacity-40"
            >
              {["←", "→", "↑", "↓"][n]}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
function adjacent(a: number, b: number) {
  return (
    Math.abs(a - b) === SIZE ||
    (Math.abs(a - b) === 1 && Math.floor(a / SIZE) === Math.floor(b / SIZE))
  );
}
// Carve a spanning tree between even coordinates so every bonus is reachable.
function createMaze() {
  const floor = new Set([0]);
  function visit(n: number) {
    for (const step of shuffle(Object.values(DIRS))) {
      const next = n + step * 2;
      if (
        next < 0 ||
        next > EXIT ||
        floor.has(next) ||
        !adjacent(n, n + step) ||
        !adjacent(n + step, next)
      )
        continue;
      floor.add(n + step);
      floor.add(next);
      visit(next);
    }
  }
  visit(0);
  // The exit must never block a route to a bonus.
  const reachable = new Set([0]);
  for (const n of reachable)
    for (const v of floor) if (v !== EXIT && adjacent(n, v)) reachable.add(v);
  return { floor, stars: shuffle([...reachable].slice(1)).slice(0, 3) };
}
