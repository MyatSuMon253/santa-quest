import { useLayoutEffect, useRef } from "react";

/** A round advances only while visible and unpaused. */
export function useClock(paused: boolean, tick: (delta: number) => void) {
  const onFrame = useRef(tick);
  useLayoutEffect(() => {
    onFrame.current = tick;
  });
  useLayoutEffect(() => {
    if (paused) return;
    let last = performance.now();
    let frame = requestAnimationFrame(loop);
    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      if (!document.hidden)
        onFrame.current(Math.max(0, Math.min(60, now - last)));
      last = now;
    }
    return () => cancelAnimationFrame(frame);
  }, [paused]);
}
