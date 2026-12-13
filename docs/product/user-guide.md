# Draw Buddy user guide

Draw Buddy stores guest work locally. Drawing, lessons, coloring and
tracing work without an account or an AI service. See
[platform support and acceptance limits](../architecture/design.md#current-flutter-application)
before relying on a particular device.

## Draw and save

1. Choose **Free Drawing Studio** to create an **Untitled** project on a
   supported local-storage target. Or choose **My Projects → New project**
   to name it first. Use **Rename** from the project menu later.
2. Select **Brush** or **Eraser**, choose a color, and adjust brush width or
   opacity. Use **Undo**, **Redo** and **Layers** to manage changes. On
   narrow displays, scroll the controls to reach more tools.
3. Use **Zoom in**, **Zoom out**, pan controls or **Reset view** to move
   around the canvas. Viewport changes leave the drawing itself in place.
4. Wait for **Saved** before leaving. Return through **My Projects** to
   reopen the drawing. If **Save failed** appears, keep the drawing open
   while you retry or export a copy.

## Learn, color, trace and print

- **Learn to Draw**, **Coloring Studio**, **Tracing Studio**, and
  **Content Library** open bundled activities. Select an activity and use
  **Start practice**. A supported local repository creates a project for
  the attempt. Existing attempts reopen from **My Projects**.
- Guided activities can advance a step and show or hide a reference.
  The guide remains separate from editable drawing layers.
- **Paper Companion** opens the printable worksheet. Use **Download
  printable worksheet**, then print or share through the system or browser.

## Export, import and recover

- **Export image** offers PNG and JPEG. PNG preserves transparency where
  appropriate. JPEG uses opaque white. Both export the full canvas without
  lesson guides.
- **Export editable backup** produces a .drawbuddy file with editable
  strokes and layers. **My Projects → Import backup** restores it as a
  separate project.
- **Backup and Recovery** opens the project list. If a valid predecessor is
  available after damage, Studio opens it read-only. Export the recovered
  revision or make a separate copy from **My Projects**.
- If another editor holds the writer lease, the project can open read-only.
  Close the writer and reopen after the lease is released or expires.

## Keep a copy

Browser storage is separated by browser, profile and site address,
including port. Native work is stored inside the installed app. Export
editable backups before clearing site data, uninstalling or changing devices.
Native core editing uses local resources. Web offline use requires prior
successful provisioning.

[Editable workflow diagrams](user-interactions.md) · [Platform and build guide](../../app/README.md)
