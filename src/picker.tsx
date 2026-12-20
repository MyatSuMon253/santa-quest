import { track, difficultyOf } from "./analytics";
import { Art } from "./art";
import { useState } from "react";
import { CLASSIC, HARD, shuffle } from "./catalog";
import { useLanguage } from "./language";
import type { GameId } from "./painter";

interface PickerProps {
  player: string;
  changePlayer: () => void;
  picks: GameId[];
  choose: (games: GameId[]) => void;
  start: () => void;
}

export function Picker({
  picks,
  choose,
  start,
  player,
  changePlayer,
}: PickerProps) {
  const { my, t, games } = useLanguage();
  const [hard, setHard] = useState(false);
  const choices = hard ? HARD : CLASSIC;
  function handleToggle(id: GameId) {
    const removed = picks.includes(id);
    if (!removed && picks.length >= 3) return;
    const next = removed ? picks.filter((n) => n !== id) : [...picks, id];
    track(removed ? "Game Removed" : "Game Selected", {
      game: id,
      difficulty: difficultyOf(id),
      selection_count: next.length,
    });
    choose(next);
  }
  function surprise() {
    const next = shuffle(choices).slice(0, 3);
    if (next.every((n) => picks.includes(n)))
      next[0] = choices.find((n) => !picks.includes(n))!;
    track("Surprise Selected", {
      difficulty: hard ? "hard" : "classic",
      games: next,
    });
    choose(next);
  }

  return (
    <div className="mx-auto w-[94%] max-w-[1000px] text-center motion-safe:animate-enter">
      <h1 className="flex items-center justify-center gap-4 text-[clamp(40px,6vw,78px)] leading-[.96] my:gap-2 my:text-[clamp(20px,6vw,44px)] my:font-bold my:leading-[1.9] my:text-shadow-[0_3px_#4a2b50] text-shadow-[0_4px_#4a2b50,0_7px_#0a1430]">
        <span className="text-[.48em] text-amber-200 motion-safe:animate-shimmer">
          ✦
        </span>
        <span>
          {my ? "ဆန်တာနဲ့" : "Santa’s"}{" "}
          <span className="text-[#ffd35b]">
            {my ? "ကြယ်ရှာမယ်" : "Star Quest"}
          </span>
        </span>
        <span className="text-[.48em] text-amber-200 motion-safe:animate-shimmer">
          ✦
        </span>
      </h1>
      <p className="mt-2 mb-5 font-sans text-sm font-medium my:leading-loose text-blue-100 sm:text-base">
        {my ? (
          <>
            ခရစ္စမတ်လက်ဆောင်ရဖို့ <strong className="text-amber-200">ဂိမ်း 3 ခု</strong>{" "}
            ရွေးပါ။
          </>
        ) : (
          <>
            Pick <strong className="text-amber-200">3 games</strong> to unlock
            your Christmas gift!
          </>
        )}
      </p>
      {player && (
        <div className="mx-auto mb-3 flex max-w-sm items-center justify-center gap-3">
          <span className="truncate font-sans text-sm text-blue-100">
            {t("Playing as")}{" "}
            <bdi className="font-semibold text-amber-200">{player}</bdi>
          </span>
          <button
            onClick={changePlayer}
            className="min-h-11 shrink-0 rounded-xl border border-blue-300/40 bg-[#192e55] px-3 text-xl my:text-sm hover:border-amber-200"
          >
            {t("Change player")}
          </button>
        </div>
      )}
      <div
        role="group"
        aria-label={t("Game difficulty")}
        className="mx-auto mb-4 flex w-fit gap-1 rounded-2xl border-2 border-[#495e8a] bg-[#0b1635] p-1"
      >
        {[false, true].map((isHard) => (
          <button
            key={String(isHard)}
            onClick={() => {
              if (isHard === hard) return;
              setHard(isHard);
              track("Difficulty Selected", {
                difficulty: isHard ? "hard" : "classic",
              });
            }}
            aria-pressed={hard === isHard}
            className="min-h-11 rounded-xl px-5 text-2xl my:text-base my:font-bold text-blue-100 aria-pressed:bg-amber-300 aria-pressed:text-[#171b42]"
          >
            {isHard ? t("Hard") : t("Classic")}{" "}
            <span className="ml-1 text-lg opacity-80">
              {isHard ? HARD.length : CLASSIC.length}
            </span>
          </button>
        ))}
      </div>
      <div
        data-hard={hard}
        className="mx-auto grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 data-[hard=true]:max-w-[780px] lg:data-[hard=true]:grid-cols-3"
      >
        {choices.map((id) => {
          const number = picks.indexOf(id) + 1;
          return (
            <button
              key={id}
              disabled={!number && picks.length === 3}
              data-long={id === "magic"}
              aria-pressed={!!number}
              aria-label={games[id][0]}
              onClick={() => handleToggle(id)}
              className="group relative overflow-hidden rounded-[15px] border-[3px] border-[#5776a1] bg-[#192e54] shadow-[0_4px_#080f25] enabled:hover:-translate-y-1 enabled:hover:border-amber-100 aria-pressed:border-[#ffcf54] aria-pressed:bg-[#3a3450] aria-pressed:shadow-[0_4px_#b16b30]"
            >
              <div className="relative flex h-[clamp(86px,12vh,134px)] items-center justify-center overflow-hidden border-b-2 border-[#0d1c3a]">
                <Art sprite={id} scene={id} className="absolute size-full" />
                <Art
                  sprite={id}
                  className="relative h-full transition duration-200 group-enabled:group-hover:scale-110 group-aria-pressed:motion-safe:animate-float"
                />
                <span className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-full border-2 border-blue-100/90 bg-[#10203fe6] font-sans text-xl leading-[18px] group-aria-pressed:border-amber-100 group-aria-pressed:bg-amber-300 group-aria-pressed:text-base group-aria-pressed:font-bold group-aria-pressed:text-blue-950 sm:size-7">
                  {number || "+"}
                </span>
              </div>
              <span className="flex h-11 items-center justify-center px-1 text-[clamp(20px,2vw,26px)] leading-[.9] group-data-[long=true]:text-[20px] my:h-14 my:text-[clamp(13px,3.5vw,16px)] my:font-semibold my:leading-[1.85] my:group-data-[long=true]:text-[clamp(13px,3.5vw,16px)] group-aria-pressed:text-amber-200">
                {games[id][0]}
              </span>
            </button>
          );
        })}
        <button
          onClick={surprise}
          className="group flex flex-col items-center justify-center gap-2 rounded-[15px] border-[3px] border-dashed border-[#9686cd] bg-[#292652ed] text-[clamp(21px,2.1vw,28px)] my:text-base text-violet-100 hover:-translate-y-1 hover:border-amber-200"
        >
          <svg
            viewBox="0 0 32 28"
            className="h-14 transition-transform group-hover:rotate-12"
            shapeRendering="crispEdges"
            aria-hidden="true"
          >
            <path fill="#a183eb" d="M7 2h18v3h3v18h-3v3H7v-3H4V5h3z" />
            <path fill="#f2dcff" d="M7 2h18v3h2v15h-2v2H7v-2H5V5h2z" />
            {[
              [9, 5],
              [19, 5],
              [14, 10],
              [9, 15],
              [19, 15],
            ].map(([x, y]) => (
              <rect
                key={x + "-" + y}
                x={x}
                y={y}
                width="4"
                height="4"
                fill="#6838a8"
              />
            ))}
          </svg>
          {t("Surprise me")}
        </button>
      </div>
      <div className="sticky bottom-[max(12px,env(safe-area-inset-bottom))] z-10 mx-auto mt-6 mb-7 flex w-fit max-w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#51688f] bg-[#101e3bf7] px-2 py-2 shadow-[0_6px_#080f25] sm:gap-6 sm:pl-5">
        <div className="flex flex-col items-center sm:flex-row sm:gap-4">
          <div className="flex gap-1 sm:gap-2">
            {[0, 1, 2].map((n) =>
              picks[n] ? (
                <button
                  key={n}
                  aria-label={
                    my
                      ? games[picks[n]][0] + " ကို ဖြုတ်ပါ"
                      : "Remove " + games[picks[n]][0]
                  }
                  className="size-11 rounded-lg border-2 border-amber-300 bg-[#33486f]"
                  onClick={() => handleToggle(picks[n])}
                >
                  <Art
                    className="w-full motion-safe:animate-enter"
                    sprite={picks[n]}
                  />
                </button>
              ) : (
                <span
                  key={n}
                  className="grid size-11 place-items-center rounded-lg border-2 border-dashed border-[#58729d] text-xl text-blue-200/70"
                >
                  {n + 1}
                </span>
              ),
            )}
          </div>
          <span
            className="text-lg leading-tight text-blue-100 sm:text-2xl my:text-sm my:leading-loose"
            aria-live="polite"
          >
            {picks.length}/3 {t("selected")}
          </span>
        </div>
        <button className={CTA} disabled={picks.length !== 3} onClick={start}>
          {t("Start quest")} <span className="ml-2 text-sm">▶</span>
        </button>
      </div>
    </div>
  );
}

export const CTA =
  "inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-xl border-2 border-[#ff9d89] bg-[#ec424d] px-2 min-[360px]:px-4 text-[23px] text-white shadow-[inset_0_-4px_#cb3043,0_4px_#8f2035] text-shadow-[0_2px_#9d3131] enabled:hover:-translate-y-0.5 enabled:hover:brightness-110 disabled:saturate-50 disabled:brightness-80 sm:px-7 sm:text-[29px] my:text-base my:font-bold my:leading-loose";
