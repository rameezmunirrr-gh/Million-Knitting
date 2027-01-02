# Project notes (29 December 2026)

## Story
Yarn falls from the sky and blocks the road, so nobody can drive in or out. The player, a hero and businessman, sets up a pulling reel, a knitting table and a selling table. Demand never runs out. When all the yarn is sold, the road opens and the town celebrates.

## Map
- Round walled town, road running north, trees and rocks outside.
- Down the middle of the road: yarn ball, pulling reel, knitting table, selling table.
- Walk-in shop (west) and player's house with a wardrobe (east, start point). Other houses are scenery.
- Tarmac road and town square (painted in `js/town.js`), lane line, footpaths to every door, trees, lamps, bushes, flowers.

## Controls
W A S D walk. Arrow keys, drag or mouse look (V) turn the head. E, Space or click to work; hold to knit; tap to pick up goods. Touch: left circle walks, drag looks, Use works.

## Done
- Buyers take clothes home in bags (up to 16), a basket (up to 64) or a wire trolley, handed over across the counter (`customers.js`).
- `js/life.js`: stall stock and seller, cloth waiting on the sewing table, crates for large amounts, yarn bin, parcel store, truck driver, dye splashes, furniture, crane, and found things that tumble out of the ball.
- The zipline and truck both deliver. With the loader or winding wheel, a pull goes straight to the loom. Machines stay standing when the road opens.
- Screen layout: only coins and a menu button (mouse look, sound, music, restart) stay on screen. Messages fade, the guidance line (`guide()` in `rules.js`) and progress bar show only when needed, and free upgrade progress is in the shop header.
- Nature: swaying grass tufts and flowers, patchy ground, hills, and four kinds of tree (`js/nature.js`).
- Sculpted faces in five shapes. Townspeople stroll at different speeds, ride bicycles and sit on benches (`js/townsfolk.js`).
- Houses: four different shapes with brick, board, plaster and timber finishes; wallpaper inside the shop and player house (`js/houses.js`).
- Road layout: four areas with coloured floor pads (pull, loom, sew, sell), each with its machines beside it.
- One hold carries on at a station: unload, then knit or sew, then pick up.
- Clothes keep the colour they were made with when a new dye is bought (`S.dm` in the save).
- Knit texture on garments, painted on a canvas.
- Synthesised sound effects and a background tune with its own Music button (`js/sound.js`).
- Polish pass: merged machine meshes for phones, station rings, smaller hands and a full-screen shop on narrow screens, knitting names, Continue button, sound on after Start, icon and description.
- Every action in the world is hold-to-do (E, Space, left mouse or the Use button). Menu buttons are still clicks.
- A packing table against the sewing table: holding at the sewing table sweeps clothes into shopping bags (`P.pack`, sped up by selling upgrades). Walking into the selling place sells the bags with no key (`sellBags` in `rules.js`).
- Cloth carriers park beside the loom table (`CLOTH_SPOT`), delivery carriers beside the sewing table (`GOODS_SPOT`).
- Shirts, pants, sweaters and scarves are thin folded cloth, the same size everywhere, carried as one mixed stack with socks and hats on top.
- Each finished piece keeps its colour from table to customer, however many are waiting.
- Only the fastest owned knitting machine animates, with the auto-knit motor beside it (the helper woman is gone). Carts, wheelbarrow, basket and sack travel with you while loaded.
- Four stations: pull, loom (cloth), sew, sell. Sewing is by hand, then the machines in order: normal, treadle (`sew1`), electric, overlock and up.
- The hired tailor ($19) has no machine of his own: he works at the best one owned (`SPOTS_` in `js/tailor.js` says where he sits or stands at each). On his own he sews at 40% of your pace, up to 85% with "Tailor training" (`TAILOR_PACE` in `js/data.js`); holding E beside him gives 100%. Older saves with the electric machine or better are given the treadle.
- The cloth conveyor (and the express one) carries cloth to sewing; the zipline and truck only sell finished clothes. Older saves that owned the zipline or truck are given the conveyors.
- Four dyes (pots beside the loom) colour new clothes; each adds 5% to prices.
- The yarn conveyor was called the yarn belt (its id is still `belt`).
- All 21 machines and equipment appear as objects once bought (goat, spider, ship, crane and factory stand-ins removed). Improvements are stats only.
- The ball shrinks as yarn is pulled, not when it is sold.
- The yarn ball is wound from thin strands and turns by the metres pulled (one turn per circumference, at most one every 2 s), by hand or belt.
- Collisions, softlock fix and small bug fixes.
- The shop is a closed building in the middle of the square with sliding doors on four sides (`js/stations.js`). Click, tap or E inside opens the menu: For sale, Locked, then Owned (`js/shop.js`).
- Customer queue with jointed, walking people. Buyers hold everything they bought.
- Carried and finished clothes are all shown (up to 8).
- Hand loom model replaces the table's centre spot once bought.
- Pull thread stays anchored to the reel.
- With the reel cart, holding to pull walks you to its winding handle (`js/crank.js`) and you turn it with both hands; there is no thread to your hands. Letting go keeps what is on the spool (`S.wound`).
- The puller drum is fully wound with twisted rope and loose crossing passes (`wound()` in `js/links.js`), and turns as yarn is pulled.
- Hold-to-knit, piece by piece by hand or loom. Crank and bigger machines knit batches.
- Detailed people: faces, four hairstyles, shaped bodies, fingers and shoes. Loose shirts and trousers are skinned to the joints so they bend without seams. The player has textured hands from a supplied model (`js/hand-model.js`), bent by code in `js/hands.js`. Check the model's licence before releasing.
- Goats and the truck block the player.
- Touch screens show "Tap Use" prompts in place of "Click" and "E".

