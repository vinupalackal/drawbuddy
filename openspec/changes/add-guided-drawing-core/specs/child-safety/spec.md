# Spec Delta

## Purpose
Keeps children safe and protects their data: parental consent, a parent gate on sensitive actions, filtered AI content and minimal, deletable data.

## ADDED Requirements

### Requirement: Parent account and consent
A parent account with verifiable parental consent MUST exist before any child profile can upload photos to the cloud. Child profiles SHALL hold only a nickname, avatar and age band.

#### Scenario: No consent yet
- **WHEN** consent is not complete and the child tries to upload a photo
- **THEN** only library lessons are available and the upload asks for a grown-up

### Requirement: Parent gate
Settings, purchases, external links, sharing settings and exports MUST be behind a parent gate that a young child cannot easily pass (e.g. adult math or device passcode).

#### Scenario: Open settings
- **WHEN** the child taps the settings gear
- **THEN** the parent gate appears

### Requirement: No public exposure
The app MUST NOT include public galleries, strangers' content, chat with non-family users, ads or third-party trackers.

#### Scenario: Audit of network calls
- **WHEN** the app runs a lesson end to end
- **THEN** no request goes to advertising or analytics-tracking domains

### Requirement: Content filtering
All uploaded images, AI-generated text/images and family notes MUST pass safety filters before a child sees them.

#### Scenario: Filtered note
- **WHEN** a family note contains blocked words
- **THEN** it is held for the parent and not shown to the child

### Requirement: Data control and deletion
The parent SHALL be able to view, download and delete all of a child's photos and data; deletion MUST complete within 30 days, including backups, and original reference photos SHALL be deleted from the cloud after lesson generation unless the parent opts to keep them.

#### Scenario: Delete child data
- **WHEN** the parent taps "Delete all of Mia's data" and confirms
- **THEN** all drawings, photos and lesson history for that profile are removed and a confirmation email is sent

### Requirement: Screen-time friendly
The parent SHALL be able to set a daily time limit and quiet hours; the app SHALL encourage breaks during long sessions.

#### Scenario: Break reminder
- **WHEN** the child has been in lessons for 30 minutes
- **THEN** a "Stretch your hand!" break card appears
