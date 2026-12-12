# Mobile Drawing Studio layout proposal

Status: proposed for owner review. The current native Studio has an app bar, bounded vertical controls with a horizontally scrolling toolbar, and an expanding canvas. In a full-height phone viewport, the brush settings, tool actions, save state and lesson text currently compete for space above the artwork. The owner reported a portrait failure. No failure screenshot or actual viewport measurements were available at review. The compact regression fixture does not establish handset usability.

## Proposed layout

- Keep a compact top bar with Back, project name, save/recovery status and export.
- Give the canvas the remaining safe-area space. Use a bottom toolbar in portrait with Brush, Eraser, color, Layers, Undo and Redo, and a labelled View action for explicit zoom, pan and reset.
- Expose brush width, opacity and color in an expandable sheet with visible current values. Keep layer selection, visibility, opacity and order in the Layers sheet, with a compact active-layer indicator.
- In landscape, evaluate a side toolbar if a bottom row leaves too little usable canvas. Keep controls clear of the notch and home indicator and preserve the document-space viewport anchor when rotating where practical.
- Preserve accessible names, visible states, reachable targets, and predictable focus entry/return when panels open. Keep a button-based alternative to pinch. Preserve the desktop web layout and its current focus order.

Review actual portrait and landscape measurements before selecting a layout. Compare usable canvas extent, control reachability under larger text, labels and VoiceOver, safe-area clearance, and no unintended marks when switching tool panels. The current work adds diagnostics and regression fixtures. It leaves this larger UI change open.

## Evidence needed to diagnose the reported failures

Capture the failing portrait frame plus a landscape frame with both the initial Studio view and scrolled tools. Record the exact visible clipping or lost interaction. Capture Flutter physical viewport, DPR, safe-area padding and available canvas using the debug-only Studio trace. Representative tests use 402 × 874 and 874 × 402 logical pixels with simulated safe areas. The existing compact test remains. Actual iPhone simulator dimensions are pending.

Run the simulated two-contact gesture over the canvas and compare it with the on-screen controls and, separately, a trackpad pinch. Two overlapping touch contacts produce separate touch events and a contact count of two. Pinch should then cancel preview ink and change the viewport without changing the document. A trackpad pan/zoom event is a different delivery path and this implementation currently observes it only in diagnostic mode. No second delivered touch is a simulator/input limitation for that attempt. Two delivered contacts with no viewport change warrant an application investigation. Neither path provides physical touch acceptance. End both contacts before checking that a subsequent stroke commits.
