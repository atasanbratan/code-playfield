# SUNVAULT first-world milestone

The Forgotten Sanctuary now contains 30 fixed chambers. The original ten levels and player save keys remain intact. The twenty new levels introduce more demanding objective counts, chains, vines, portals and layouts. The default-seed winning routes are in tests/sunvault-campaign.test.js; every legal opening swap of each new board was checked to ensure no one-move victory.

- Guardian seal trials at chambers 10, 20 and 30 use the live objective as their health meter. Distinct guardian portraits and three seal-health phases show progress. Full dynamic boss hazards and new worlds remain later work.
- Unique chamber wins yield one restoration star and one non-duplicated artifact. Six milestones restore sections of the sanctuary; each can use gold or azure styling. Six museum sets contain 30 discoveries.
- Five owl evolution stages unlock optional, once-per-chamber gemstone gifts without consuming a move. Styles and completed chambers persist locally. Older ten-level saves automatically unlock chamber 11.
- Gem settling lasts roughly 310–420 ms, textured fragments 850 ms, and the victory shatter about 2.27 seconds. Cached shard textures and bounded particles reduce draw overhead; inputs remain accepted during cosmetic effects.
- All five games display first-open loading feedback with verified package bytes. Four concurrent verified requests preserve deduplication and atomic cache updates; ready cached games do not download again.

## Verified during development

All original ten routes and all twenty new routes pass automated rule tests. Actual mobile-emulated Chrome completed chambers 11–30 with real touch inputs using the expected saved state. 104 responsive-screen combinations passed after fixing the 640×360 landscape home menu. No JavaScript exceptions. Old-save migration, guardian gifts and sanctuary style selection were tested.
