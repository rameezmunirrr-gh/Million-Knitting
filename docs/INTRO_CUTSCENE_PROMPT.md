# Task: build the opening cutscene of Million Knitting inside the game

Repository: https://github.com/rameezmunirrr-gh/Million-Knitting (public). Clone it and work from the latest `main`.

I want an animated intro made with the game's own 3D scene and code, not with AI video. Make it in the same way as the purchase animation in `js/reveal.js`, where the heroine runs out, reacts and the machine slams down. Use the real town, heroine, mayor and yarn ball, so it matches the game exactly.

## How we work
- We go **one step at a time** (steps below). After each step, stop, show me screenshots of the key moments, say how to try it, and wait for my OK before the next.
- You have no push access. After each step, give me a ZIP of **only the new and changed files**, keeping their folders, and list them. If any file should be deleted, tell me. I upload the files to GitHub myself and press Ctrl + F5.
- Before each new step, pull `main` again to check that my upload matches what you sent. If I start a new chat, I will tell you which step comes next, so note progress in `docs/PROJECT_NOTES.md` after every step.
- Before coding, read `docs/PROJECT_NOTES.md`, `js/reveal.js`, `js/cat.js` (it has a second cutscene), `js/heroine.js`, `js/mayor.js`, `js/loop.js` and `js/perf.js`. Then tell me your plan briefly.

## Story (about 50 to 60 seconds)
| Shot | Seconds | What happens |
|---|---|---|
| 1 Sky opens | 7 | High view of the quiet town, people walking and cycling, road empty. Clouds gather, then spread in a widening circle with bright light. Deep rumble. |
| 2 Panic | 7 | The giant pink ball starts falling through the opening. Townspeople stop, look up, point and scream. Trees bend in the wind. |
| 3 Heroine comes out | 7 | She hurries out of the door of her yellow house, stops on the footpath and looks up, shocked. No mayor in this shot. |
| 4 Impact | 6 | The ball slams onto the road just beyond the square. Camera shake, ring of dust, flying leaves. The road is completely blocked. No house is damaged. |
| 5 The problem | 10 | Heroine points: "It's a Huge Knit!!" Then the mayor, hands on his head: "Oh no, the road is blocked, we can't call for help! And our people can't travel!" His pigeon flaps. |
| 6 The plan | 10 | She sets up the four work spots one after another, each dropping in with a slam: pulling reel, loom table, sewing table, selling stall. She says: "Don't worry mayor, I'm gonna make this catastrophe a good news." The mayor looks hopeful. |
| 7 Work begins | 6 | She walks to the reel, takes the pink thread and pulls. The camera glides into her first-person view and the player has control. |

Keep the three spoken lines word for word. Show them as large captions with the speaker's name, one speaker at a time.

## Steps
1. **Framework.** A new `js/intro.js` with a timeline of shots, camera moves with easing, fade in and out, captions and a Skip button. Play it with placeholder shots so I can check timing and skipping.
2. **Shots 1 and 2:** sky, clouds, falling ball, panicking townspeople, wind.
3. **Shots 3 and 4:** heroine leaves the house, then the impact.
4. **Shot 5:** heroine and mayor dialogue, with faces, mouths and gestures.
5. **Shots 6 and 7:** setups drop in, first pull, hand-over to the player.
6. **Sound and polish:** rumble, wind, screams, slam, hopeful music, all synthesised like the ones in `js/sound.js`. Then check timing from start to finish.

## How the code works (check these; they are easy to trip over)
- The scripts share one global scope and load in a fixed order from `index.html`. Load `intro.js` after `reveal.js`, `cat.js` and `mayor.js`, and before `perf.js` and `loop.js`.
- `loop.js` sets many things every frame: the camera, ball position and size, thread, station rings, arrow and which machines show. Run the intro's tick after these and before `perfTick` and rendering, where `revealTick` runs, so that it has the last word.
- `perf.js` hides people out of view and tiny parts. It draws everything while `rv` or `catCine` is set. Add the intro to that condition.
- `loop.js` draws the first-person hands unless `rv` or `catCine` is set. Add the intro there too.
- While it plays: `playing=false`, clear held keys, and hide the HUD, arrow, rings, station signs, counters and the yarn board's numbers until shot 7.
- Heroine: `heroine(i)` returns her model. `userData.mouth` takes `"o"` or `"smile"`, `userData.face` sets expressions, and she is posed through the stand-in joints in `FOLK`, as `revealTick` does.
- Mayor: `mayor.face(name)` and `mayor.play(action)` (for example `worry`, `point`, `clap`). `mayorTick` changes his face and direction every frame, so set yours after it.
- The town clouds and birds are in `js/sky.js`. The opening circle in the clouds will need new work there or in `intro.js`.
- `animate()` poses townspeople every frame, so apply the panic poses after it.
- Sound only works after a click, so start the intro from the Start button.
- The cat's first snatch starts when the player first holds yarn. Make sure the intro does not set it off.

## Rules
- Skip must work at any moment and leave the game exactly as a normal new game: positions, visibility, faces, camera and save data all restored. Test skipping in every shot.
- Play it only for a new game, after Start. A returning player goes straight to the game. Add "Watch intro" to the menu.
- The game already lags on my laptop, so add no heavy geometry or lights, and remove temporary objects when it ends.
- Do not change gameplay, prices or saves. The one exception: after the intro, the player starts facing the pulling reel instead of at the house. Ask me if that causes a problem.

## Testing
If your environment cannot reach the CDNs, install `three@0.128.0` from npm and use Playwright request interception to serve `three.min.js`, `fflate.min.js` and `FBXLoader.js` from it, without changing the game's files. Step the intro to set times and take screenshots. Check for console errors. Say clearly what you could not test, such as sound or smoothness on a real laptop.
