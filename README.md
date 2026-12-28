# Shift

Shift is a four-lane keyboard rhythm game. Each lane has a plain note and an FX-modified note. Hold the modifier before you hit a blue note, and release that side's modifier for a white note. Both sides can be modified at once.

| Input | Left hand | Right hand |
| --- | --- | --- |
| Lane keys | Q (A), W (B) | O (C), P (D) |
| Modifier | Left Alt | Right Alt |

Open **Controls** to test or remap all six inputs. For a GAMO2 FAUCETWO Portable Edition, hold **Start + FX-L + FX-R + BT-C** for more than three seconds to switch to keyboard-only mode, then bind the four BT and two FX buttons in Shift. [GAMO2 mode instructions](https://www.gamo2.com/en/product/FAUCETWO-Portable-Edition/)

First Shift is a 32-second, 120 BPM metronome chart. It starts with plain notes, introduces each FX side, and ends by mixing them. The clear gauge starts at 50%. Finish at 70% or higher to clear the chart.

## Run locally

Serve the repository root and open [http://localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000
```

Run the judgment and chart checks with Node.js.

```sh
node --test game/rules.test.mjs
```
