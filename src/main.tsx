import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/jersey-10/latin-400.css";
import "./style.css";
import {
  useLanguage,
  LanguageContext,
  readLanguage,
  LANGUAGE_KEY,
  type Language,
} from "./language";
import {
  analyticsAvailable,
  configureAnalytics,
  clearQuestAnalytics,
  confirmQuest,
  readPreference,
  track,
  difficultyOf,
  type Preference,
} from "./analytics";
import { Art, Winter, StoryScene } from "./art";
import { useAudio, type Chapter } from "./audio";
import { Picker, CTA } from "./picker";
import { ChristmasWish } from "./christmas-wish";
import { Round } from "./games/round";
import type { GameId } from "./painter";

type Screen = "pick" | "opening" | "intro" | "play" | "result" | "gift" | "end";
const ICON =
  "grid size-11 place-items-center rounded-xl border-2 border-[#52668f] bg-[#192e55] text-3xl shadow-[0_3px_#09112a] hover:border-amber-200";
const TITLE =
  "text-[clamp(35px,5vw,50px)] leading-[.94] my:text-[clamp(21px,5vw,28px)] my:font-bold my:leading-[1.85] text-shadow-[0_3px_#44244c]";
const REWARDS = ["Christmas Angel", "Lucky Elf", "Winter Wizard"] as const;
const CHAPTERS = ["one", "two", "three"] as const;

const PLAYER_KEY = "santa-quest-player";

function readPlayer() {
  try {
    return localStorage.getItem(PLAYER_KEY)?.trim() || "";
  } catch {
    return "";
  }
}

function Arcade() {
  const [language, setLanguage] = useState<Language>(readLanguage);
  useLayoutEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function handleLanguageChange() {
    const next = language === "my" ? "en" : "my";
    setLanguage(next);
    try {
      localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      // Keep the selection for the current page when storage is blocked.
    }
  }

  return (
    <LanguageContext.Provider value={language}>
      <App changeLanguage={handleLanguageChange} />
    </LanguageContext.Provider>
  );
}

