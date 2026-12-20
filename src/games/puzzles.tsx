import { useLanguage } from "../language";
import { useRef, useState } from "react";
import { shuffle, type RoundProps } from "../catalog";
import { useClock } from "./clock";

const FIELD =
  "mx-auto mt-3 grid w-full max-w-[min(340px,calc(100dvh-245px))] gap-1.5 short:col-start-1 short:row-span-full short:mt-0 short:max-w-[min(336px,calc(100dvh-106px))]";
const GRID = FIELD + " grid-cols-4";
const TILE =
  "aspect-square min-w-0 rounded-xl border-2 border-blue-300/30 bg-[#254677] text-3xl leading-none shadow-[0_3px_#091636] aria-pressed:border-amber-100 aria-pressed:bg-amber-300 aria-pressed:text-[#402016]";
const HINT =
  "short:row-start-4 font-sans text-sm my:leading-[1.85] leading-5 text-blue-100";
const STATUS =
  "short:row-start-3 text-[26px] leading-tight my:text-lg my:leading-[1.85] text-amber-200";
const CELLS = Array.from({ length: 16 }, (_, n) => n);

interface PuzzleProps extends RoundProps {
  stage: number;
  message: string;
}

function Series({
  rounds,
  Board,
  ...props
}: RoundProps & {
  rounds: number;
  Board: (props: PuzzleProps) => React.JSX.Element;
}) {
  const { t } = useLanguage();
  const [stage, setStage] = useState(0);
  const [points, setPoints] = useState(0);
  const [message, setMessage] = useState<number | null>(null);
  const remaining = useRef(0);
  function resolve(earned: number) {
    if (remaining.current) return;
    setMessage(earned);
    setPoints((p) => p + earned);
    props.tone(earned ? 850 : 160);
    remaining.current = 1600;
  }
  useClock(props.paused, (dt) => {
    if (!remaining.current) return;
    remaining.current = Math.max(0, remaining.current - dt);
    if (remaining.current) return;
    if (stage === rounds - 1) return props.finish(points);
    setMessage(null);
    setStage((n) => n + 1);
  });
  return (
    <>
      <p className="short:row-start-2">
        {t("Round")} {stage + 1} / {rounds} · {points} {t("pts")}
      </p>
      <Board
        {...props}
        key={stage}
        stage={stage}
        message={
          message === null
            ? ""
            : message
              ? "+" + message + " " + t("points")
              : t("No points")
        }
        finish={resolve}
      />
    </>
  );
}

export function FrostCircuit(props: RoundProps) {
  return <Series {...props} rounds={2} Board={Circuit} />;
}

// Each bit is one bulb. Tapping twice cancels a move.
const ALL_LIT = 0xffff;
const SWITCHES = CELLS.map((i) => {
  const bit = 1 << i;
  return (
    (bit |
      (bit << 4) |
      (bit >> 4) |
      (i % 4 === 0 ? 0 : bit >> 1) |
      (i % 4 === 3 ? 0 : bit << 1)) &
    ALL_LIT
  );
});

// Expanding from the solution by layers gives the exact minimum tap count.
function scramble(depth: number) {
  const visited = new Set([ALL_LIT]);
  let layer = [ALL_LIT];
  for (let i = 0; i < depth; i++) {
    const next: number[] = [];
    for (const board of layer)
      for (const mask of SWITCHES) {
        const neighbor = board ^ mask;
        if (visited.has(neighbor)) continue;
        visited.add(neighbor);
        next.push(neighbor);
      }
    layer = next;
  }
  return layer[Math.floor(Math.random() * layer.length)];
}

function Circuit({ stage, message, tone, finish }: PuzzleProps) {
  const { t } = useLanguage();
  const [board, setBoard] = useState(() => scramble(5 + stage));
  const [left, setLeft] = useState(10);
  function handleSwitch(index: number) {
    const next = board ^ SWITCHES[index];
    setBoard(next);
    setLeft(left - 1);
    if (next === ALL_LIT) return finish(50);
    if (left === 1) return finish(0);
    tone(340 + index * 24);
  }
  return (
    <>
      <p className={STATUS}>{message || left + " " + t("taps left")}</p>
      <p className={HINT}>{t("Light all bulbs. Each tap flips a + shape.")}</p>
      <div className={GRID}>
        {CELLS.map((n) => {
          const lit = !!(board & (1 << n));
          return (
            <button
              key={n}
              disabled={!!message}
              aria-label={t("Bulb") + " " + (n + 1)}
              aria-pressed={lit}
              className={TILE}
              onClick={() => handleSwitch(n)}
            >
              {lit ? "✦" : "○"}
            </button>
          );
        })}
      </div>
    </>
  );
}