- Buying a machine or piece of equipment plays a reveal (`js/reveal.js`): the player leaves the shop in awe, then it slams down. Click to skip.

## The ball
- Its radius comes from the metres on the board by real volume (`ballRadius()` in `js/town.js`), so it shrinks with the cube root: half the yarn is still 79% as wide.
- The board shows the yarn still on the ball (`onBall()`), so it counts down as you pull, not when clothes sell.
- `layThread()` in `js/links.js` runs the thread from the top of the ball to the top of the drum.

## Deliveries to tables
- `feed()` in `js/life.js` brings each finished piece from the machine (or cloth from the cloth conveyor) to its place on the table.
- The yarn guide post stands only once the yarn conveyor is bought.

## The seller
- With the zipline, a seller at the stall packs each order into the bags, basket or trolley (`js/life.js`, hooked into the sale through `packer` in `js/customers.js`).

## Ground and walking
- `groundAt()` in `js/ground.js` gives the height of each surface; a new raised surface must be added there.
- `walkLegs()` in `js/people.js` plants the feet and solves the knees.

## Hand tuning
- Thickness: `PLUMP` (how chunky the fingers are) and `GIRTH` (overall width and depth) in `js/hands.js`.
- Colour and shading: `skinMat` in `js/hands.js`.
- The skin texture in `js/hand-model.js` has its blotches evened out, and the mesh was turned right side out with the nail openings closed. The converter script and the original model are not in the repository, so converting the model again would lose these fixes.

- Three yarn conveyors (`belt`, `belt2`, `belt3`). The bin always holds at least two knitting loads.

## Solid things

- You, pushed carriers and held baskets follow one rule: `pushOut` against `SOLIDS` in `rules.js`. Give every new floor object a box there.
- A pushed carrier needs an entry in `PUSHED` and `RIG` (`carry.js`); its handle and wheels are built from that.
- Customers leave along the pavement; the truck waits for anyone in front of it.

## Movement (31 December)
- Townspeople, cyclists and customers use the circular footpath (`js/roads.js`, `PATH_R`).
- The truck drives between the sewing and selling tables (`truckStep`). Clothes are paid for on arrival (`S.lorry` holds the load), and it waits for anyone in front of it.

