---
id: task-80
title: Jake hints at work, the Haven and the Noobs
status: Done
assignee: []
created_date: '2026-12-05'
updated_date: '2026-12-05'
labels: [story]
dependencies: [task-78]
---

## Description

Jake isn't part of any of the voucher errands, so his conversation is generic city talk. He's the natural person to point the player at what comes after the basics: he might have work for someone nobody can trace. He should also drop hints of the wider world (see `backlog/docs/world.md`): the government haven people opt into, and the Noobish. These are flavour only, not choices the player can take.

## Acceptance Criteria

- [x] Until all three voucher cybernetics are redeemed, the player can ask Jake for work and he says to come back once he has the basics, hinting he could use someone untraceable
- [x] Once all three are redeemed, asking again gets a teaser that he's lining something up, without starting anything
- [x] Asking about the city, Jake explains that this is the Wilds (Spawn Point), near the edge of a government haven that people opt into
- [x] Jake can talk about the Haven (opting in: safe, controlled, no leaving) and the Noobs (technology frozen at their sacred date, the early game as the best state), each with a joke about the protagonist being a smoothskin
- [x] The prophet's handle and the sacred game are not named (still open questions)
- [x] Every conversation still reaches an end, and no response leads to a missing node

## Implementation Plan

1. Move Jake's tree out of Game.ts into `dialogues/jake.ts` (pure data, testable like K-7's)
2. Add the work topic (conditioned on the voucher flags), the Wilds/Haven/Noobs nodes, and a couple of ambient lines
3. Tests: tree checks, which work line shows for which voucher progress; lint, build; talk to him in the game

## Implementation Notes

- Jake's tree moved out of `Game.ts` into `dialogues/jake.ts` (pure data, like K-7's).
- Work: "Got any work going?" shows until all three voucher flags are set (two conditioned responses, since conditions only AND). Jake says to get the basics first and that he might have something for "a guy nobody can trace"; a follow-up says everyone in the Wilds wants one. With all three, a different line gets a teaser ("I'm lining something up... it's not ready"). Nothing is started.
- "Tell me about this city" is now "Where exactly am I?": Spawn Point, the Wilds, the Haven up the road for those who opt in. From there the player can ask about the Haven, the Noobs, corporations and gangs. The prophet and the game are left unnamed.
- Two new ambient lines in `stages/barStage.ts`: a Haven recruiter's pamphlet used as a coaster, and Noobs asking after smoothskins.
- `tests/jakeDialogue.test.ts`: structural tree checks, which work line shows for each voucher state, and the lore lines.
- Checked in the game with all three redeemed: the "I've got the basics now" topic shows, and the Spawn Point line plays.
