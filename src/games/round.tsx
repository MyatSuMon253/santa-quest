import { FrostCircuit, MidnightMarket, Snowblind } from "./puzzles";
import { AuroraFlight, BellRush } from "./timing";
import { useClock } from "./clock";
import { useRef } from "react";
import { MerryMatch, SnowballPop, TreeLights } from "./boards";
import { PenguinMaze } from "./maze";
import { ActionGame } from "./action";
import { BuildSnowman } from "./snowman";
import type { GameId } from "../painter";
import type { RoundProps } from "../catalog";

interface Props extends Omit<RoundProps, "finish"> {
  id: GameId;
  finish: (points: number, seconds: number) => void;
}
export function Round({ id, finish, ...other }: Props) {
  const elapsed = useRef(0);
  useClock(other.paused, (delta) => {
    elapsed.current += delta;
  });
  const done = useRef(false);
  const props = {
    ...other,
    finish(points: number) {
      if (done.current) return;
      done.current = true;
      finish(points, Math.round(elapsed.current / 100) / 10);
    },
  };
  switch (id) {
    case "circuit":
      return <FrostCircuit {...props} />;
    case "market":
      return <MidnightMarket {...props} />;
    case "bells":
      return <BellRush {...props} />;
    case "flight":
      return <AuroraFlight {...props} />;
    case "frost":
      return <Snowblind {...props} />;
    case "lights":
      return <TreeLights {...props} />;
    case "match":
      return <MerryMatch {...props} />;
    case "snow":
      return <SnowballPop {...props} />;
    case "maze":
      return <PenguinMaze {...props} />;
    case "build":
      return <BuildSnowman {...props} />;
    default:
      return <ActionGame id={id} {...props} />;
  }
}
