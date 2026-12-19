# Indian Monsoon whiteboard: After Effects project builder

`build_indian_monsoon_whiteboard.jsx` builds the whole 9-minute whiteboard lesson as an **editable After Effects project**. It has the same 16 pages, the same layout, and the same timing as the narration.

## How to run it

1. Install the font **assets/PatrickHand-Regular.ttf** (double-click it, then click Install). Restart After Effects if it was open.
2. In After Effects (CC 2019 or newer): **Edit > Preferences > Scripting & Expressions**, tick *Allow Scripts to Write Files and Access Network*.
3. **File > Scripts > Run Script File…** and choose `build_indian_monsoon_whiteboard.jsx`. Keep the `assets` folder next to it.
4. Wait for the "built" message. It takes a few minutes: there are about 720 layers and 13,700 keyframes. The project opens on **MAIN · Indian Monsoon Whiteboard**.

## What you get

```
Indian Monsoon Whiteboard/
  MAIN · Indian Monsoon Whiteboard   1920x1080, 24 fps, 9:07 (with 4 s end card)
    Wall, Whiteboard frame (shape, drop shadow), Marker tray
    BOARD · all pages                 the board, clipped to 1800x860
    CC 001 … CC 203                   captions: live text, the spoken word turns blue
    Modus & Raison logo, Fade in/out, End card (logo + SUBSCRIBE FOR MORE)
    Soundtrack (narration + music)
  BOARD · all pages
    Focus Camera (zoom off by default)   null, parent of every page
    PAGE 01 hook … PAGE 16 outro         each fades in over the last page
    Attention Spotlight                  soft white wash outside the area being written
  Pages/PAGE 01 hook … PAGE 16 outro
    001 text · …    live text layer, revealed left to right (Text Animator "Handwriting reveal")
    002 stroke / sketch / arrow   shape layer, drawn on with Trim Paths
    001 highlight   yellow marker swipe (Multiply) behind titles and big words
    Marker (pen)    shape-layer marker that travels to each item and follows the tip while it writes or draws
```

## Editing

| To change… | Do this |
|---|---|
| A word or number | Edit the text layer in its PAGE comp. The reveal adapts by itself because it works in percentages. |
| When something appears | Open the layer's *Handwriting reveal > Range Selector > Start* keys (text) or *Trim Paths > End* keys (shapes) and slide them. The layer's in-point is only for tidiness. |
| Drawing speed | Move the two keys of a stroke closer together or further apart. |
| Colours, widths | Shape layer *Stroke* (colour, width, round caps); text layer *Fill*. |
| A highlight | Its *Stroke Width* sets the marker thickness and its *Trim Paths* keys set the swipe. Delete the layer if you don't want it. |
| Guided attention | **Attention Spotlight**: *Dim amount (%)* sets the wash (0 turns it off). The *Focus area* mask keys follow the pen, glide in 0.35 s, and open to the whole board for a recap at the end of each page. |
| Camera moves | **Focus Camera > Zoom to focus** (checkbox) turns on gentle zooms into the area being written. It is off by default so the whole board always stays in frame. The keys are on the null's Position and Scale. |
| Marker path | *Marker (pen) > Position* keys, one per sample along each stroke or word. Its colour has hold keys. |

## Notes

- Coordinates are board pixels: PAGE comps are 1800x860, and the BOARD sits at x 60, y 30 in MAIN, the same layout as the rendered video.
- The handwriting reveal goes character by character, and the pen follows the measured width of each line in Patrick Hand. If you change the font, re-time the pen if needed.
- `board_data.json` holds every page's items, timings, pen and spotlight keys. It is regenerated from the Remotion source with `video/scripts/ae/export_entry.ts` and `video/scripts/ae/build_wb_ae.mjs`.
- `preview_first_3_pages.mp4` shows the highlights and the spotlight on the first three pages (rendered from the same data in Remotion, not in After Effects).
- Patrick Hand is under the SIL Open Font License (assets/PatrickHand-OFL.txt).
