# Shift

Shift is a four-lane keyboard rhythm game. Each lane has a plain note and an FX-modified note. Hold the modifier before you hit an orange note, and release that side's modifier for a white note. Both sides can be modified at once.

| Input | Left hand | Right hand |
| --- | --- | --- |
| Lane keys | Q (A), W (B) | O (C), P (D) |
| Modifier | Left Alt | Right Alt |

Open **Controls** to test or remap all six inputs.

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

## Tera I/O

Choose **Tera I/O** from the main menu to play Camellia’s ten album tracks. The local preview loads the supplied recordings from `local-audio/tera-io/`. To attach files in your browser, import the album together or choose an audio file for a single track. [Album credits](https://cametek.bandcamp.com/album/tera-i-o)

Select **Flamewall → Play chart** to play the first two minutes with your local copy of the track. The chart targets roughly 2★ by feel. It introduces one FX side at a time, then trades short left and right phrases before a few chords that use both modifiers.

## Run locally

Serve the repository root and open [http://localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

