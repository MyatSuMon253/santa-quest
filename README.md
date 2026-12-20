# Santa’s Star Quest

[Play Santa’s Star Quest](https://santa-quest-seven.vercel.app/)

A snowstorm has scattered Santa’s three magic stars. Pick **three of sixteen mini-games** to bring them back and unwrap a Christmas gift. Each friend can play solo on a phone, tablet or desktop without creating an account.

![North Pole Arcade game picker showing the eleven Classic mini-games and a Surprise me button](docs/arcade.png)

## Language

The interface opens in **မြန်မာ (Myanmar)** by default. Tap **English** or **မြန်မာ** in the header to switch languages at any time. The game keeps your current progress and remembers the choice on this browser when local storage is available. All 16 games, controls, instructions, and personalized Christmas cards support both languages. The story audio stays in Burmese.

## How to play

1. Choose three games in play order. Mix the eleven **Classic** games with five **Hard** challenges, or tap **Surprise me** to pick three from the current tab. Tap a selected card again to swap it out.
2. Select **Start quest** and enter a name or nickname once for Santa’s card. This browser remembers the name across games and reloads when local storage is available. Select **Change player** on the picker to forget the name and enter another when starting the next quest. No login is required. With web analytics enabled, Mixpanel stores the submitted name with gameplay events. You can use a nickname. Each chapter includes a short story in Burmese and instructions in the selected language.
3. Finish each game to earn a star. You can score up to 100 points per game, but even a zero-point round earns its star.
4. Collect all three stars, open a gift and read a Christmas card from Santa addressed to you. The card recalls your highest-scoring game and includes a wish based on the gift you picked. Below it you’ll see your score out of 300. Your best score stays in the current browser when local storage is available.

The story uses 21 prerecorded clips with the synthetic Burmese voice `my-MM-ThihaNeural`. There are no story subtitles. Use the speaker to mute all audio, or stop and replay individual clips on the story screens. During a game, tap **Pause** to review the controls.

## Hard challenges

| Game | Goal |
| --- | --- |
| Frost Circuit | Turn on all 16 bulbs in 10 taps. A tap toggles a cross. The two boards take at least five and six taps respectively. |
| Bell Rush | Tap the matching lane at the gold line. The tempo rises every five bells. Use A, S, D and F on a keyboard. |
| Midnight Market | Spend the exact budget on three gifts. Selecting a third price submits the order. The time limit drops from ten seconds to six. |
| Aurora Flight | Hold the screen or Space to climb and release to dive. Steer through ten increasingly narrow ice gates. |
| Snowblind | Memorize four to eight numbered tiles before they disappear. Tap in ascending order. A mistake ends the round, with partial credit for correct taps. |

## Classic controls

Play in portrait or landscape. The action games have separate controls so you can keep your thumb off the scene.

| Game | How to play |
| --- | --- |
| Run Santa Run | Tap **Left** or **Right**, swipe, or tap a lane to dodge trees. |
| Catch the Christmas Magic | Slide the yellow handle or drag the basket to catch stars and avoid coal. |
| Build Your Snowman | Tap the snowballs from largest to smallest, then choose a face, hat and scarf. Use **Save PNG** before finishing to keep your snowman. |
| Reindeer Run | Tap **Jump** just before each log reaches the reindeer. |
| Cookie Stack | Tap **Drop** when the cookie lines up with the top of the stack. |
| Penguin Maze | Tap a lit tile or an arrow. Collect the three bonus stars before entering the cabin. |
| Sleigh Drop | Tap **Drop** when the sleigh is directly above the chimney. |
| Merry Match | Turn over two cards at a time to find all six pairs. |
| Gift Catch | Slide the handle or drag the basket under falling presents. |
| Tree Lights | Watch the lights, then tap them in the same order. |
| Snowball Pop | Tap the snowman before he hides. |

On desktop, use the left and right arrow keys to change lanes or move the basket, all four arrows to navigate the maze, and Space to jump or drop.

## Run locally

Use Node.js 24 and npm. The game runs entirely in the browser. No database or Mixpanel credentials are needed to play.

```sh
git clone https://github.com/MyatSuMon253/santa-quest.git
cd santa-quest
npm ci
npm run dev
```

Open the local URL printed by Vite. To test on a phone on the same trusted Wi-Fi network, run `npm run dev -- --host` and open the network URL on the phone.

## Optional Mixpanel analytics

The web app sends selected gameplay events to [Mixpanel EU project 4092968](https://eu.mixpanel.com/project/4092968). Tracking starts automatically on page load. Players can turn it off in **Help** on the game picker. The game remembers previous opt-outs. The offline edition never tracks, including when served over HTTP.

### Configuration

1. For local development, copy `.env.example` to `.env` and set `VITE_MIXPANEL_TOKEN` to the [public project token](https://developer.mixpanel.com/reference/project-token) from Mixpanel settings. Restart the dev server after changes. Git ignores `.env`.
2. For production, set `VITE_MIXPANEL_TOKEN` in Vercel under **Settings → Environment Variables** for **Production**, then redeploy. A missing or blank token disables analytics in any environment.
3. Vite includes this value in the browser bundle. Use only the public project token. Never enter an API secret or service credentials.

The [Mixpanel browser SDK](https://docs.mixpanel.com/docs/tracking-methods/sdks/javascript) uses `https://api-eu.mixpanel.com`. The app disables autocapture, session recording, IP-based geolocation and SDK identity persistence. The submitted name is included as `quest_player_name` from **Quest Confirmed** through the end of the run. Returning to the picker clears the analytics context for that quest. The saved name is reused when the next quest is confirmed unless you select **Change player**. This does not erase events already sent to Mixpanel. Unsubmitted text, card messages, page URLs and referrers are excluded. The browser stores the player's analytics choice and best score separately. A fresh random ID is used on each page load, so user counts do not measure individual people across visits.

### Events and reports

Each event includes `quest_environment` (the Vite mode). A random `quest_id` links events within a run, starting at **Quest Started**. A player can play several quests in one page visit.

| Event | What it measures |
| --- | --- |
| Arcade Opened | Page opens with tracking enabled or a player turning it back on. `quest_returning_best` indicates an existing nonzero best score. |
| Difficulty Selected | Switches between Classic and Hard. |
| Game Selected, Game Removed | Individual changes, with `quest_game`, `quest_difficulty` and `quest_selection_count`. |
| Surprise Selected | Random selections with the active difficulty and ordered `quest_games`. |
| Quest Started, Quest Confirmed | Start button, then beginning chapter one with a new or remembered name. Includes the ordered game IDs. Started also includes `quest_hard_count`. |
| Game Started, Game Paused, Game Resumed | Per-game progress with `quest_game`, `quest_chapter` and `quest_difficulty`. |
| Game Completed | Adds `quest_score` (0–100) and `quest_duration_seconds` of active play, excluding pause and hidden-tab time. |
| Quest Completed | Third round finished, with `quest_total_score` (0–300), `quest_games` and `quest_new_best`. |
| Quest Exited | Explicitly quitting before the third result, with `quest_screen` and `quest_completed_games`. Closing the browser does not fire this event. |
| Gift Opened, Play Again | Gift color and final score, then a replay request with its previous total. |
| Sound Changed | The new `quest_muted` state when the speaker button is used. |

In Mixpanel, filter to `quest_environment = production` for release reporting. Use **Quest Started → Quest Confirmed → Game Started → Quest Completed → Gift Opened** as the funnel, holding `quest_id` constant. Break down **Game Completed** by `quest_game` and `quest_difficulty` to compare average scores and play times. Compare **Game Started** and **Game Completed** counts per game to find games players tend to leave.

To verify a build, open the browser Network panel and reload the page. Check the EU `/track/` requests and the Mixpanel Events view. A development server normally labels events `development`. A locally served production build uses `production` unless built with another mode.

## Build and share

```sh
npm run build
npm run preview
```

The build checks TypeScript, bundles the app with Vite and creates two ways to play.

- **Web** — Serve the contents of `dist/` from a static host. For Vercel, use the repository root, the Vite preset, `npm run build` and the output directory `dist`.
- **Offline** — Send `dist/north-pole-arcade.html` to a friend. Open it in a browser that runs local HTML files. The file includes the game, both fonts and narration.

## Customize the game

| Location | What to change |
| --- | --- |
| `src/main.tsx` | Chapter order, rewards and score screens |
| `src/christmas-wish.tsx` | Personalized card and gift wishes |
| `src/analytics.ts` | Mixpanel settings, event types and opt-out |
| `src/catalog.ts` | English game titles and instructions |
| `src/language.ts` | Language preferences, Myanmar labels, game titles and instructions |
| `src/games/` | Rules, controls and scoring |
| `src/painter.ts` and `src/art.tsx` | Canvas sprites, scenery and story animations |
| `src/style.css` | Tailwind CSS theme and animations |
| `public/voice/` | Replace the MP3 clips using the same filenames |
| `scripts/offline.mjs` | Packaging for the single-file edition |

Rebuild after changing the artwork, audio or game code to update the offline edition.
