import { useLanguage } from "../language";
import { useEffect, useRef, useState } from "react";
import type { RoundProps } from "../catalog";
import { painter } from "../painter";
import { useClock } from "./clock";

const BOARD =
  "mx-auto my-2 w-full max-w-[max(206px,calc((100dvh-300px)*1.2))] touch-none rounded-xl border-2 border-blue-300/40 short:col-start-1 short:row-span-full short:my-0 short:max-w-[calc((100dvh-104px)*1.2)]";
const PAD =
  "h-14 min-w-11 flex-1 touch-none rounded-xl border-2 border-white/50 text-3xl text-[#121635] shadow-[inset_0_-4px_#11173845,0_4px_#081530]";
type Beat =
  "Get ready" | "Off beat" | "Perfect!" | "Good" | "Miss" | "Tap on gold";
const KEYS = ["A", "S", "D", "F"];
const COLORS = ["#fca5a5", "#6ee7b7", "#93c5fd", "#e9aaff"];

function makeTrack() {
  let beat = 1850;
  return Array.from({ length: 25 }, (_, n) => {
    if (n) beat += 660 - 65 * Math.floor(n / 5);
    return { beat, lane: Math.floor(Math.random() * 4) };
  });
}

export function BellRush({ tone, paused, finish }: RoundProps) {
  const { t } = useLanguage();
  const ref = useRef<HTMLCanvasElement>(null);
  const [track] = useState(makeTrack);
  const [label, setLabel] = useState<Beat>("Get ready");
  const [score, setScore] = useState(0);
  const game = useRef({ time: 0, next: 0, points: 0, feedbackUntil: 0 });
  function judge(points: number, text: Beat) {
    const state = game.current;
    state.points = Math.max(0, state.points + points);
    state.feedbackUntil = state.time + 315;
    if (points >= 0) state.next++;
    setScore(state.points);
    setLabel(text);
  }
  function hit(lane: number) {
    const { time, next } = game.current;
    if (paused || next >= track.length || time < 950) return;
    const error = Math.abs(track[next].beat - time);
    if (error > 155 || lane !== track[next].lane) {
      tone(170);
      judge(-1, "Off beat");
      return;
    }
    tone([523, 659, 784, 988][lane]);
    if (error <= 75) judge(4, "Perfect!");
    else judge(2, "Good");
  }
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const lane = KEYS.indexOf(event.key.toUpperCase());
      if (lane !== -1 && !event.repeat) hit(lane);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });
  useClock(paused, (dt) => {
    const g = game.current;
    g.time += dt;
    const note = track[g.next];
    if (note && g.time > note.beat + 155) judge(0, "Miss");
    if (g.next === track.length && g.time > g.feedbackUntil)
      return finish(g.points);
    if (g.time > g.feedbackUntil && g.time > 950) setLabel("Tap on gold");
    const ctx = ref.current!.getContext("2d")!;
    const { rect, disk } = painter(ctx);
    rect(0, 0, 200, 162, "#0d1634");
    for (let i = 0; i < 4; i++) {
      rect(50 * i + 1, 0, 48, 162, COLORS[i] + "20");
      rect(50 * i + 2, 152, 46, 6, COLORS[i]);
    }
    rect(0, 0, Math.round((200 * g.next) / track.length), 3, "#ffdb54");
    rect(0, 121, 200, 24, "#ffbd251f");
    rect(0, 131, 200, 4, "#ffdb54");
    for (const { lane, beat } of track.slice(g.next)) {
      const y = Math.round(133 + (g.time - beat) * 0.126);
      if (y < -15) break;
      const x = 25 + 50 * lane;
      disk(x, y - 3, 9, COLORS[lane]);
      rect(x - 9, y - 3, 19, 8, COLORS[lane]);
      rect(x - 12, y + 4, 25, 4, COLORS[lane]);
      disk(x, y + 10, 2, "#ffd440");
      rect(x - 6, y - 6, 3, 7, "#ffffffbb");
    }
  });
  return (
    <>
      <p className="text-amber-200 short:row-start-2">
        {score} {t("pts")} · {t(label)}
      </p>
      <canvas
        ref={ref}
        className={BOARD}
        width="200"
        height="162"
        aria-label={t("Four falling bell lanes")}
        onPointerDown={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          hit(Math.floor(((e.clientX - box.left) * 4) / box.width));
        }}
      />
      <p className="mb-2 font-sans text-sm my:leading-[1.85] text-blue-100 short:row-start-3">
        {t("Tap the matching lane on the gold line")}
      </p>
      <div className="flex gap-2 short:row-start-4">
        {KEYS.map((key, i) => (
          <button
            key={key}
            className={PAD}
            style={{ backgroundColor: COLORS[i] }}
            onPointerDown={() => hit(i)}
            onClick={(e) => {
              if (!e.detail) hit(i);
            }}
          >
            {key}
          </button>
        ))}
      </div>
    </>
  );
}

interface Gate {
  x: number;
  center: number;
  radius: number;
}

function makeGates(): Gate[] {
  let center = 80;
  return Array.from({ length: 10 }, (_, i) => {
    const shift = 26 + Math.floor(Math.random() * 34);
    const up = center > 104 || (center >= 58 && Math.random() < 0.5);
    center = Math.min(126, Math.max(36, center + (up ? -shift : shift)));
    return { x: 195 + i * 119, center, radius: 33 - i * 1.55 };
  });
}

