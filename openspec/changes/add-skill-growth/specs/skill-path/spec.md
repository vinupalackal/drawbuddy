# Spec Delta

## Purpose
A leveled curriculum of drawing and painting fundamentals so the child builds real skills, not just copies pictures.

## ADDED Requirements

### Requirement: Fundamentals curriculum
The app SHALL provide a skill map with at least these skill areas, each with levels 1–5: line control, shapes & construction, proportion, light & shadow (value), texture, perspective, color theory & mixing, composition, figure & faces, and one track per coloring/painting medium.

#### Scenario: View skill map
- **WHEN** the child opens "My skills"
- **THEN** a visual map shows each skill area with the current level and the next lesson

### Requirement: Skill tags on every lesson
Every lesson, including photo-generated ones, SHALL be tagged with the skills it practices, and completing it SHALL add practice credit to those skills.

#### Scenario: Credit after a shaded drawing
- **WHEN** the child finishes a lesson containing a shading step
- **THEN** "Light & shadow" gains practice credit

### Requirement: Gradual unlocking
Level N+1 lessons SHALL unlock after enough practice at level N, while all photo lessons stay available at any time. Difficulty of generated lessons SHALL follow the child's skill levels.

#### Scenario: Unlock perspective level 2
- **WHEN** the child completes three perspective level-1 lessons
- **THEN** two-point perspective lessons unlock with a celebration
