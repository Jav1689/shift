# Shift

Shift is a desktop rhythm game with four lanes and eight note types. Each hand plays two lanes and has its own FX key. On the leftmost lane, a white note takes **Q** and an orange note takes **Left Alt + Q**. While your left hand holds FX, your right hand can keep playing white notes.

**[Play Shift in your browser](https://jav1689.github.io/shift/)**

## First game

Choose **Start → First Shift → Play chart** for a short metronome tutorial. It starts with plain notes, introduces each FX key, then mixes both hands. Orange light beside the playfield tells you which side needs FX next.

| Action | Left hand | Right hand |
| --- | --- | --- |
| Hit a lane | Q · W (A · B) | O · P (C · D) |
| Hold FX for orange notes | Left Alt | Right Alt |

Hold the matching FX key **before** pressing an orange note. Release FX before pressing a white note on that side. For a long note, press when its head reaches the judgement line, keep that hand’s FX state steady, and release the lane key when the tail reaches the line.

Press **backtick** to restart. Open **Settings** from the main menu or song select to test or remap the lane, FX and retry keys. A controller in keyboard mode can use its four BT buttons for lanes A–D and its two FX buttons for the modifiers.

Set **Scroll speed** between 1.0 and 40.0 in steps of 0.1. Higher values give notes less time to travel down the playfield. Changes made in Settings or on the playfield carry over to the next song and are saved in your browser.

## Songs and charts

Song select includes ten tracks from Camellia’s *Tera I/O* and Dimrain47’s *At the Speed of Light*. Choose a difficulty above the list to see each song’s rating for that chart. Hover to preview the bundled audio, click once to lock a song, then press **Enter** to play.

| Chart | What to expect |
| --- | --- |
| Easy · around 2★ | Spaced holds, single notes and occasional chords. |
| Expert · around 3★ | Denser rhythms and longer FX phrases. |
| Master · 3.27–3.67★ | Extra chord accents layered over Expert timing and FX phrases. |
| LN · long notes | Overlapping holds, paired releases and taps with a finger already held down. |

Expert carries over your scores from the former Standard charts. Master has a separate leaderboard for each song. *Flamewall* also has its **Original** chart. Star estimates measure four-lane timing. Switching FX adds another coordination challenge.

## Timing and scores

| Judgement | Distance from the hit line | Points |
| --- | --- | ---: |
| Perfect | Within 45 ms | 1,000 |
| Great | Over 45 ms through 90 ms | 700 |
| Good | Over 90 ms through 135 ms | 350 |

A long note earns one judgement from the less accurate of its press and release. **Wrong FX** and **Miss** score zero and break combo. Finish with the clear gauge at **70%** or higher to clear the chart.

Each chart keeps its ten best finished runs in your browser. **SS** takes all Perfects. **S** starts at 95% accuracy, **A** at 90%, **B** at 80% and **C** at 70%. Lower accuracy earns **D**.

## Run locally

Shift uses HTML, CSS and JavaScript. From the repository root, start a static server with Python 3, then open [localhost:8000](http://localhost:8000/).

~~~sh
python -m http.server 8000 --bind 127.0.0.1
~~~

Bundled audio lives in [local-audio](./local-audio/). You can also use **Audio files → Import audio files** in song select to match your own recordings to the charts.

Run the tests with Node.js from the same directory.

~~~sh
node --test game/*.test.mjs
~~~
