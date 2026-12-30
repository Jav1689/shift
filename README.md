# Shift

Shift is a four-lane keyboard rhythm game. Each lane has a plain note and an FX-modified note. Hold the modifier before you hit an orange note, and release that side's modifier for a white note. Both sides can be modified at once.
https://jav1689.github.io/shift/
| Input | Left hand | Right hand |
| --- | --- | --- |
| Lane keys | Q (A), W (B) | O (C), P (D) |
| Modifier | Left Alt | Right Alt |

For long notes, press at the head and release the lane key when the tail reaches the judgement line. The less accurate of the two inputs determines one judgement. Releasing more than 135 ms early or late counts as a miss. Keep the matching FX key down throughout an orange hold and off throughout a white hold. The opposite hand can switch FX independently.

Press the backtick key (`` ` ``) to retry the current chart from the beginning. Open **Controls** to test or remap the lane, FX, and retry keys.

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

## Grades and local scores

SS requires all Perfect hits. S starts at 95% accuracy, A at 90%, B at 80%, and C at 70%. Lower accuracy earns D. [osu!mania lazer grade thresholds](https://osu.ppy.sh/wiki/en/Help_centre/Upgrading_to_lazer#differences-in-grading-systems)

Song select shows the ten best finished runs for the selected chart, ordered by score and then best combo. The browser saves scores locally. Quitting or retrying halfway through a chart does not submit that run.

## Songs and audio

Choose **Start** and search by title, artist, or album. Hover or use the arrow keys to preview a track. Click once to lock the selection, then choose **Easy** or **Standard** and press Enter to play. Click **Unlock selection** to restore hover previews. Each difficulty has its own local leaderboard. **Settings** controls menu and preview volume.

Easy targets 2★ and Standard targets 3★. Select **LN** on any song for a separate long-note chart with overlapping holds, paired releases and taps while holding another lane. Estimates include hold timing but exclude the extra coordination needed for FX. The charts follow the [osu!mania mapping guide](https://osu.ppy.sh/wiki/en/Guides/osu%21mania_mapping_guide) for sustained sounds and spacing around releases.

## Run locally

Serve the repository root and open [http://localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

