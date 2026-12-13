# Native acceptance scenario catalog

References use [MVP scenario and task traceability](../draw-buddy-cross-platform-mvp/traceability.md), [native application deltas](../draw-buddy-cross-platform-mvp/specs/cross-platform-application/spec.md), [drawing deltas](../draw-buddy-cross-platform-mvp/specs/drawing-workspace/spec.md) and the accepted [local project](../../specs/local-project-management/spec.md) and [concurrent editing](../../specs/concurrent-editing/spec.md) requirements. N-identifiers label automation only. See [implementation evidence](implementation-evidence.md) for current verdicts and their scope.

| ID | Scenario and pass observation | Requirement scenarios | MVP task |
| --- | --- | --- | --- |
| N01 | Home navigation opens the named routes using stable identifiers | DB-AS-039, 045 | 1.3, 6.1 |
| N02 | Free Drawing Studio becomes usable with identified canvas and tools | DB-AS-039, 043 | 1.3, 6.1 |
| N03 | Drawing and erasing produce expected logical operations and representative pixels | DB-AS-043, 044 | 2.1, 2.3 |
| N04 | Brush size and color match saved stroke width and ARGB | DB-AS-043 | 2.1 |
| N05 | Undo and redo restore the expected operation state | DB-AS-043, 044 | 2.2 |
| N06 | Layers retain order, visibility and opacity and composite correctly | DB-AS-044 | 2.2 |
| N07 | Pan/zoom, second finger, cancellation and subsequent drawing preserve committed ink and change only the intended viewport | DB-AS-043, 045 | 2.1, 2.3, 6.2 |
| N08 | Actual portrait viewport has reachable named tools and usable canvas within safe area | DB-AS-038, 045 | 6.1, 6.2 |
| N09 | Actual landscape viewport passes geometry and tool reachability | DB-AS-038, 045 | 6.1, 6.2 |
| N10 | Accessible toolbar exposes meaningful names, roles, states and alternatives | DB-AS-045 | 2.2, 6.2 |
| N11 | New stroke after actual rotation maps to expected logical geometry | DB-AS-043, 045 | 2.3, 6.2 |
| N12 | Previously committed artwork remains identical after viewport changes and cancellation | DB-AS-040, 043 | 2.3, 6.2 |
| N13 | New project receives distinct ID and autosave reports an actual committed revision | DB-AS-007, 040 | 3.1, 6.2 |
| N14 | Closed and reopened project restores the identical committed document | DB-AS-008, 040 | 3.1, 6.2 |
| N15 | Native background/foreground preserves committed head and safely rechecks lease | DB-AS-032, 040 | 3.2, 6.2 |
| N16 | Continued editing commits after valid reacquisition and rejects a stale writer | DB-AS-032, 040 | 3.2, 6.2 |
| N17 | Actual process terminates and relaunches with the expected test identity | DB-AS-038, 040 | 6.2 |
| N18 | Relaunch restores exact committed ink and valid predecessor when injected head damage requires it | DB-AS-029, 040 | 3.1, 6.2 |
| N19 | Native share delivers valid PNG with expected dimensions, alpha and probe pixels | DB-AS-010, 042 | 3.3, 6.2 |
| N20 | Native share delivers valid JPEG with expected dimensions and composited probe pixels | DB-AS-010, 042 | 3.3, 6.2 |
| N21 | Native share delivers editable backup with valid schema, checksum and exact logical document | DB-AS-011, 042 | 3.3, 6.2 |
| N22 | Explicit user action opens actual system document picker and selects isolated test file | DB-AS-042 | 3.3, 6.1 |
| N23 | Valid backup imports and malformed or unsupported backups leave committed projects untouched | DB-AS-016, 042 | 3.3, 6.2 |
| N24 | Restored project has distinct ID and accepts independent edits without mutating the original | DB-AS-011, 042 | 3.3, 6.2 |
| N25 | Local worksheet arrives through native handoff and validates as the expected printable file | DB-AS-035, 039, 042 | 4.1, 6.2 |
| N26 | Actual picker cancellation leaves committed project list and revisions unchanged | DB-AS-042 | 3.3, 6.2 |

Flutter integration supplies app assertions; native drivers are required for OS touch/rotation, lifecycle and file handoff as appropriate. Native semantics inspection does not satisfy manual VoiceOver or TalkBack. Simulator/emulator results do not satisfy physical input, performance or subjective drawing usability.

For standalone iOS N07 pan, identity-bound operator-assisted native simulator touch and automated evidence validation are approved. The operator supplies input only. Record this result separately from scripted XCTest, Flutter-generated input, trackpad and physical touch.
