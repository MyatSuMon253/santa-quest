import { useRef } from "react";
import { MerryMatch, SnowballPop, TreeLights } from "./boards";
import { PenguinMaze } from "./maze";
import { ActionGame } from "./action";
import { BuildSnowman } from "./snowman";
import type { GameId } from "../painter";
import type { RoundProps } from "../catalog";

export function Round({ id, finish, ...other }: RoundProps & { id: GameId }) {
  const done = useRef(false);
  const props = {
    ...other,
    finish(points: number) {
      if (done.current) return;
      done.current = true;
      finish(points);
    },
  };
  switch (id) {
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