export function AuroraFlight({ tone, paused, finish }: RoundProps) {
  const { t } = useLanguage();
  const ref = useRef<HTMLCanvasElement>(null);
  const [gates] = useState(makeGates);
  const [status, setStatus] = useState<{
    total: number;
    passed: number;
    clean: boolean;
  }>();
  const [lift, setLift] = useState(false);
  const game = useRef({
    height: 81,
    speed: 0,
    distance: 0,
    total: 0,
    passed: 0,
    started: false,
    holding: false,
  });
  function hold(active: boolean) {
    if (active && paused) return;
    game.current.started ||= active;
    game.current.holding = active;
    setLift(active);
  }
  useEffect(() => {
    if (paused) {
      hold(false);
      return;
    }
    function handleKey(e: KeyboardEvent) {
      if (
        e.code !== "Space" ||
        (e.target instanceof HTMLButtonElement && e.target !== button.current)
      )
        return;
      e.preventDefault();
      hold(e.type === "keydown");
    }
    const release = () => hold(false);
    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", handleKey);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", handleKey);
      window.removeEventListener("blur", release);
    };
  }, [paused]);
  const button = useRef<HTMLButtonElement>(null);
  const controls = {
    onPointerDown(e: React.PointerEvent<HTMLElement>) {
      e.currentTarget.setPointerCapture(e.pointerId);
      hold(true);
    },
    onLostPointerCapture: () => hold(false),
    onPointerUp: () => hold(false),
    onPointerCancel: () => hold(false),
  };
  useClock(paused, (delta) => {
    const state = game.current;
    const dt = delta / 1000;
    if (state.started) {
      state.speed = Math.max(
        -115,
        Math.min(115, state.speed + dt * (state.holding ? -350 : 285)),
      );
      state.height += state.speed * dt;
      if (state.height < 9 || state.height > 153) {
        state.height = Math.max(9, Math.min(153, state.height));
        state.speed = 0;
      }
      state.distance += dt * (77 + state.passed * 2.8);
      if (state.passed === 10 && state.distance > gates[9].x + 30)
        return finish(state.total);
    }
    const ctx = ref.current!.getContext("2d")!;
    const { rect, star, sleigh, disk } = painter(ctx);
    const sky = ctx.createLinearGradient(0, 0, 0, 162);
    sky.addColorStop(0, "#17133f");
    sky.addColorStop(0.48, "#16646f");
    sky.addColorStop(1, "#282667");
    rect(0, 0, 200, 162, sky);
    for (let i = 0; i < 100; i++) {
      const y = 25 + Math.sin((i + state.distance * 0.12) * 0.09) * 10;
      rect(i * 2, y, 2, Math.round(22 + 10 * Math.sin(i * 0.3)), "#6effca38");
    }
    for (let i = 0; i < 35; i++)
      star(
        (i * 39 + 200 - state.distance * 0.14) % 200,
        (i * 71) % 162,
        0,
        "#e2eeff",
      );
    for (const gate of gates) {
      const x = gate.x - state.distance;
      if (x > 212 || x < -12) continue;
      const top = Math.round(gate.center - gate.radius),
        bottom = Math.round(gate.center + gate.radius);
      for (const y of [0, bottom]) {
        const length = y === 0 ? top : 162 - bottom;
        rect(x - 6, y, 13, length, "#4890d1");
        rect(x - 4, y, 4, length, "#91efff");
      }
      for (const y of [top - 4, bottom]) rect(x - 9, y, 19, 4, "#ddfbff");
      star(x, gate.center, 4);
    }
    const next = gates[state.passed];
    if (next && next.x - state.distance <= 38) {
      const clean = Math.abs(next.center - state.height) <= next.radius;
      state.passed++;
      if (clean) state.total += 10;
      tone(clean ? 830 : 180);
      setStatus({ total: state.total, passed: state.passed, clean });
    }
    ctx.save();
    ctx.translate(38, state.height);
    ctx.scale(0.53, 0.53);
    sleigh(0, 0);
    ctx.restore();
    disk(38, state.height, 2, "#ffe67d");
  });
  return (
    <>
      <p className="text-amber-200 short:row-start-2">
        {status
          ? `${status.total} ${t("pts")} · ${status.passed}/10 · ${status.clean ? "+10" : t("Miss")}`
          : t("Hold to launch")}
      </p>
      <canvas
        ref={ref}
        width="200"
        height="162"
        className={BOARD}
        aria-label={t("Guide the sleigh through the ice gates")}
        {...controls}
      />
      <p className="mb-2 font-sans text-sm my:leading-[1.85] text-blue-100 short:row-start-3">
        {t("Hold to rise. Release to dive.")}
      </p>
      <button
        ref={button}
        className={
          PAD +
          " w-full my:text-lg my:font-bold bg-amber-300 aria-pressed:bg-orange-300 short:row-start-4"
        }
        aria-pressed={lift}
        {...controls}
      >
        {lift ? t("Climbing") : t("Hold to fly")}
      </button>
    </>
  );
}
