import { useLayoutEffect, useRef } from "react";
import { painter, type GameId, type Sprite } from "./painter";

export function Art({
  sprite,
  scene,
  className = "",
  color,
}: {
  sprite: Sprite;
  scene?: GameId;
  className?: string;
  color?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const brush = painter(ctx);
    if (scene) brush.scenery(scene);
    else if (color) brush.gift(26, 28, color);
    else brush.icon(sprite, 26, 26);
  }, [sprite, scene, color]);
  return (
    <canvas
      aria-hidden="true"
      ref={ref}
      className={className}
      width={scene ? 120 : 52}
      height={scene ? 64 : 52}
    />
  );
}

export function Winter() {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const sky = painter(ref.current!.getContext("2d")!).sky;
    sky();
    window.addEventListener("resize", sky);
    return () => window.removeEventListener("resize", sky);
  }, []);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <canvas className="size-full" ref={ref} />
      {Array.from({ length: 48 }, (_, i) => (
        <i
          key={i}
          className="absolute top-0 size-[3px] bg-white/60 motion-safe:animate-fall"
          style={{
            left: ((i * 37) % 104) - 6 + "%",
            animationDuration: 9 + (i % 9) + "s",
            animationDelay: -((i * 17) % 23) + "s",
          }}
        />
      ))}
    </div>
  );
}

/** Three stars scatter at the beginning, then return above Santa on the way home. */
export function StoryScene({ home = false }: { home?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ctx = ref.current!.getContext("2d")!;
    const { rect, star, disk, sleigh, tree } = painter(ctx);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = performance.now();
    let frame = 0;
    function draw(now: number) {
      const t = still ? 6 : Math.max(0, (now - start) / 1000);
      const sky = ctx.createLinearGradient(0, 0, 0, 92);
      sky.addColorStop(0, "#140e43");
      sky.addColorStop(1, home ? "#fd967a" : "#5174cb");
      rect(0, 0, 200, 92, sky);
      disk(164, 21, 12, "#fff3ca");
      for (let n = 0; n < 46; n++)
        star((n * 43) % 200, (n * n * 31) % 58, n % 11 ? 0 : 1, "#ffffffae");
      for (let n = 0; n < 16; n++)
        tree(200 - ((n * 14 + t * 9) % 224), 88, 16 + ((n * 11) % 26));
      rect(0, 84, 200, 8, "#d4e5fa");
      const x = home ? 48 + Math.min(t, 9) * 10 : 90 + Math.sin(t * 1.4) * 9;
      const y = 47 + Math.sin(t * 2) * 3;
      for (let i = 0; i < 3; i++) {
        const spread = home ? 0 : Math.min(1, Math.max(0, (t - 1.4) / 2));
        const sx = x + (i - 1) * (14 + spread * 50);
        const sy = y - 29 + spread * [15, -8, 28][i] + Math.sin(t * 3 + i) * 2;
        disk(sx, sy, 4, "#ff9031");
        star(sx, sy, 7);
      }
      sleigh(x, y);
      for (let k = 0; k < 72; k++)
        rect(
          208 - ((k * 71 + t * (24 + (k % 27))) % 212),
          (k * 37 + t * 13) % 92,
          k % 4 ? 1 : 2,
          1,
          "#ffffffac",
        );
      if (!still) frame = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [home]);
  return (
    <canvas
      aria-hidden="true"
      className="mb-5 w-full rounded-xl"
      ref={ref}
      width="200"
      height="92"
    />
  );
}
