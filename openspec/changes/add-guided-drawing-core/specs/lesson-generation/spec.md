# Spec Delta

## Purpose
Turns any reference picture into a clean line-art target and an ordered sequence of small, kid-sized drawing and coloring steps matched to the child's level.

## ADDED Requirements

### Requirement: Line-art target
The system SHALL convert the reference into a simplified line-art target whose line count is reduced to fit the selected difficulty (Easy, Medium, Challenge).

#### Scenario: Easy simplification
- **WHEN** a detailed cat photo is generated at Easy
- **THEN** the target uses basic shapes and omits fine fur texture and background

#### Scenario: Challenge detail
- **WHEN** the same photo is generated at Challenge
- **THEN** the target keeps fur direction strokes, shading zones and simple background

### Requirement: Ordered construction steps
The system SHALL break the target into 4–15 ordered steps following the drawing order: (1) light guide shapes, (2) main outline, (3) inner details, (4) clean-up/erase guides, (5) shading, (6) coloring. Each step MUST add no more than about one new idea.

#### Scenario: Guide shapes come first
- **WHEN** a lesson is generated for any subject
- **THEN** step 1 draws only large, light guide shapes (circles, ovals, rectangles, lines)

#### Scenario: Erase step after outline
- **WHEN** a lesson uses guide shapes
- **THEN** a step after the main outline tells the child which guide lines to erase

### Requirement: Kid-friendly instructions
Each step SHALL have a title, one or two short instruction sentences using shape words a child knows ("draw a big oval like an egg"), a visual hint, and read-aloud audio. Text MUST pass the reading-level and tone rules in project context.

#### Scenario: Read aloud
- **WHEN** read-aloud is on and a step opens
- **THEN** the instruction is spoken automatically and can be replayed by tapping the speaker

### Requirement: Level adaptation
The system SHALL pick a default difficulty from the child's age band and past results, and the child or parent SHALL be able to switch difficulty and regenerate.

#### Scenario: Make it easier
- **WHEN** the child taps "Make it easier" on the preview screen
- **THEN** a new lesson with fewer, simpler steps is generated and shown

### Requirement: Generation failure handling
If a lesson cannot be generated (no clear subject, timeout, offline), the system SHALL explain simply and offer a similar library lesson.

#### Scenario: No clear subject
- **WHEN** the reference is a blurry or cluttered photo
- **THEN** the app suggests retaking the photo or shows 3 similar library lessons
