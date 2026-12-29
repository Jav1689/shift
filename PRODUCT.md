# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

HTML, CSS, JavaScript, and the Web Audio API. Deploy the browser build to GitHub Pages.

## Users

People visiting the Shift GitHub repository who want to try a small desktop rhythm game. Players use a physical keyboard or a six-button Voltex-style controller in keyboard mode.

## Product Purpose

Shift is a small rhythm game and a playable GitHub portfolio project. The first release should let a repository visitor follow a link and play in a desktop browser.

## Positioning

Four lanes carry eight tap-note types. The four BT inputs each play one lane. Holding FX-L changes how the A and B lanes are judged, and holding FX-R does the same for C and D.

## Capabilities and Constraints

- Use six keyboard inputs for gameplay on desktop. The controller's knobs and Start button are outside gameplay scope.
- A modified note requires its FX input to be held before the BT press. Judge each lane against its own side's FX state at the time of the BT press.
- The first chart teaches plain notes, introduces each FX key, then mixes the two sides.
- Default keyboard inputs are Q/W for A/B and O/P for C/D. Left Alt is FX-L and Right Alt is FX-R. Players can rebind the six inputs for their keyboard or controller.
- Keep the first release small enough to build and share as a portfolio project.
- Start opens song select, where players can preview local audio and launch a chart or the metronome practice. A completed run shows score, accuracy, best combo, clear gauge, and the judgment counts, with actions to replay or return to the menu.
- Use the osu!mania lazer 1.0–40.0 visual scroll scale and keep note timing independent of the scroll setting.
- Scoring and track selection beyond the first practice chart are open decisions.

## Brand Commitments

The gameplay screen uses a familiar four-lane arcade layout. The playfield uses fixed gameplay coordinates and scales as a unit when the browser window is too small to display it at full size. The song panel and score panel sit near opposite desktop edges, leaving room for the orange FX warning rails. The vertical clear gauge extends the right edge of the playfield frame. Track artwork tints the charcoal backdrop. Orange notes carry a small center dash and require FX. The playfield has no lane divider lines, note legend, or printed key labels. DJMAX RESPECT V and PLATiNA :: LAB set the craft and readability references.

## Product Principles

- Keep the first release focused on a small playable experience.
- Make the game easy to try from the GitHub repository.
- Treat the desktop keyboard as the primary input when choosing how the game plays.
