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
  bad: "#ffb2bd"
  cover-light: "#dceeff"
  cover-accent: "#8dd6ff"
  cover-mid: "#2c5c82"
  cover-dark: "#11213a"
typography:
  wordmark:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, sans-serif"
    fontSize: "clamp(2rem, 3.5vw, 3.15rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.035em"
  score:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, sans-serif"
    fontSize: "clamp(1.9rem, 4vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.025em"
  combo:
    fontFamily: "Barlow Semi Condensed, Bahnschrift, Segoe UI, sans-serif"
    fontSize: "clamp(1.45rem, 3.4vw, 2.65rem)"
    fontWeight: 700
    lineHeight: 1.05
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
  note: "2px"
  inset: "4px"
  control: "5px"
  stage: "8px"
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
    height: "12px"
  note-shifted:
    backgroundColor: "{colors.blue}"
    rounded: "{rounded.note}"
    height: "15px"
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

A tall, framed highway anchors the screen. Four equal lanes share a continuous navy surface, and shallow white and blue bars give the playfield its rhythm. A single bright hit line sets the timing reference.

The track supplies the color of the room around the highway. Muted labels and thin rules keep the surrounding controls and readouts easy to scan, and bold condensed numerals give the live score and combo a clear silhouette.

**Key Characteristics**

- Full-height framed highway with one timing line.
- White plain notes and ice-blue FX notes.
- Track-colored ambient light behind the cabinet.
- Condensed, tabular score and combo readouts.

## Colors

### Primary

- **Ice blue** is the accent for modified notes, held FX, positive live feedback, progress, focus and the practice action.
- **Gauge blue** carries the meter below its clear threshold. Ice blue takes over once the run clears.

### Secondary

- **Error pink** marks misses and wrong-FX judgments in the playfield and recent breakdown rows.
- **Cover light, accent, mid and dark** form the cover palette. The accent, mid and dark values also tint the surrounding page.

### Neutral

- **Ground, field and raised** are the cabinet base, stage base and raised control fill.
- **Ink, muted and line** carry notes and primary text, secondary labels and structural rules.

**The Shared FX Color Rule.** Use ice blue for modified notes on both sides. Lane position and the matching FX bar identify the hand.

## Typography

Barlow Semi Condensed is self-hosted at weights 700 and 800 for the wordmark and live numerals. Bahnschrift, with Segoe UI as fallback, carries track titles, interface copy and labels.

- **Wordmark** uses the 800 weight, tight tracking and a 0.9 line height.
- **Score and combo** use weight 700 and tabular digits so the readouts retain their alignment as values change.
- **Track title** uses a fluid bold ramp. Actions use 0.92rem type, and track fact labels use 0.86rem.

## Layout

The cabinet tops out at 1420px. On desktop, the track and controls sit left of the stage. The stage and gauge share a sticky play area with a 12px inset at each end of the viewport, a 47px gauge column and an 8px gap. Score and judgments sit on the outside right.

At 850px and below, the scoreboard moves underneath the track to the left of the stage. At 490px and below, the order is compact track strip, play area, then a two-column scoreboard. The gauge column narrows to 30px and stays alongside the stage.

## Elevation & Depth

Depth comes from the track-lit backdrop, the double rim and small shadows tied to gameplay feedback. The background drifts on a 24-second alternating ease-in-out loop and holds still when reduced motion is requested.

**Shadow Vocabulary**

- Hit line glow (`0 2px 11px #9cbde47d`) marks the timing reference.
- Inset lane light distinguishes a held FX, a pressed lane and the two states together.
- Dark readout shadows hold combo and judgment text over moving notes.

## Shapes

The 8px outer stage radius surrounds a 4px inset rim. Notes use 2px corners, controls use 5px corners, and the modal uses a 10px radius. Keep note bars wider than they are tall. A modified bar gains height and a single thin highlight.

## Components

- **Playfield.** The stage has a continuous navy gradient, a 2px outer rim and a 1px inset rim. Center the combo at the top. Anchor the 2px hit line to the bottom of the highway and place judgments above it. Pair the FX status bars below the line, with the held side filled in blue.
- **Clear gauge.** A slim vertical meter fills from the bottom. An ink tick marks 70%, with the current percentage below the bar. The compact layout drops the number beside the tick and retains the marker.
- **Track cover.** The square has four skewed bars over a diagonal two-stop gradient. Use its palette for the backdrop.
- **Score and breakdown.** Pair the large score with a ruled accuracy block. Judgment rows use baseline-aligned labels and counts. The most recent judgment takes ice blue or error pink.
- **Actions.** The primary practice button is blue. Secondary actions use a raised navy fill and outline, and the metronome is a quiet text toggle. Shared controls use 42px minimum height by default and a 2px ice-blue focus outline. Hover brightens their assigned fill or text. Disabled buttons drop to 55% opacity.
- **Controls dialog.** The dialog uses a dim backdrop, a thin border and 24px inner padding. The binding map places A through D in a four-column row, then spans each FX button across its two lanes. A held or listening binding gains an ice-blue border and label.

## Do's and Don'ts

### Do

- **Do** keep the clear gauge immediately beside the playfield and its threshold at 70%.
- **Do** keep combo centered at the top of the highway and judgments above the hit line.
- **Do** use the shared ice-blue accent for the FX notes on either hand.

### Don't

- **Don't** add lane dividers, a note legend, or printed key labels in the highway.
- **Don't** animate the track lighting when reduced motion is requested.
