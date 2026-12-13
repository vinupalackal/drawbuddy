## A. Architecture and traceability

- [ ] A.1 Record owner approval, confirm [scenario traceability](scenarios.md), validate the toolchain and resolve approved test dependency pins and test identities.

## B. Runner and preflight

- [x] B.1 Build the Node runner with platform/device/scenario selection, allowlisted isolation, owned process cleanup, local artifacts and nonzero aggregate failure handling. Test argument validation and all blocker classifications.

## C. Drawing and layout

- [x] C.1 Capture N08 first, using actual viewport and safe-area measurements. Preserve the portrait failure evidence and classify the cause only if reproduced.
- [ ] C.2 Implement stable accessible identifiers and Flutter integration coverage for N01–N06 and N08–N12. Verify document geometry, stroke parameters, undo/redo, layer visibility/order/opacity, pixels, orientation, reachable controls and screenshots.

## D. Native gestures

- [ ] D.1 Add XCUITest and UI Automator input drivers. Compare explicit zoom controls, native contact delivery and trackpad input for N07. Verify transition, pinch in/out, pan, cancel, subsequent drawing and unchanged committed ink. Report unsupported input honestly. For standalone iOS pan, use the owner-approved operator-assisted simulator touch capture with automated verdict and separate provenance. Android requirements remain applicable.

## E. Storage and lifecycle

- [ ] E.1 Cover N13–N18 with owned launch, background/foreground and actual termination/relaunch. Verify identity, revision, writer fencing and predecessor recovery against synthetic projects. See the [N15 test plan](n15-test-plan.md) for the concurrent correction and verification package.

## F. Native file handoff

- [ ] F.1 Cover N19–N26 with real picker/share interaction and isolated local receipt. Inspect file signatures, dimensions, editable envelope and checksum, logical equivalence, cleanup and cancellation. Verify malformed and unsupported backups preserve committed records.

## G. Reporting and CI

- [ ] G.1 Generate JSON, Markdown, JUnit and local evidence manifests. Dry-run independent manual-dispatch job definitions and document local retention, failure diagnostics and owner commands. Enable workflows only under separate authorization.

## H. Native execution

- [ ] H.1 Execute supported iPhone simulator and Android emulator cases, retain all actual and blocked results, reconcile the scenario matrix, and provide exact commands for remaining runs.
- [ ] H.2 Execute separately authorized physical-device cases. Record real input, performance, usability and assistive-technology evidence independently and preserve unresolved gates.