function App({ changeLanguage }: { changeLanguage: () => void }) {
  const { my, games, t } = useLanguage();
  const title = t("North Pole Arcade");
  useEffect(() => {
    document.title = title;
  }, [title]);
  const [screen, setScreen] = useState<Screen>("pick");
  const [name, setName] = useState(readPlayer);
  const [draft, setDraft] = useState("");
  const [picks, setPicks] = useState<GameId[]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [best, setBest] = useState(() => {
    try {
      return Number(localStorage.getItem("star-best")) || 0;
    } catch {
      return 0;
    }
  });
  const [preference, setPreference] = useState(readPreference);
  const [gift, setGift] = useState(0);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useAudio();
  const index = screen === "result" ? scores.length - 1 : scores.length;
  const id = picks[index];
  const total = scores.reduce((a, b) => a + b, 0);
  const chapter: Chapter | undefined =
    screen === "opening"
      ? "intro"
      : screen === "intro"
        ? id
        : screen === "result"
          ? CHAPTERS[index]
          : screen === "end"
            ? "end"
            : undefined;

  useEffect(() => {
    configureAnalytics(preference);
    if (preference === "allow")
      track("Arcade Opened", { returning_best: best > 0 });
  }, []);
  function handlePreference(value: Preference) {
    setPreference(value);
    configureAnalytics(value, true);
    if (value === "allow" && screen === "pick")
      track("Arcade Opened", { returning_best: best > 0 });
  }

  function currentGame() {
    return { game: id, chapter: index + 1, difficulty: difficultyOf(id) };
  }
  function handleStart() {
    track("Quest Started", {
      games: picks,
      hard_count: picks.filter((n) => difficultyOf(n) === "hard").length,
    });
    show("opening", "intro");
  }
  function show(next: Screen, clip?: Chapter) {
    if (clip) audio.narrate(clip);
    else audio.stop();
    setScreen(next);
    window.scrollTo(0, 0);
  }
  function rememberPlayer(player: string) {
    setName(player);
    setDraft("");
    try {
      if (player) localStorage.setItem(PLAYER_KEY, player);
      else localStorage.removeItem(PLAYER_KEY);
    } catch {
      // Keep the submitted name in memory when browser storage is unavailable.
    }
  }
  function home() {
    clearQuestAnalytics();
    setDraft("");
    setScores([]);
    setPicks([]);
    show("pick");
  }
  function finish(points: number, seconds: number) {
    track("Game Completed", {
      ...currentGame(),
      score: points,
      duration_seconds: seconds,
    });
    if (index === 2)
      track("Quest Completed", {
        games: picks,
        total_score: total + points,
        new_best: total + points > best,
      });
    setScores((previous) => [...previous, points]);
    if (index === 2 && total + points > best) {
      setBest(total + points);
      try {
        localStorage.setItem("star-best", String(total + points));
      } catch {
        /* Storage can be unavailable in private mode. */
      }
    }
    show("result", CHAPTERS[index]);
  }
  function handleMute() {
    track("Sound Changed", { muted: !audio.muted });
    if (!audio.muted) audio.stop();
    else if (chapter) audio.narrate(chapter, true);
    audio.setMuted(!audio.muted);
  }
  function handleHelp() {
    if (screen === "play") track("Game Paused", currentGame());
    setPaused(true);
    audio.stop();
    if (dialog.current) dialog.current.returnValue = "";
    dialog.current?.showModal();
  }
  function renderScreen() {
    switch (screen) {
      case "opening":
        return (
          <>
            <StoryScene />
            <h1 className={TITLE}>{t("Santa’s Star Quest")}</h1>
            <div className="my-3 flex justify-center gap-3">
              {picks.map((n) => (
                <Art
                  key={n}
                  sprite={n}
                  className="size-16 rounded-xl bg-blue-300/15"
                />
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const player = name || draft.trim();
                if (!player) return;
                if (!name) rememberPlayer(player);
                confirmQuest(picks, player);
                show("intro", id);
              }}
            >
              {name ? (
                <p className="mb-4 font-sans text-lg text-amber-200 [overflow-wrap:anywhere]">
                  {my ? (
                    <>
                      ပြန်လာတာ ဝမ်းသာပါတယ်၊ <bdi>{name}</bdi>!
                    </>
                  ) : (
                    <>
                      Welcome back, <bdi>{name}</bdi>!
                    </>
                  )}
                </p>
              ) : (
                <>
                  <label
                    htmlFor="player"
                    className="block text-2xl my:text-lg text-amber-200"
                  >
                    {t("What should Santa call you?")}
                  </label>
                  <input
                    id="player"
                    required
                    type="text"
                    dir="auto"
                    autoComplete="off"
                    spellCheck={false}
                    enterKeyHint="go"
                    maxLength={60}
                    value={draft}
                    onChange={(event) => setDraft(event.currentTarget.value)}
                    aria-describedby="name-note"
                    placeholder={t("Name or nickname")}
                    className="mt-2 min-h-12 w-full rounded-xl border-2 border-blue-300/60 bg-[#091837] px-3 text-center font-sans text-base text-white placeholder:text-blue-200/70 focus:border-amber-300 focus:outline-none"
                  />
                  <p
                    id="name-note"
                    className="mt-2 mb-4 font-sans text-sm my:leading-loose text-blue-100"
                  >
                    {preference === "allow"
                      ? t(
                          "This browser remembers your name for future games. Mixpanel stores it with your game stats. A nickname is fine.",
                        )
                      : t(
                          "This browser remembers your name for future games and Christmas cards.",
                        )}
                  </p>
                </>
              )}
              <button
                type="submit"
                className={CTA}
                disabled={!name && !draft.trim()}
              >
                {t("Begin chapter 1")}
              </button>
            </form>
          </>
        );
      case "intro":
        return (
          <>
            <p className="text-amber-200">
              {my ? `အခန်း ${index + 1} / 3` : `Chapter ${index + 1} of 3`}
            </p>
            <Art
              sprite={id}
              className="mx-auto w-32 motion-safe:animate-float"
            />
            <h1 className={TITLE}>{games[id][0]}</h1>
            <p className="my-5 font-sans text-base leading-relaxed my:leading-[1.95] text-blue-100">
              {games[id][1]}
            </p>
            <button
              className={CTA}
              onClick={() => {
                track("Game Started", currentGame());
                audio.tone(620);
                show("play");
              }}
            >
              {t("Play")}
            </button>
          </>
        );
      case "play":
        return (
          <>
            <h1 className="mb-1 text-[clamp(26px,8vw,34px)] leading-none my:text-lg my:leading-loose my:font-bold text-amber-200 short:hidden">
              {games[id][0]}
            </h1>
            <Round id={id} paused={paused} finish={finish} tone={audio.tone} />
          </>
        );
      case "result":
        return (
          <>
            <div className="my-5 flex justify-center gap-4 text-6xl">
              {[0, 1, 2].map((n) => (
                <span
                  key={n}
                  data-earned={n <= index}
                  className="text-blue-400/25 data-[earned=true]:text-amber-300 data-[earned=true]:motion-safe:animate-enter"
                >
                  ★
                </span>
              ))}
            </div>
            <h1 className={TITLE}>
              {my ? `ကြယ် ${index + 1} လုံး ရပြီ!` : `Star ${index + 1} collected!`}
            </h1>
            <p className="my-4 text-blue-100">
              {games[id][0]} · {scores[index]} / 100
            </p>
            <button
              className={CTA}
              onClick={() =>
                index === 2 ? show("gift") : show("intro", picks[index + 1])
              }
            >
              {index === 2 ? t("Choose a gift") : t("Next chapter")}
            </button>
          </>
        );
      case "gift":
        return (
          <>
            <StoryScene home />
            <h1 className={TITLE}>{t("Choose your gift")}</h1>
            <div className="mt-8 grid grid-cols-3 gap-2">
              {["#ed3649", "#12bc90", "#9d5af6"].map((color, n) => (
                <button
                  key={color}
                  aria-label={
                    my
                      ? ["လက်ဆောင်အနီ", "လက်ဆောင်အစိမ်း", "လက်ဆောင်ခရမ်း"][n]
                      : ["Red", "Green", "Purple"][n] + " gift"
                  }
                  onClick={() => {
                    track("Gift Opened", {
                      color: (["red", "green", "purple"] as const)[n],
                      total_score: total,
                    });
                    setGift(n);
                    show("end", "end");
                  }}
                  className="rounded-xl bg-white/10 hover:bg-white/20"
                >
                  <Art
                    color={color}
                    sprite="catch"
                    className="w-full motion-safe:animate-float"
                  />
                </button>
              ))}
            </div>
          </>
        );
      case "end":
        return (
          <>
            <ChristmasWish
              name={name}
              game={picks[scores.indexOf(Math.max(...scores))]}
              gift={gift}
            />
            <div className="mt-3 flex items-center justify-center gap-2">
              <Art
                sprite={(["lights", "sprint", "magic"] as const)[gift]}
                className="size-14 motion-safe:animate-float"
              />
              <div className="text-left leading-none my:leading-loose">
                <p className="text-lg text-blue-100">{t("Badge unlocked")}</p>
                <p className="text-[26px] my:text-lg my:leading-loose text-amber-200">
                  {t(REWARDS[gift])}
                </p>
              </div>
            </div>
            <div className="my-3 rounded-xl bg-[#0c1732] p-3 text-xl my:text-sm my:leading-loose text-blue-100">
              {picks.map((n, i) => (
                <div className="flex justify-between gap-2" key={n}>
                  <span>{games[n][0]}</span>
                  <span>{scores[i]}</span>
                </div>
              ))}
              <p className="mt-2 border-t border-blue-100/20 pt-2 text-3xl my:text-xl text-amber-200">
                {total} / 300 {t("points")}
              </p>
            </div>
            <button
              className={CTA}
              onClick={() => {
                track("Play Again", { total_score: total });
                home();
              }}
            >
              {t("Play again")}
            </button>
          </>
        );
    }
  }
  return (
    <div
      data-playing={screen === "play"}
      className="group/app flex min-h-dvh flex-col font-pixel my:font-sans pb-[env(safe-area-inset-bottom)]"
    >
      <Winter />
      <header className="flex items-center justify-between px-[4%] py-2 sm:py-4 short:py-1">
        {screen === "play" && (
          <h1 className="hidden text-2xl my:text-sm my:leading-relaxed text-amber-200 short:block">
            {games[id][0]}
          </h1>
        )}
        <div className="flex items-center gap-2 text-[clamp(22px,3vw,34px)] leading-none short:group-data-[playing=true]/app:hidden">
          <div className="grid size-10 place-items-center">
            <Art sprite="santa" className="w-full scale-[2.2]" />
          </div>
          <span className="hidden min-[520px]:block my:text-base my:leading-loose">
            {t("North Pole Arcade")}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="mr-3 hidden text-2xl my:text-sm text-amber-200 md:block short:hidden">
            ★ {t("Best")} {best}
          </span>
          <button
            type="button"
            onClick={changeLanguage}
            lang={my ? "en" : "my"}
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border-2 border-[#52668f] bg-[#192e55] px-3 font-sans text-sm font-semibold leading-loose text-amber-200 shadow-[0_3px_#09112a] hover:border-amber-200"
          >
            <svg
              aria-hidden="true"
              width="17"
              height="17"
              viewBox="0 0 20 20"
              stroke="currentColor"
              fill="none"
              strokeWidth="1.5"
            >
              <circle cx="10" cy="10" r="8.5" />
              <ellipse cx="10" cy="10" rx="3.7" ry="8.5" />
              <path d="M2 10h16" />
            </svg>
            {my ? "English" : "မြန်မာ"}
          </button>
          <button
            className={ICON}
            onClick={handleMute}
            aria-label={audio.muted ? t("Unmute") : t("Mute")}
          >
            <svg width="23" height="23" viewBox="0 0 24 24">
              <path fill="currentColor" d="M2 9h5l6-5v16l-6-5H2z" />
              <path
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                d={
                  audio.muted
                    ? "M16 9l6 6m0-6-6 6"
                    : "M16 8q4 4 0 8M19 5q7 7 0 14"
                }
              />
            </svg>
          </button>
          <button
            className={ICON}
            aria-label={t("Help and pause")}
            onClick={handleHelp}
          >
            {screen === "play" ? (
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M3 2h5v16H3zm9 0h5v16h-5z" />
              </svg>
            ) : (
              "?"
            )}
          </button>
        </div>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center pb-3 short:pb-1">
        {screen === "pick" ? (
          <Picker
            player={name}
            changePlayer={() => rememberPlayer("")}
            picks={picks}
            choose={(next) => {
              audio.tone(400 + 100 * next.length);
              setPicks(next);
            }}
            start={handleStart}
          />
        ) : (
          <section
            key={screen}
            data-playing={screen === "play"}
            className="mx-auto my-3 w-[94%] max-w-[448px] rounded-3xl border-[3px] border-[#536d9c] bg-[#132549fa] p-5 text-center text-2xl my:text-base my:leading-[1.9] shadow-[0_8px_#071533] motion-safe:animate-enter sm:p-7 data-[playing=true]:my-1 data-[playing=true]:select-none data-[playing=true]:p-3 sm:data-[playing=true]:p-5 short:data-[playing=true]:grid short:data-[playing=true]:grid-cols-2 short:data-[playing=true]:grid-rows-[1fr_auto_auto_auto_1fr] short:data-[playing=true]:items-center short:data-[playing=true]:gap-x-4 short:data-[playing=true]:max-w-[770px] short:data-[playing=true]:py-2 short:data-[playing=true]:content-center short:data-[playing=true]:text-xl my:short:data-[playing=true]:text-base"
          >
            {renderScreen()}
            {chapter && (
              <button
                className="mx-auto mt-4 block min-h-11 px-2 py-1 text-xl my:text-sm text-sky-200 hover:text-white"
                onClick={() => {
                  if (audio.speaking) audio.stop();
                  else {
                    audio.setMuted(false);
                    audio.narrate(chapter, true);
                  }
                }}
              >
                {audio.speaking
                  ? t("◼ Stop narration")
                  : audio.failed
                    ? t("↻ Retry narration")
                    : t("▶ Play narration")}{" "}
                {!my && "· မြန်မာ"}
              </button>
            )}
          </section>
        )}
      </main>
      <dialog
        ref={dialog}
        className="m-auto w-[92%] max-w-[400px] rounded-2xl border-2 border-slate-500 bg-[#122346] p-6 short:p-3 short:[&_p]:my-1 short:[&_h2]:text-3xl short:[&_button]:mt-1 text-center text-2xl my:text-base my:leading-loose text-white backdrop:bg-[#02091adc]"
        onClose={() => {
          if (screen === "play" && dialog.current?.returnValue !== "exit")
            track("Game Resumed", currentGame());
          setPaused(false);
        }}
      >
        <h2 className={TITLE}>
          {screen === "play" ? t("Paused") : t("How to play")}
        </h2>
        <p className="my-4 font-sans text-base my:leading-loose text-blue-100">
          {screen === "play"
            ? games[id][1]
            : my
              ? "ပုံမှန်နဲ့ အခက်ထဲက ကြိုက်တဲ့ဂိမ်း 3 ခု ရွေးပါ။ ရွေးပေးပါ ခလုတ်ကို နှိပ်ရင် လက်ရှိအဆင့်ထဲက 3 ခု ရွေးပေးမယ်။ ရွေးထားတာကို ပြန်ဖြုတ်ဖို့ ထပ်နှိပ်ပါ။ 3 ခုပြီးရင် လက်ဆောင် ဖွင့်လို့ရပြီ။ အခန်းတိုင်းမှာ မြန်မာလို ပြောပြတဲ့ ပုံပြင်ကို ရပ်လို့၊ ပြန်နားထောင်လို့ ရပါတယ်။"
              : "Mix three games from Classic and Hard, or choose Surprise me for three from the current tab. Tap a pick again to remove it. Finish all three to open a gift. Each chapter has Burmese narration you can stop or replay."}
        </p>
        <p className="mb-4 text-amber-200">
          {t("Best score")} · {best} / 300
        </p>
        {analyticsAvailable && screen === "pick" && (
          <label className="mb-4 flex min-h-11 cursor-pointer items-center justify-center gap-3 font-sans text-sm">
            <input
              className="size-5 shrink-0 accent-amber-300"
              type="checkbox"
              checked={preference === "decline"}
              onChange={(e) =>
                handlePreference(e.currentTarget.checked ? "decline" : "allow")
              }
            />
            {t("Turn off Mixpanel analytics")}
          </label>
        )}
        <button className={CTA} onClick={() => dialog.current?.close()}>
          {screen === "play" ? t("Resume") : t("Got it")}
        </button>
        {screen !== "pick" && (
          <button
            className="mx-auto mt-5 block text-xl my:text-sm text-blue-200 underline"
            onClick={() => {
              if (scores.length < 3)
                track("Quest Exited", {
                  completed_games: scores.length,
                  screen,
                });
              dialog.current?.close("exit");
              home();
            }}
          >
            {t("End quest and choose again")}
          </button>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Arcade />);
