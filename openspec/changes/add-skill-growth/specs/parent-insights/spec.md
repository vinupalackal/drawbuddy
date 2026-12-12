# Spec Delta

## Purpose
Gives parents a clear view of what the child is learning and simple ways to support practice offline.

## ADDED Requirements

### Requirement: Skill progress report
The parent dashboard SHALL show weekly time spent, lessons finished, skills practiced, drawing types and media tried, and one suggested next focus.

#### Scenario: Weekly summary
- **WHEN** the week ends
- **THEN** the parent receives a summary such as "Practiced shading 4 times — try a still-life lesson next"

### Requirement: Recommendations and assignment
The parent SHALL be able to assign or pin lessons, mediums or skill tracks for the child.

#### Scenario: Pin a lesson
- **WHEN** the parent pins "Watercolor sunset"
- **THEN** it appears first on the child's home screen

### Requirement: Printable worksheets
The app SHALL generate printable practice sheets (tracing lines, shape drills, grid copying, color charts) for any skill.

#### Scenario: Print a grid sheet
- **WHEN** the parent prints a grid-copy worksheet for a lesson
- **THEN** a PDF with the target on a grid and a blank grid is generated
