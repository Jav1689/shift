---
name: Shift
description: A dark arcade playfield for four lanes and two FX inputs.
colors:
  ground: "#11151f"
  field: "#090e16"
  raised: "#1d2635"
  line: "#303a4b"
  ink: "#f2f6ff"
  muted: "#a4b2c8"
  blue: "#96d9ff"
  blue-strong: "#5ca9e7"
  fx-note: "#ed8327"
  fx-cue: "#ffba70"
  judge-perfect: "#a3e6ff"
  judge-great: "#ffd687"
  judge-good: "#b0df8e"
  judge-wrong-fx: "#dfbcff"
  judge-miss: "#ff9fb6"
  cover-light: "#dceeff"
  cover-accent: "#8dd6ff"
  cover-mid: "#2c5c82"
  cover-dark: "#11213a"
typography:
  wordmark:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, sans-serif"
    fontSize: "clamp(3.6rem, 10vw, 5.8rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  score:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, sans-serif"
    fontSize: "clamp(1.9rem, 3.6vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
  combo:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, sans-serif"
    fontSize: "5rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
  track-title:
    fontFamily: "Bahnschrift, Segoe UI, sans-serif"
    fontSize: "clamp(1.2rem, 2vw, 1.65rem)"
    fontWeight: 700
    letterSpacing: "-0.025em"
  action:
    fontFamily: "Bahnschrift, Segoe UI, sans-serif"
    fontSize: "0.92rem"
    fontWeight: 650
  metadata:
    fontFamily: "Bahnschrift, Segoe UI, sans-serif"
    fontSize: "0.86rem"
rounded:
  note: "3px"
  inset: "4px"
  control: "5px"
  stage: "5px"
  dialog: "10px"
spacing:
  pair: "8px"
  cabinet-edge: "12px"
  dialog-inset: "24px"
components:
  button-primary:
    backgroundColor: "{colors.blue}"
    textColor: "#102038"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "9px 14px"
  button-primary-hover:
    backgroundColor: "#c2ebff"
  button-secondary:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "9px 14px"
  button-secondary-hover:
    backgroundColor: "#2a384d"
  button-metronome:
    backgroundColor: "transparent"
    textColor: "{colors.muted}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "9px 0"
  binding-button:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    typography: "{typography.action}"
    rounded: "{rounded.control}"
    padding: "9px 10px"
  note:
    backgroundColor: "{colors.ink}"
    rounded: "{rounded.note}"
    height: "30px"
  note-shifted:
    backgroundColor: "{colors.fx-note}"
    rounded: "{rounded.note}"
    height: "35px"
  stage:
    backgroundColor: "{colors.field}"
    rounded: "{rounded.stage}"
  gauge:
    backgroundColor: "#152235"
    width: "16px"
  fx-indicator:
    backgroundColor: "#111a28"
    textColor: "{colors.muted}"
  fx-indicator-held:
    backgroundColor: "{colors.blue}"
    textColor: "#102038"
  cover:
    rounded: "{rounded.inset}"
  controls-dialog:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.dialog}"
---

# Design System: Shift

## Overview

**Creative North Star: "Arcade Cabinet"**

A tall, fixed-size highway anchors the screen. Four equal lanes share a continuous charcoal surface, and thick white and orange bars give the playfield its rhythm. A raised steel frame surrounds the field and extends around the clear gauge.

The track supplies a muted tint to the room around the highway. Compact framed song and judgment panels leave open space for conspicuous FX warnings. Bold condensed numerals give the live score and combo a clear silhouette.

**Key Characteristics**

- Fixed-size steel-framed highway with one timing line.
- White plain notes and orange FX notes with a center dash.
- Muted track-colored ambient light behind the cabinet.
- Condensed, tabular score and combo readouts.

## Colors

### Primary

- **Ice blue** accents progress, focus and the practice action.
- **FX orange** colors modified notes, and lighter orange colors the matching held indicators and warning rails.
- **Gauge blue** carries the meter below its clear threshold. Ice blue takes over once the run clears.

### Secondary

- **Judgment colors** match across the live text and breakdown. Perfect is icy cyan, Great is gold, Good is green, Wrong FX is lavender, and Miss is rose.
- **Cover light, accent, mid and dark** form the cover palette. The accent, mid and dark values also tint the surrounding page.

### Neutral

- **Ground, field and raised** are the cabinet base, stage base and raised control fill.
- **Ink, muted and line** carry notes and primary text, secondary labels and structural rules.

