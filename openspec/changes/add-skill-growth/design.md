# Design

## Context

Builds on the core change: lessons, Step/CheckIn records, StyleProfile and MediumProfile.
Adds a learner model and content that is mostly authored (curriculum, drills, cards).

## Goals / Non-Goals

**Goals:** visible growth, short daily habit, creativity beyond copying, parent visibility.
**Non-Goals:** competitive features, grading, live tutoring.

## Decisions

### D1. Learner model
`SkillProgress(child, skillArea, level, practiceCredit, lastPracticed)`. Lessons carry
`skills[]` tags (generated lessons get tags from the step planner: e.g. a shading step →
light & shadow). Credit is earned by completing steps, not by feedback quality, so the
model rewards effort.

### D2. Practice session builder
Rule-based: pick weakest/oldest skill → one drill + one quick sketch + one prompt.
Content is authored JSON packs (offline-capable).

### D3. Portfolio and time-lapse
Portfolio = view over finished Attempts. Time-lapse built on-device from check-in photos
(already deskewed and aligned) into a short MP4; PDF books generated server-side.

### D4. Similar-subject detection for before/after
Store an image embedding per finished drawing; suggest before/after when a new drawing's
nearest neighbour is ≥ 60 days older and above a similarity threshold.

### D5. Art appreciation content
Only public-domain artworks; images hosted by us with attribution.

## Risks / Trade-offs

- Gamification pressure → effort-only badges, rest days, no leaderboards.
- Curriculum authoring effort → start with 3 levels per skill, expand later.
