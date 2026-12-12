# Spec Delta

## Purpose
Supports every drawing type and every coloring/painting medium: the child picks a style and a medium, and the lesson's steps, materials and tips adapt to how that medium is actually used.

## ADDED Requirements

### Requirement: Drawing types catalogue
The app SHALL support every drawing type in three families, each selectable when creating a lesson and browsable in the library.

#### Scenario: Browse by drawing type
- **WHEN** the child opens the library and taps "Drawing types"
- **THEN** all supported types are listed with an example thumbnail each

### Requirement: Subject-based drawing types
The catalogue MUST include portraits & faces, figures & poses, animals & botanical, landscapes, still life, buildings & perspective, vehicles and fantasy creatures.

#### Scenario: Portrait lesson
- **WHEN** the child selects "Portraits & faces"
- **THEN** step 1 draws a head oval with eye, nose and mouth guide lines

### Requirement: Style-based drawing types
The catalogue MUST include line art, sketch, cartoon & chibi (original characters only), realistic, doodles & kawaii, dot art & stippling, and silhouettes.

#### Scenario: Stippling lesson
- **WHEN** the child selects "Dot art & stippling"
- **THEN** shading steps use dot density instead of solid tone

### Requirement: Pattern, lettering and cultural types
The catalogue MUST include patterns & mandalas, cultural & festival art (rangoli/kolam, folk-art styles), lettering, and comics.

#### Scenario: Same photo, different type
- **WHEN** the child chooses a cat photo and selects "Cartoon"
- **THEN** the line-art target uses simplified, exaggerated cartoon proportions instead of realistic ones

#### Scenario: Perspective lesson
- **WHEN** the child selects "Buildings & perspective" for a street photo
- **THEN** step 1 draws the horizon line and vanishing point(s) before any building shapes

#### Scenario: Rangoli pattern
- **WHEN** the child selects a rangoli lesson
- **THEN** steps start from a dot grid and build outward symmetrically

### Requirement: Coloring and painting media catalogue
The app SHALL support these media, each with its own materials list, technique tips and step stages:
- Pencil only (graphite grades 2H–6B), charcoal
- Crayons (wax)
- Colored pencils (regular and watercolor pencils)
- Markers / sketch pens (water-based, alcohol-based, brush pens)
- Oil pastels
- Soft / chalk pastels, sidewalk chalk
- Watercolor (pan and tube)
- Poster / tempera paint
- Acrylic paint
- Gouache
- Ink and fine-liner pens
- Mixed media (e.g. watercolor + fine-liner, crayon resist)

#### Scenario: Pick a medium
- **WHEN** the child picks "Oil pastels" on the preview screen
- **THEN** the materials checklist, coloring steps and tips switch to oil-pastel versions

### Requirement: Medium-specific step order
Coloring steps SHALL follow the correct working order for the chosen medium, as defined in that medium's profile (see design D1b).

#### Scenario: Switching medium reorders steps
- **WHEN** the child switches a lesson from markers to watercolor
- **THEN** the coloring steps are regenerated in watercolor order with dry-time steps added

### Requirement: Wet media order
Watercolor SHALL go light washes first with dry time between layers and white areas protected; acrylic, poster and gouache SHALL block in background first, then big shapes, then details and highlights last.

#### Scenario: Acrylic highlights last
- **WHEN** an acrylic lesson is generated
- **THEN** the background step comes first and the highlight step is last

### Requirement: Dry media order
Colored pencil SHALL build light layers before burnishing; crayons and oil pastels SHALL go light colors first then blend; pencil and charcoal SHALL block values, add darks, then lift highlights; ink SHALL go pencil plan, ink, dry, then erase pencil.

#### Scenario: Ink then erase
- **WHEN** an ink lesson reaches the clean-up step
- **THEN** the step waits for a dry timer before telling the child to erase pencil lines

#### Scenario: Watercolor dry time
- **WHEN** a watercolor step finishes a wash
- **THEN** the next step shows a "Let it dry" timer before allowing the next layer

#### Scenario: Marker outline last
- **WHEN** the lesson uses markers with a black outline
- **THEN** the outlining step comes after all color-filling steps

### Requirement: Technique mini-lessons per medium
Each medium SHALL include short technique cards used inside steps: e.g. hatching, cross-hatching, stippling, smudging, blending, layering, burnishing, gradients, wet-on-wet, wet-on-dry, dry brush, salt texture, crayon resist, sgraffito, color mixing, tints and shades.

#### Scenario: Technique inside a step
- **WHEN** a shading step needs a gradient in colored pencil
- **THEN** a "How to: gradient" card is linked with a 10-second demo

### Requirement: Paper and surface guidance
The materials guide SHALL recommend the right surface per medium (copy paper, drawing paper, mixed-media, watercolor paper ≥ 200 gsm, toned paper, canvas board) and warn when paper may buckle or bleed.

#### Scenario: Watercolor on copy paper
- **WHEN** the art box has only copy paper and the medium is watercolor
- **THEN** the app warns that it may wrinkle and suggests watercolor pencils or taping the edges

### Requirement: Color guidance
For every colored lesson the app SHALL provide a palette (named swatches), a "mix it" recipe for colors the child does not own, and simple color-theory hints (warm/cool, light/dark) at the level of the child.

#### Scenario: Mix a missing color
- **WHEN** a painting lesson needs green and the art box has only primary colors
- **THEN** the step shows "Mix blue + yellow" with a mixing animation

### Requirement: Medium safety
Each medium SHALL show age-appropriate safety notes (non-toxic labels, washable choices, ventilation for markers/fixatives, grown-up help for acrylic clean-up, no fixative spray for young children).

#### Scenario: Fixative for young child
- **WHEN** a soft-pastel lesson is for the 6–8 age band
- **THEN** the "fix your drawing" step tells the child to ask a grown-up and offers a no-spray alternative
