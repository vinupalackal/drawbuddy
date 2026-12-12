# Spec Delta

## Purpose
Lets the child (or parent) choose what to draw — from a camera photo, the device photo library or a built-in drawing library — and always shows the finished target drawing before any steps begin.

## ADDED Requirements

### Requirement: Photo upload and capture
The app SHALL let the user take a new photo with the camera or pick an existing image from the device photo library as the drawing reference. Supported formats MUST include JPEG, PNG and HEIC up to 20 MB.

#### Scenario: Take a photo of a toy
- **WHEN** the child taps "Take a photo" and photographs a toy
- **THEN** the app shows a crop screen and, after "Use this", starts lesson generation

#### Scenario: Pick from photo library
- **WHEN** the child taps "Choose a picture" and selects an image
- **THEN** the image is loaded into the crop screen

#### Scenario: Unsupported or too-large file
- **WHEN** the selected file is not a supported image or exceeds 20 MB
- **THEN** the app shows a friendly message ("That picture is too big — let's pick another!") and returns to the chooser

### Requirement: Crop and subject focus
The app SHALL provide crop, rotate and an optional "tap the main thing" control so the lesson focuses on one subject, and SHALL offer automatic background removal.

#### Scenario: Remove busy background
- **WHEN** the child taps the dog in a park photo and enables "Just the dog"
- **THEN** the lesson reference contains only the dog on a plain background

### Requirement: Built-in drawing library
The app SHALL include a library of ready-made lessons browsable by category (animals, vehicles, nature, people & faces, food, fantasy, festivals/seasons, letters & patterns) and by difficulty, usable fully offline once downloaded.

#### Scenario: Browse by category
- **WHEN** the child opens "Animals" and filters to "Easy"
- **THEN** only easy animal lessons are listed, each with a thumbnail of the finished drawing

#### Scenario: Offline library lesson
- **WHEN** the device is offline and the child opens a previously downloaded lesson
- **THEN** the full lesson, steps and audio play without a network connection

### Requirement: Finished drawing shown first
Before step 1, the app SHALL show the finished target drawing (line art and colored version) with the step count, estimated time and difficulty, so the child sees the goal first.

#### Scenario: Preview before starting
- **WHEN** a lesson is ready
- **THEN** the preview screen shows the finished drawing, "8 steps · about 20 min · Easy", and a "Let's go" button

### Requirement: Reference photo safety check
Uploaded reference images MUST pass a content-safety check before a lesson is generated. Photos containing identifiable faces SHALL be converted to a stylized drawing reference rather than stored as the original photo in the cloud.

#### Scenario: Unsafe image rejected
- **WHEN** an uploaded image fails the safety check
- **THEN** no lesson is created, the child sees "Let's pick a different picture", and the parent dashboard logs the event without storing the image
