# Plan and handover

Read this with `docs/PROJECT_NOTES.md` before changing anything.

## Done
- Purchase reveal (`js/reveal.js`): buying a machine shows the player leaving the shop in awe, then first person as the machine slams down with sound, dust, sparks, shake and a banner.
- Realistic adult male and female heads for everyone (`js/anime.js`): long face with straight sides, not round.
- Steps 1 and 2 below.

## Steps (agreed with the owner, one at a time)
1. **Separate upgrades for every machine and carrier** (built). Sewing no longer copies knitting. Cloth carrier (loom to sewing) and clothes carrier (sewing to customer) are separate and start one by one. Check with `git log` that it is uploaded (`sew2` in `js/data.js`).
2. **Automate one link at a time** (built). Yarn conveyor ($14,000, reel to loom), cloth conveyor ($18,000, loom to sewing, 2,000 m a second), parcel zipline ($24,576, sewing to customer only), express cloth conveyor ($500,000, any amount). Prices are first guesses.
3. **Prices and waiting.** The wait for money must be neither too long nor too short. Proposed (not yet confirmed by the owner): next purchase 30 to 90 seconds away all game, including the 200M+ items. Simulate the numbers to check. New item prices from step 1 are first guesses.
4. **Bigger machines and equipment** that give goosebumps: new models for the upgraded sewing machines and cloth carriers, each with the reveal. They change only numbers now.

## Also wanted, from earlier sessions
- Upgrades should feel like powerful growth: metallic, high-quality machines and sound effects.
- Proposed earlier, not built: flying coins and "+$" pop-ups, a metres-per-second counter, machine sounds, milestone celebrations.

## How the owner works
- Each part of the business should visibly fall behind until it is upgraded: much yarn and a slow loom, then a fast loom and slow sewing, then slow carrying.
- Claude cannot push without a token. Give a zip of changed files; the owner uploads them on GitHub, then presses Ctrl + F5.
- Step 1 needs Restart to test properly (it wipes progress).
