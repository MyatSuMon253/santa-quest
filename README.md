# Santa’s Star Quest

A snowstorm has scattered Santa’s three magic stars. Pick **three of eleven mini-games** to bring them back and unwrap a Christmas gift. Each friend can play solo on a phone, tablet or desktop without creating an account.

![North Pole Arcade game picker showing eleven Christmas mini-games and a Surprise me button](docs/arcade.png)

## How to play

1. Choose three games in the order you want to play them, or tap **Surprise me**. Tap a selected card again to swap it out.
2. Select **Start quest**. Each chapter includes a short story in Burmese and instructions in English.
3. Finish each game to earn a star. You can score up to 100 points per game, but even a zero-point round earns its star.
4. Collect all three stars, open a gift and see your score out of 300. Your best score stays in the current browser when local storage is available.

The story uses 16 prerecorded clips with the synthetic Burmese voice `my-MM-ThihaNeural`. There are no story subtitles. Use the speaker to mute all audio, or stop and replay individual clips on the story screens. During a game, tap **Pause** to review the controls.

## Touch controls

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

Use Node.js 24 and npm. The game runs entirely in the browser and needs no API keys or database.

```sh
git clone https://github.com/MyatSuMon253/santa-quest.git
cd santa-quest
npm ci
npm run dev
```

Open the local URL printed by Vite. To test on a phone on the same trusted Wi-Fi network, run `npm run dev -- --host` and open the network URL on the phone.

## Build and share

```sh
npm run build
npm run preview
```

The build checks TypeScript, bundles the app with Vite and creates two ways to play.

- **Web** — Serve the contents of `dist/` from a static host. For Vercel, use the repository root, the Vite preset, `npm run build` and the output directory `dist`.
- **Offline** — Send `dist/north-pole-arcade.html` to a friend. Open it in a browser that runs local HTML files. The file includes the game, font and narration.

## Customize the game

| Location | What to change |
| --- | --- |
| `src/main.tsx` | Chapter order, rewards and score screens |
| `src/catalog.ts` | Game titles and instructions |
| `src/games/` | Rules, controls and scoring |
| `src/painter.ts` and `src/art.tsx` | Canvas sprites, scenery and story animations |
| `src/style.css` | Tailwind CSS theme and animations |
| `public/voice/` | Replace the MP3 clips using the same filenames |
| `scripts/offline.mjs` | Packaging for the single-file edition |

Rebuild after changing the artwork, audio or game code to update the offline edition.
