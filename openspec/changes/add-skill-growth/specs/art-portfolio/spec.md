# Spec Delta

## Purpose
A private gallery of the child's finished work that makes progress visible over time.

## ADDED Requirements

### Requirement: Automatic portfolio
Every finished lesson SHALL be saved to the child's portfolio with date, drawing type, medium, skills and all step photos, filterable by type and medium.

#### Scenario: Filter by watercolor
- **WHEN** the child filters the portfolio by "Watercolor"
- **THEN** only watercolor works are shown, newest first

### Requirement: Before and after
The app SHALL suggest before/after comparisons when the child redraws a similar subject, showing both side by side with dates.

#### Scenario: Redraw a cat
- **WHEN** the child finishes a cat drawing three months after their first cat
- **THEN** the app offers "Look how you've grown!" with both drawings

### Requirement: Time-lapse and progress book
The app SHALL build a time-lapse from step photos and SHALL let the parent export a monthly or yearly progress book as a PDF.

#### Scenario: Export progress book
- **WHEN** the parent exports "2026 Art Book"
- **THEN** a printable PDF with each finished drawing, its title and date is generated

### Requirement: Portfolio privacy
Portfolio items MUST be private to the family; sharing follows the family-sharing rules.

#### Scenario: Not visible outside family
- **WHEN** a non-family user has a link to a portfolio item
- **THEN** access is denied
