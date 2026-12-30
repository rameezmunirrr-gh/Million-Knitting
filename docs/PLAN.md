# Plan and handover

Read this with `docs/PROJECT_NOTES.md` before changing anything.

## Done
- Purchase reveal (`js/reveal.js`): buying a machine shows the player leaving the shop in awe, then first person as the machine slams down with sound, dust, sparks, shake and a banner.
- Realistic adult male and female heads for everyone (`js/anime.js`): long face with straight sides, not round.
- Steps 1 to 4 below.

## Steps (agreed with the owner, one at a time)
1. **Separate upgrades for every machine and carrier** (built). Sewing no longer copies knitting. Cloth carrier (loom to sewing) and clothes carrier (sewing to customer) are separate and start one by one. Check with `git log` that it is uploaded (`sew2` in `js/data.js`).
2. **Automate one link at a time** (built). Yarn conveyor ($14,000, reel to loom), cloth conveyor ($18,000, loom to sewing, 2,000 m a second), parcel zipline ($24,576, sewing to customer only), express cloth conveyor ($500,000, any amount).
3. **Prices and waiting** (built). Target: the next purchase is 30 to 90 seconds away. Prices were tuned with an automated player: about 97 minutes in all, typical wait 68 s, 2 of 87 waits over 90 s. A slower player (1.5 s to react) takes about 114 minutes, with waits up to about 130 s. Not yet checked by hand. Added the fast and express yarn conveyors, and made the last knitting and sewing machines stronger.
4. **Bigger machines and equipment** (built). New metallic models for the five upgraded sewing machines and the three cloth carriers, each with the reveal (`js/sewing.js`). Only the best sewing machine animates. The carriers travel with you. Waiting for the owner to check them by eye and ear.

## Also wanted, from earlier sessions
- Upgrades should feel like powerful growth: metallic, high-quality machines and sound effects.
- Proposed earlier, not built: flying coins and "+$" pop-ups, a metres-per-second counter, machine sounds, milestone celebrations.

## How the owner works
- Each part of the business should visibly fall behind until it is upgraded: much yarn and a slow loom, then a fast loom and slow sewing, then slow carrying.
- Claude cannot push without a token. Give a zip of changed files; the owner uploads them on GitHub, then presses Ctrl + F5.
- Step 1 needs Restart to test properly (it wipes progress).

## Town square layout
Shop counter at (0,0); Pull (0,-11), Knit (11,0), Sew (0,11), Sell (-11,0). `stands(id)` in js/upgrades.js shows only the best machine or carrier. Customers queue west. Keep transport and scenery outside the walking lines.
