# Spec Delta

## Purpose
Lets the child photograph their paper at any step, compares it with the step target, and gives short, encouraging, specific suggestions.

## ADDED Requirements

### Requirement: Per-step check-in photo
At every step the child SHALL be able to take a photo of their paper. The app SHALL auto-detect the page edges, straighten the perspective and save the photo to that step.

#### Scenario: Crooked photo straightened
- **WHEN** the child photographs the paper at an angle
- **THEN** the saved image is cropped to the page and squared

### Requirement: Compare with target
The app SHALL show the child's photo side by side with the step target and SHALL offer a semi-transparent overlay slider to compare them.

#### Scenario: Overlay slider
- **WHEN** the child drags the overlay slider
- **THEN** the target lines fade over their drawing so they can see differences

### Requirement: Glow and Grow feedback
After a check-in, the app SHALL give feedback as exactly one "Glow" (specific praise) and at most one "Grow" (a single, actionable suggestion tied to the current step's skill), read aloud. Feedback MUST NOT use scores, grades, "wrong" or comparisons with other children.

#### Scenario: Proportion suggestion
- **WHEN** the head circle is much larger than in the target
- **THEN** feedback says e.g. "Glow: Super smooth circle! Grow: Try making the head a little smaller than the body."

#### Scenario: Great match
- **WHEN** the drawing closely matches the step target
- **THEN** only a Glow is given plus "Ready for the next step!"

### Requirement: Feedback is optional and non-blocking
Check-ins and feedback SHALL never block progress; the child can always continue. Creative differences (e.g. adding a hat) SHALL be praised, not corrected.

#### Scenario: Creative addition
- **WHEN** the child's drawing adds a hat not in the target
- **THEN** feedback praises the idea and does not ask them to remove it

### Requirement: Feedback safety
All AI-generated feedback MUST pass the tone and safety filter; if the photo cannot be analysed, the app SHALL give generic encouragement and a tip for that step instead.

#### Scenario: Unreadable photo
- **WHEN** the photo is too dark to analyse
- **THEN** the child sees "It's a bit dark — try near a window!" and a retake button
