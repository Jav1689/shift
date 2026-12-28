# Shift

Shift is a four-lane keyboard rhythm game. Each lane has a plain note and an FX-modified note. Hold the modifier before you hit an orange note, and release that side's modifier for a white note. Both sides can be modified at once.

| Input | Left hand | Right hand |
| --- | --- | --- |
| Lane keys | Q (A), W (B) | O (C), P (D) |
| Modifier | Left Alt | Right Alt |

Open **Controls** to test or remap all six inputs. For a GAMO2 FAUCETWO Portable Edition, hold **Start + FX-L + FX-R + BT-C** for more than three seconds to switch to keyboard-only mode, then bind the four BT and two FX buttons in Shift. [GAMO2 mode instructions](https://www.gamo2.com/en/product/FAUCETWO-Portable-Edition/)

First Shift is a 32-second, 120 BPM metronome chart. It starts with plain notes, introduces each FX side, and ends by mixing them. The clear gauge starts at 50%. Finish at 70% or higher to clear the chart.

**Scroll speed** uses osu!mania lazer’s 1.0–40.0 scale. The buttons move one point at a time, and the field takes tenths. Travel time is 11,485 ms divided by the speed, so 8.0 gives about 1.44 seconds. Shift remembers the selected speed. [osu!mania scroll calculation](https://github.com/ppy/osu/blob/master/osu.Game.Rulesets.Mania/UI/DrawableManiaRuleset.cs)

## Judgment windows

| Judgment | Timing from the hit line |
| --- | --- |
| Perfect | Up to 45 ms early or late |
| Great | More than 45 ms and up to 90 ms early or late |
| Good | More than 90 ms and up to 135 ms early or late |
| Wrong FX | Within 135 ms with the wrong modifier state |
| Miss | The note passes 135 ms late without a judgment |

Fast or Late appears on scored hits more than 5 ms away from the center of the hit window.

## Run locally

Serve the repository root and open [http://localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000
```

Run the judgment and chart checks with Node.js.

```sh
node --test game/rules.test.mjs game/scroll-speed.test.mjs
```

## Next up

- Add a dedicated settings menu for key bindings, scroll speed, and audio.
