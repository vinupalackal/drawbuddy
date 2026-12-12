# Spec Delta

## Purpose
The step player that walks the child through a lesson one step at a time, showing what to draw next and moving forward only when the child says they are done.

## ADDED Requirements

### Requirement: One step at a time
The step player SHALL show the current step's picture with newly added lines highlighted in color and earlier lines in grey, the instruction text, a progress bar ("Step 3 of 8") and the materials needed for that step.

#### Scenario: Highlight what's new
- **WHEN** step 3 opens
- **THEN** lines added in step 3 are drawn in a bright color and lines from steps 1–2 are grey

### Requirement: Animated stroke demo
Each step SHALL offer a "Show me" animation that draws the new lines stroke by stroke at a child-friendly speed, with pause and slow-motion.

#### Scenario: Slow motion
- **WHEN** the child taps "Show me" then the turtle button
- **THEN** the strokes replay at half speed

### Requirement: Finish and advance
The player SHALL advance only when the child taps "I'm done!" and SHALL then show a short celebration before opening the next step. The child MAY optionally take a check-in photo before advancing.

#### Scenario: Complete a step
- **WHEN** the child taps "I'm done!" on step 3
- **THEN** a brief celebration plays, step 3 is marked complete, and step 4 opens

#### Scenario: Finish the lesson
- **WHEN** the child completes the last step
- **THEN** the app asks for a final photo and shows a "You drew it!" screen with the finished drawing beside the target

### Requirement: Navigation and pausing
The child SHALL be able to go back to any completed step, replay instructions, and leave mid-lesson; progress MUST be saved and resumed at the same step.

#### Scenario: Resume later
- **WHEN** the child closes the app on step 5 and returns the next day
- **THEN** "Continue your Cat — step 5 of 8" is shown on the home screen

### Requirement: Hands-free and paper-friendly layout
The player SHALL support a stand/propped mode with large buttons, keep the screen awake during a lesson, and support voice commands "next", "back" and "repeat".

#### Scenario: Voice next
- **WHEN** the child says "next" with voice commands enabled
- **THEN** the step completes as if "I'm done!" was tapped

### Requirement: Accessibility
The player MUST support left/right-handed layouts, large text, high-contrast lines, captions for all audio, and color-blind-safe highlight colors.

#### Scenario: Left-handed layout
- **WHEN** left-handed mode is on
- **THEN** primary buttons move to the right side so the drawing hand does not cover them