## To do
- Laptop first. Phone work waits until the game is final (owner, 29 December).
- [ ] Before publishing: confirm the hand model's licence from its download page. The owner says it is free licensed, from a free 3D model website.
- [ ] In-game intro cutscene (replaces the intro video). Steps 1-4 of 6 done; next is step 5 (shots 6 and 7).
- [ ] Visual stages for bigger upgrades (waiting for the owner's ideas). Circular and pedal knitters now have models (left of the table); check them by eye.
- [ ] Optional: realistic animated character models (.glb).
- [ ] Check by eye and on a phone: walking animation, loose clothes, hands, queue, touch hold-to-knit, catalogue layout, frame rate.

## Code guide
`index.html` is the page (HUD and menus), styled by `css/style.css`. The scripts in `js/` share one global scope and load in this order, so keep it:

| File | What is in it |
|---|---|
| `data.js` | `EQ` (equipment), `AD` (add-ons), `FREE` (free upgrades); `params()` turns purchases into speeds and sizes |
| `state.js` | Saved state, formatting, sound |
| `sound.js` | Sound effects and music |
| `town.js` | Scene, road, houses, ball, clothes, signs |
| `nature.js` | Grass, flowers, trees, rocks, hills |
| `houses.js` | Houses, wall patterns, wallpaper |
| `people.js` | Jointed people and their animation |
| `shopkeeper-model.js`, `shopkeeper.js` | The woman at the shop counter (free licence from the creator): arm rig (smooth joint bending, poses given as wrist targets), drawn expressions and actions (wave, clap, think, stretch, cheer). Load before `stations.js` |
| `stations.js` | Reel, table, loom, stall, shop, house, walls |
| `customers.js` | The queue at the stall |
| `hand-model.js` | The hand mesh, finger weights and textures |
| `hands.js` | First-person hands and the pulled thread |
| `upgrades.js` | Models that appear with upgrades, and found objects |
| `townsfolk.js` | Walkers, cyclists and people on benches |
| `mayor.js` | The mayor and his pigeon beside the selling table: faces, actions and what sets them off |
| `sewing.js` | Upgraded sewing machines and cloth carriers (loads after `upgrades.js`) |
| `tailor.js` | The treadle sewing machine, and the hired tailor who works at whichever machine is best (loads after `sewing.js`) |
| `carry.js` | Pushing and holding carriers (loads after `sewing.js`) |
| `links.js` | Threads, cloth strips, drive belt and zipline cable that join the works (loads after `rules.js`) |
| `limits.js` | How many finished goods each table holds, and the counters over the tables |
| `reveal.js` | The purchase reveal |
| `shop.js` | Shop tabs and pictures; a new item must be added to `TABS` |
| `girl-model.js`, `heroine.js` | The heroine (KaosVS, CGTrader Royalty Free) and wardrobe. |
| `anime.js` | Heads for everyone; replaces `face()` in `people.js` |
| `rules.js` | Collisions, actions, shop catalogue |
| `life.js` | Things that make the works add up: stall, bin, store, piles, driver, furniture (loads after `sky.js`) |
| `perf.js` | Automatic resolution and skipping what cannot be seen (loads just before `loop.js`) |
| `loop.js` | The frame loop |
| `input.js` | Keyboard, mouse, touch, buttons, startup |

The game uses three.js r128. Progress is saved in the browser under `yarn-mountain-3d-v2`. Unlock order started from Too Many Lemons 1.0.9 guides; prices are now tuned by simulation (see `PLAN.md`). The shop is bought cheapest first, so changing a price can change the order.

## Speed (2 January)
- `js/perf.js` lowers the resolution when frames are slow (1.5x down to 0.75x) and raises it again, and leaves undrawn: people out of view and parts only a pixel or two across. It uses camera layer 1 for this, so anything that renders a scene object with another camera must set its layers back to 0.
- The camera moves in cut scenes (`rv`, `catCine`) draw everything.
- Keep new shapes coarse, and join still parts with `merge()`.

## Connections and reach
- Anything new that works with something else needs a visible line to it in `links.js`. If you move a machine, move its line (and its box in `SOLIDS`).
- A pushed cart or barrow counts as at a station when any part of it is inside the circle (`nearest()` in `rules.js`).

## Table limits
- The limit only exists so you never have to use up all waiting material before carrying a load on. It must not hold production back: keep it small by hand (16 rounds) and far out of reach when automated.
- Holding E beside the automated knitter or the tailor speeds it up by `BOOST` (20%) in `rules.js`.

## Intro cutscene (`js/intro.js`)
- Steps: 1 framework (done), 2 shots 1-2 (sky, ball, panic, wind), 3 shots 3-4 (leaves house, impact), 4 shot 5 (dialogue), 5 shots 6-7 (setups, first pull, hand-over), 6 sound and polish (remove the `.note` timing label).
- `introTick` runs after the loop has set the frame, and only overrides the camera and visibility. `endIntro()` is the one way out.
- It plays after Start on a new game (`isNewGame()`), and from "Watch intro" in the menu. Skip: button, Space, Enter or Esc.
- The shot list with camera moves and captions is `SHOTS`.
- Open: where the player stands after the intro; Restart does not play it; "Watch intro" mid-game still shows bought machines.
- Step 2: `stageStart/stageTick/stageEnd` hold the clouds, opening, ball fall, leaves, crowd and panic. The work spots and yarn board are hidden until shot 6. `gale` in `nature.js` bends trees.
- The ball lands at `LAND_AT`. Rumble and screams come in step 6.
- Step 3: `herTick` is shot 3 (a `cut` in `SHOTS` gives the close-up). The landing (shake, squash, dust, leaves, people ducking) is in `stageTick`.
- Step 4: `talkTick` is shot 5. `mayorTick` only ticks while the intro runs, so the intro sets his face and actions; `mayor.calm()` resets him.

## Opening screen
- No story text (the intro tells it). `#howto` shows the controls, which glow three times and fade. The empty `<p>` in `#intro` is kept for the load-error message.
