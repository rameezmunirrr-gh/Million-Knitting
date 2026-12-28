# Project notes (28 December 2026)

## Story
Yarn falls from the sky and blocks the road, so nobody can drive in or out. The player, a hero and businessman, sets up a pulling reel, a knitting table and a selling table. Demand never runs out. When all the yarn is sold, the road opens and the town celebrates.

## Map
- Round walled town, road running north, trees and rocks outside.
- Down the middle of the road: yarn ball, pulling reel, knitting table, selling table.
- Walk-in shop (west) and player's house with a wardrobe (east, start point). Other houses are scenery.
- Asphalt, lane line, footpaths to every door, trees, lamps, bushes, flowers.

## Controls
W A S D walk. Arrow keys, drag or mouse look (V) turn the head. E, Space or click to work; hold to knit; tap to pick up goods. Touch: left circle walks, drag looks, Use works.

## Done
- Collisions, softlock fix and small bug fixes.
- Shop catalogue with money, prices, owned and locked items (walk-in only).
- Customer queue with jointed, walking people. Buyers hold everything they bought.
- Carried and finished clothes are all shown (up to 8).
- Hand loom model replaces the table's centre spot once bought.
- Pull thread stays anchored to the reel.
- Hold-to-knit, piece by piece by hand or loom. Crank and bigger machines knit batches.

## To do
- [ ] Intro video. On hold, because the look of the town, people and animation may still change.
- [ ] Visual stages for bigger upgrades (waiting for the owner's ideas). Circular and pedal knitters have no model yet.
- [ ] Optional: realistic animated character models (.glb).
- [ ] Check by eye and on a phone: walking animation, queue, touch hold-to-knit, catalogue layout.
- [ ] Goats and the truck have no collision.

## Code guide
Everything is in `index.html` (three.js r128). Data tables: `EQ` (equipment), `AD` (add-ons), `FREE` (free upgrades); `params()` turns purchases into speeds and sizes. Progress is saved in the browser under `yarn-mountain-3d-v2`. Prices and unlock order follow Too Many Lemons 1.0.9 guides.