export function MidnightMarket(props: RoundProps) {
  return <Series {...props} rounds={5} Board={Market} />;
}

function createOrder(stage: number) {
  const prices = shuffle(
    Array.from({ length: 24 + stage * 12 }, (_, n) => n + 4 + stage * 3),
  ).slice(0, 9);
  const solution = shuffle(prices).slice(0, 3);
  const budget = solution.reduce((a, b) => a + b);
  return { prices, budget, solution };
}

function Market({ stage, message, paused, tone, finish }: PuzzleProps) {
  const { my, t } = useLanguage();
  const [{ prices, budget, solution }] = useState(() => createOrder(stage));
  const [selected, setSelected] = useState<number[]>([]);
  const [seconds, setSeconds] = useState(10 - stage);
  const time = useRef((10 - stage) * 1000);
  const total = selected.reduce((a, b) => a + b, 0);
  useClock(paused || !!message, (delta) => {
    time.current -= delta;
    setSeconds(Math.max(0, Math.ceil(time.current / 1000)));
    if (time.current <= 0) finish(0);
  });
  function handlePick(price: number) {
    if (selected.includes(price)) {
      setSelected(selected.filter((n) => n !== price));
      tone(320);
      return;
    }
    setSelected([...selected, price]);
    if (selected.length === 2) return finish(total + price === budget ? 20 : 0);
    tone(490 + selected.length * 100);
  }
  return (
    <>
      <p className={STATUS}>
        {message || seconds + (my ? " စက္ကန့် ကျန်" : "s left")} · {total} /{" "}
        {budget}
      </p>
      <p className={HINT}>
        {message
          ? t("One answer") + " · " + solution.join(" + ")
          : my
            ? `ပေါင်းလဒ် ${budget} ရဖို့ 3 ခု ရွေးပါ`
            : "Pick 3 tags worth " + budget + " in total"}
      </p>
      <div className={FIELD + " grid-cols-3"}>
        {prices.map((price) => (
          <button
            key={price}
            disabled={!!message}
            aria-pressed={selected.includes(price)}
            className={
              TILE +
              " flex flex-col items-center justify-center gap-1 border-dashed text-[clamp(25px,5vh,40px)]"
            }
            onClick={() => handlePick(price)}
          >
            <span aria-hidden className="size-2 rounded-full bg-[#122645]" />
            {price}
          </button>
        ))}
      </div>
    </>
  );
}

export function Snowblind(props: RoundProps) {
  return <Series {...props} rounds={5} Board={Memory} />;
}

function Memory({ stage, message, paused, tone, finish }: PuzzleProps) {
  const { my, t } = useLanguage();
  const [order] = useState(() => shuffle(CELLS).slice(0, 4 + stage));
  const [revealed, setRevealed] = useState(true);
  const [position, setPosition] = useState(0);
  const remaining = useRef(2600 + stage * 100);
  useClock(paused || !revealed, (dt) => {
    remaining.current -= dt;
    if (remaining.current <= 0) {
      tone(390);
      setRevealed(false);
    }
  });
  function handleGuess(n: number) {
    if (order[position] !== n)
      return finish(Math.floor((20 * position) / order.length));
    setPosition(position + 1);
    if (position + 1 === order.length) return finish(20);
    tone(500 + position * 55);
  }
  return (
    <>
      <p className={STATUS}>
        {message ||
          (revealed
            ? t("Memorize")
            : my
              ? `နံပါတ် ${position + 1} ကို ရှာပါ (${position + 1}/${order.length})`
              : "Find " + (position + 1) + " of " + order.length)}
      </p>
      <p className={HINT}>
        {revealed ? t("Remember the positions") : t("Tap the numbers in order")}
      </p>
      <div className={GRID}>
        {CELLS.map((n) => {
          const rank = order.indexOf(n);
          const hit = rank >= 0 && rank < position;
          const visible = rank >= 0 && (revealed || message || hit);
          return (
            <button
              key={n}
              className={TILE + " data-[next=true]:bg-red-600"}
              aria-label={
                visible
                  ? t("Number") + " " + (rank + 1)
                  : t("Tile") + " " + (n + 1)
              }
              data-next={!!message && rank === position}
              disabled={revealed || !!message || hit}
              aria-pressed={hit}
              onClick={() => handleGuess(n)}
            >
              {visible ? rank + 1 : revealed || message ? "" : "❄"}
            </button>
          );
        })}
      </div>
    </>
  );
}
