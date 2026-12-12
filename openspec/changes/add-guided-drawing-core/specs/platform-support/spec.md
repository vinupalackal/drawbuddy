# Spec Delta

## Purpose
Runs DrawBuddy on phones, tablets and web browsers from one codebase, with layouts and inputs adapted to each device and one account synced across all of them.

## ADDED Requirements

### Requirement: Supported platforms
The app SHALL run on iPhone and Android phones, iPad and Android tablets, and modern web browsers (latest two versions of Chrome, Edge, Safari and Firefox on desktop, laptop and Chromebook), with the same lessons, features and safety rules on every platform.

#### Scenario: Same lesson everywhere
- **WHEN** a library lesson is opened on a phone, a tablet and in a web browser
- **THEN** all three show the same steps, materials list, audio and feedback features

### Requirement: Responsive layouts
The interface SHALL adapt to screen size: phone portrait (single column, step picture on top, controls at bottom), tablet and landscape (picture and instructions side by side), and web desktop (picture, instructions and materials panel visible together). Touch targets MUST be at least 48×48 points on touch devices.

#### Scenario: Tablet landscape
- **WHEN** a lesson opens on a tablet in landscape
- **THEN** the step picture fills the left side and instructions and buttons are on the right

#### Scenario: Small phone
- **WHEN** a lesson opens on a 5-inch phone
- **THEN** all step controls remain visible without horizontal scrolling

### Requirement: Web photo input
On the web, the app SHALL accept a reference or check-in photo by file picker, drag-and-drop or paste, and SHALL offer webcam capture when the browser allows camera access.

#### Scenario: Drag and drop
- **WHEN** a parent drags an image file onto the web upload area
- **THEN** it opens in the crop screen

#### Scenario: No webcam
- **WHEN** the computer has no camera or permission is denied
- **THEN** the app offers file upload and "Use your phone" handoff instead

### Requirement: Phone as camera for web and tablet
A lesson running on the web or a tablet SHALL let the child take check-in photos with a phone signed into the same family by scanning a QR code; the photo SHALL appear on the lesson screen within a few seconds.

#### Scenario: QR handoff
- **WHEN** the child scans the QR code on the web lesson with the family phone and takes a photo
- **THEN** the check-in photo and its feedback appear on the web lesson screen

### Requirement: Keyboard and mouse controls on web
On the web, the step player SHALL support keyboard shortcuts (Space or Right arrow = I'm done, Left arrow = back, R = repeat audio, S = show me) and all controls MUST be reachable by keyboard.

#### Scenario: Next with keyboard
- **WHEN** the child presses the Right arrow key during a step
- **THEN** the step completes as if "I'm done!" was tapped

### Requirement: Cross-device sync
Lesson progress, portfolio, art box and settings SHALL sync across all devices signed into the family account, so a lesson started on one device can continue on another.

#### Scenario: Start on tablet, continue on web
- **WHEN** the child stops at step 4 on a tablet and later opens the web app
- **THEN** "Continue your Cat — step 4 of 8" is shown

### Requirement: Offline use
Downloaded library lessons SHALL work offline on phones and tablets; on the web the app SHALL be installable as a Progressive Web App and cache downloaded lessons for offline use.

#### Scenario: Offline web lesson
- **WHEN** the installed web app is offline and the child opens a downloaded lesson
- **THEN** the lesson plays fully and any check-ins sync when the connection returns

### Requirement: Web child safety
The web app MUST apply the same parent gate, consent and filtering rules as the mobile apps, MUST NOT set third-party cookies or load ad or tracking scripts, and SHALL support a separate child sign-in (picture password or family PIN) so the child never needs the parent's password.

#### Scenario: Child sign-in on shared computer
- **WHEN** the child opens the web app on a family laptop
- **THEN** they pick their avatar and enter a picture password, and parent settings stay behind the parent gate
