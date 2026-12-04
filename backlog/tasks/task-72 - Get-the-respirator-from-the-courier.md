---
id: task-72
title: Get the respirator from the courier
status: Done
assignee: []
created_date: '2026-12-04'
updated_date: '2026-12-04'
labels: []
dependencies: []
---

## Description

The respirator is the voucher's last missing item. The guy hiding in the bar's restroom is K-7's courier. He's hiding from the bouncer, whose new arm he got wrong (twice). The respirator is in his locked crate on the street, next to the bouncer, and only his courier ID opens it. He won't come out, so the player gets a free coupler from K-7, plugs it into the hand dryer's service socket outside the restroom, and the courier dumps his whole courier identity onto the player's chip.

## Acceptance Criteria

- [x] A delivery crate on a dolly stands on the street by the bar door; it won't open without a courier ID
- [x] K-7's counter has a bowl of free couplers: one per customer, and only for chipped customers
- [x] The restroom voice is now the courier: he explains the crate and the bouncer, and hints at the dryer's service socket
- [x] There's a dryer service socket beside the restroom door; the coupler plugs into it and stays there
- [x] Using the plugged-in coupler plays a scene where the courier copies his courier ID onto the player's chip
- [x] With the courier ID the crate opens and the player takes the respirator; the bouncer reacts
- [x] Giving K-7 the respirator (or the voucher while carrying it) punches the voucher; all three punched gives a final line
- [x] Progress is kept in flags, so it is saved, and the scenery matches it after loading
- [x] Skipping any of the scenes leaves the same result

## Implementation Plan

1. Pure module for the puzzle: flags, lines, scenes, outcomes (scenes/courier.ts), with tests
2. Pixel art for the crate (closed and open), socket (empty and plugged), sample bowl and coupler icon
3. Objects and overlays in the street, shop and bar; responses for Look and the rest
4. Game wiring: getting the sample, plugging in, the ID scene, opening the crate, K-7's punch; scenery synced from flags
5. Courier dialogue in the restroom tree; K-7's voucher lines for every order of redeeming
6. Story doc; tests, lint, build; play it through in the game

## Implementation Notes

The respirator now has a quest, and with it the voucher can be completed.

- `scenes/courier.ts` (pure): flags (`coupler_taken`, `coupler_plugged`, `courier_id`, `crate_open`), every line, the scenes (sample, plug, courier ID, crate, K-7's punch), outcome functions, which overlays to show for the flags, and K-7's status line for each mix of punches. `scenes/courierResponses.ts` has the plain Look/Talk lines.
- `sprites/courierArt.ts`: crate on a dolly (shut, and open with left arms poking out), dryer socket (empty and plugged), sample bowl, coupler icon. `items/coupler.ts`: the coupler item.
- Scenery: the crate is an inline overlay by the bar door; the socket is on the bar wall left of the restroom door; the bowl is on the right of K-7's counter. Each has a clickable object and a spot to stand. `Game.syncCourier` sets the overlays from the flags on every stage change, flag change and load.
- The restroom voice is now the courier, with a respirator topic that hints at the service socket. Once the ID is handed over, that topic changes to "So I'm a courier now?". K-7 mentions the crate and the free samples.
- K-7: give the respirator, or the voucher while carrying it, to punch it. The voucher's "again" scenes are replaced by one status line per combination, including all three.
- The dryer's roar shakes the player (a short jolt effect).
- Tests: `tests/courier.test.ts` (outcomes, skipped and played scenes, overlays, status lines, courier topics, art). Played through in the game: sample, plug, ID scene, crate, K-7.
