# Spec Delta

## Purpose
Supports the grid method: the reference and every step are shown divided into equal squares so the child can draw a matching grid on paper and copy the picture one box at a time, which makes proportions much easier.

## ADDED Requirements

### Requirement: Square grid overlay
The app SHALL offer a "Boxes" toggle that overlays a grid of equal squares on the finished drawing preview and on every step picture. Cells MUST be perfect squares on every screen size; if the picture is not the grid's shape, the app SHALL pad it with blank margin rather than stretch it.

#### Scenario: Turn on boxes
- **WHEN** the child taps "Boxes" on a step
- **THEN** a square grid appears over the step picture and stays on for the rest of the lesson

#### Scenario: Non-square picture
- **WHEN** the reference is a tall portrait photo
- **THEN** the grid cells stay square and blank margin is added at the sides instead of distorting the picture

### Requirement: Grid size choice
The child or parent SHALL choose the grid size from presets (2×2, 3×3, 4×4, 6×6, 8×8, 10×10) or by box size on paper (1 cm, 2 cm, 3 cm, ½ inch, 1 inch). The default SHALL follow the age band and difficulty (bigger boxes for younger children and Easy lessons).

#### Scenario: Paper-based grid
- **WHEN** the parent selects "Letter paper, 1-inch boxes"
- **THEN** the grid becomes 7 × 9 boxes that fit a letter-size page with margins

#### Scenario: Default for young child
- **WHEN** a 6–8 age-band child starts an Easy lesson with boxes on
- **THEN** a 3×3 grid is suggested

### Requirement: Box labels
Grid rows SHALL be labelled with letters and columns with numbers (A1, B3…), shown on the screen edges and readable aloud, so the child can match a box on screen to the same box on paper.

#### Scenario: Read box name
- **WHEN** the child taps a box
- **THEN** the box highlights and the app says "Box B3"

### Requirement: Box-by-box mode
The app SHALL offer a box-by-box mode that zooms into one box at a time with its neighbours dimmed, with "next box" and "previous box" controls, moving in reading order (left to right, top to bottom), and SHALL skip boxes that contain no lines in the current step.

#### Scenario: Step through boxes
- **WHEN** box-by-box mode is on and the child taps "Next box"
- **THEN** the view zooms to the next box with lines in it and highlights its label on the paper diagram

#### Scenario: Empty box skipped
- **WHEN** the next box in order has no lines for this step
- **THEN** it is skipped automatically

### Requirement: Draw-the-grid step
When boxes are on, the lesson SHALL add a step 0 that shows how to draw the matching grid lightly on paper with a ruler and pencil (or use a printed grid sheet), and the materials checklist SHALL add a ruler. A final clean-up step SHALL remind the child to erase the grid lines before coloring, unless the medium cannot be erased (then the grid step SHALL recommend a printed grid under thin paper or very light lines).

#### Scenario: Grid step added
- **WHEN** boxes are turned on before starting
- **THEN** step 0 "Draw your boxes" appears and "Ruler" is added to the materials list

#### Scenario: Watercolor with grid
- **WHEN** boxes are on for a watercolor lesson
- **THEN** step 0 recommends very light pencil lines and the clean-up step erases them before painting

### Requirement: Printable grid sheets
The app SHALL generate a printable PDF with an empty grid matching the chosen size and paper, and optionally a second page with the reference picture on the same grid.

#### Scenario: Print grid sheet
- **WHEN** the parent taps "Print grid sheet" for a 6×6 lesson on A4
- **THEN** a PDF with an empty 6×6 grid sized to A4 and the gridded reference is created

### Requirement: Grid display options
The child SHALL be able to change grid line color, line thickness and transparency, and turn on diagonal lines inside each box for extra guidance.

#### Scenario: Diagonals
- **WHEN** the child enables "Diagonals"
- **THEN** each box shows faint corner-to-corner lines

### Requirement: Grid-aware check-in feedback
When boxes are on, check-in feedback SHALL align the child's photo using their paper grid and SHALL point to boxes where the drawing differs most ("Look at box C2 — the ear goes a bit higher").

#### Scenario: Feedback by box
- **WHEN** the child's ear is drawn one box too low
- **THEN** the Grow tip names the box and the overlay highlights it
