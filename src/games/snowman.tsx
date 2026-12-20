import { useLanguage } from "../language";
import { useLayoutEffect, useRef, useState } from "react";
import { painter } from "../painter";
import type { RoundProps } from "../catalog";

const OPTIONS = [
  ["Smile", "Wink", "Blush"],
  ["Top hat", "Beanie", "Santa hat"],
  ["Cherry", "Mint", "Plum"],
] as const;
const SIZES = ["Small", "Large", "Medium"] as const;
const ORDER = [1, 2, 0];

export function BuildSnowman({ tone, finish }: RoundProps) {
  const { t } = useLanguage();
  const [parts, setParts] = useState(0);
  const [misses, setMisses] = useState(0);
  const [look, setLook] = useState([-1, -1, -1]);
  const [wrong, setWrong] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const complete = !look.includes(-1);
  function handleStack(n: number) {
    if (n !== ORDER[parts]) {
      setWrong(true);
      setMisses(misses + 1);
      tone(155);
      return;
    }
    setWrong(false);
    setParts(parts + 1);
    tone(650 + parts * 90);
  }
  useLayoutEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    const { rect, disk, tree, star } = painter(ctx);
    const sky = ctx.createLinearGradient(0, 0, 0, 100);
    sky.addColorStop(0, "#192e67");
    sky.addColorStop(1, "#ac99de");
    rect(0, 0, 160, 106, sky);
    for (let i = 0; i < 52; i++)
      star((i * 37) % 160, (i * 31) % 94, i % 15 ? 0 : 2, "white");
    for (let x of [0, 22, 36, 115, 137, 155]) tree(x, 97, 36 + (x % 41));
    rect(0, 92, 160, 14, "#bcdafe");
    rect(56, 96, 49, 3, "#7bacde");
    if (parts > 1)
      for (let side of [-1, 1])
        for (let i = 10; i < 28; i++)
          rect(80 + side * i, 65 - i * 0.55, 3, 3, "#642e33");
    for (let n = 0; n < parts; n++) {
      const r = [20, 16, 13][n],
        y = [77, 54, 33][n];
      disk(80, y, r + 1, "#6292cc");
      disk(80, y, r, "#caddff");
      disk(79, y - 1, r - 1, "#fffefa");
      if (n < 2) for (let k of [-4, 4]) disk(80, y + k, 1, "#272144");
    }
    const [face, hat, scarf] = look;
    if (face >= 0) {
      for (let x of [75, 84])
        rect(x, 30, 2, x === 84 && face === 1 ? 1 : 3, "#221833");
      rect(80, 34, 8, 2, "#ff8130");
      for (let x of [-4, -2, 0, 2, 4])
        rect(80 + x, 40 - (x * x) / 8, 1, 1, "#1e1a32");
      if (face === 2) for (let x of [71, 86]) rect(x, 35, 4, 2, "#ff9496");
    }
    if (hat >= 0) {
      const color = ["#241633", "#168863", "#e72848"][hat];
      if (hat === 0) rect(70, 8, 21, 20, color);
      else {
        disk(80, 18, 10, color);
        rect(70, 17, 21, 8, color);
        disk(80 + hat * 3, 8, 4, "#fff");
      }
      rect(66, 23, 29, 5, hat === 0 ? color : "#fff");
    }
    if (scarf >= 0) {
      const color = ["#ef334d", "#0caa84", "#8a3da3"][scarf];
      rect(68, 43, 25, 6, color);
      rect(86, 46, 6, 18, color);
      rect(86, 59, 6, 2, "#fff");
    }
  }, [parts, look]);
  function handleSave() {
    const image = document.createElement("canvas");
    image.width = 960;
    image.height = 636;
    const ctx = image.getContext("2d")!;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas.current!, 0, 0, 960, 636);
    const a = document.createElement("a");
    a.href = image.toDataURL();
    a.download = "my-snowman.png";
    a.click();
  }
  return (
    <>
      <canvas
        className="mx-auto my-2 w-full max-w-[max(180px,calc((100dvh-405px)*1.5))] rounded-xl short:col-start-1 short:row-span-full short:my-0 short:max-w-[calc((100dvh-108px)*1.5)]"
        width="160"
        height="106"
        ref={canvas}
        aria-label={t("Your snowman")}
      />
      <div className="short:row-span-full">
        {parts < 3 ? (
          <>
            <p aria-live="polite">
              {wrong ? t("Try a larger one! −5") : t("Tap largest to smallest")}
            </p>
            <div className="flex justify-around">
              {SIZES.map((name, i) => (
                <button
                  key={t(name)}
                  disabled={ORDER.slice(0, parts).includes(i)}
                  onClick={() => handleStack(i)}
                  className="flex h-26 w-1/3 flex-col items-center justify-end disabled:opacity-20"
                >
                  <span
                    style={{ width: [32, 65, 48][i] }}
                    className="aspect-square rounded-full bg-white shadow-[inset_-5px_-5px_#afccfe]"
                  />
                  {t(name)}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            {OPTIONS.map((choices, i) => (
              <div key={i} className="mb-2 grid grid-cols-3 gap-2">
                {choices.map((item, n) => (
                  <button
                    key={t(item)}
                    className="min-h-11 rounded-lg bg-[#315283] px-0.5 text-xl my:text-[13px] my:leading-relaxed leading-none aria-pressed:bg-amber-300 aria-pressed:text-slate-900"
                    aria-pressed={look[i] === n}
                    onClick={() => {
                      setLook(look.map((x, k) => (i === k ? n : x)));
                      tone(500 + n * 90);
                    }}
                  >
                    {t(item)}
                  </button>
                ))}
              </div>
            ))}
            <div className="mt-2 flex justify-center gap-4">
              <button
                className="min-h-11 text-xl my:text-sm underline disabled:opacity-40"
                disabled={!complete}
                onClick={handleSave}
              >
                {t("Save PNG")}
              </button>
              <button
                className="min-h-11 rounded-lg bg-red-500 px-5 py-1 my:px-3 my:text-sm disabled:opacity-40"
                disabled={!complete}
                onClick={() => finish(Math.max(0, 100 - misses * 5))}
              >
                {t("Finish")}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
