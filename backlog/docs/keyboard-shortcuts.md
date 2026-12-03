# Keyboard shortcuts

All shortcuts are defined in `src/input/keymap.ts`. Add new ones there and
list them here; `tests/keymap.test.ts` fails if this page and the keymap
disagree, or if two shortcuts share a key.

Plain letters are for playing. Debug and testing tools all use
**Shift+letter**, so they never take a verb's key.

## Anytime

| Key | Action |
| --- | --- |
| `Esc` | Skip a scene, or open and close the menu |

## Verbs

| Key | Action |
| --- | --- |
| `W` | Walk to |
| `T` | Talk to |
| `U` | Use |
| `G` | Get |
| `L` | Look at |
| `O` | Open |

## In a conversation

While dialogue choices are on screen these keys go to the conversation
first (so `W` moves the selection instead of choosing Walk).

| Key | Action |
| --- | --- |
| `↑` or `W` | Previous response |
| `↓` or `S` | Next response |
| `Enter` or `Space` | Choose the response |
| `1` to `9` | Choose that response |

## Debug and testing

| Key | Action |
| --- | --- |
| `Shift+W` | Show the walkable area, obstacles and current route |
| `Shift+L` | Show the light zones |
| `Shift+N` | Walk a random NPC to a random nearby spot |
| `Shift+M` | Walk Maya to (500, 650) on the street |
| `Shift+B` | Walk the bouncer to (600, 680) on the street |
| `Shift+D` | Log the dialogue flags to the console |
