# MVP browser risk mitigation

All alternatives and guarantees are for review. The cases below extend the [acceptance matrix](../testing/traceability.md) and are unexecuted.

## RISK-01 • Browser storage loss and recoverability

| Design | Benefits and limitations |
| --- | --- |
| Transactional local store with versioned external backup | Candidate MVP. Protects consistent revisions within the surviving origin and permits recovery after origin loss if a backup exists. Requires explicit download and restore UX. |
| Persistent storage request and quota estimates | Helpful adjunct when supported and granted. Estimates are advisory. User deletion, profile loss and system failures remain possible. |
| Cloud backup or direct filesystem integration | Cloud improves cross-device recovery with identity, consent and retention costs. A filesystem picker has browser and permission variability. Evaluate separately. |

Commit document, referenced assets and head revision in one transaction, or validate staged immutable assets before publishing the head atomically. Retain a previous valid revision within quota limits. Verify schema, dimensions, asset references and integrity on reopen. Refresh thumbnails as derived data. Show “saved” only after completion of the proposed commit path. Treat power-loss durability as browser-dependent and test process interruption separately. When writes fail, preserve the last committed state, keep the unsaved document available for retry or download while the page survives, and explain what will be lost on close. Never evict user documents as automatic cache cleanup. A browser-profile purge requires an external backup. Show temporary-session behavior where storage is unavailable. [IndexedDB specification](https://www.w3.org/TR/IndexedDB/), [WebKit storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/)

| Case | Injection | Expected result |
| --- | --- | --- |
| DB-AS-029 | Fail quota during an asset or head update. Kill a view before and after transaction completion. Corrupt the newest fixture revision or remove an asset | Reopen the latest valid committed revision and its complete asset set. A failed write remains unsaved. Show the exact recovery/backup path and compare canonical document and asset digests. |
| DB-AS-030 | Deny persistent storage, use a temporary profile and clear all origin data after exporting a backup | Explain temporary storage and loss of local data. A valid offline backup restores an equivalent editable document into a fresh, provisioned origin as a separate project. Truncated or incompatible backups create no partial records. |

Test actual Safari browser and installed contexts separately where offered, Android Chrome and desktop Chromium, Firefox and Safari. Exercise denied persistence, low disk, simulated quota failures and explicit site-data clearing individually. Snapshot fixture data before each test and use synthetic documents.

## RISK-02 • Concurrent editing across browser tabs

| Design | Benefits and limitations |
| --- | --- |
| Per-project Web Lock plus transactional head validation | Candidate when supported. Makes exclusive editor ownership visible and avoids relying on notification delivery. Suspended tabs can delay handoff and separate storage contexts cannot coordinate. |
| Transactional lease with expiry and monotonically increasing fencing token | Candidate fallback after validation. Supports takeover after suspension. Clock or background timer skew can affect availability, so validate fence and base revision inside every write. |
| Optimistic compare-and-swap with conflict copies | Prevents silent overwrite and permits simultaneous editing. It does not deliver the proposed single-writer editing experience. |

Use read-only secondary views by default. A voluntary handoff finishes or explicitly exports outstanding edits, releases ownership and reloads the base revision in the next tab. After a lost lease or forced takeover, the former writer becomes read-only, with an option to export unsaved work or save it as a separate project. A stale owner stays fenced even if it resumes. Validate ownership, fencing generation and expected revision in one write transaction. Use cross-tab messages for status updates only. A tab that misses a message checks ownership when focused or before saving. An unsupported coordination path can offer read-only or isolated copies until a safe fallback is approved. [Web Locks API working draft](https://www.w3.org/TR/web-locks/), [IndexedDB specification](https://www.w3.org/TR/IndexedDB/)

| Case | Injection | Expected result |
| --- | --- | --- |
| DB-AS-031 | Open both tabs at once, drop inter-tab messages, release/handoff with dirty state and attempt a stale save after a conflicting commit | One writer for the project. The second tab enters read-only or forks a distinct project. A stale commit cannot overwrite the winning revision. |
| DB-AS-032 | Suspend or kill the owning tab, simulate lease expiry and resume the old context. Repeat with Web Locks support disabled | The new owner reloads the committed head before writing. The resumed owner cannot save using its old token. No unsafe fallback activates, and uncommitted edits still in memory can be exported. |

Test same-origin tabs, installed windows and context partitions independently. Define the guarantee by shared persistence context and test private/profile isolation. Include background throttling, sleep, reload and storage upgrade interaction.

## RISK-03 • App, service worker and lesson content compatibility

| Design | Benefits and limitations |
| --- | --- |
| Stage immutable, versioned release assets and pinned lesson packs | Candidate MVP. Keeps an earlier coherent release available across partial fetches and failed migrations. Cache budget and orphan cleanup require ownership rules. |
| Force immediate swap or clear caches on deploy | Shortens mixed-version support, with risk of stranding old clients or leaving no offline shell. |
| Maintain backward readers and forward-safe migration windows | Supports old clients and rollback at engineering and storage cost. Use only for an approved compatibility window. |

Define supported shell/worker protocol, document reader/writer schema range and content manifest versions. Download and validate a complete release before promoting it. Keep the prior coherent release and pinned content while clients depend on them. Defer activation while dirty editors or incompatible open database connections remain. Require a safe fallback when an old client cannot cooperate. Use staged, idempotent migration with pre-migration recovery material and a revision check. After a schema upgrade, a rollback may use the prior UI only if it can read the committed data or access a compatible recovery/export path. Cache cleanup and migration must preserve user documents. Show incomplete provisioning and update readiness separately. [Service worker lifecycle and cache specification](https://www.w3.org/TR/service-workers/)

| Case | Injection | Expected result |
| --- | --- | --- |
| DB-AS-033 | Drop one asset, serve a mismatched manifest or go offline during staging. Then reload from a previously provisioned client | The existing version loads a coherent shell, worker protocol and starter content. A first-time visitor sees incomplete provisioning. No missing asset is represented as ready. |
| DB-AS-034 | Hold an older tab open with dirty artwork and a pinned lesson, deploy new schema and content, fail migration, retry and test rollback | No dirty edit is discarded by activation. The last readable revision and pinned attempt remain usable or have a recovery/export path. Old writers cannot corrupt the upgraded schema. Retrying does not duplicate documents or attempts. |

Run real HTTP release transitions on Safari and at least one additional browser engine. Include refresh while offline, closed and backgrounded old clients, cache pressure, the installed-web path if supported, and a blocked database upgrade. Compare saved revisions, cache manifests and lesson IDs/versions before and after each transition.

## RISK-04 • Uncommitted native edits during process termination

Native autosave retains the last valid committed revision and lets a surviving editor retry or explicitly export an in-memory draft. Forced termination before the next commit can lose that draft. Background save is best effort and termination may bypass lifecycle callbacks. Acceptance evidence must distinguish an acknowledged save from work still pending when the process ends. The proposed [app-private durable draft journal](../../openspec/changes/draw-buddy-cross-platform-mvp/native-draft-recovery.md) requires owner approval before implementation.
