# Proposal: Skill growth — make the child genuinely good at drawing and painting

## Why

Copying step by step builds confidence, but real skill comes from fundamentals,
regular short practice, seeing your own progress, and drawing from imagination.
This change turns DrawBuddy from a "copy this picture" tool into a gentle art teacher.

## What Changes

- **Skill path**: a leveled curriculum of fundamentals (lines, shapes, proportion,
  light & shadow, texture, perspective, color theory, composition), unlocked gradually,
  with lessons auto-tagged to the skills they practice.
- **Daily practice**: 5–10 minute warm-ups (line control, circles, hatching, gesture),
  "draw it from memory" and timed quick sketches, with gentle, no-penalty streaks.
- **Art portfolio**: every finished drawing saved with date, style and medium;
  before/after comparisons ("Your first cat vs today"), monthly progress book export (PDF).
- **Painting & medium mastery tracks**: progressive tracks per medium (e.g. watercolor 1–5),
  color-mixing challenges and a personal color chart activity.
- **Creativity mode**: "finish the doodle", "make it your own" variations of any lesson
  (change pose, outfit, background), draw-from-imagination prompts, and a story-comic maker.
- **Observation drawing**: guided "draw what's in front of you" sessions (fruit, a shoe, a plant)
  with a seeing-shapes overlay, plus a mirror/flip check to spot proportion mistakes.
- **Time-lapse**: automatic time-lapse from step check-in photos.
- **Rewards**: badges for effort and skills tried (not accuracy), a sticker album, and
  "artist of the week" for the family circle only.
- **Parent insights**: which skills the child practiced, time spent, suggested next lessons,
  and printable worksheets for offline practice.
- **Art appreciation**: short, kid-friendly cards on art movements and techniques
  (public-domain artworks only) with a "try this style" lesson.

Out of scope: competitions with other children, leaderboards, public galleries,
paid tutor video calls.

## Capabilities

### New Capabilities
- `skill-path`: fundamentals curriculum, skill tags on lessons, level progression
- `daily-practice`: warm-ups, quick sketches, memory drawing, gentle streaks
- `art-portfolio`: gallery, before/after, time-lapse, progress book export
- `creativity-mode`: finish-the-doodle, variations, imagination prompts, comic maker, observation drawing
- `motivation-rewards`: effort badges, sticker album, family artist of the week
- `parent-insights`: skill progress report, recommendations, printable worksheets

### Modified Capabilities
<!-- none: builds on add-guided-drawing-core once archived -->

## Impact

- Depends on `add-guided-drawing-core` (lessons, check-ins, art-styles-and-media profiles).
- No new categories of child data; adds derived skill-progress records and portfolio storage.
