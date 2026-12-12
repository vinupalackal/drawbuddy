# Spec Delta

## Purpose
Tells the child exactly which tools and colors to gather before starting, with substitutes for what the family actually has at home.

## ADDED Requirements

### Requirement: Materials checklist before starting
Every lesson SHALL show a "What you need" checklist before step 1, listing paper (type and size), pencil grade (e.g. HB for sketching, 2B/4B for shading), eraser, sharpener, and the coloring medium (crayons, colored pencils, markers, oil pastels, watercolor or "pencil only").

#### Scenario: Tick off items
- **WHEN** the child taps each item as they gather it
- **THEN** each item gets a check mark and "I have everything!" becomes enabled

### Requirement: Color palette with swatches
For colored lessons, the checklist SHALL show the exact color swatches needed with plain names ("sky blue", "light brown") and a count, and SHALL tie each color to the step where it is used.

#### Scenario: Color reminder in step
- **WHEN** the child reaches the coloring step for the fur
- **THEN** the step shows the "light brown" swatch from the checklist

### Requirement: My art box and substitutions
The app SHALL let the family record which materials they own ("My art box") and SHALL adapt checklists to those materials, suggesting substitutes when something is missing.

#### Scenario: No watercolors at home
- **WHEN** a lesson calls for watercolor and the art box has only colored pencils
- **THEN** the checklist switches to colored pencils and adjusts the coloring steps' tips

#### Scenario: Missing a color
- **WHEN** the lesson needs orange and the art box has no orange
- **THEN** the app suggests layering yellow then red lightly

### Requirement: Material tips
Each material SHALL have a short "how to hold / how to use" tip (light pressure for guide lines, sharpening, keeping markers capped), available by tapping the item.

#### Scenario: Pencil tip
- **WHEN** the child taps "HB pencil"
- **THEN** a tip with an animation shows holding the pencil far back for light guide lines
