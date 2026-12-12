# Spec Delta

## Purpose
Lets the child share in-progress and finished drawings with a small circle of parent-approved family members, who can react and leave kind notes.

## ADDED Requirements

### Requirement: Family circle
The parent SHALL invite family members (e.g. grandparents) by email or link into a private family circle. Only circle members SHALL ever see shared drawings.

#### Scenario: Invite grandparent
- **WHEN** the parent invites a grandparent and they accept
- **THEN** the grandparent can see drawings shared to the circle and nothing else

### Requirement: Share at any step
From any step's check-in photo or the final drawing, the child SHALL be able to tap "Share" to send it to the family circle, optionally with a sticker and a voice note. The share MUST include the step label ("Step 4 of 8").

#### Scenario: Share an in-progress step
- **WHEN** the child shares the step-4 photo
- **THEN** circle members see it labelled "Step 4 of 8 — Cat" with the target thumbnail

### Requirement: Parent approval
By default each share SHALL wait for parent approval; the parent MAY switch to auto-approve for the family circle.

#### Scenario: Pending approval
- **WHEN** the child shares with approval required
- **THEN** the item shows "Waiting for Mom/Dad" and the parent gets a notification to approve

### Requirement: Reactions and suggestions from family
Circle members SHALL be able to react with preset emoji stickers and leave short notes; notes to the child MUST pass the tone filter, and the parent SHALL be able to choose preset-only reactions.

#### Scenario: Family suggestion
- **WHEN** a grandparent writes "Lovely! Maybe add some grass?"
- **THEN** the note appears on that step for the child with read-aloud

### Requirement: Export outside the app
Only the parent SHALL be able to export a drawing image or time-lapse outside the app (save to photos, messaging apps).

#### Scenario: Child cannot export
- **WHEN** the child taps share
- **THEN** only the family circle is offered; external share targets are hidden
