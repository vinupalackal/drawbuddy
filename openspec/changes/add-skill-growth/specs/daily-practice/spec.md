# Spec Delta

## Purpose
Short, regular practice sessions that build hand control and observation, with motivation that never punishes missed days.

## ADDED Requirements

### Requirement: Daily warm-up
The app SHALL offer a 5–10 minute daily session mixing a warm-up drill (lines, circles, hatching, gradients), one quick sketch and one fun prompt, chosen from the child's weakest skills.

#### Scenario: Start today's practice
- **WHEN** the child taps "Today's practice"
- **THEN** a 3-part session starts with a visible timer and read-aloud instructions

### Requirement: Timed quick sketches and memory drawing
The app SHALL offer 30-second to 2-minute gesture/quick sketches and "look, hide, draw from memory" activities.

#### Scenario: Memory drawing
- **WHEN** a memory activity starts
- **THEN** the picture shows for 20 seconds, hides, and the child draws then compares

### Requirement: Gentle streaks
Practice streaks SHALL never reset to zero shamefully; missed days SHALL be covered by "rest days" (2 per week) and the app MUST NOT send guilt-based notifications.

#### Scenario: Missed a day
- **WHEN** the child skips one day
- **THEN** a rest day is used and the streak continues
