# Cutscenes

Scripted scenes run on the cutscene runner in `src/cutscene/Cutscene.ts`.
The opening (`src/OpeningSequence.ts`, `OPENING_SCENE`) is the worked example.

## Writing one

A cutscene is a `CutsceneScript`: a `name`, a `play` script, and an `end`.

```ts
export const MY_SCENE: CutsceneScript = {
  name: "my-scene",
  async play(cut) {
    await cut.npcSay("bartender", "You again?");
    await cut.walk([{ x: 600, y: 700 }]);
    cut.face("right");
    await cut.say("Me again.");
  },
  end(host, skipped) {
    if (skipped) host.placePlayer({ x: 600, y: 700 });
  },
};
```

Play it from Game with `this.playCutscene(MY_SCENE)`.

## Steps

| Step | Waits until |
|------|-------------|
| `cut.wait(ms)` | the time has passed |
| `cut.say(line)` | the player's line has been read |
| `cut.npcSay(npcId, line)` | the NPC's line has been read (their mouth moves) |
| `cut.voice(line, at, color)` | an off-screen line, captioned at `at`, has been read |
| `cut.walk(path)` | the player arrives (the path may leave the walkable floor) |
| `cut.npcWalk(npcId, to)` | the NPC arrives |
| `cut.face(facing)` | (instant) the player turns `left`, `right`, `up` or `down` |
| `cut.place(position)` | (instant) the player is put somewhere |
| `cut.show(id)` / `cut.hide(id)` | (instant) an overlay is shown or hidden |
| `cut.receive(itemId)` | (instant) the player is handed an item (see `Game.cutsceneItems`) |
| `cut.setFlag(key, value)` | (instant) a game flag is set (the same flags dialogue conditions check) |

Lines stay up for the usual dialogue reading time.

## Input and skipping

- Input is locked from the start of a scene to its end: the verbs, inventory and action bar are disabled, and clicks, hover and keys are ignored. Ambient chatter pauses too.
- **Esc** skips: every pending wait ends at once and the remaining steps do nothing.
- `end(host, skipped)` then runs either way. It calls the host directly, so it is not affected by the skip. Use it to leave the world as the scene would have, for example the door shut, the item handed over, and the player where the scene leaves them.
- Afterwards input unlocks and the Walk verb is selected again.

## Testing

The runner has no runtime dependencies. `tests/cutscene.test.ts` plays scenes against a fake host with a manual clock. It checks the order of steps, timing, skipping and the end state, including the opening's.