**The Shared FX Color Rule.** Use orange for modified notes on both sides. The center dash distinguishes the note type. Lane position and the matching warning rail identify the hand.

## Typography

Barlow Semi Condensed is self-hosted at weights 700 and 800 for the wordmark and live numerals. Bahnschrift, with Segoe UI as fallback, carries track titles, interface copy and labels.

- **Wordmark** uses weight 800, tight tracking and a 0.9 line height on the main menu.
- **Score and combo** use tabular digits so the readouts retain their alignment as values change. The score uses weight 700. The combo uses a larger mint number at weight 800 beneath a compact uppercase label.
- **Track title** uses a fluid bold ramp. Actions use 0.92rem type, and track fact labels use 0.86rem.

## Layout

The cabinet spans the desktop. The stage uses a 512 × 840px reference size, with a 41px clear-gauge rail attached to its right edge. The frame scales as a unit to fit smaller viewports. The song and controls sit near the left edge, and the score and judgments sit near the right edge, leaving open margins for the warning rails.

At 1020px and below, the scoreboard moves beneath the track and the FX cues sit along the edge of the field. At 520px and below, the order is compact track strip, play area, then scoreboard. The fit calculation uses the available play area width and browser height.

## Elevation & Depth

Depth comes from the track-lit backdrop, the double rim and small shadows tied to gameplay feedback. The background drifts on a 24-second alternating ease-in-out loop and holds still when reduced motion is requested.

**Shadow Vocabulary**

- The 8px cyan judgment line has a dark edge and a glow (`0 2px 12px #79d0ff88`) to mark the timing reference.
- Inset lane light distinguishes a held FX, a pressed lane and the two states together.
- Dark readout shadows hold combo and judgment text over moving notes.

## Shapes

The steel frame uses 5px outer corners. Notes use 3px corners, controls use 5px corners, and the modal uses a 10px radius. A modified bar is taller and has a short, dark dash centered within its uninterrupted face.

## Components

- **Playfield.** The field has a charcoal gradient, pale rails, four receptors, and a bright cyan judgment line. Center the combo at 23% of the field and hide it a second after the last successful hit or when the combo breaks. Place the judgment at about 70% of the field, with a smaller Fast or Late caption underneath. A successful hit briefly brightens its lane. Combo and judgment text react briefly to new hits, and a soft background streak marks each 100-combo milestone. An orange gradient pulses outward from the matching edge whenever an FX note is approaching, including while its key is held. Reduced motion keeps the warnings steady.
- **Clear gauge.** A slim vertical meter fills from the bottom within the right rail. A tick marks 70%, with the current percentage below the bar.
- **Song panel.** The compact framed panel pairs the square cover with title, artist, tempo and the four-key mode. Scroll speed shows the 1.0–40.0 speed value and its travel time in milliseconds.
- **Score and breakdown.** A framed panel holds the large score, color-coded judgment rows, and an accuracy total. Judgment labels and the live readout use the same colors.
- **Actions.** The primary practice button is blue. Secondary actions use a raised navy fill and outline, and the metronome is a quiet text toggle. Shared controls use 42px minimum height by default and a 2px ice-blue focus outline. Hover brightens their assigned fill or text. Disabled buttons drop to 55% opacity.
- **Controls dialog.** The dialog uses a dim backdrop, a thin border and 24px inner padding. The binding map places A through D in a four-column row, then spans each FX button across its two lanes. A held or listening binding gains an ice-blue border and label.
- **Main menu and results.** The main menu centers the wordmark above stacked Start and Settings buttons. Results center a framed panel with clear status, run stats, and the playfield’s color-coded judgment rows.
- **Song select.** The desktop layout places the selected cover, chart details, and local leaderboard on the left and the searchable scrolling song library on the right. Each song row carries a square cover, title, artist, and level. Warm charcoal panels frame the screen. The orange selection border and play button identify the current chart and primary action. A bottom bar keeps playback and audio controls accessible. On narrow screens, the library sits above chart details and scores.

## Do's and Don'ts

### Do

- **Do** keep the clear gauge immediately beside the playfield and its threshold at 70%.
- **Do** align combo and judgment around the upper quarter and lower third of the highway.
- **Do** use the shared orange accent for the FX notes on either hand.

### Don't

- **Don't** add lane dividers, a note legend, or printed key labels in the highway.
- **Don't** animate the track lighting when reduced motion is requested.
