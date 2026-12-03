# Saving and loading

- `src/save/saveFormat.ts`: what a save holds, and reading it strictly.
- `src/save/SaveStore.ts`: the autosave and three slots, in browser storage.
- `src/save/SaveMenu.ts`: the title screen and menu (page elements).
- `Game.ts`: `captureSave`, `restoreSave`, `canSave` and the autosave.

## Rules

- Nothing is saved during a cutscene, a conversation, a room change or a
  reach. An autosave that comes due then waits until it is over.
- Story progress belongs in flags, which are saved already.
- A new item must be added to `itemMakers` in `Game.ts`, or loading drops it.
- Only the current room's doors are saved: rooms reset when you re-enter.
- Where NPCs stand is not saved: they start in their usual places.
- If the format changes, raise `SAVE_VERSION` and add a step to
  `MIGRATIONS`, so older saves still load.
