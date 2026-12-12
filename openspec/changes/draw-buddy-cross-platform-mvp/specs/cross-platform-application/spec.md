## ADDED Requirements

### Requirement: Web-first and native delivery

Draw Buddy SHALL deliver a responsive guest web application on macOS Chrome and Safari first, then native iPhone and Android applications. Each release SHALL have separate functional acceptance evidence. Additional desktop browsers, iPad-specific validation and outstanding comparative benchmark cells SHALL be tracked for later validation.

#### Scenario: DB-AS-038 Gate native delivery independently

- **GIVEN** the accepted macOS web milestone and a native release candidate
- **WHEN** native acceptance is reviewed
- **THEN** actual iPhone and Android build and physical behavior evidence are available separately from browser, simulator and emulator results

### Requirement: Shared application modules

The application SHALL expose Home, Free Drawing Studio, Learn to Draw, Coloring Studio, Tracing Studio, My Projects, Paper Companion, Content Library, Settings and Backup and Recovery entry points. Navigation SHALL preserve the active edit or offer a safe save or recovery choice. Catalog and activities SHALL meet accepted authored-content and offline requirements.

#### Scenario: DB-AS-039 Navigate creation and learning as a guest

- **GIVEN** an offline-ready installation with a saved project
- **WHEN** the guest opens the modules, starts an activity, edits, returns to their projects and changes a preference
- **THEN** core modules remain reachable with platform-appropriate navigation and the drawing, activity progress and preference persist within their intended scopes

### Requirement: Native local project lifecycle

Native targets SHALL use app-private transactional project storage and validate expected revisions and writer ownership where cooperating contexts share a project. Storage interruption, suspension, process termination or prohibited access SHALL preserve the last committed revision and provide a safe recovery route. The web multi-tab policy SHALL continue to apply on the web.

#### Scenario: DB-AS-040 Recover a native project after interruption

- **GIVEN** a committed revision and a subsequent native edit
- **WHEN** the app is suspended, terminated or encounters a write failure during the subsequent edit and then reopens
- **THEN** the last committed revision remains readable, stale writes are rejected and the UI explains recovery or export options for surviving work

### Requirement: Native provisioning and update compatibility

Native targets SHALL expose offline readiness only when compatible application and required starter assets are available. Native updates and migrations SHALL preserve committed projects, recoverable edits and pinned lesson versions. An incompatible schema SHALL trigger safe recovery without overwriting the readable data.

#### Scenario: DB-AS-041 Start and update native offline workflows

- **GIVEN** a provisioned native installation and a project with a pinned lesson
- **WHEN** the user starts offline and later encounters an interrupted or incompatible migration
- **THEN** guest drawing, reopen and authored activities work while provisioned and the last readable project remains recoverable after migration failure

### Requirement: Portable local file and sharing boundary

Supported targets SHALL share a versioned editable project backup contract. Native file picking and share handoff SHALL require an explicit user action and use platform-provided access. Canceled, oversized, malformed or unsupported imports SHALL leave durable projects unchanged. Flattened PNG and JPEG export SHALL remain distinct from editable backup.

#### Scenario: DB-AS-042 Restore and export across targets

- **GIVEN** a valid editable backup created on a different supported target and an invalid backup fixture
- **WHEN** the guest restores the valid backup, attempts the invalid import and explicitly exports an image
- **THEN** the valid file restores editable content, the invalid file causes no durable change and the system receives only the user-selected export

### Requirement: Platform input and accessible navigation

Core controls SHALL expose meaningful labels, focus and non-color feedback with usable alternatives to gesture-only controls. The web SHALL support mouse, trackpad and keyboard journeys. Native applications SHALL support touch and platform assistive technology. Stylus functionality SHALL follow actual capability, with a usable pointer fallback on supported devices.

#### Scenario: DB-AS-045 Verify accessible platform interactions

- **GIVEN** a supported web keyboard and screen reader or a native device with its screen reader enabled
- **WHEN** the guest navigates, changes tools, makes or undoes an edit and saves
- **THEN** supported controls remain reachable and understandable, canceled gestures leave no orphan operation and local save and recovery status are announced
