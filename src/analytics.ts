import mixpanel from "mixpanel-browser/dist/mixpanel-core.cjs.js";
import type { Mixpanel } from "mixpanel-browser";
import { HARD } from "./catalog";
import type { GameId } from "./painter";

// Public ingestion ID only. Forks and preview hosts must supply their own token.
const productionToken =
  import.meta.env.PROD && location.hostname === "santa-quest-seven.vercel.app"
    ? "dbbdbb59480c2738c70052c256bfb685"
    : undefined;
const token = import.meta.env.VITE_MIXPANEL_TOKEN?.trim() ?? productionToken;
const preferenceKey = "santa-quest-analytics";
export const analyticsAvailable = Boolean(
  token &&
  !/^\d+$/.test(token) &&
  location.protocol !== "file:" &&
  !document.documentElement.hasAttribute("data-offline"),
);

export type Preference = "allow" | "decline";
export function readPreference(): Preference {
  if (!analyticsAvailable) return "decline";
  try {
    const saved = localStorage.getItem(preferenceKey);
    return saved === "decline" ? "decline" : "allow";
  } catch {
    return "allow";
  }
}

let client: Mixpanel | undefined;
let enabled = false;
let questId: string | undefined;
let playerName: string | undefined;

export function clearQuestAnalytics() {
  questId = undefined;
  playerName = undefined;
}

export function confirmQuest(games: GameId[], submittedName: string) {
  if (!enabled || !client) return;
  playerName = submittedName.trim();
  track("Quest Confirmed", { games });
}

export function configureAnalytics(choice: Preference, save = false) {
  if (!analyticsAvailable) return;
  enabled = choice === "allow";
  if (save) {
    try {
      localStorage.setItem(preferenceKey, choice);
    } catch {
      /* Use this page's choice when storage is blocked. */
    }
  }
  if (!enabled) {
    clearQuestAnalytics();
    return;
  }
  try {
    client ??= mixpanel.init(
      token,
      {
        api_host: "https://api-eu.mixpanel.com",
        remote_settings_mode: "disabled",
        autocapture: false,
        track_pageview: false,
        record_sessions_percent: 0,
        flags: false,
        ip: false,
        disable_persistence: true,
        batch_requests: false,
        save_referrer: false,
        store_google: false,
        skip_first_touch_marketing: true,
        stop_utm_persistence: true,
        hooks: {
          before_send_events(payload) {
            if (!enabled) return null;
            // Drop SDK-enriched URLs, referrers, campaign fields and arbitrary inputs.
            for (const key of Object.keys(payload.properties)) {
              if (!sdkFields.has(key) && !key.startsWith("quest_"))
                delete payload.properties[key];
            }
            return payload;
          },
        },
      },
      "santaQuest",
    );
  } catch {
    enabled = false;
  }
}

const sdkFields = new Set([
  "token",
  "time",
  "distinct_id",
  "$device_id",
  "$insert_id",
  "mp_lib",
  "$lib_version",
  "$browser",
  "$os",
  "$device",
]);
type Difficulty = "classic" | "hard";
interface Round {
  game: GameId;
  difficulty: Difficulty;
  chapter: number;
}
interface Events {
  "Arcade Opened": { returning_best: boolean };
  "Difficulty Selected": { difficulty: Difficulty };
  "Game Selected": {
    game: GameId;
    difficulty: Difficulty;
    selection_count: number;
  };
  "Game Removed": {
    game: GameId;
    difficulty: Difficulty;
    selection_count: number;
  };
  "Surprise Selected": { difficulty: Difficulty; games: GameId[] };
  "Quest Started": { games: GameId[]; hard_count: number };
  "Quest Confirmed": { games: GameId[] };
  "Game Started": Round;
  "Game Paused": Round;
  "Game Resumed": Round;
  "Game Completed": Round & { score: number; duration_seconds: number };
  "Quest Completed": {
    games: GameId[];
    total_score: number;
    new_best: boolean;
  };
  "Quest Exited": {
    completed_games: number;
    screen: "opening" | "intro" | "play" | "result" | "gift" | "end";
  };
  "Gift Opened": { color: "red" | "green" | "purple"; total_score: number };
  "Play Again": { total_score: number };
  "Sound Changed": { muted: boolean };
}

export const difficultyOf = (id: GameId): Difficulty =>
  HARD.includes(id) ? "hard" : "classic";

export function track<T extends keyof Events>(event: T, properties: Events[T]) {
  if (!enabled || !client) return;
  try {
    if (event === "Quest Started") {
      clearQuestAnalytics();
      questId =
        crypto.randomUUID?.() ??
        Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
    }
    const fields = Object.fromEntries(
      Object.entries(properties).map(([key, value]) => ["quest_" + key, value]),
    );
    client.track(event, {
      ...fields,
      quest_id: questId,
      ...(playerName ? { quest_player_name: playerName } : {}),
      quest_environment: import.meta.env.MODE,
    });
  } catch {
    // Gameplay and rewards must still work with analytics blocked.
  }
}
