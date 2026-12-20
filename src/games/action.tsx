import { useLanguage } from "../language";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { RoundProps } from "../catalog";
import { painter } from "../painter";
import { useClock } from "./clock";

type ActionId = "run" | "sprint" | "magic" | "catch" | "drop" | "stack";
interface ActionProps extends RoundProps {
  id: ActionId;
}
const DIRECTIONS = {
  sprint: "Tap a lane or swipe to dodge",
  magic: "Slide to catch stars, avoid coal",
  catch: "Slide to catch gifts",
  drop: "Drop above the chimney",
  stack: "Drop onto the stack",
  run: "Jump just before each log",
} as const;

const CONTROL =
  "min-h-14 w-full touch-none rounded-xl border-2 border-[#ffd692] bg-[#f7b334] text-[27px] leading-none my:text-lg my:font-bold my:leading-loose text-[#222041] shadow-[inset_0_-4px_#d78327,0_4px_#081530] active:brightness-110";
export function ActionGame({ id, paused, tone, finish }: ActionProps) {
  const { t } = useLanguage();
  const canvas = useRef<HTMLCanvasElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const [game] = useState(() => createAction(id));
  const [status, setStatus] = useState("");
  const [points, setPoints] = useState(0);
  useClock(paused, (dt) => {
    const result = game.update(
      dt,
      canvas.current!.getContext("2d")!,
      tone,
      t("Miss"),
    );
    setStatus(result.label);
    setPoints(result.points);
    if (slider.current && slider.current.valueAsNumber !== Math.round(result.x))
      slider.current.valueAsNumber = Math.round(result.x);
    if (result.done) finish(result.points);
  });
  useEffect(() => {
    if (paused) return;
    function handleKey(e: KeyboardEvent) {
      if (
        e.target instanceof HTMLInputElement ||
        (e.target instanceof HTMLButtonElement && e.code === "Space")
      )
        return;
      if (!["ArrowLeft", "ArrowRight", "Space", "ArrowUp"].includes(e.code))
        return;
      e.preventDefault();
      if (!e.repeat) game.key(e.code);
    }
    const release = () => game.release();
    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", release);
    return () => {
      release();
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", release);
    };
  }, [game, paused]);
  function position(e: PointerEvent<HTMLCanvasElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return ((e.clientX - box.left) * 200) / box.width;
  }
  return (
    <>
      <div className="mb-2 text-2xl my:text-lg text-amber-200 short:row-start-2">
        {status ? `${points} ${t("pts")} · ${status}` : t("Ready?")}
      </div>
      <canvas
        ref={canvas}
        aria-label={t(DIRECTIONS[id])}
        tabIndex={0}
        width={200}
        height={162}
        className="mx-auto w-full max-w-[max(200px,calc((100dvh-293px)*1.23))] touch-none rounded-xl border-2 border-sky-300/30 short:col-start-1 short:row-span-full short:max-w-[calc((100dvh-100px)*1.23)]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          game.start(position(e), e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            game.drag(position(e), e.clientX);
          else if (e.pointerType === "mouse") game.move(position(e));
        }}
        onPointerUp={(e) => game.drag(position(e), e.clientX)}
      />
      <p className="my-2 short:row-start-3 font-sans text-[14px] leading-5 my:leading-[1.85] font-medium text-blue-100">
        {t(DIRECTIONS[id])}
      </p>
      <div className="mb-1 flex gap-3 short:row-start-4">
        {id === "sprint" ? (
          (["Left", "Right"] as const).map((name, i) => (
            <button
              key={name}
              aria-label={t(name)}
              className={CONTROL}
              onPointerDown={() => game.shift(i ? 1 : -1)}
              onClick={(e) => {
                if (!e.detail) game.shift(i ? 1 : -1);
              }}
            >
              {i === 0 ? "◀  " + t("Left") : t("Right") + "  ▶"}
            </button>
          ))
        ) : id === "catch" || id === "magic" ? (
          <input
            ref={slider}
            type="range"
            min={18}
            max={182}
            defaultValue="100"
            aria-label={t("Basket position")}
            onInput={(e) => game.move(e.currentTarget.valueAsNumber)}
            className="h-14 min-w-0 flex-1 touch-none appearance-none rounded-xl border-2 border-blue-300/50 bg-[#0b1838] bg-[linear-gradient(#638abc,#638abc)] bg-size-[90%_4px] bg-center bg-no-repeat px-1.5 accent-amber-300 [&::-webkit-slider-thumb]:size-11 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-lg [&::-webkit-slider-thumb]:bg-[repeating-linear-gradient(90deg,#975514_0_2px,transparent_2px_6px)] [&::-webkit-slider-thumb]:bg-size-[14px_18px] [&::-webkit-slider-thumb]:bg-center [&::-webkit-slider-thumb]:bg-no-repeat [&::-webkit-slider-thumb]:bg-amber-300 [&::-webkit-slider-thumb]:shadow-[inset_0_-4px_#d78327] [&::-moz-range-thumb]:size-11 [&::-moz-range-thumb]:rounded-lg [&::-moz-range-thumb]:bg-amber-300"
          />
        ) : (
          <button
            aria-label={id === "run" ? t("Jump") : t("Drop")}
            className={CONTROL}
            onPointerDown={game.act}
            onClick={(e) => {
              if (!e.detail) game.act();
            }}
          >
            {id === "run" ? "▲  " + t("Jump") : "▼  " + t("Drop")}
          </button>
        )}
      </div>
    </>
  );
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
function createAction(id: ActionId) {
  let time = -550,
    completed = 0,
    points = 0,
    feedback = "",
    dir = 0,
    x = 100,
    down = 0,
    previousLane = 1;
  let target = 0,
    lane = 1,
    jump = 0,
    elapsed = 0;
  let dropX: number | null = null,
    dropTime = 0;
  const layers = [100];
  const limit = id === "drop" ? 5 : 10;
  const basket = id === "catch" || id === "magic";
  const chooseTarget = () => {
    target =
      id === "sprint"
        ? Math.floor(Math.random() * 3)
        : 32 + Math.floor(Math.random() * 136);
  };
  chooseTarget();

  function act() {
    if (time < 0) return;
    if (id === "run" && jump <= 0) jump = 740;
    if ((id === "stack" || id === "drop") && dropX === null) {
      dropX = x;
      dropTime = time;
    }
  }
  function shift(step: number) {
    lane = clamp(lane + step, 0, 2);
  }
  function key(code: string) {
    const step = code === "ArrowLeft" ? -1 : code === "ArrowRight" ? 1 : 0;
    if (step) {
      dir = step;
      shift(step);
    } else act();
  }
  function move(pos: number) {
    if (basket) x = clamp(pos, 18, 182);
  }
  function drag(pos: number, clientX: number) {
    move(pos);
    if (id === "sprint" && Math.abs(clientX - down) >= 20)
      lane = clamp(previousLane + Math.sign(clientX - down), 0, 2);
  }

  function update(
    dt: number,
    c: CanvasRenderingContext2D,
    tone: RoundProps["tone"],
    miss: string,
  ) {
    const { rect, star, tree, disk, sleigh, deer, icon, cookie, gift } =
      painter(c);
    time += dt;
    elapsed += dt;
    function resolve(value: number) {
      points = clamp(points + value, 0, 100);
      feedback = value > 0 ? "+" + value : value < 0 ? String(value) : "Miss";
      tone(value > 0 ? 580 + value * 15 : 155);
      completed++;
      time = -480;
      dropX = null;
      chooseTarget();
    }
    const sky = c.createLinearGradient(0, 0, 0, 160);
    sky.addColorStop(0, "#131d51");
    sky.addColorStop(1, id === "stack" ? "#e69177" : "#638acc");
    rect(0, 0, 200, 162, sky);
    for (let k = 0; k < 54; k++)
      star((k * 31) % 200, (k * 47 + elapsed / 110) % 162, 0, "#ffffffbb");
    for (let j = 0; j < 218; j += 17)
      tree(j - (id === "run" ? (elapsed / 38) % 17 : 0), 151, 30 + (j % 32));
    rect(0, 145, 200, 17, "#b6d6ff");
    rect(0, 145, 200, 4, "#fff9e2");
    const speed = 1750 - completed * 75;
    const progress = Math.max(0, time / speed);
    const active = completed < limit;
    if (basket) {
      x = clamp(x + dir * dt * 0.185, 18, 182);
      rect(x - 17, 134, 35, 16, "#ad472d");
      rect(x - 19, 132, 39, 5, "#ffc44c");
      rect(x - 3, 132, 6, 18, "#ffe896");
      const y = progress * 126;
      if (active && time >= 0) {
        if (id === "magic") {
          const coal = target < 100 ? target + 49 : target - 49;
          disk(coal, y, 7, "#161531");
          rect(coal - 4, y - 4, 4, 3, "#676784");
          disk(target, y, 5, "#ff9d18");
          star(target, y, 10);
          star(target, y, 4, "#fffad2");
          if (y >= 126)
            resolve(
              Math.abs(target - x) <= 21
                ? 10
                : Math.abs(coal - x) <= 21
                  ? -5
                  : 0,
            );
        } else {
          c.save();
          c.translate(target, y);
          c.scale(0.6, 0.6);
          gift(0, 0);
          c.restore();
          if (y >= 126) resolve(Math.abs(target - x) <= 21 ? 10 : 0);
        }
      }
    }
    if (id === "run") {
      jump = Math.max(0, jump - dt);
      const height = 48 * Math.sin((Math.PI * jump) / 740);
      deer(38, 129 - height, jump ? 3 : (Math.floor(elapsed / 125) % 2) * 3);
      if (active && time >= 0) {
        const log = 210 - progress * 210;
        rect(log - 9, 130, 19, 15, "#7b3d28");
        disk(log - 8, 137, 7, "#c47639");
        disk(log - 8, 137, 4, "#f5aa57");
        if (log <= 38) resolve(height > 16 ? 10 : 0);
      }
    }
    if (id === "sprint") {
      rect(16, 0, 168, 162, "#7799d9");
      for (let n = 0; n < 12; n++)
        for (const side of [72, 128])
          rect(side, ((n * 18 + elapsed / 12) % 180) - 12, 2, 9, "#b6dcfc");
      icon("sprint", 44 + lane * 56, 128);
      if (active && time >= 0) {
        tree(44 + target * 56, progress * 142, 42);
        if (progress >= 1) resolve(target === lane ? 0 : 10);
      }
    }
    if (id === "drop") {
      rect(target - 14, 124, 28, 27, "#b74343");
      rect(target - 17, 120, 34, 7, "#fff");
      rect(target - 13, 120, 26, 4, "#141229");
      x = 10 + (Math.max(time, 0) / (2600 - completed * 220)) * 180;
      sleigh(x, 27);
      if (dropX !== null) {
        const y = 42 + (time - dropTime) * 0.19;
        c.save();
        c.translate(dropX, y);
        c.scale(0.5, 0.5);
        gift(0, 0);
        c.restore();
        if (y >= 117) resolve(Math.abs(dropX - target) <= 15 ? 20 : 0);
      } else if (active && x > 198) resolve(0);
    }
    if (id === "stack") {
      layers.forEach((center, n) => cookie(center, 146 - n * 10));
      const top = layers[layers.length - 1];
      x = clamp(
        top +
          50 *
            Math.sin(Math.max(time, 0) / (420 - completed * 21) - Math.PI / 2),
        18,
        182,
      );
      if (active) {
        const y = dropX === null ? 21 : 21 + (time - dropTime) * 0.35;
        cookie(dropX ?? x, y);
        if (dropX !== null && y >= 146 - layers.length * 10) {
          const distance = Math.abs(top - dropX);
          if (distance < 30) layers.push(dropX);
          resolve(Math.max(0, 10 - Math.floor(distance / 3)));
        }
      }
    }
    if (time < 0 && completed > 0) {
      c.fillStyle = "#081837dc";
      c.fillRect(70, 55, 60, 28);
      c.fillStyle = feedback === "Miss" ? "#ff9eab" : "#ffdf72";
      c.textAlign = "center";
      c.font = '22px "Jersey 10"';
      if (feedback === "Miss" && miss !== "Miss") {
        c.font = '13px "Noto Sans Myanmar"';
        c.fillText(miss, 100, 73);
      } else c.fillText(feedback, 100, 76);
    }
    return {
      x,
      points,
      done: !active && time >= 0,
      label: completed + " / " + limit,
    };
  }
  return {
    update,
    key,
    release() {
      dir = 0;
    },
    act,
    shift,
    start(pos: number, clientX: number) {
      move(pos);
      down = clientX;
      previousLane = lane;
      if (id === "sprint") lane = clamp(Math.floor((pos - 16) / 56), 0, 2);
      act();
    },
    move,
    drag,
  };
}
